# 教务课表同步工具链（jwxt/）

把学校**新教务系统**的个人课表抓下来，写成班级工具站同源可读的 `../tools/tt.json`；
也可以一键生成 `https://tool.furina.fun/#tt=...` 发布链接，或用浏览器书签手动同步。

> **本目录只是工具链，不参与网站构建**。网站本体仍是单文件 `tools/index.html`，零依赖。
> 红线：凭据文件、cookie 缓存、账号密码一律不外传、不进 Git、不上传任何网盘。

---

## 0. 链路图（2026-11-03 起，学校已切统一身份认证）

```
统一身份认证 authserver (https://authserver.fjtcm.edu.cn)
   │  ① 纯 requests：GET 登录页取 execution/pwdEncryptSalt
   │     POST 表单（密码 AES-CBC-Pkcs7 加密；无验证码时）
   ▼
门户 e.fjtcm.edu.cn（拿到 WISCPSID 等门户 cookie）
   │  ② headless Edge（--remote-debugging-port + 临时 profile）
   │     注入门户 cookie → 打开门户 → 在 SPA iframe 里点「新教务系统」
   ▼
新教务系统 http://210.34.74.77/jsxsd/（SSO 下发 bzb_jsxsd 等 cookie，缓存 6 小时）
   │  ③ requests 用 cookie：
   │     GET /jsxsd/framework/xsMainV.jsp        → 验证登录
   │     GET /jsxsd/xskb/xskb_list.do?viweType=0 → table.qz-weeklyTable 周表
   ▼
解析 → ../tools/tt.json（站点 fetch 读取）/ #tt= 发布链接 / 可选 --deploy 上传
```

要点：
- **密码是「学校统一身份认证密码」**，不是旧教务系统直登密码（旧 `LoginToXk` 直登已不可用，仅留 `--direct` 调试）。
- cookie 缓存文件 `jwxsd_cookies.json`（含时间戳、6 小时过期）只在本机，已 gitignore；过期或失效会自动重新 SSO。
- **同一账号并发登录会互踢**（教务系统提示「您的账号在其它地方登录」）：
  计划任务、手动同步、`--check` 不要同时跑；被踢后重跑一次即可。
- 统一认证若出现**验证码**（`checkNeedCaptcha.htl` 返回 `isNeed:true`），自动模式会明确报错，
  此时用 `--manual` 人工登录（见 §5）。

---

## 1. 文件清单

| 文件 | 作用 |
|------|------|
| `jwxt.py` | 核心模块：统一认证 AES 登录、门户→教务 SSO（headless Edge CDP）、cookie 缓存、课表抓取、qz-weeklyTable/kbcontent 解析、DPAPI 凭据、发布链接、人工辅助模式 |
| `sync.py` | 命令行入口：`--save-creds` / `--check` / 日常同步 / `--publish-link` / `--copy` / `--deploy` / `--manual` / `--refresh-sso` |
| `tt_cloud.py` | 把 `tools/tt.json` 发布到云端 `site_assets.id='tt'`（写盘后由 `sync.py` 自动调用；401 时重读/刷新管理员 token；`--dry-run` 可离线检查） |
| `bookmarklet.html` | 本地打开的说明页，内含 `javascript:` 书签（新旧两种课表表格都支持，纯前端） |
| `install_task.ps1` | 注册/卸载 Windows 计划任务（`pythonw.exe`，无控制台窗口，免提权） |
| `tests/test_parse.py` | 解析器单元测试 + 「有课表课程」列表交叉校验（不联网）：`python tests/test_parse.py` |
| `tests/test_tt_cloud.py` | 云端发布/token 刷新单测（全 mock，不联网、不碰真实凭据）：`python tests/test_tt_cloud.py` |
| `tests/fixtures/qz_weekly_real.html` | **真实新版课表页裁剪**（去 tooltip，保留 qz-weeklyTable 结构） |
| `tests/fixtures/list_view_rows.json` | 真实「有课表课程」列表（viweType=1，显式「周X第a-b节」），用于交叉校验 day 映射 |
| `tests/fixtures/fixture_*.html` | 旧版表格样本（单双周 / 同格多课 / 教室含括号 / rowspan / 朴素表格） |
| `requirements.txt` | 依赖：`requests` + `pycryptodome`（或 cryptography） |
| `creds.dpapi` | ⚠️ 运行时生成：DPAPI 加密凭据（**已 gitignore，禁止上传**） |
| `jwxsd_cookies.json` | ⚠️ 运行时生成：教务系统 cookie 缓存（**已 gitignore，禁止上传**） |
| `_last_timetable.html` | 运行时生成：最近一次抓到的课表 HTML（**已 gitignore**，排查解析问题时给维护者看） |
| `logs/sync-YYYYMMDD.log` | 运行时生成：每日日志（**已 gitignore**） |

