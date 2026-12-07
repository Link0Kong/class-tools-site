#Requires -RunAsAdministrator
$ErrorActionPreference='Stop'
$install='C:\Program Files\ClassTools Control\Release'
$state='C:\ProgramData\ClassTools Release'
$sc="$env:SystemRoot\System32\sc.exe"
$git='C:\Program Files\Git\cmd\git.exe'
function Checked([string]$exe,[string[]]$arguments) {
    & $exe @arguments
    if ($LASTEXITCODE -ne 0) { throw "Installation command failed ($LASTEXITCODE): $exe" }
}
Start-Transcript -Path (Join-Path $install 'installation.log')
try {
    if ($PSScriptRoot -ne $install -or (Test-Path -LiteralPath $state)) { throw 'Expected a fresh protected installation' }
    if (Get-Service -Name ClassToolsRelease -ErrorAction SilentlyContinue) { throw 'Service name already registered' }
    $env:GIT_CONFIG_NOSYSTEM='1'
    $env:GIT_CONFIG_GLOBAL='NUL'
    foreach ($repo in 'web','mp-class-tools') {
        $mirror=Join-Path "$install\mirrors" $repo
        $inputDir=Join-Path "$install\objects" $repo
        $sha=(Get-Content -LiteralPath "$inputDir\revision" -Raw).Trim()
        if ($sha -notmatch '^[0-9a-f]{40}$') { throw 'Invalid source revision' }
        Checked $git @('init','--quiet','--template=',$mirror)
        Copy-Item -LiteralPath "$inputDir\shallow" -Destination "$mirror\.git\shallow"
        foreach ($object in (Get-ChildItem -LiteralPath "$inputDir\pack" -File)) {
            Copy-Item -LiteralPath $object.FullName -Destination "$mirror\.git\objects\pack"
        }
        Checked $git @('-C',$mirror,'-c','core.hooksPath=NUL','sparse-checkout','set','--no-cone',
                       $(if ($repo -eq 'web') {'/deploy/home_context_app.py'} else {'/app.json'}))
        Checked $git @('-C',$mirror,'-c','core.hooksPath=NUL','checkout','--quiet','--detach',$sha)
        Checked $git @('-C',$mirror,'fsck','--no-dangling','--no-reflogs')
    }
    Checked $sc @('create','ClassToolsRelease','binPath=',('"'+$install+'\ClassTools.Worker.exe"'),
                  'obj=','NT SERVICE\ClassToolsRelease','start=','demand','DisplayName=','ClassTools Release')
    Checked $sc @('sidtype','ClassToolsRelease','unrestricted')
    $workerPath='"'+$install+'\ClassTools.Worker.exe"'
    Set-ItemProperty -LiteralPath 'HKLM:\SYSTEM\CurrentControlSet\Services\ClassToolsRelease' -Name ImagePath -Value $workerPath
    if ((Get-ItemPropertyValue -LiteralPath 'HKLM:\SYSTEM\CurrentControlSet\Services\ClassToolsRelease' -Name ImagePath) -cne $workerPath) {
        throw 'Service image path verification failed'
    }
    $acl=New-Object System.Security.AccessControl.DirectorySecurity
    $acl.SetAccessRuleProtection($true,$false)
    foreach ($pair in @(@('S-1-5-18','FullControl'),@('S-1-5-32-544','FullControl'))) {
        $sid=New-Object System.Security.Principal.SecurityIdentifier $pair[0]
        $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($sid,$pair[1],'ContainerInherit,ObjectInherit','None','Allow'))
    }
    $acl.SetOwner([Security.Principal.SecurityIdentifier]::new('S-1-5-32-544'))
    $svc=[Security.Principal.NTAccount]::new('NT SERVICE','ClassToolsRelease').Translate([Security.Principal.SecurityIdentifier])
    Checked "$env:SystemRoot\System32\icacls.exe" @($install,'/grant',('*'+$svc.Value+':(OI)(CI)RX'))
    $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($svc,'Modify','ContainerInherit,ObjectInherit','None','Allow'))
    [void][IO.Directory]::CreateDirectory($state,$acl)
    $actual=Get-Acl -LiteralPath $state
    if ((Get-Item -Force -LiteralPath $state).Attributes -band [IO.FileAttributes]::ReparsePoint -or
        $actual.GetOwner([Security.Principal.SecurityIdentifier]).Value -ne 'S-1-5-32-544' -or
        $actual.GetSecurityDescriptorSddlForm('Access') -ne $acl.GetSecurityDescriptorSddlForm('Access')) {
        throw 'State directory ownership or ACL verification failed'
    }
    [void][IO.Directory]::CreateDirectory("$state\approval-requests")
    [void][IO.Directory]::CreateDirectory("$install\approvals")
    $vault="$install\enrollment"
    [void][IO.Directory]::CreateDirectory($vault)
    Checked "$env:SystemRoot\System32\icacls.exe" @($vault,'/inheritance:r','/grant:r','*S-1-5-18:(OI)(CI)F','*S-1-5-32-544:(OI)(CI)F')
    $random=New-Object byte[] 32
    $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($random) } finally { $rng.Dispose() }
    $token=[Convert]::ToBase64String($random)
    $sha256=[Security.Cryptography.SHA256]::Create()
    try { $hash=[BitConverter]::ToString($sha256.ComputeHash([Text.Encoding]::UTF8.GetBytes($token))).Replace('-','').ToLowerInvariant() }
    finally { $sha256.Dispose() }
    $utf8=[Text.UTF8Encoding]::new($false)
    $vm="$install\deploy\version_manager"
    $policy=Get-Content -LiteralPath "$vm\host-profile.json" -Raw -Encoding UTF8 | ConvertFrom-Json
    $policy.authority="classtools-"+[guid]::NewGuid().ToString()
    $policy.clients=@(@{name='desktop-operator';role='operator';sha256=$hash})
    [IO.File]::WriteAllText("$vm\policy.json",($policy | ConvertTo-Json -Depth 12),$utf8)
    [IO.File]::WriteAllText("$vault\release-client.json",(@{token=$token} | ConvertTo-Json -Compress),$utf8)
    $operatorSid=(Get-Content -LiteralPath "$vm\operator.sid" -Raw).Trim()
    if ($operatorSid -notmatch '^S-1-5-21-(?:\d+-){3}\d+$') { throw 'Invalid desktop operator SID' }
    Checked "$env:SystemRoot\System32\icacls.exe" @($vault,'/grant',('*'+$operatorSid+':(OI)(CI)RX'))
    Checked "$install\runtime\python.exe" @('-I','-B','-c','import cryptography, sqlite3, manager, executor, windows_approval; assert windows_approval.HELPER.is_file()')
    Start-Service -Name ClassToolsRelease
    $ready=$false
    for($attempt=0;$attempt -lt 16;$attempt++){
        try {
            $view=Invoke-RestMethod -Uri 'http://127.0.0.1:18763/v1/public/manifest' -TimeoutSec 2
            if ($view.schema_version -eq 1 -and (Get-Service ClassToolsRelease).Status -eq 'Running') { $ready=$true; break }
        } catch {}
        Start-Sleep -Milliseconds 500
    }
    if (!$ready) { throw 'Loopback release service failed its readiness probe' }
    $endpoint='http://127.0.0.1:18763/v1/request'
    $headers=@{Authorization=('Bearer '+$token)}
    $entry=Get-Content -LiteralPath "$vm\card-entry.json" -Raw -Encoding UTF8 | ConvertFrom-Json
    $request=@{schema_version=1;project='server';action='register';request_id='import-card-v3-20261202';data=$entry}
    $registered=Invoke-RestMethod -Uri $endpoint -Method Post -Headers $headers -ContentType 'application/json' -Body ($utf8.GetBytes(($request | ConvertTo-Json -Depth 12)))
    if ($registered.result.id -ne $entry.id) { throw 'Pending card import was not acknowledged' }
    $check=Invoke-RestMethod -Uri $endpoint -Method Post -Headers $headers -ContentType 'application/json' -Body '{"schema_version":1,"project":"server","action":"project"}'
    if ($check.result.windows_approval -ne $true -or @($check.result.sources | Where-Object { $_.error -or $_.dirty }).Count -ne 0) {
        throw 'Windows approval or read-only source mirrors failed verification'
    }
    Checked $sc @('config','ClassToolsRelease','start=','delayed-auto')
} finally { Stop-Transcript }
