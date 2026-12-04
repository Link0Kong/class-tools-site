using System;
using System.IO;
using System.Security.AccessControl;

internal static class HostRecoveryChecks
{
    static void Reject(Action call)
    {
        try { call(); } catch (IOException) { return; }
        throw new Exception("Expected refusal.");
    }
    static void Assert(bool value) { if (!value) throw new Exception("Incorrect recovery decision."); }
    static DirectorySecurity Descriptor(string sddl)
    {
        var security = new DirectorySecurity();
        security.SetSecurityDescriptorSddlForm(sddl);
        return security;
    }
    static void Gates()
    {
        Assert(HostRecovery.Classify(false,false,false)==HostRecovery.Mode.Fresh);
        Assert(HostRecovery.Classify(true,true,false)==HostRecovery.Mode.Reconnect);
        Assert(HostRecovery.Classify(true,true,true)==HostRecovery.Mode.Registered);
        Reject(delegate { HostRecovery.Classify(true,false,false); });
        Reject(delegate { HostRecovery.Classify(false,true,false); });
        Reject(delegate { HostRecovery.Classify(false,false,true); });
        var img=HostRecovery.Image; var account=HostRecovery.Account;
        HostRecovery.MatchService(img,account,16,1);
        Reject(delegate { HostRecovery.MatchService(img+" --other",account,16,1); });
        Reject(delegate { HostRecovery.MatchService(img.Replace("ClassTools.Worker.exe","worker2.exe"),account,16,1); });
        Reject(delegate { HostRecovery.MatchService(img,"LocalSystem",16,1); });
        Reject(delegate { HostRecovery.MatchService(img,account,32,1); });
        Reject(delegate { HostRecovery.MatchService(img,account,16,0); });
        const string sid="S-1-5-21-101-102-103-1001";
        string baseAcl="O:BAG:BAD:P(A;;FA;;;BA)(A;;FA;;;SY)";
        HostRecovery.CheckServiceAcl(new RawSecurityDescriptor(baseAcl+"(A;;CCLCSWLOCRRC;;;AU)"));
        Reject(delegate { HostRecovery.CheckServiceAcl(new RawSecurityDescriptor(baseAcl+"(A;;DC;;;AU)")); });
        Reject(delegate { HostRecovery.CheckServiceAcl(new RawSecurityDescriptor(baseAcl.Replace("O:BA","O:"+sid))); });
        string grant="(A;;FR;;;"+sid+")";
        string ordinary="(A;;FR;;;BU)";
        var p=HostRecovery.Area.Program; var s=HostRecovery.Area.Ledger; var v=HostRecovery.Area.Vault;
        HostRecovery.CheckAcl(Descriptor(baseAcl+ordinary),p,null);
        HostRecovery.CheckAcl(Descriptor(baseAcl+"(A;;0x1301bf;;;"+HostRecovery.ServiceSid+")"),s,null);
        HostRecovery.CheckAcl(Descriptor(baseAcl+grant),v,sid);
        Reject(delegate { HostRecovery.CheckAcl(Descriptor(baseAcl+"(A;;FW;;;BU)"),p,null); });
        Reject(delegate { HostRecovery.CheckAcl(Descriptor(baseAcl+ordinary),s,null); });
        Reject(delegate { HostRecovery.CheckAcl(Descriptor(baseAcl),s,null); });
        Reject(delegate { HostRecovery.CheckAcl(Descriptor(baseAcl+"(A;;FA;;;"+HostRecovery.ServiceSid+")"),s,null); });
        Reject(delegate { HostRecovery.CheckAcl(Descriptor(baseAcl+grant+ordinary),v,sid); });
        Reject(delegate { HostRecovery.CheckAcl(Descriptor(baseAcl),v,sid); });
        Reject(delegate { HostRecovery.CheckAcl(Descriptor(baseAcl.Replace("O:BA","O:"+sid)+grant),v,sid); });
    }
    static int Main(string[] args)
    {
        try {
            if (args[0]=="gates") Gates();
            else if (args[0]=="copy") {
                RetainedLedger.CheckHeader(Path.Combine(args[1],"versions.sqlite3"));
                RetainedLedger.CopyAndCheck(args[1],args[2]);
            } else if (args[0]=="reject-link")
                Reject(delegate { HostRecovery.CheckPath(args[1],true,HostRecovery.Area.Program,null); });
            else if (args[0]=="locked") {
                using(var writer=new FileStream(Path.Combine(args[1],"versions.sqlite3"),FileMode.Open,FileAccess.ReadWrite,FileShare.Read))
                    Reject(delegate { RetainedLedger.CopyAndCheck(args[1],args[2]); });
            } else return 3;
            return 0;
        } catch (Exception ex) { Console.Error.WriteLine(ex.Message); return 1; }
    }
}
