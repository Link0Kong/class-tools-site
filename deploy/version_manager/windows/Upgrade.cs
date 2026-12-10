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
            if (HostRecovery.Inspect(true)!=HostRecovery.Mode.Registered)
                throw new IOException("请先从原安装程序接回已保留的发布节点，再升级。");
            var stage=Directory.CreateDirectory(Path.Combine(root,"updates",Guid.NewGuid().ToString("N")));
            string archive=Path.Combine(stage.FullName,"payload.zip");
            using(var payload=Assembly.GetExecutingAssembly().GetManifestResourceStream("host"))
            using(var output=File.Create(archive)) payload.CopyTo(output);
            ZipFile.ExtractToDirectory(archive,stage.FullName);
            string dependencies=Path.Combine(stage.FullName,"gradle-dependencies.zip");
            if (File.Exists(Path.Combine(stage.FullName,"gradle.sha256"))) {
                string source=Path.Combine(Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location),"gradle-dependencies.zip");
                if ((File.GetAttributes(source) & (FileAttributes.Directory|FileAttributes.ReparsePoint))!=0)
                    throw new IOException("Gradle 离线依赖包必须是普通文件。");
                HostRecovery.CheckPath(Path.Combine(root,"console-tools"),true,HostRecovery.Area.Program,null);
                using (var input=new FileStream(source,FileMode.Open,FileAccess.Read,FileShare.Read))
                using (var hash=System.Security.Cryptography.SHA256.Create()) {
                    string expected=File.ReadAllText(Path.Combine(stage.FullName,"gradle.sha256")).Trim();
                    string actual=BitConverter.ToString(hash.ComputeHash(input)).Replace("-","");
                    if(!String.Equals(expected,actual,StringComparison.OrdinalIgnoreCase))
                        throw new IOException("Gradle 离线依赖包与维护程序摘要不符。");
                    input.Position=0;
                    using(var output=new FileStream(dependencies,FileMode.CreateNew,FileAccess.Write,FileShare.None))
                        input.CopyTo(output);
                }
            }
            if (File.Exists(Path.Combine(stage.FullName,@"desktop\client.py"))) {
                string suite = Path.GetDirectoryName(root);
                string desktop = Path.Combine(suite,@"tools\web\deploy\version_manager");
                foreach (string part in new[]{suite,Path.Combine(suite,"tools"),Path.Combine(suite,@"tools\web"),
                        Path.Combine(suite,@"tools\web\deploy"),desktop})
                    HostRecovery.CheckPath(part,true,HostRecovery.Area.Program,null);
                foreach (string group in new[]{"modules","desktop"})
                    foreach (string source in Directory.GetFiles(Path.Combine(stage.FullName,group),"*.py")) {
                        string target=Path.Combine(desktop,Path.GetFileName(source));
                        if (HostRecovery.Attributes(target).HasValue)
                            HostRecovery.CheckPath(target,false,HostRecovery.Area.Program,null);
                    }
                HostRecovery.CheckPath(Path.Combine(desktop,"projects.json"),false,HostRecovery.Area.Program,null);
                string feed=Path.Combine(root,@"console-tools\image-context\packages");
                if (Directory.Exists(feed)) {
                    foreach (string part in new[]{Path.Combine(root,"console-tools"),Path.Combine(root,@"console-tools\image-context"),feed})
                        HostRecovery.CheckPath(part,true,HostRecovery.Area.Program,null);
                    foreach (string source in Directory.GetFiles(Path.Combine(stage.FullName,"nuget"),"*.nupkg")) {
                        string target=Path.Combine(feed,Path.GetFileName(source));
                        if (HostRecovery.Attributes(target).HasValue)
                            HostRecovery.CheckPath(target,false,HostRecovery.Area.Program,null);
                    }
                }
            }
            var start=new ProcessStartInfo(Path.Combine(root,@"runtime\python.exe"),
                "-I -B -X utf8 \""+Path.Combine(stage.FullName,"upgrade.py")+"\"") {
                WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,RedirectStandardError=true,
                StandardErrorEncoding=System.Text.Encoding.UTF8 };
            try { using(var process=Process.Start(start)) {
                string details=process.StandardError.ReadToEnd();
                process.WaitForExit();
                File.WriteAllText(Path.Combine(stage.FullName,"upgrade.log"),details);
                if(process.ExitCode!=0) throw new IOException("升级未完成。详情见 "+stage.FullName+@"\upgrade.log");
            } } finally { if(File.Exists(dependencies)) File.Delete(dependencies); }
            return 0;
        } catch(Exception ex) {
            try {
                string updates=Path.Combine(root,"updates");
                HostRecovery.CheckPath(root,true,HostRecovery.Area.Program,null);
                HostRecovery.CheckPath(updates,true,HostRecovery.Area.Program,null);
                string log=Path.Combine(updates,"maintenance-"+Guid.NewGuid().ToString("N")+".log");
                using (var stream=new FileStream(log,FileMode.CreateNew,FileAccess.Write,FileShare.Read))
                using (var writer=new StreamWriter(stream)) writer.WriteLine(ex.Message);
            } catch (Exception) { }
            if (Array.IndexOf(args,"--unattended")<0)
                MessageBox.Show(ex.Message,"枫丹工具箱 · 更新发布执行节点");
            return 2;
        }
    }
}
