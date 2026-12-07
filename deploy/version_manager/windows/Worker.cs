using System;
using System.Diagnostics;
using System.IO;
using System.ServiceProcess;

internal sealed class Worker : ServiceBase
{
    private Process child;
    private volatile bool stopping;
    private const string Root=@"C:\Program Files\ClassTools Control\Release";
    private static void Main() { Run(new Worker { ServiceName="ClassToolsRelease" }); }

    protected override void OnStart(string[] args)
    {
        var start=new ProcessStartInfo(Path.Combine(Root,@"runtime\python.exe"),
            @"-I -B -X utf8 ""C:\Program Files\ClassTools Control\Release\deploy\version_manager\executor.py""") {
            WorkingDirectory=Root,UseShellExecute=false,CreateNoWindow=true };
        start.EnvironmentVariables["PATH"]=@"C:\Program Files\Git\cmd;C:\Windows\System32;C:\Windows";
        start.EnvironmentVariables["GIT_CONFIG_NOSYSTEM"]="1";
        start.EnvironmentVariables["GIT_CONFIG_GLOBAL"]="NUL";
        start.EnvironmentVariables["GIT_CONFIG_COUNT"]="2";
        string[] repos={"web","mp-class-tools"};
        for(int i=0;i<repos.Length;i++) {
            start.EnvironmentVariables["GIT_CONFIG_KEY_"+i]="safe.directory";
            start.EnvironmentVariables["GIT_CONFIG_VALUE_"+i]="C:/Program Files/ClassTools Control/Release/mirrors/"+repos[i];
        }
        stopping=false;
        child=new Process { StartInfo=start,EnableRaisingEvents=true };
        child.Exited+=(s,e)=>{ if(!stopping) Environment.Exit(1); };
        child.Start();
    }
    protected override void OnStop()
    {
        stopping=true;
        if(child!=null) {
            if(!child.HasExited) { child.Kill(); child.WaitForExit(10000); }
            child.Dispose();
        }
    }
}