环境：Windows 10/11 + Python 3.8+ + Edge/Chrome（自动发现）。

```powershell
cd %USERPROFILE%\.openclaw\workspace\web\jwxt
pip install -r requirements.txt
```

---

## 2. 第一次使用：保存统一认证凭据

```powershell
cd %USERPROFILE%\.openclaw\workspace\web\jwxt
python sync.py --save-creds --account 2024000001
```

- 会提示两次隐藏输入（getpass）：**统一认证密码** + 确认；密码不显示、不落日志、不写明文。
- 用 Windows **DPAPI**（`CryptProtectData`）加密写入 `creds.dpapi`：只有当前 Windows 用户能解开，
  换用户/换机器失效，重新 `--save-creds` 即可。
- 预期输出：

```
提示：这里要输入的是**学校统一身份认证（authserver）密码**，不是旧教务系统直登密码。
统一认证密码（输入不回显）：
再输一次确认：
OK 凭据已加密保存：C:\...\web\jwxt\creds.dpapi
   （Windows DPAPI，仅当前 Windows 用户可解密；不要上传网盘/不要进 Git）
   下一步：python sync.py --check
```

> `--save-creds` 故意**不**顺手试登录，避免密码手滑造成无谓的失败计数；保存后用 `--check` 验证。

---

## 3. 验证链路

```powershell
python sync.py --check               # 用 cookie 缓存（有就快路径）
python sync.py --check --refresh-sso # 强制完整走：统一认证 → 门户 → 教务系统
```

成功输出：

```
OK 统一认证 SSO 登录成功：account=32******24，教务系统可访问（xsMainV.jsp 正常）
```

失败退出码 `2`，并打印原因（密码错误 / 需要验证码 / 门户改版 / 教务系统维护等）。

---

## 4. 日常同步

```powershell
python sync.py                                        # SSO -> 抓课表 -> 写 ../tools/tt.json
python sync.py --publish-link                         # 额外打印 #tt= 发布链接
python sync.py --publish-link --copy                  # 并复制到剪贴板
python sync.py --term 2026-2027-1 --term-start 2026-08-31
python sync.py --deploy                               # 写完调用 deploy/sync_tools.py 上传 tt.json
python sync.py --refresh-sso                          # 忽略 cookie 缓存，强制重新 SSO
```

| 参数 | 默认 | 说明 |
|------|------|------|
| `--term` | `2026-2027-1` | 学期，`YYYY-YYYY-1|2` |
| `--term-start` | 见下 | 第 1 周周一的日期 `YYYY-MM-DD`（当前学期应传 `2026-08-31`，即教务系统第 1 周周一；11/2–11/8 = 第 10 周） |
| `--out` | `../tools/tt.json` | 输出路径 |
| `--publish-link` | 关 | 打印 `https://tool.furina.fun/#tt=<base64url({c,t})>`（不带 meta） |
| `--copy` | 关 | 复制发布链接到剪贴板（Windows ctypes，无外部进程） |
| `--deploy` | 关 | `subprocess` 调 `python ../deploy/sync_tools.py tt.json`（部署凭据由该脚本自己读） |
| `--direct` | 关 | 旧版 jsxsd 直登（仅调试，学校已切统一认证，通常不可用） |
| `--refresh-sso` | 关 | 忽略 cookie 缓存强制重新 SSO |
| `--day-order` | `column` | 周表星期映射：`column`=按数据列位置（col1=周一，**正确**）；`header`=按 th 文本（仅调试） |
| `--quiet` / `--verbose` | 关 | 只写日志 / 输出 DEBUG |

**学期起始日 `t` 取值顺序**：`--term-start` → 已存在 `tt.json` 的 `t` → 按学期推断
（秋季=9 月 1 日起第一个周一；春季=次年 2 月 17 日起第一个周一），推断时会打印提示。
推断值仅图省事，**每学期开学建议手动传一次 `--term-start`**。

