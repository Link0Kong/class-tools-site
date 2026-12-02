"""Check DEX definitions for the two ClassTools Android entry points."""
import re
import struct
import zipfile

def dex_class_names(dex):
    """Read defined class descriptors. A DEX may also reference classes it does not define."""
    string_ids = struct.unpack_from("<I", dex, 60)[0]
    type_ids = struct.unpack_from("<I", dex, 68)[0]
    class_count, class_defs = struct.unpack_from("<II", dex, 96)
    for index in range(class_count):
        type_index = struct.unpack_from("<I", dex, class_defs + index * 32)[0]
        string_index = struct.unpack_from("<I", dex, type_ids + type_index * 4)[0]
        offset = struct.unpack_from("<I", dex, string_ids + string_index * 4)[0]
        # Modified UTF-8 strings start with the UTF-16 length encoded as ULEB128.
        while dex[offset] & 0x80:
            offset += 1
        start = offset + 1
        yield dex[start:dex.index(b"\x00", start)]


def verify_app_entrypoints(apk):
    required = {b"Lcom/furina/classtools/ClassToolsApp;", b"Lcom/furina/classtools/MainActivity;"}
    try:
        with zipfile.ZipFile(apk) as archive:
            for name in archive.namelist():
                if re.fullmatch(r"classes(?:[0-9]+)?\.dex", name):
                    required.difference_update(dex_class_names(archive.read(name)))
    except (zipfile.BadZipFile, struct.error, IndexError, ValueError) as exc:
        raise ValueError("无法解析 APK 中的 DEX：%s" % exc)
    if required:
        raise ValueError("APK 缺少应用入口类，已中止发布：" + ", ".join(sorted(s.decode() for s in required)))
