# 班级工具站 · 通知整合管线（Briefdesk）

本目录负责把已配置来源的班级通知整理为通知卡，供各端读取。

- `build_notice_board.py`：生成通知页 iframe 模板（由 `web/tools/build_notice_embed.py` 嵌入 `tools/index.html`）。
- `notice_course_link.py`：通知 × 课表联动（2026-11-23）——「课程 + 课前动作」类通知
  （如「思政三组 11-23 提前到教室拷演讲内容」）按 `tools/tt.json` 锚到该课上课时间，
  截止动作写成「思政课前」（数据随云端下发三端，无需改模板）；单测 `tests/test_course_link.py`。
- `render_html.py` / `_check_*.py`：模板渲染与校验脚本。
- `tests/`：通知展示、归一化、线程质量测试。
- `班级通知整合方案.md` / `.html`：方案与示例页。

## 时间、更正和重试

- 报名开放与报名截止分别取自原文。报名时段支持全角冒号、不换行连字符等写法。仅写“额满即止”时，不推断当日 23:59 截止。活动开始后仍有报名或提交动作时，自动归档时间不得早于有效截止。保留独立报名窗口和人工更正。
- 同一来源的完整通知已包含更正内容时，标题、报名开始、活动时间及原文日期和数量一致的高相似单条转发可并回完整卡，保留原消息、附件和完整卡 ID。存在不同场次、冲突截止或人工指定的卡片时保留独立条目。
- 采集程序只在分类返回有效结果后记为已处理。失败批次在原采集窗口内退避重试，补充消息按发送时间寻找主卡。补充、人工补丁与附件可用状态变化均会触发重建，单纯更新附件尝试时间不会触发。通知同步未确认时，重新核对最新快照和云端差异后再同步。

采集源码位于工作区的 `briefdesk/scripts/`。安装后采集脚本位于 `services/collector/scripts/`，本目录位于 `tools/web/briefdesk/`。运行数据与源码分开，具体路径见[运行面布局](../../docs/desktop-layout-and-update.md)。

主站仓库：GitHub `Link0Kong/class-tools-site` / Gitee `ko_Link/class-tools-site`。

## 班级通知与推送协议 V2

入口为 [数据库迁移](../deploy/cloudbase/2026-12-12_notice_v2.sql)、[调度适配](notice_v2_worker.py) 和 [五端共用的网页管理界面](../tools/src/app.js)。微信管理界面由小程序分包 pages/ntv2 实现。应用版本更新走自己的渠道。

### 数据契约

接口沿用班级登录会话，调用均为 POST。所有业务时间戳采用 Unix 毫秒，编辑器显示北京时间。推送、分享链接和内存缓存均不能代表当前权限。

| RPC | 行为 |
| --- | --- |
| notice_v2_signature | 只查 id、ts、hidden、edited_at。附件延迟加载不改变签名。 |
| notice_v2_rows | 空参数读取轻量列表，p_id 指定完整通知行号后取详情。原生端可传本机已绑定的 p_device，服务端核验该账号的设备登记后返回 serverPush 标记。设备标识不得写入日志。 |
| notice_v2 | 参数 p 是命令对象。list 返回 notices、actions、aliases、admin、now。详情、统计、导出分别用 details、stats、export 读取，禁止共用权限。 |
| notice_v2_patch | 原有编辑、隐藏入口专用，传 p_id、patch 和可选的 expected 上次 edited_at。业务正文应通过 editNotice 编辑。 |
| notice_v2_sync、notice_v2_work | 采集同步和消息处理，仅绑定的管理员服务身份可执行。probe 可查询是否就绪。 |

通知 version 固定为 2，noticeId 沿用完整行号。revision 表示修订，payload 保留原有排序、时间、来源和附件元数据。blocks 顺序表示内容顺序，每个模块含 id、type、version、text，可选 url、fallbackText、sourceIndex、lazy。首版类型包括 text、image、table、file、time、location、contact、link、task。表格按换行分行、竖线分列。外链只接受 HTTPS。自动通知使用 sourceIndex 对应原条目，下载时按原编号取详情。未知展示模块使用替代文字，未知交互、题型或更高版本交给新版网页，缺失必填项不能提交。保留未知可选字段，破坏兼容的模块单独升级 version。