**输出结构**（站点同源 `fetch('tt.json')` 直接读）：

```json
{
  "c": [
    {"name":"高等数学","teacher":"龚志伟","room":"自强楼(教室01104)",
     "day":0,"start":1,"end":3,"weeks":"2-3","parity":"all"}
  ],
  "t": "2026-08-31",
  "meta": {"fetchedAt": 1793718652812, "term": "2026-2027-1", "source": "jwxt", "count": 32}
}
```

- `day`：0=周一 … 6=周日；`start/end`：第 1–12 节（超出截断）。
- `weeks`：**英文逗号/短横线**，例如 `2-4,6,9-18`；单双周一律展开成具体周次。
- `parity`：固定 `"all"`。

**发布链接**：`https://tool.furina.fun/#tt=<base64url(UTF-8 JSON {c,t})>`，
即 `+`→`-`、`/`→`_`、去掉 `=`，等价 JS `btoa(unescape(encodeURIComponent(json)))`。链接里**不含 meta**。

> 部署注意：`deploy/sync_tools.py` 已支持「存在 `tools/tt.json` 就一起上传」（Cache-Control: no-cache）。
> 手动部署：`cd ../deploy; python sync_tools.py tt.json`。

---

## 5. 人工辅助模式（`--manual`）

适合：统一认证出现验证码 / SPA 改动 / 自动 SSO 失败时。

```powershell
python sync.py --manual                 # 弹出可见 Edge，自己登录，之后自动接管
python sync.py --manual --check         # 只验证手动登录是否成功
python sync.py --manual --publish-link  # 抓完顺便出发布链接
```

流程：可见 Edge 打开统一认证登录页 → **你自己登录**（脚本不读密码）→ 检测到门户后自动点「新教务系统」→
取 cookie 缓存 → 关闭浏览器/清理临时 profile → 之后同自动模式。

---

## 6. 定时自动同步（计划任务）

先确认 `--save-creds` + `--check` 通过，然后（**无需管理员权限**）：

```powershell
cd %USERPROFILE%\.openclaw\workspace\web\jwxt
powershell -NoProfile -ExecutionPolicy Bypass -File .\install_task.ps1
```

默认注册：任务名 `JwxtTimetableSync`，**每天 07:00**；动作是
`pythonw.exe sync.py --out "..\tools\tt.json" --deploy`（`pythonw.exe` = 无控制台，不会闪黑框），
工作目录 `web\jwxt`，日志由 `sync.py` 自己写 `logs\sync-YYYYMMDD.log`。

注意点：
- **同账号不要并发**：计划任务 07:00 跑的时候别手动再跑，否则会互踢；`MultipleInstancesPolicy=IgnoreNew` 已避免任务自身重叠。
- 任务用 `InteractiveToken`：**只有该 Windows 用户登录时才会跑**；错过时间会补跑一次（`StartWhenAvailable`）。
- SSO 第二步需要本机 Edge（headless 启动，不弹窗）；如果 Edge 被卸载/策略禁用，任务会 exit 3，请改用 `--manual` 或重装 Edge。
- 任务动作里**不带任何密码**：凭据只从 `creds.dpapi` 解。

常用变体：

```powershell
.\install_task.ps1 -OnLogon                 # 额外加「登录后 3 分钟」触发器
.\install_task.ps1 -At 08:30 -Term 2026-2027-1 -TermStart 2026-08-31
.\install_task.ps1 -PublishLink             # 动作里加 --publish-link
.\install_task.ps1 -NoDeploy                # 只写本地 tt.json，不上传
.\install_task.ps1 -Show                    # 查看任务详情
.\install_task.ps1 -Run                     # 立刻跑一次（看 logs\sync-*.log）
.\install_task.ps1 -Remove                  # 卸载
```

---

## 7. 书签方式（浏览器里手动同步，备用）

打开 `bookmarklet.html`（双击即可，零依赖零外部请求）：

1. 把「📅 同步课表到工具站」拖到书签栏；
2. 在教务系统打开「个人课表信息」页（新版 qz-weeklyTable 或旧版 #kbtable 都行）；
3. 点书签 → 填「学期第 1 周周一日期」→ 自动跳到 `https://tool.furina.fun/#tt=...`。

