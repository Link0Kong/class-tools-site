using System;
using System.ComponentModel;
using System.IO;
using System.Runtime.InteropServices;
using System.Security.AccessControl;
using System.Security.Principal;
using System.Text.RegularExpressions;
using Microsoft.Win32.SafeHandles;

internal static class HostRecovery
{
    internal const string Root = @"C:\Program Files\ClassTools Control\Release";
    internal const string State = @"C:\ProgramData\ClassTools Release";
    internal const string Name = "ClassToolsRelease";
    internal const string Account = @"NT SERVICE\ClassToolsRelease";
    internal const string Image = "\"" + Root + "\\ClassTools.Worker.exe\"";
    internal const string ServiceSid = "S-1-5-80-3673863064-3440841933-3797192532-3612331751-2154640038";
    internal const string Admin = "S-1-5-32-544", SystemSid = "S-1-5-18";
    const string Installer = "S-1-5-80-956008885-3418522649-1831038044-1853292631-2271478464";
    internal enum Mode { Fresh, Registered, Reconnect }
    internal enum Area { Program, Ledger, Vault }

    internal static Mode Classify(bool program, bool data, bool service)
    {
        if (!program && !data && !service) return Mode.Fresh;
        if (!program || !data)
            throw new IOException("节点材料不全。请从同一台机器的同批受保护备份恢复程序、原授权和账本，再运行安装程序。");
        return service ? Mode.Registered : Mode.Reconnect;
    }

    internal static FileAttributes? Attributes(string path)
    {
        try { return File.GetAttributes(path); }
        catch (FileNotFoundException) { return null; }
        catch (DirectoryNotFoundException) { return null; }
    }

    internal static void CheckAcl(FileSystemSecurity acl, Area area, string operatorSid)
    {
        string owner = acl.GetOwner(typeof(SecurityIdentifier)).Value;
        if (owner != Admin && owner != SystemSid && owner != Installer && !(area == Area.Ledger && owner == ServiceSid))
            throw new IOException("节点文件所有者不属于原受保护安装。");
        var raw = new RawSecurityDescriptor(acl.GetSecurityDescriptorBinaryForm(), 0);
        if (raw.DiscretionaryAcl == null || raw.DiscretionaryAcl.Count == 0)
            throw new IOException("无法核实节点访问控制。");
        const FileSystemRights write = FileSystemRights.Write | FileSystemRights.Delete |
            FileSystemRights.DeleteSubdirectoriesAndFiles | FileSystemRights.ChangePermissions | FileSystemRights.TakeOwnership;
        bool originalAccess = area == Area.Program;
        FileSystemRights required = area == Area.Ledger ? (FileSystemRights.ReadData | FileSystemRights.WriteData) : FileSystemRights.ReadData;
        foreach (FileSystemAccessRule rule in acl.GetAccessRules(true, true, typeof(SecurityIdentifier))) {
            if ((rule.PropagationFlags & PropagationFlags.InheritOnly) != 0) continue;
            string sid = rule.IdentityReference.Value;
            if (rule.AccessControlType == AccessControlType.Deny) {
                if (area != Area.Program && (rule.FileSystemRights & required) != 0)
                    throw new IOException("无法确认原节点的有效授权。");
                continue;
            }
            if (sid == Admin || sid == SystemSid || sid == Installer) continue;
            if (sid == (area == Area.Ledger ? ServiceSid : operatorSid) && (rule.FileSystemRights & required) == required)
                originalAccess = true;
            if (area == Area.Ledger && sid == ServiceSid &&
                (rule.FileSystemRights & (FileSystemRights.ChangePermissions | FileSystemRights.TakeOwnership)) == 0) continue;
            if (area == Area.Ledger || (area == Area.Vault && sid != operatorSid) || (rule.FileSystemRights & write) != 0)
                throw new IOException("节点文件向原授权范围以外的账号开放。请核对备份与访问权限。");
        }
        if (!originalAccess) throw new IOException("原服务或操作员的必要授权缺失。");
    }

    internal static void CheckPath(string path, bool directory, Area area, string operatorSid)
    {
        FileAttributes? attributes = Attributes(path);
        if (!attributes.HasValue || (attributes.Value & FileAttributes.ReparsePoint) != 0 ||
            ((attributes.Value & FileAttributes.Directory) != 0) != directory)
            throw new IOException("节点材料缺失、类型不符或路径已重定向：" + path);
        FileSystemSecurity acl = directory ? (FileSystemSecurity)Directory.GetAccessControl(path) : File.GetAccessControl(path);
        try { CheckAcl(acl, area, operatorSid); }
        catch (IOException ex) { throw new IOException(path + " · " + ex.Message, ex); }
        if (!directory && new FileInfo(path).Length == 0 && area == Area.Vault)
            throw new IOException("原操作员授权文件为空。");
    }

