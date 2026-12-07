using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Web.Script.Serialization;
using System.Windows.Forms;

internal static class Approval
{
    private static readonly JavaScriptSerializer Json = new JavaScriptSerializer();
    private static readonly Dictionary<string,string> Actions = new Dictionary<string,string> {
        {"release","构建并发布到以下渠道"}, {"resume_release","继续已确认的发布"}, {"review","锁定此次审核的源码与说明"}, {"build","仅生成私有候选包"},
        {"publish","发布到指定正式渠道"}, {"verify_channel","只读核验渠道回执"}, {"cancel","取消当前快照"}
    };
    [STAThread]
    private static int Main(string[] args)
    {
        try {
            Guid nonce;
            if (args.Length != 1 || !Guid.TryParseExact(args[0],"D",out nonce)) return 2;
            var user = WindowsIdentity.GetCurrent();
            if (!new WindowsPrincipal(user).IsInRole(WindowsBuiltInRole.Administrator)) return 3;
            string id = nonce.ToString("D");
            string path = Path.Combine(@"C:\ProgramData\ClassTools Release\approval-requests",id+".json");
            byte[] bytes = File.ReadAllBytes(path);
            var pack = Json.Deserialize<Dictionary<string,object>>(Encoding.UTF8.GetString(bytes));
            var msg = (Dictionary<string,object>)pack["message"];
            var snap = (Dictionary<string,object>)pack["snapshot"];
            var draft = (Dictionary<string,object>)snap["draft"];
            string action = (string)msg["action"];
            if ((string)msg["nonce"] != id || !Actions.ContainsKey(action)) return 2;
            long expires = Convert.ToInt64(msg["expires"]);
            var channels=string.Join("、", ((System.Collections.IEnumerable)msg["channels"]).Cast<object>());
            string notes=Convert.ToString(draft["notes"]);
            var heads=(Dictionary<string,object>)snap["heads"];
            string details="发布项目　"+(pack.ContainsKey("name") ? pack["name"] : msg["project"])+"\n当前正式版本　"+
                (pack.ContainsKey("current") ? pack["current"] : "未核实")+"\n下次发布版本　"+msg["version"]+
                "\n执行操作　"+((action=="release" || action=="resume_release") && pack.ContainsKey("operation") ? pack["operation"] : Actions[action])+" · "+channels+"\n\n更新说明\n"+
                (notes.Length==0 ? "本次没有更新说明。确认继续发布？" : notes)+
                "\n\n本次锁定的源码\n"+string.Join("\n", heads.Select(pair=>pair.Key+"　"+pair.Value));
            using (var box = new Form { Text="班级工具站 · 管理员确认",Width=680,Height=510,
                    StartPosition=FormStartPosition.CenterScreen }) {
                var display=new TextBox { Multiline=true, ReadOnly=true, Dock=DockStyle.Fill,
                    ScrollBars=ScrollBars.Vertical,Text=details.Replace("\n",Environment.NewLine) };
                var buttons=new FlowLayoutPanel { Dock=DockStyle.Bottom,Height=48 };
                var yes=new Button { Text=action=="release" || action=="resume_release" ? "确认发布" : "确认本次操作",AutoSize=true,DialogResult=DialogResult.OK };
                var no=new Button { Text="取消",DialogResult=DialogResult.Cancel };
                buttons.Controls.Add(no); buttons.Controls.Add(yes);
                box.Controls.Add(display); box.Controls.Add(buttons);
                box.AcceptButton=no; box.CancelButton=no;
                if (box.ShowDialog()!=DialogResult.OK) return 1;
            }
            long now=DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            if (expires<=now || expires>now+600) throw new InvalidDataException("请求已过期，请回到控制台重新点击。");
            string hash;
            using (var sha=SHA256.Create()) hash=BitConverter.ToString(sha.ComputeHash(bytes)).Replace("-","").ToLowerInvariant();
            string dir=@"C:\Program Files\ClassTools Control\Release\approvals";
            string tmp=Path.Combine(dir,Guid.NewGuid().ToString()+".tmp");
            try {
                File.WriteAllText(tmp,Json.Serialize(new { sid=user.User.Value,digest=hash }),new UTF8Encoding(false));
                File.Move(tmp,Path.Combine(dir,id+".json"));
            } finally { if (File.Exists(tmp)) File.Delete(tmp); }
            return 0;
        } catch (Exception ex) { MessageBox.Show(ex.Message,"管理员确认"); return 2; }
    }
}