页面里有「本地自检解析器」按钮（内置新旧两种示例表格）。新版表格按**数据列位置**映射星期
（col1=周一…col7=周日，已用「有课表课程」列表交叉核对；页面 th 文本顺序是服务器模板 bug）。

---

## 8. 退出码与排查

| 退出码 | 含义 |
|--------|------|
| `0` | 成功 |
| `2` | 登录失败（统一认证密码错 / 需要验证码 / 账号锁定 / 门户或 SSO 失败 / 网络不通） |
| `3` | 抓取、解析或上传失败（登录成功但拿不到/解析不了课表、deploy 失败） |

日志：`logs\sync-YYYYMMDD.log`（控制台同时输出；计划任务下只有文件日志）。日志里账号只显示
`32******24` 掩码，**不会出现密码**，也不会出现 cookie 值（只出现 cookie 名）。

| 现象 / 日志 | 处理 |
|-------------|------|
| `没有可用密码：请先运行 python sync.py --save-creds` | 先 `--save-creds` |
| `统一认证登录失败（账号或密码错误…）` | 密码错/账号错：重新 `--save-creds`（注意是**统一认证密码**） |
| `统一认证要求输入验证码` | 用 `python sync.py --manual` 手动登录 |
| `门户里没找到「新教务系统」入口` | 门户改版/登录态无效：先 `--check --refresh-sso`；仍失败用 `--manual`，并把日志发维护者 |
| `教务系统 cookie 缓存已失效，重新走统一认证` | 正常：自动重登；若反复出现，检查账号是否被其它地方登录（互踢） |
| `您的账号在其它地方登录` | 同账号并发：停掉其它同步/手动任务，重跑一次 |
| `课表页返回登录页：登录状态已失效` | cookie 失效：`--refresh-sso` 重跑 |
| `未找到课表页` / `找到 qz-weeklyTable 但未解析出课程` | 教务系统改版：把 `_last_timetable.html` 发给维护者，补 fixture/改解析器 |
| `部署脚本执行成功，但输出里没有 tt.json 的上传记录` | `deploy/sync_tools.py` 未支持 tt.json（现已支持，若再出现让部署脚本负责人看） |
| 计划任务 `Last Result: 2` | 登录失败（多半是没保存凭据/密码改过），跑一次 `python sync.py --check` 看文案 |

> `_last_timetable.html` 是调试用（课表原样 HTML，无密码），已 gitignore；排查完可删除。

---

## 9. 安全与红线

- `creds.dpapi`、`jwxsd_cookies.json`、`logs/`、`_last_timetable.html`、`__pycache__/` 均已写进 `.gitignore`。
- **禁止**把 `creds.dpapi`、`jwxsd_cookies.json`、日志、含学号截图发群里/上传网盘/提交 Git。
- 本工具不会把课表/账号上传到除 `tool.furina.fun`（发布链接/tt.json）以外的任何地方；
  `--deploy` 只调用项目自己的 `deploy/sync_tools.py`（阿里云密钥由它自己读，本工具不接触）。
- 发布链接/tt.json 里含课表内容（课程/教室/教师），发班级群前请自行确认可公开。

---

## 10. 解析规则（改解析器必读）

### 新版 `table.qz-weeklyTable`（现行）

1. **找表**：`<table class="qz-weeklyTable">`（正则，不依赖 DOM）。
2. **列→星期**：按 rowspan/colspan 还原二维网格后，**body 第 1~7 个数据列 = day0..day6（周一..周日）**。
   ⚠️ 页面 thead 的 th 文本顺序是 `周次,星期日,星期一,…,星期六`（服务器模板 bug），
   但数据列实际周一起；已用「有课表课程」列表（viweType=1）逐条交叉核对（见测试）。
   th 文本只写日志/自检；`--day-order header` 仅作调试用。
3. **节次/周次**：全部从 `li.courselists-item` 的 `.qz-hasCourse-abbrinfo`
   （`老师:…;时间:2-3周[1-3节];地点:…`）取；支持 `[1-3节]`、`[8-9节]`、`[2-5节]`、`[1、2节]` 等写法。
   行首节次标签（`一（1-2节）`）只在 abbrinfo 缺节次时兜底。
