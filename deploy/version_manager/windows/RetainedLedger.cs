using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Security.AccessControl;
using System.Security.Principal;

internal static class RetainedLedger
{
    internal static void CheckHeader(string path)
    {
        var signature = System.Text.Encoding.ASCII.GetBytes("SQLite format 3\0");
        using (var file = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete)) {
            foreach (byte value in signature)
                if (file.ReadByte() != value) throw new InvalidDataException("保留账本缺少有效的 SQLite 文件头。");
        }
    }

    [UnmanagedFunctionPointer(CallingConvention.Cdecl)]
    delegate int Row(IntPtr state, int columns, IntPtr values, IntPtr names);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport("winsqlite3", CallingConvention=CallingConvention.Cdecl, CharSet=CharSet.Unicode, ExactSpelling=true)]
    static extern int sqlite3_open16(string path, out IntPtr db);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport("winsqlite3", CallingConvention=CallingConvention.Cdecl, CharSet=CharSet.Ansi, ExactSpelling=true)]
    static extern int sqlite3_exec(IntPtr db, string sql, Row callback, IntPtr state, IntPtr error);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport("winsqlite3", CallingConvention=CallingConvention.Cdecl)]
    static extern int sqlite3_close(IntPtr db);

    static string[] Results(IntPtr db, string sql)
    {
        var rows = new List<string>();
        Row collect = delegate(IntPtr ignored, int columns, IntPtr values, IntPtr names) {
            rows.Add(Marshal.PtrToStringAnsi(Marshal.ReadIntPtr(values)));
            return 0;
        };
        if (sqlite3_exec(db, sql, collect, IntPtr.Zero, IntPtr.Zero) != 0)
            throw new InvalidDataException("账本副本无法通过 SQLite 检查。请核对同批受保护备份。");
        return rows.ToArray();
    }

    internal static void ValidateCopy(string file)
    {
        IntPtr db;
        int opened = sqlite3_open16(file, out db);
        try {
            if (opened != 0) throw new IOException("无法检查保留账本的隔离副本。");
            Results(db, "PRAGMA trusted_schema=OFF");
            string[] version = Results(db, "PRAGMA user_version");
            string[] schema = Results(db, "SELECT count(*) FROM sqlite_master WHERE type='table' AND name IN ('entries','snapshots','jobs','receipts','audit','requests')");
            string[] health = Results(db, "PRAGMA integrity_check(1)");
            if (version.Length != 1 || (version[0] != "1" && version[0] != "2") ||
                schema.Length != 1 || schema[0] != "6" || health.Length != 1 || health[0] != "ok" ||
                Results(db, "SELECT 1 FROM pragma_foreign_key_check LIMIT 1").Length != 0)
                throw new InvalidDataException("账本副本的结构、版本、完整性或外键检查失败。请恢复同批受保护备份。");
        } finally { if (db != IntPtr.Zero) sqlite3_close(db); }
    }

    internal static void CheckCopy(string data, string protectedParent)
    {
        var acl = new DirectorySecurity();
        acl.SetAccessRuleProtection(true, false);
        foreach (var sid in new [] {HostRecovery.Admin, HostRecovery.SystemSid})
            acl.AddAccessRule(new FileSystemAccessRule(new SecurityIdentifier(sid), FileSystemRights.FullControl,
                InheritanceFlags.ContainerInherit | InheritanceFlags.ObjectInherit, PropagationFlags.None, AccessControlType.Allow));
        string stage = Path.Combine(protectedParent, "ledger-check-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(stage, acl);
        try {
            CopyAndCheck(data, stage);
        } finally {
            foreach (string suffix in new [] {"","-wal","-shm","-journal"})
                File.Delete(Path.Combine(stage,"versions.sqlite3" + suffix));
            Directory.Delete(stage);
        }
    }

    internal static void CopyAndCheck(string data, string stage)
    {
        // The node is unregistered. Refuse a live writer. Replay committed WAL only in a disposable copy.
        var files = new Dictionary<string, FileStream>();
        try {
            foreach (var suffix in new [] {"","-wal","-journal","-shm"}) {
                string name = "versions.sqlite3" + suffix, path = Path.Combine(data, name);
                if (suffix.Length != 0 && !HostRecovery.Attributes(path).HasValue) continue;
                files.Add(name, new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read));
            }
            foreach (var pair in files) {
                if (pair.Key.EndsWith("-shm", StringComparison.Ordinal)) continue;
                using (var output = new FileStream(Path.Combine(stage, pair.Key), FileMode.CreateNew, FileAccess.Write, FileShare.None))
                    pair.Value.CopyTo(output);
            }
            ValidateCopy(Path.Combine(stage, "versions.sqlite3"));
        } finally { foreach (var stream in files.Values) stream.Dispose(); }
    }
}
