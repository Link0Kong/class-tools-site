"""Prepare or recheck the side-by-side ECS card environment; there is no cutover command."""
import argparse
import base64
import hashlib
import json
import sys
import time
from pathlib import Path

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parents[1]))
import ecs_site

USERS={"observe":"ctcardobserve","stage-check":"ctcardstage"}

def command_id(client, operation, create):
    code=("#!/bin/sh\nset -eu\nexec /usr/bin/python3 -I -B /srv/classtools-card-release/bin/probe.py "+operation+"\n").encode()
    name="ClassTools-Cards-"+operation+"-"+hashlib.sha256(code).hexdigest()[:10]
    params={"RegionId":ecs_site.REGION}
    found=ecs_site._call(client,"DescribeCommands",{**params,"Name":name,"ContentEncoding":"Base64"})
    matches=[c for c in found["Commands"]["Command"] if c["Name"]==name]
    if matches:
        if len(matches)!=1 or base64.b64decode(matches[0]["CommandContent"])!=code or matches[0].get("EnableParameter"):
            raise ValueError("同名云助手命令内容或参数设置不一致")
        return matches[0]["CommandId"]
    if not create: raise ValueError("尚未安装固定的 ECS 回读命令")
    return ecs_site._call(client,"CreateCommand",{**params,"Name":name,"Type":"RunShellScript","Timeout":"40",
        "Description":"ClassTools card side-by-side readiness; no activation","EnableParameter":"false",
        "CommandContent":base64.b64encode(code).decode()})["CommandId"]

def invoke(client, command, operation):
    common={"RegionId":ecs_site.REGION}
    ident=ecs_site._call(client,"InvokeCommand",{**common,"CommandId":command,"InstanceId.1":ecs_site.IID,
                        "Username":USERS[operation],"WorkingDir":"/srv/classtools-card-release","RepeatMode":"Once"})["InvokeId"]
    end=time.monotonic()+75
    while time.monotonic()<end:
        response=ecs_site._call(client,"DescribeInvocationResults",{**common,"InvokeId":ident,"InstanceId":ecs_site.IID})
        results=response.get("Invocation",{}).get("InvocationResults",{}).get("InvocationResult",[])
        for item in results:
            state=item.get("InvocationStatus") or item.get("InvokeRecordStatus")
            if state=="Success" and item.get("ExitCode")==0:
                data=json.loads(base64.b64decode(item["Output"]))
                if (data.get("identity")!=USERS[operation] or data.get("operation")!=operation or
                        data.get("views")!={v:200 for v in ("default","channel","library","period")}):
                    raise ValueError("固定命令未返回预期的独立核验结果")
                return {"command":command,"invocation":ident,**data}
            if state in ("Failed","Error","Timeout","Stopped","Terminated","Invalid","Finished"):
                raise RuntimeError("ECS 检查失败 "+operation+" "+ident+" "+str(item.get("ErrorCode") or state))
        time.sleep(1)
    raise TimeoutError("ECS 回读超时 "+ident)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action",choices=("prepare","check"))
    parser.add_argument("--output",type=Path,required=True)
    args=parser.parse_args()
    if args.action=="prepare":
        helper=base64.b64encode((HERE/"probe.py").read_bytes()).decode("ascii")
        setup=(HERE/"prepare_node.py").read_text("utf8")
        script="#!/bin/bash\nset -eu\n/usr/bin/python3 -I -B - "+helper+" <<'CARD_NODE'\n"+setup+"\nCARD_NODE\n"
        status,code,output=ecs_site.run_script(script,timeout=45,wait=65,label="card-prepare-side-by-side",compress=True)
        if status!="Success" or code!=0 or "ECS_CARD_PREPARED" not in output:
            raise RuntimeError("ECS 并行环境未就绪 "+output[-500:])
    client=ecs_site._client()
    results={}
    for op in USERS:
        cmd=command_id(client,op,args.action=="prepare")
        results[op]=invoke(client,cmd,op)
    if (not results["observe"].get("process_started") or results["observe"]["baseline_sha256"]!=results["stage-check"]["baseline_sha256"]):
        raise ValueError("隔离目录与正在运行的旧服务不匹配")
    output={"instance":ecs_site.IID,"region":ecs_site.REGION,"activation_enabled":False,"receipts":results}
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_text(json.dumps(output,ensure_ascii=False,indent=2),encoding="utf8")
    print("ECS 接入检查通过。当前服务与隔离基线一致，四种卡片视图均可用。正式切换保持关闭。\n"+str(args.output.resolve()))
if __name__=="__main__": main()
