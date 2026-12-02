using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Security.Cryptography;
using System.Windows.Forms;

internal static class Setup
{
    [STAThread]
    private static int Main()
    {
        const string root=@"C:\Program Files\ClassTools Release";
        string log=null;
        try {
            if(Directory.Exists(root) || Directory.Exists(@"C:\ProgramData\ClassTools Release"))
                throw new IOException("正式环境目录已存在。请核对原有安装和日志。");
            if(MessageBox.Show("安装本机正式执行服务、只读源码镜像和 Windows 确认工具？\n此次安装只准备环境。发布需要在控制台另行确认。",
                    "班级工具站 · 安装发布环境",MessageBoxButtons.OKCancel,MessageBoxIcon.Question,
                    MessageBoxDefaultButton.Button2)!=DialogResult.OK) return 1;
            var stage=Directory.CreateDirectory(Path.Combine(@"C:\Program Files","ClassTools-Setup-"+Guid.NewGuid().ToString("N")));
            string copy=Path.Combine(stage.FullName,"payload.zip");
            File.Copy(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"release-host.zip"),copy);
            using(var input=File.OpenRead(copy))
            using(var sha=SHA256.Create()) {
                string actual=BitConverter.ToString(sha.ComputeHash(input)).Replace("-","").ToLowerInvariant();
                if(actual!=Payload.Hash) throw new InvalidDataException("安装材料摘要不匹配，请重新取得原始安装包。");
            }
            Directory.CreateDirectory(root);
            log=Path.Combine(root,"installation.log");
            ZipFile.ExtractToDirectory(copy,root);
            File.Delete(copy);
            stage.Delete();
            var start=new ProcessStartInfo(@"C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe",
                    @"-NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File ""C:\Program Files\ClassTools Release\provision.ps1""") {
                WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true };
            using(var process=Process.Start(start)) {
                process.WaitForExit();
                if(process.ExitCode!=0) throw new IOException("安装未完成，请检查 "+log);
            }
            MessageBox.Show("执行服务已安装。可在桌面控制台演练。正式渠道的接入条件见交付说明。","班级工具站");
            return 0;
        } catch(Exception ex) { MessageBox.Show(ex.Message,"安装发布环境"); return 2; }
    }
}
