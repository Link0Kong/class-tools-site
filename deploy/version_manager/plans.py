"""Cross-unit plans and reminders are editorial records; they cannot schedule releases."""
import json
from ledger import audit, canonical, now, rows, uid

STAGES=["not_started","developing","implemented","testing","pending","published","not_applicable"]
def save(db,projects,data,actor):
    ident=data.get("id") or uid()
    old=db.execute("SELECT revision FROM plans WHERE id=?",(ident,)).fetchone()
    revision=old[0] if old else 0
    if data.get("revision",0)!=revision: raise ValueError("联合计划已被修改，请刷新")
    title=data["title"].strip()
    members=data.get("units")
    if not title or not isinstance(members,list) or not members: raise ValueError("需要计划名称及发布单元")
    seen=set()
    for item in members:
        key=item["project"]
        if key not in projects or key in seen or item.get("stage") not in STAGES: raise ValueError("联合计划单元或状态无效")
        seen.add(key)
        if item["stage"]=="published" and not db.execute("SELECT 1 FROM history WHERE project=? AND snapshot=?",
             (key,item.get("snapshot",""))).fetchone(): raise ValueError("已发布状态需要真实发布历史")
        if item["stage"] in ("implemented","testing","pending") and not db.execute(
            "SELECT 1 FROM entries WHERE project=? AND id=?",(key,item.get("entry",""))).fetchone():
            raise ValueError("开发进度需要关联实际变更")
    body={k:data.get(k,"") for k in ("title","compatibility","migration","rollback","sequence","units")}
    db.execute("INSERT OR REPLACE INTO plans VALUES(?,?,?)",(ident,revision+1,canonical(body)))
    audit(db,actor,"joint_plan","",{"id":ident,"revision":revision+1,"body":body})
    return {"id":ident,"revision":revision+1,**body}

def list_plans(db):
    return [{"id":r["id"],"revision":r["revision"],**json.loads(r["body"])} for r in rows(db,"SELECT * FROM plans ORDER BY rowid DESC")]

def preferences(db,key,data=None,actor=None):
    if data is not None:
        for field in ("count","age_days"):
            if type(data.get(field)) is not int or not 0<=data[field]<=100000: raise ValueError("提醒阈值须为非负整数")
        db.execute("INSERT OR REPLACE INTO preferences VALUES(?,?)",(key,canonical(data)))
        audit(db,actor,"reminders",key,data)
    row=db.execute("SELECT body FROM preferences WHERE project=?",(key,)).fetchone()
    return json.loads(row[0]) if row else {"count":0,"age_days":0}

def reminders(db,key,entries):
    prefs=preferences(db,key)
    msgs=[]
    if prefs["count"] and len(entries)>=prefs["count"]: msgs.append("待发布数量达到提醒值")
    if prefs["age_days"] and any(now()-e["created"]>=prefs["age_days"]*86400 for e in entries):
        msgs.append("存在长期待发布更新")
    if any(e["fields"]["type"]=="security" for e in entries): msgs.append("有待发布的安全更新")
    return msgs
