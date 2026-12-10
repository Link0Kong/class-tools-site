"""Single-writer channel stores. Only the protected worker opens configured destinations."""
import hashlib
import io
import mimetypes
import os
import re
import shutil
import tempfile
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

from adapters import file_hash


def checksum(raw):
    return hashlib.sha256(raw).hexdigest()


def safe_name(name):
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,180}", name):
        raise ValueError("非法渠道文件名")
    return name


class DirectoryStore:
    """Pre-provisioned delivery directory, or a private atomic-rename mount on ECS."""
    def __init__(self, directory, limit=65536):
        self.directory = Path(directory)
        self.limit = limit
        if not self.directory.is_absolute() or not self.directory.is_dir():
            raise ValueError("交付目录未配置")

    def path(self, name):
        path = self.directory / safe_name(name)
        if path.is_symlink() or path.resolve().parent != self.directory.resolve():
            raise ValueError("交付目标越界")
        return path

    def read(self, name):
        with self.path(name).open("rb") as stream:
            data = stream.read(self.limit+1)
        if len(data) > self.limit:
            raise ValueError("渠道清单过大")
        return data

    def write(self, name, stream):
        target = self.path(name)
        with tempfile.NamedTemporaryFile(dir=self.directory, prefix=".release-", delete=False) as tmp:
            stage = Path(tmp.name)
        try:
            with stage.open("wb") as out:
                shutil.copyfileobj(stream, out)
                out.flush()
                os.fsync(out.fileno())
            os.chmod(stage, 0o644)
            os.replace(stage, target)
        finally:
            stage.unlink(missing_ok=True)

    def put_artifact(self, name, artifact):
        path = self.path(name)
        if path.exists():
            if file_hash(path) != file_hash(artifact):
                raise ValueError("同名渠道产物内容冲突")
            return
        with artifact.open("rb") as stream:
            self.write(name, stream)

    def replace(self, name, old, new):
        if self.read(name) != old:
            raise ValueError("渠道清单在切换前已变化")
        self.write(name, io.BytesIO(new))


class OssStore:
    """One protected writer per prefix, with collision-protected immutable objects."""
    def __init__(self, prefix, region, bucket, limit=65536, *, identity=None):
        import oss2
        self.prefix = prefix
        self.limit = limit
        credentials = identity or (os.environ["ALIYUN_AK_ID"], os.environ["ALIYUN_AK_SECRET"])
        self.bucket = oss2.Bucket(oss2.Auth(*credentials),
                                  "https://" + region + ".aliyuncs.com", bucket)
        self.missing = (oss2.exceptions.NoSuchKey, oss2.exceptions.NotFound)

    def key(self, name):
        return (self.prefix + "/" if self.prefix else "") + safe_name(name)

    def read(self, name):
        with self.bucket.get_object(self.key(name)) as stream:
            data = stream.read(self.limit+1)
        if len(data) > self.limit:
            raise ValueError("OSS 渠道清单过大")
        return data

    def put_artifact(self, name, artifact):
        key = self.key(name)
        try:
            obj = self.bucket.get_object(key)
        except self.missing:
            self.bucket.put_object_from_file(key, str(artifact), headers={
                "x-oss-forbid-overwrite": "true", "Content-Type": mimetypes.guess_type(name)[0] or "application/octet-stream"})
        else:
            hasher = hashlib.sha256()
            with obj:
                for chunk in iter(lambda: obj.read(1 << 20), b""):
                    hasher.update(chunk)
            if hasher.hexdigest() != file_hash(artifact):
                raise ValueError("OSS 同名归档内容冲突")

    def replace(self, name, old, new):
        if self.read(name) != old:
            raise ValueError("OSS 清单在切换前已变化")
        self.bucket.put_object(self.key(name), new, headers={
            "Content-Type": mimetypes.guess_type(name)[0] or "application/octet-stream", "Cache-Control": "no-cache"})


def _read_public(url, consume):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    for attempt in range(3):
        target = url + "?ct_read=" + uuid.uuid4().hex if url.endswith("/latest.json") else url
        req = urllib.request.Request(target, headers={"Accept-Encoding":"identity", "Cache-Control":"no-cache"})
        try:
            with opener.open(req, timeout=45) as response:
                if response.status != 200 or response.geturl() != target:
                    raise ValueError("公开地址未直接返回目标文件")
                return consume(response)
        except urllib.error.HTTPError as exc:
            if exc.code not in (502, 503, 504) or attempt == 2:
                raise
            exc.close()
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if attempt == 2:
                raise
        time.sleep(attempt + 1)


def public_digest(url):
    return _read_public(url, lambda response: hashlib.file_digest(response, "sha256").hexdigest())


def public_bytes(url, limit):
    data = _read_public(url, lambda response: response.read(limit + 1))
    if len(data) > limit:
        raise ValueError("公开渠道文件超过读取上限")
    return data
