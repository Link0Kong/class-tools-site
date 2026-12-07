using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;

internal static class Upgrade
{
    [STAThread]
    private static int Main(string[] args)
    {
        const string root=@"C:\Program Files\ClassTools Control\Release";
        try {
            if (HostRecovery.Inspect()!=HostRecovery.Mode.Registered)
                throw new IOException("请先从原安装程序接回已保留的发布节点，再升级。");
            var stage=Directory.CreateDirectory(Path.Combine(root,"updates",Guid.NewGuid().ToString("N")));
            string archive=Path.Combine(stage.FullName,"payload.zip");
            using(var payload=Assembly.GetExecutingAssembly().GetManifestResourceStream("host"))
            using(var output=File.Create(archive)) payload.CopyTo(output);
            ZipFile.ExtractToDirectory(archive,stage.FullName);
            var start=new ProcessStartInfo(Path.Combine(root,@"runtime\python.exe"),
                "-I -B -X utf8 \""+Path.Combine(stage.FullName,"upgrade.py")+"\"") {
                WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,RedirectStandardError=true };
            using(var process=Process.Start(start)) {
                string details=process.StandardError.ReadToEnd();
                process.WaitForExit();
                File.WriteAllText(Path.Combine(stage.FullName,"upgrade.log"),details);
                if(process.ExitCode!=0) throw new IOException("升级未完成。详情见 "+stage.FullName+@"\upgrade.log");
            }
            return 0;
        } catch(Exception ex) {
            if (Array.IndexOf(args,"--unattended")<0)
                MessageBox.Show(ex.Message,"枫丹工具箱 · 更新发布执行节点");
            return 2;
        }
    }
}