    static void ProgramTree(string path)
    {
        CheckPath(path, true, Area.Program, null);
        foreach (string child in Directory.EnumerateFileSystemEntries(path)) {
            if ((File.GetAttributes(child) & FileAttributes.Directory) != 0) ProgramTree(child);
            else CheckPath(child, false, Area.Program, null);
        }
    }

    internal static void CheckMaterials()
    {
        string vm = Path.Combine(Root, @"deploy\version_manager");
        CheckPath(Root, true, Area.Program, null);
        CheckPath(Path.Combine(Root,"deploy"), true, Area.Program, null);
        ProgramTree(vm);
        ProgramTree(Path.Combine(Root,"runtime"));
        foreach (string path in new [] {Root + @"\ClassTools.Worker.exe", Root + @"\ClassTools.Approval.exe", Root + @"\runtime\python.exe",
                 vm + @"\executor.py", vm + @"\projects.json", vm + @"\policy.json", vm + @"\operator.sid"}) {
            CheckPath(path, false, Area.Program, null);
            if (new FileInfo(path).Length == 0) throw new IOException("原节点文件为空：" + path);
        }
        string sid = File.ReadAllText(Path.Combine(vm, "operator.sid")).Trim();
        if (!Regex.IsMatch(sid, @"\AS-1-5-21-(?:\d+-){3}\d+\z")) throw new IOException("原操作员 SID 无效。");
        string vault = Path.Combine(Root,"enrollment");
        CheckPath(vault, true, Area.Vault, sid);
        CheckPath(Path.Combine(vault,"release-client.json"), false, Area.Vault, sid);
        CheckPath(Path.Combine(Root,"mirrors"), true, Area.Program, null);
        CheckPath(State, true, Area.Ledger, null);
        var stateAcl = Directory.GetAccessControl(State);
        if (!stateAcl.AreAccessRulesProtected || stateAcl.GetOwner(typeof(SecurityIdentifier)).Value != Admin)
            throw new IOException("账本目录缺少原安装的管理员所有权或独立访问控制。");
        CheckPath(Path.Combine(State,"approval-requests"), true, Area.Ledger, null);
        string ledger = Path.Combine(State,"versions.sqlite3");
        CheckPath(ledger, false, Area.Ledger, null);
        RetainedLedger.CheckHeader(ledger);
        foreach (string suffix in new [] {"-wal","-shm","-journal"}) {
            string path = Path.Combine(State,"versions.sqlite3" + suffix);
            if (Attributes(path).HasValue) CheckPath(path, false, Area.Ledger, null);
        }
        string updates = Path.Combine(Root, "updates");
        if (Attributes(updates).HasValue) CheckPath(updates, true, Area.Program, null);
    }

