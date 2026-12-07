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
        const string root=HostRecovery.Root;
        string log=null;
        try {
            var mode=HostRecovery.Inspect();
            if (mode==HostRecovery.Mode.Registered) {
                MessageBox.Show("已核实原发布服务的注册、程序路径和受保护材料。可从桌面控制台继续使用原节点。原有启停设置保持有效。",
                    "发布节点已接回",MessageBoxButtons.OK,MessageBoxIcon.Information);
                return 0;
            }
            if (mode==HostRecovery.Mode.Reconnect) {
                if (MessageBox.Show("已找到原程序、操作员授权和账本。核对账本副本后，恢复原虚拟账号的服务注册？\n"+
                    "服务将设为手动启动。请在启动前核对待处理的发布任务。", "接回原发布节点",
                    MessageBoxButtons.OKCancel,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)!=DialogResult.OK) return 1;
                HostRecovery.Reconnect();
                MessageBox.Show("已恢复原节点注册。原账本和授权继续使用，服务当前为手动启动。","接回原发布节点");
                return 0;
            }
            if(MessageBox.Show("安装本机正式执行服务、只读源码镜像和 Windows 确认工具？\n此次安装只准备环境。发布需要在控制台另行确认。",
                    "枫丹工具箱 · 安装发布环境",MessageBoxButtons.OKCancel,MessageBoxIcon.Question,
                    MessageBoxDefaultButton.Button2)!=DialogResult.OK) return 1;
            var stage=Directory.CreateDirectory(Path.Combine(@"C:\Program Files","ClassTools-Setup-"+Guid.NewGuid().ToString("N")));
            string copy=Path.Combine(stage.FullName,"payload.zip");
            File.Copy(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"release-host.zip"),copy);
            using(var input=File.OpenRead(copy))
            using(var sha=SHA256.Create()) {
                string actual=BitConverter.ToString(sha.ComputeHash(input)).Replace("-","").ToLowerInvariant();
                if(actual!=Payload.Hash) throw new InvalidDataException("安装材料摘要不匹配，请重新取得原始安装包。");
            }
            if (HostRecovery.Inspect()!=HostRecovery.Mode.Fresh)
                throw new IOException("准备安装期间节点状态已改变，请重新核对。");
            Directory.CreateDirectory(root);
            log=Path.Combine(root,"installation.log");
            ZipFile.ExtractToDirectory(copy,root);
            File.Delete(copy);
            stage.Delete();
            var start=new ProcessStartInfo(@"C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe",
                    @"-NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File ""C:\Program Files\ClassTools Control\Release\provision.ps1""") {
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