4. **同格多课**：一个 td 里多个 `li.courselists-item` 分别解析；`.qz-tooltip` 是重复信息，忽略。
5. **合并**：同 `name+teacher+room+day+start+end` 的多个周段合并为一条，`weeks` 求并集后压缩
   （`2,3`→`2-3`；`2-4,6,9-18`），47 条 li → 约 32 条。
6. `parity` 固定 `"all"`；跨第 12 节的截断到 12。

### 旧版 `#kbtable` / `div.kbcontent`（兜底，保留兼容）

按表头/列位置映射星期，单元格内 `font[title]` 取教师/周次/教室，`<br>`/`<hr>` 分块 —— 见 `_parse_table_fragment()`。

### 自检

```powershell
python tests/test_parse.py      # 期望 13/13 passed
```

测试覆盖：真实 qz 页 fixture（32 条 / day 分布 / 高数周一 1-3 节 / rowspan / 多课同格）、
「有课表课程」列表交叉校验（day/节次/周次集合必须完全一致）、旧版 3 个 fixture、纯函数、发布链接往返。

---

## 11. 当前状态

- ✅ 统一认证 SSO 全链路真机跑通（`--check --refresh-sso` 通过）
- ✅ 真实课表页抓取 + qz-weeklyTable 解析（32 条，已与 viweType=1 列表交叉校验）
- ✅ `tools/tt.json` 真实数据已生成（bootstrap 备份 `tools/tt.json.bak-20261103`）
- ⚠️ 统一认证若弹出验证码需 `--manual`；学期/起始日变化需更新 `--term/--term-start`
- ⚠️ 同账号并发会互踢；计划任务与手动同步不要同时跑

---

## 12. 课表快照云端发布（2026-11-07，DNS 暂停改造）

- `sync.py` 写盘成功后自动调用 `tt_cloud.publish(out)`，把 `tools/tt.json` 原对象 upsert 到
  `public.site_assets` 行 `id='tt'`（供小程序/网页在 `tool.furina.fun` 域名暂停后读取）。
- 后端地址按 env `CLASS_CB_BASE/KEY` → `briefdesk\secrets\cloud.env` → `tools/index.html` / `src/app.js` 的顺序解析。
  2026-11-30 起 `app.js` 默认已是正式域名，CloudBase 回滚档已移除；回退解析也不会再连旧 CloudBase。
- 2026-11-30 事故记录：回退到 CloudBase 的旧版本会用 CloudBase 签发 token 覆盖共享缓存，自建 PostgREST 随后 401；修复后默认不再回退。
- **失败只记 `jwxt.log` WARNING，不影响 `sync.py` 退出码与 `--deploy` 的 OSS 上传**；管理员 token 从
  `G:\ClassTools\briefdesk\secrets\class-token.json` 读取（过期/被拒时先重读缓存，仍不可用才
  `rpc/class_verify` 刷新）。刷新用的管理员身份取 env，其次 `secrets\cloudbaserc.local.json`，不打印。
- 手动回填/验证：`python tt_cloud.py --tt ..\tools\tt.json`（`--dry-run` 只打印 meta 不联网）。
- 云端读取方：小程序 `utils/cloud.js → ttFetch`（`s`优先 `site_assets`，失败回退旧 `ttUrl`）；网页 `ttSyncPull` 同源优先、失败回退 `site_assets`。
  契约见 `web/tools/tests/dns_pause_tt_health_spec.md`；`sync.py --help` 的 `--deploy` 说明不变。
## 13. 本人教务查询工作台

Web、微信小程序、Android、HarmonyOS、Windows 共用本人教务查询。首次进入时只显示查询条件。可一键查全个人栏目、单查、勾选多栏合查，或指定日期和节次查询空教室。一次提交只创建一个任务。空教室不随个人查全发起。

### 栏目与字段

下表描述采集器可识别的内容。各账号可见范围由学校返回的学生菜单和记录决定。每栏各有入口、状态、时间、图表或原生字段卡。文字、编号、日期、校方给出的零值和等级按原值显示，缺失字段留空。均分、进度、分布、条目数和近期安排由工具箱按已读记录计算。以下各栏均未使用真实学生身份实测。