    internal static Mode Inspect(bool repairLegacyImage = false)
    {
        foreach (string anchor in new [] {@"C:\", @"C:\Program Files", @"C:\ProgramData"}) {
            var attr = File.GetAttributes(anchor);
            if ((attr & FileAttributes.ReparsePoint) != 0 || (attr & FileAttributes.Directory) == 0)
                throw new IOException("节点的系统目录已重定向或不可用。");
        }
        bool registered = HasOriginalService(repairLegacyImage);
        var mode = Classify(Attributes(Root).HasValue, Attributes(State).HasValue, registered);
        if (mode != Mode.Fresh) CheckMaterials();
        return mode;
    }

    internal static void MatchService(string image, string account, uint type, uint sidType)
    {
        if (!String.Equals(image, Image, StringComparison.OrdinalIgnoreCase) ||
            !String.Equals(account, Account, StringComparison.OrdinalIgnoreCase) || type != 16 || sidType != 1)
            throw new IOException("同名服务的程序、运行身份或服务类型与原安装不符，已停止。");
    }

    internal static void CheckServiceAcl(RawSecurityDescriptor security)
    {
        string owner = security.Owner == null ? null : security.Owner.Value;
        if ((owner != Admin && owner != SystemSid && owner != Installer) || security.DiscretionaryAcl == null)
            throw new IOException("同名服务的所有权或访问控制无法核实。");
        const int changeRegistration = 2 | 0x10000 | 0x40000 | 0x80000 | 0x10000000 | 0x40000000;
        foreach (GenericAce ace in security.DiscretionaryAcl) {
            var entry = ace as QualifiedAce;
            if (entry == null || (entry.AceFlags & AceFlags.InheritOnly) != 0 || entry.AceQualifier != AceQualifier.AccessAllowed)
                continue;
            string sid = entry.SecurityIdentifier.Value;
            if (sid != Admin && sid != SystemSid && sid != Installer && (entry.AccessMask & changeRegistration) != 0)
                throw new IOException("同名服务允许其他账号更改注册，无法接回。");
        }
    }

    [StructLayout(LayoutKind.Sequential)]
    struct Config {
        public uint Type, StartType, ErrorControl;
        public IntPtr Image, Group;
        public uint Tag;
        public IntPtr Dependencies, Account, DisplayName;
    }
    sealed class ScHandle : SafeHandleZeroOrMinusOneIsInvalid {
        private ScHandle() : base(true) {}
        protected override bool ReleaseHandle() { return CloseServiceHandle(handle); }
    }
    [DllImport("advapi32", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern ScHandle OpenSCManager(string machine, string database, uint access);
    [DllImport("advapi32", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern ScHandle OpenService(ScHandle scm, string name, uint access);
    [DllImport("advapi32", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern bool QueryServiceConfig(ScHandle svc, IntPtr config, uint size, out uint needed);
    [DllImport("advapi32", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern bool QueryServiceConfig2(ScHandle svc, uint level, ref uint value, uint size, out uint needed);
    [DllImport("advapi32", SetLastError=true)]
    static extern bool QueryServiceObjectSecurity(ScHandle svc, uint requested, [Out] byte[] buffer, uint size, out uint needed);
    [DllImport("advapi32", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern ScHandle CreateService(ScHandle scm, string name, string display, uint access, uint type, uint start,
        uint error, string binary, string group, IntPtr tag, string dependencies, string account, string password);
    [DllImport("advapi32", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern bool ChangeServiceConfig2(ScHandle svc, uint level, ref uint value);
    [DllImport("advapi32", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern bool ChangeServiceConfig(ScHandle svc, uint type, uint start, uint error, string image,
        string group, IntPtr tag, string dependencies, string account, string password, string display);
    [DllImport("advapi32", SetLastError=true)] static extern bool DeleteService(ScHandle svc);
    [DllImport("advapi32")] static extern bool CloseServiceHandle(IntPtr handle);

    static bool HasOriginalService(bool repairLegacyImage)
    {
        using (var scm = OpenSCManager(null, null, 1)) {
            if (scm.IsInvalid) throw new Win32Exception();
            using (var svc = OpenService(scm, Name, repairLegacyImage ? 0x20003u : 0x20001u)) {
                if (svc.IsInvalid) {
                    int error = Marshal.GetLastWin32Error();
                    if (error == 1060) return false;
                    throw new Win32Exception(error);
                }
                uint size;
                QueryServiceConfig(svc, IntPtr.Zero, 0, out size);
                if (Marshal.GetLastWin32Error() != 122 || size == 0) throw new Win32Exception();
                var buffer = Marshal.AllocHGlobal(checked((int)size));
                try {
                    uint used, sid = 0;
                    if (!QueryServiceConfig(svc, buffer, size, out used) || !QueryServiceConfig2(svc, 5, ref sid, 4, out used))
                        throw new Win32Exception();
                    var c = (Config)Marshal.PtrToStructure(buffer, typeof(Config));
                    string image=Marshal.PtrToStringUni(c.Image);
                    bool legacy=repairLegacyImage && String.Equals(image, Root + @"\ClassTools.Worker.exe", StringComparison.OrdinalIgnoreCase);
                    MatchService(legacy ? Image : image, Marshal.PtrToStringUni(c.Account), c.Type, sid);
                    QueryServiceObjectSecurity(svc, 5, null, 0, out used);
                    if (Marshal.GetLastWin32Error() != 122 || used == 0) throw new Win32Exception();
                    byte[] descriptor = new byte[used];
                    if (!QueryServiceObjectSecurity(svc, 5, descriptor, (uint)descriptor.Length, out used)) throw new Win32Exception();
                    CheckServiceAcl(new RawSecurityDescriptor(descriptor, 0));
                    if (legacy) {
                        CheckMaterials();
                        const uint keep = 0xffffffff;
                        if (!ChangeServiceConfig(svc,keep,keep,keep,Image,null,IntPtr.Zero,null,null,null,null))
                            throw new Win32Exception();
                        return HasOriginalService(false);
                    }
                    return true;
                } finally { Marshal.FreeHGlobal(buffer); }
            }
        }
    }

    internal static void Reconnect()
    {
        if (Inspect() != Mode.Reconnect) throw new IOException("节点状态已改变，请重新打开安装程序核对。");
        RetainedLedger.CheckCopy(State, Root);
        using (var scm = OpenSCManager(null, null, 3)) {
            if (scm.IsInvalid) throw new Win32Exception();
            // CreateService never opens or changes an existing registration. Keep this exact handle for rollback.
            using (var svc = CreateService(scm, Name, "ClassTools Release", 0x10002, 16, 3, 1, Image,
                    null, IntPtr.Zero, null, Account, null)) {
                if (svc.IsInvalid) throw new Win32Exception();
                uint sid = 1;
                if (!ChangeServiceConfig2(svc, 5, ref sid)) {
                    int cause = Marshal.GetLastWin32Error();
                    if (!DeleteService(svc)) throw new Win32Exception(Marshal.GetLastWin32Error(), "新建注册未能回滚，请核对服务状态。");
                    throw new Win32Exception(cause);
                }
            }
        }
    }
}
