$ErrorActionPreference = 'Stop'
$cache = Join-Path $env:USERPROFILE '.gradle\caches\modules-2\files-2.1'
$jdk = (Get-ChildItem "$env:USERPROFILE\.jdks" -Directory | Where-Object Name -Like 'jdk-17*' | Select-Object -First 1).FullName
$java = Join-Path $jdk 'bin\java.exe'
function Jar($group,$artifact,$version) {
    $root = Join-Path (Join-Path $cache $group) $artifact
    if ($version) { $root = Join-Path $root $version }
    $jar = Get-ChildItem $root -Recurse -Filter '*.jar' | Where-Object Name -NotLike '*-sources.jar' | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if (!$jar) { throw "Missing $root" }
    return $jar.FullName
}
$kotlin = 'org.jetbrains.kotlin'
$kx = 'org.jetbrains.kotlinx'
$version = '2.4.21'
$stdlib = Jar $kotlin 'kotlin-stdlib' $version
$annotations = Jar 'org.jetbrains' 'annotations'
$compiler = @(
 (Jar $kotlin 'kotlin-compiler-embeddable' $version),$stdlib,$annotations,
 (Jar $kotlin 'kotlin-build-tools-api' $version),
 (Jar $kotlin 'kotlin-script-runtime' $version),
 (Jar $kotlin 'kotlin-daemon-embeddable' $version),
 (Jar $kotlin 'kotlin-reflect' '1.6.10'),
 (Jar $kx 'kotlinx-coroutines-core-jvm' '1.8.0')
) -join ';'
$runtime = @(
 $stdlib,$annotations,
 (Jar $kx 'kotlinx-serialization-core-jvm'),
 (Jar $kx 'kotlinx-serialization-json-jvm'),
 (Join-Path $PSScriptRoot 'okhttp.jar'),
 (Jar 'com.squareup.okio' 'okio-jvm')
) -join ';'
$serialization = Jar $kotlin 'kotlin-serialization-compiler-plugin-embeddable' $version
$out = Join-Path $PSScriptRoot 'replay.jar'
& $java -cp $compiler org.jetbrains.kotlin.cli.jvm.K2JVMCompiler -no-stdlib -no-reflect -jvm-target 17 -classpath $runtime "-Xplugin=$serialization" -d $out "$PSScriptRoot\HomeCardChannel.kt" "$PSScriptRoot\Replay.kt"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
$case = if ($args.Count) { $args[0] } else { "$PSScriptRoot\fixture.json" }
& $java -cp "$out;$runtime" com.furina.classtools.features.home.ReplayKt $case @($args | Select-Object -Skip 1)
exit $LASTEXITCODE