| 栏目和编号 | 校方可读字段示例 | 原生展示 |
| --- | --- | --- |
| 课程成绩 `grades` | 课程、编号、学分、学时、总评、绩点、可见分项及补重学期 | 分数段、学期均分、学分加权均分与绩点，分项不重复计入 |
| 考试安排 `exams` | 日期时间、校区、考场、座位、场次 | 近期安排和地点分布 |
| 个人课表 `timetable` | 学期、教学周、星期、节次、教师和教室 | 学期、星期、教学周筛选与排课条目分布 |
| 选课轮次 `enroll` | 轮次、学期、选课起止 | 学期分布和起止提醒 |
| 教务公告 `notices` | 标题、发布人、时间、类别及已取得正文 | 按类别统计，正文可在卡片内阅读 |
| 培养方案 `plan` | 课程模块、性质、学分、建议修读学期 | 课程构成与逐课明细 |
| 缓考记录 `delayed` | 课程、申请时间、审核结果 | 审核进度 |
| 社会考试 `social` | 考试项目、时间、报名状态 | 报名情况和考试安排 |
| 选课结果 `my_enrollment` | 课程、教学班、学期、选课状态 | 课程构成 |
| 学分进度 `credit_progress` | 模块、要求、已获及尚缺学分 | 仅有可配对的已获值和正要求值时计算完成率 |
| 等级成绩 `level_scores` | 考试项目、级别和成绩 | 等级原文与考试构成 |
| 补考安排 `makeup_exams` | 考试日期、时段、地点和座位 | 地点分布和近期安排 |
| 在校学籍 `profile` | 学院、专业、年级、学制、学籍状态及入学时间 | 仅投影允许的学籍字段 |
| 毕业审核 `graduation` | 审核项目、要求、结果 | 审核状态分布 |
| 重修记录 `retakes` | 课程、重修学期、成绩 | 修读情况 |
| 教材 `textbooks` | 书名、出版社、课程、领取状态 | 领取或选订分布 |
| 考勤 `attendance` | 课程、日期、考勤类型 | 状态分布 |
| 实践 `practice` | 项目、单位、成绩或状态 | 实践环节分布 |
| 学籍异动 `changes` | 类型、生效学期或日期、审核状态 | 异动类别 |
| 学分认定 `recognition` | 项目、认定学分及结果 | 审核进度 |
| 个人证书 `certificates` | 证书名称、级别、取得日期、发证单位 | 证书分布 |
| 评教状态 `evaluation` | 课程、评教时间、完成状态 | 评教进度，不执行评教 |
| 竞赛获奖 `competitions` | 竞赛、获奖等级 | 获奖分布 |
| 其他可识别个人栏目 `personal_*` | 校方可见的课程、考试、活动、学时等已识别字段 | 动态标题和独立原生明细 |
| 空教室 `rooms` | 校方明确对应日期及完整节次的空闲状态、教室和可选的校区、教学楼、容量 | 条件、查询时间、分布和教室明细 |

前八项按已有学生查询入口读取。后十五类个人栏目及动态栏目只从当前学生菜单明确列出的只读链接识别。`other` 表示查找这些栏目，已识别栏目可按编号单独刷新。采集端重新核实菜单，客户端不能指定地址、账号、操作或表单。附加表格只保留教务字段，跳过名单、隐藏内容、表单及操作列。无法识别时显示对应状态。公告列表缺少正文时，仅跟随该条校内公告声明的只读详情。

### 分栏刷新与显示

单查成功直达明细，多栏返回概览。每栏成功时间独立。`ready`、`partial` 的新明细整体替换该栏，明确 `empty` 清空旧记录与关联安排。失败、超时或未识别时保留本页同账号的原记录和时间，标记刷新失败。未请求的栏目和筛选条件保留。明确 `not_offered` 的栏目不再展示旧记录。退出或换号后清除内存，迟到响应失效。个人查询不打开原网页，认证和业务办理由用户单独发起，课表导入独立保留。

每栏 `readAt` 是 UTC 时间，行 `fields[{label,value}]` 按字段生成明细，`weeks` 是学校明示的教学周编号。`events` 保存该栏全部可识别的安排，合并后按学校当地时间（UTC+8）重排，排除取消、已过期的安排，取最近八条。只有日期的安排保留到当天结束。按学期切换时图表、指标和明细一起更新，星期、教学周和关键词只筛选明细。旧快照以 `fetchedAt`、`agenda` 和 `detail` 兼容读取。

