"""Extract the shipped picker/parser code into an offline test directory. No app build."""
import argparse
import shutil
import subprocess
from pathlib import Path
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
WORKSPACE = HERE.parents[3]


def source(repo, commit, path):
    return subprocess.check_output(["git", "-C", str(WORKSPACE / repo), "show", commit + ":" + path]).decode("utf8")


def android(name):
    return source("android-class-tools", "1012ca5", "app/src/main/kotlin/com/furina/classtools/" + name + ".kt")


def prepare(out):
    out.mkdir(parents=True, exist_ok=True)
    features = "features/home/"
    repo = android(features + "HomeContextRepository")
    weather = android(features + "HomeWeather")
    network = android("data/network/HttpTransport")
    start = repo.index("        private fun parseBatch")
    parser = repo[start:repo.index("\n    }\n}", start)]
    adapter = """package com.furina.classtools.features.home
import java.io.File
import java.time.Instant
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull

internal data class HomePhrase(val id: String, val text: String, val translation: String?,
                               val sourceTitle: String?, val sourceUrl: String?, val cardSize: String?)
"""
    text = "\n".join([adapter, (HERE / "reader.kt").read_text(encoding="utf8"),
                     weather[weather.index("@Serializable\ninternal data class HomePhraseBatch"):],
                     parser, repo[repo.index("internal fun homeCreditUrl"):],
                     network[network.index("val NetJson"):network.index("\nenum class HttpMethod")]])
    (out / "Replay.kt").write_text(text, encoding="utf8")
    (out / "HomeCardChannel.kt").write_text(android(features + "HomeCardChannel"), encoding="utf8")
    shutil.copyfile(HERE / "android.ps1", out / "android.ps1")
    cached = Path.home() / ".gradle/caches/modules-2/files-2.1/com.squareup.okhttp3/okhttp-android/5.5.1"
    with ZipFile(next(cached.rglob("*.aar"))) as lib:
        (out / "okhttp.jar").write_bytes(lib.read("classes.jar"))
    ark = source("harmony-class-tools", "3eca37b", "entry/src/main/ets/features/home/HomeContext.ets")
    (out / "Harmony1000031.ts").write_text("\n".join(line for line in ark.splitlines() if not line.startswith("import ")), encoding="utf8")
    shutil.copyfile(HERE / "harmony.mjs", out / "harmony.mjs")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    prepare(parser.parse_args().output)
