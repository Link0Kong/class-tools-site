param([switch]$Undo)
$ErrorActionPreference = 'Stop'
$name = 'ClassTools Native Build'
$install = 'C:\Program Files\ClassTools Control\Release'
$state = 'C:\ProgramData\ClassTools Release\native-build'
$python = Join-Path $install 'runtime\python.exe'
$arguments = '-I -B -X utf8 -m native_build'
$serviceSid = [Security.Principal.NTAccount]::new('NT SERVICE','ClassToolsRelease').Translate([Security.Principal.SecurityIdentifier]).Value
$scheduler = New-Object -ComObject 'Schedule.Service'
$scheduler.Connect()
$folder = $scheduler.GetFolder('\')
$existing = Get-ScheduledTask -TaskName $name -TaskPath '\' -ErrorAction SilentlyContinue
if ($existing) {
    if ($existing.Actions.Count -ne 1 -or $existing.Actions[0].Execute -ne $python -or
        $existing.Actions[0].Arguments -ne $arguments -or $existing.Triggers.Count -ne 0 -or
        $existing.Principal.UserId -notin @('S-1-5-19','LOCAL SERVICE','NT AUTHORITY\LOCAL SERVICE','LocalService')) {
        throw 'The task name is already in use by another definition.'
    }
    if ($Undo) { $folder.DeleteTask($name, 0) }
    return
}
if ($Undo) { return }
[void](New-Item -ItemType Directory -Force -Path $state)
$acl = New-Object System.Security.AccessControl.DirectorySecurity
$acl.SetAccessRuleProtection($true,$false)
foreach ($pair in @(@('S-1-5-18','FullControl'),@('S-1-5-32-544','FullControl'),
                    @($serviceSid,'FullControl'),@('S-1-5-19','ReadAndExecute'))) {
    $sid = [Security.Principal.SecurityIdentifier]::new($pair[0])
    $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($sid,$pair[1],'ContainerInherit,ObjectInherit','None','Allow'))
}
Set-Acl -LiteralPath $state -AclObject $acl
$definition = $scheduler.NewTask(0)
$definition.RegistrationInfo.Description = 'Run the installed SDK on a confirmed ClassTools source snapshot.'
$definition.Principal.UserId = 'S-1-5-19'
$definition.Principal.LogonType = 5
$definition.Settings.DisallowStartIfOnBatteries = $false
$definition.Settings.StopIfGoingOnBatteries = $false
$definition.Settings.ExecutionTimeLimit = 'PT35M'
$definition.Settings.MultipleInstances = 1
$action = $definition.Actions.Create(0)
$action.Path = $python
$action.Arguments = $arguments
$action.WorkingDirectory = $install
$security = "D:P(A;;GA;;;SY)(A;;GA;;;BA)(A;;GRGX;;;$serviceSid)"
[void]$folder.RegisterTaskDefinition($name,$definition,2,'S-1-5-19',$null,5,$security)
Write-Output 'created'