每条通知可关联多个 interactionId。报名 signup、回执 receipt、表单 form、外部办理 external 独立存储。活动 spec 包含 fields、slots、可选 opens、url 和 occurrence。每个场次使用稳定 id、label 和 limit。问题含 id、label、type、required 和可选 options，题型为 text、number、choice、date。提交携带 answer.fields 及可选 answer.slot。提交状态有 submitted、withdrawn、self、verified。个人已处理标记不参与判定。发布时可以同时附一项活动，后续可继续添加。

- publish、attach、editNotice、hide、correct、relink、grant、verify 限管理员。核实外部提交还要有明细权限。创建者在管理员任内默认有四权，其余成员按活动授予 manage、details、stats、export，保存时从座号解析为成员身份。普通协管只可 configure、pause，不能修改授权。
- 写命令使用唯一 requestId，同一次重试复用。配置变更带 revision，提交和撤回另带 mineRevision，首次为 0。重复请求不重复占位。服务器持有活动行锁后校验时间、资格、版本和名额。失败返回 ok=false 及 reason。刷新后再决定是否提交。
- 参与要求按活动计算。管理员更正优先，自动判断仅用现有本地模型。required、targeted 且本人命中才允许催办，optional 和 unknown 均不催办。外部链接打开不计完成。发布、开放、重要变化、暂停和临期分别生成事件。发送前重新核验会话、参加范围、提交和退役状态。临期默认提前一小时，短活动取剩余时间中点，最后一分钟不再安排。设备租约三分钟，最多四次领取，重复投递复用厂商编号。厂商接受与实际展示、点击分开验收。
- 采集只在完整快照校验通过后归档。crossMerges 中同一链接或原文完全一致、唯一且终点仍存在时可自动重挂。相似标题、循环或冲突先暂停。管理员通过 relink 确认新关联。原参与范围、授权、期次和提交保持独立，旧链接经 aliases 解析。个人隐藏仅影响本机展示。

### 上线顺序与退役

1. 先在隔离数据库验证迁移和回滚备份。正式环境需已有班级身份、分组、通知轻量列表、推送登记及 RLS。迁移可重跑，不会写入正式时间。旧客户仍走 class_notices_meta 和原表，过渡期附网页办理入口。
2. 经发布确认后，按现有运行面安装网页、采集任务和五端。运行面需同时包含 web/briefdesk/notice_v2_worker.py、build_notice_board.py，以及工作区 briefdesk/scripts/sync_notices_cloud.py 和 push_tick_all.py 两处入口。现有构建流程复制这两个源码目录并重写安装路径。仅同步网页仓不会更新本机任务。扫描和发布沿用已有服务账号、快照校验及定时任务，无新增常驻服务。
3. 由数据库运维身份将 private.n2_channel 唯一行的 worker_sid 绑定至现有采集管理员，先核验两个 probe 的 ready，随后把 dispatch_at 设为实际接管时刻。此开关只切换调度归属。确认旧厂商任务没有另行并发调度。Android 和 HarmonyOS 新版登记 app_version 以 +n2 结尾。设备正常绑定后，由服务器负责新通知，旧的本地活动催办不再对交互重复触发。
4. **仅在网页、微信小程序、Android、HarmonyOS、Windows 新版均已对用户可用且获确认后**，将 starts_at 从空值一次性写入实际可用时间。按北京时间增加一个自然月，在边界自动停用 V1 列表和原表读取，旧设备停止接收业务推送。提前安装和调度不计入。核验 notice_v1_available、旧列表、直接读取、签名和详情，保留已发布记录和权限。
5. 若调度异常，先停现有推送任务并检查未确认租约。退役前如确需回退旧调度，核对旧任务水位、明确不会补发后再清空 dispatch_at。退役后保持 V1 关闭，优先修复 V2。不得删除活动、修改历史提交或重置 starts_at。网页办理地址使用 https://tool.furina.fun/?ntv2= 后接活动编号，地址中禁止携带会话。Windows 复用系统浏览器，Android 可使用浏览器导出，网页端另行验证身份。

### 离线验收

从工作区执行 `node web/deploy/tests/notice_v2.cjs`，依赖 @electric-sql/pglite，或通过 N2_PGLITE 指向已有模块。设置 N2_BROWSER=1、N2_PLAYWRIGHT 和 N2_EDGE 可附加浏览器模拟登录和跨端回执测试。另运行 `python -B web/briefdesk/tests/test_notice_v2_worker.py` 和 `node mp-class-tools/tests/notice_v2_test.js`。均使用虚构数据。真机送达、厂商回执、设备切号、签名后的文件导出与实际模型准确率需要在获准的验收环境另测。