空教室单独查询，不读取或推算教室课表。只接受本人菜单中的空闲查询及页面自己声明、同址的只读日期和节次条件，或页面已返回的匹配记录。缺字段、时段不符、相互矛盾或没有来源时不推算。条件回显匹配、明确完整且总数为零才显示零间。修改日期、节次或重新查询即清除上次教室，失败不复用。空闲不代表允许自习或预约。该适配器只通过合成样例，校方入口、真实字段和权限仍待验证。

学校提供逐课绩点和相应正学分时，成绩页同时给出已读记录的学分加权绩点，按学校返回的绩点加权并保留两位小数。

快照 `version=1`，含 UTC 时间 `fetchedAt` 与有序的 `sections`。每栏含 `id`、`title`、`state`、`note`、`summary`、`total`、`items` 和 `bars`。每条记录含 `title`、`detail`，原统计图仍含 `label`、`count`。学校未提供可比的全栏总数时 `total` 为 null。

扩展字段均可省略。顶层 `agenda` 项含 `sectionId/title/when/detail`。记录按实际数据补充 `term/highlight/weekday`，星期一至日用 1 至 7 表示。每栏 `views` 首项的空 `term` 表示全部学期，其他项使用记录对应的学期值。每个视图含 `metrics[{label,value}]` 与 `charts[{title,unit,max,points:[{label,value}]}]`。条形从零开始，长度按该图的 `max` 比例计算，标签保留数值和单位。旧快照在新客户端仍可查看概览、原有分布和明细。

| state | 客户端含义 |
| --- | --- |
| ready | 已读完可识别的记录 |
| empty | 校方明确返回空列表或无记录提示 |
| partial | 展示已读部分，可能有重复页、解析缺失、超时或达到上限 |
| official | 兼容旧结果，按暂时无法识别展示，不自动打开网页 |
| unavailable / expired | 接口暂不可用 / 学校登录状态已失效 |

分页列表每次请求 50 条，每栏最多 60 页、800 条。成绩、考试的来源页明确提供必选学期时，将默认查询与这些学期的结果合并，跨学期共用页数预算。学期筛选被忽略时保留已读明细并标记部分读取。采集阶段共用 100 秒预算。较长字段在 2,000 字符处加省略号。各栏独立保留已读明细。

`jw_query_start(p_pwd)` 从已验证的班级身份确定学号。数据库用采集服务公钥加密个人密码和随机回执。新版采集服务通过 `jw_query_claim_scoped()` 原子领取密文与查询范围，解密后用既有 SSO 链路登录学校，通过 `jw_query_finish` 携带回执写回查询结果。每个账号同时最多一个任务，每小时最多三次。只有任务本人能通过 `jw_query_status(p_id)` 读取结果。

待领取或运行中的任务十分钟后过期，已完成结果从写回起可读取十分钟。领取即清除数据库中的密码密文。过期内容在采集服务下次轮询时清除，一小时前的任务记录同时回收。客户端切换账号或离开页面即清除展示。已有课表导入仍由用户单独发起。

### 迁移、兼容和回退

获准发布后先核实[原任务迁移](../deploy/cloudbase/2026-12-10_jw_query.sql)，再执行[范围迁移](../deploy/cloudbase/2026-12-12_jw_selected.sql)。`jw_query_start_selected(p_pwd,p_sections,p_day,p_first,p_last)` 复用身份、限频、加密与回执。仅 `rooms` 接受日期和节次。日期为 ISO 日期，节次为 1 到 24 的整数，具体以学校支持为准。范围请求不退回查全。旧客户端继续使用 `jw_query_start`。

校园网采集运行时需同时包含 `jwxt.py`、`dashboard.py`、`dashboard_views.py` 和 `dashboard_rooms.py`。现有 `service-console/setup/build-runtime.ps1` 复制教务模块目录。检查新领取函数心跳及新旧任务后再启用客户端。未迁移的数据库只在新领取函数返回 404 时回退旧领取。旧采集端只能领取无范围请求。回退前先停用范围请求，处理完在途任务，保留兼容迁移和原查全。新采集端超过三分钟未续心跳时，按需请求返回 `worker`。

[采集器与字段用例](tests/test_dashboard.py) · [临时 PostgreSQL 用例](../deploy/tests/jw_query_sql.py) · [浏览器交互用例](../tools/tests/v2_jw_check.py)
