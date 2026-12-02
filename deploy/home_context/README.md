# 工作台顶部卡片内容服务

Android vc200、beta113 vc199 及鸿蒙 1.0.9（1000030、1000031）通过 `GET /home-context/content/v1?view=channel` 读取 `server-batch-v2`。正文、译文、来源、来源链接对应 `text`、`caption`、`credit`、`url`。部署后客户端按原有缓存和拉取逻辑获得新内容。共享文案不推断地理位置、天气或个人状态。

## 编辑

- [逐条审核目录](../home_context_catalog.jsonl)保存原文、版次、定位、出处、署名、引用依据、审核日期、语义及编辑意见。[组批参数](../home_context_editorial.py)决定每窗结构。中文非诗摘句及译句走 `FUN`，来源显示作品或作者。原创趣味与互动明确署为 AI 辅助创作。中文译句在目录记录原文与自译说明，不受英语偏好过滤。
- 英语词数按英文字母词及数字计数，词内撇号并入同一词，连字符两侧分别计数。正文、译文的编辑长度按 Unicode 码点计量，包含空格和标点。协议另外检查 UTF-16、控制字符、HTTPS 及 64 KiB 响应上限。两类英语均要求完整译文和出处。
- 相同规范化正文保留稳定 `card-` ID。修正译文、题材、来源或审核状态会更新策略修订。撤回时在目录把 status 改为 withdrawn，保留投放历史，在新策略的下一次成功响应生效。翻译或改写可使用相同语义键，原文与译文也参与跨类去重。宽泛题材用于控制集中度。字面阈值与已知模板只作辅助。
- 新闻使用核对过的原稿标题、首次发布时间和来源。批次到期时新闻仍需满足 24 小时约束。一次抓取失败保留既有快照，晚到或不合格的新闻不会补齐名额。新闻事件去重记录保留七天，同源链接、明显相似标题和已有事件规则参与去重。

unverified（待核实）、pending（待审）、approved（审核通过待投）、live（正式投放）、paused（暂停）和 withdrawn（撤回）共用同一目录。只有 live 参与组批。复用 meaning 键标识不同语言、位置或措辞下的同义表达；不同含义可以共用 topic。在两条等价记录上同时标 live 会使目录检查失败。确需恢复已撤回正文时，先核对原作与使用依据，更新 review、reviewDate、status 并设置唯一的 restoreReview 事件号；同号只消费一次，回滚到旧目录不能再次恢复。

## 投放与缓存

- 协议批次仍以现有配置为准，默认 30 分钟。内容按北京时间 2 小时一窗，12 窗/日。每窗目标 22 条常青，其中 18 条中文、4 条英语，另容纳最多 2 条合格新闻。先取 10 条作品、5 条诗词、4 条英语、2 条原创、1 条提问；中英交替先选，以免同一作品的译句长期挤掉原文。常青候选按子类型分配，有缺额时使用同一审核目录中的剩余合格条目。没有可选项时保留缺口。新闻每协议批次独立筛选。自定义协议刻度若跨内容窗口边界，在边界提前结束。
- 常青原句与可识别的同义表达从实际窗结束开始冷却 24 小时。七天记录用于优先选未供应或历史最早的候选。同一窗的续批重新验证策略、目录和新闻时限，常青成员保持稳定；来源修订和撤回可触发重组。批次和冷却记录使用同一把跨进程锁，并原子写入 `editorial_rotation.json`。状态保存可用过的正文、译文和语义键版本。已供应正文撤回后保留身份指纹，防止回退目录时重新投放。它记录公网供给，客户端阅读历史仍保存在本机。
- 生成任务只准备新闻及既有天气上下文。首个实际内容请求提交可供给批次；隔离预演和失败写入不会登记。升级时，schema 8 的四小时窗口按旧刻度还原起点，沿用真实结束时间、已投放内容及撤回指纹；活动旧窗到期后再切入两小时。更早的 schema 7 最多从原线上 `minhou_batch.json` 导入最后一批，`minhou_prepared.json` 不参与迁移。状态损坏返回 503 并保留损坏文件以供恢复。管理视图的 cardDeployment.supply 给出本窗区间、调度及审核版本、实际分布、有效目录、正在冷却数量、缺口和降级状态。nextEligibleChinese / English 表示排除身份冷却后的人数，nextProjected 再应用相似度和集中度限制；nextCapacityRisk 表示下一窗预计不能满额。ready 沿用原有含义。
- `view=library` 保留管理视图和投放状态。无查询参数和 `view=period` 保持 `rotation` 及 `ai-`、`manual-`、`news-` ID。更早只消费顶层 `entries` 且使用来源白名单的版本（如鸿蒙 v1.0.21、1000023）继续按其原有客户端逻辑回退。Android OkHttp 收到原有的两个英语类别。其他请求的频道把两类英语都投影为 ENGLISH_SENTENCE，以便只识别一种英语过滤规则的鸿蒙 1000030 也能关闭全部英语。period 与 library 条目的原始类别保留。
- API 及 Caddy 使用 `Cache-Control: no-store`，设备使用原有成功响应缓存及读取节奏。新闻和天气上游离线时，常青仍按审核目录与冷却规则供给。服务端可减少跨窗口重合。个人在同窗口内读完候选后，旧端仍可能按其已读策略重复。

## 联调、部署与回滚

在 web 仓运行以下命令。联调用独立状态目录。

```powershell
python -m pytest deploy/tests/test_home_context.py -q
python -B deploy/home_context_app.py serve --state-dir ../releases/home-context-test --card-policy deploy/home_context/card_channel.json
python -B deploy/ecs_home_context.py --content-only --check-bundle
python -B deploy/ecs_home_context.py --content-only
```

正式 ECS 操作须由控制端版本管理对锁定快照独立授权。上列最后一条是安装器的内容专用参数；日常开发入口受发布门禁约束。安装器先以隔离状态回放四个视图，备份到 `/var/www/tool_backup/home-context-editorial.*`，更新内容源码及生成 unit，恢复线上原定时器，并经 Caddy 回读四个视图。核对 `Cache-Control`、两项修订、正文、译文、链接、字节数，并在下一次内容窗口边界回读候选。天气服务配置、代理路由、认证和定时频率沿用线上现状。用 `journalctl -u class-tools-home-context-daily.service` 和 `systemctl list-timers class-tools-home-context-daily.timer` 查实际刷新状态。

回退编辑策略时，保留当前组批器和投放状态，从上一版挑出需要恢复且仍通过审核的目录条目，排除已撤回内容，以新的审核版本重走内容部署。新策略生效后从当前时刻组批；保留 `editorial_rotation.json`，可用备份恢复发生损坏的状态。不要用备份响应修改时间再投放。自动安装出错且投放状态已变化时保留当前代码和历史，由维护者修复后重新回读；历史未变化时才恢复原程序。旧版没有读取新冷却记录的能力，恢复整套旧程序会失去约束。
