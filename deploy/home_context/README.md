# 工作台顶部卡片内容服务

Android 与鸿蒙使用 `GET /home-context/content/v1?view=channel`。服务端默认每半小时投放一批文案，以福州市闽侯县的天气实况、北京时间和可用的日出日落为依据。每批至少 30 条，按 1:2:2:3:1:1 发布英语句子、英语名言、中文诗词、中文趣味文案、互动提问和热点新闻。中文趣味与互动由模型生成或采集原文。英文与诗词直接采集原文，带作者及出处。地区名只用于查天气，进入模型的上下文仅含天气和时间事实。主句和新闻标题中的地区名命中闽侯时不投放。

定时器每两分钟检查批次，通常在换批前八分钟内开始准备下一批。准备时用新时段的时间和届时仍有效的天气实况，审核后只对数量欠缺的中文类型追加生成并复审。准备好的整批文案在新时段开始时上线。天气查询失败时，已有且有效的观测仍可用，一分钟后可重新查询。生成失败或缺少有效天气时等待下一次检查。

新闻只收录经原始来源确认在本批有效时段内发布的文章，并按 ID 避免同一天跨批次重复投放。采用最多 36 字的中文原始标题，附原文链接。英文句子从公开作品中选取原句并注明出处。新闻与英文正文不经过模型生成或改写。新闻不足 3 条时，其余五类按原比例投放 36 条文案，再加入实际可用的新新闻。服务端在本批时段内检查新增新闻，集齐 3 条后以指定比例投放 30 条。无法确认发布时间的来源不进入频道。

设备只接受标明 `server-batch-v2` 的有效批次，从当次候选中随机选句并优先展示近期未看过的主句。重新打开应用、在工作台下拉或达到十分钟刻度时换句。句子随所属批次到期，服务器换批与默认十分钟刷新刻度对齐。设备天气地区只影响实时天气栏，文案的天气和时间由服务端决定。

## 本地联调

在工作区启动 API，指定单独的测试状态目录。

```powershell
python -B web/deploy/home_context_app.py serve --state-dir releases/home-context-test --regions android-class-tools/app/src/main/assets/home_regions.tsv
```

Android 调试包可以使用 Gradle 属性 `ct.homeContextBaseUrl=http://127.0.0.1:8097`，模拟器通过 `adb reverse tcp:8097 tcp:8097` 访问。正式客户端使用 `https://tool.furina.fun`。天气 API 从 `CT_QWEATHER_API_HOST` 读取服务主机，密钥由系统凭据 `qweather-api-key` 或进程环境 `CT_QWEATHER_API_KEY` 提供。生成任务使用 `deepseek-api-key` 或 `DEEPSEEK_API_KEY`，通过环回接口读取闽侯天气。可以在 API 启动后触发一次生成。

```powershell
python -B web/deploy/home_context_app.py generate --state-dir releases/home-context-test
```

## 投放管理与部署

管理站通过 `view=library` 查看当前批次的主句、投放状态、天气实况和投放时段。接口提供 `batchContext`、当前批次名称和就绪状态；`view=period` 及无查询参数的旧入口兼容返回本批已投放条目。

服务端配置位于 [card_channel.json](card_channel.json)。`periodMinutes` 设置投放时段，`pollSeconds` 设置设备限频，`show` 管理显示区块，`groups` 控制展示字号，批次比例由服务端投放契约统一决定。管理配置或单独调整英语字号可使用以下命令。

```powershell
python -B deploy/ecs_home_context.py --card-channel deploy/home_context/card_channel.json
python -B deploy/ecs_home_context.py --english-typography extraLarge
```

在 web 仓执行 `python -B deploy/ecs_home_context.py --check-bundle` 检查部署包，再按授权运行 `python -B deploy/ecs_home_context.py`。安装流程备份现有服务、核对正式接口并触发首次生成。运行日志使用 `journalctl -u class-tools-home-context-daily.service` 查看。回读 `view=channel` 和 `view=library` 时核对批次版本相同、天气区域为 `minhou`、条目时间属于当前投放窗口。

[DeepSeek JSON 输出](https://api-docs.deepseek.com/guides/json_mode/) · [和风实时天气](https://dev.qweather.com/docs/api/weather/weather-current/) · [国家统计局 RSS](https://www.stats.gov.cn/wzgl/rss/) · [Standard Ebooks《瓦尔登湖》](https://standardebooks.org/ebooks/henry-david-thoreau/walden)
