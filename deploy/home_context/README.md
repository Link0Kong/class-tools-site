# 工作台顶部卡片内容服务

`home_context_app.py` 提供 Android 与鸿蒙工作台使用的天气和公开文案。任务 AI 服务现有路由和请求方式沿用原有契约。

## 本地联调

从工作区根目录启动本机 HTTP 服务。`--state-dir` 指向存放本地文案批次的目录。可先使用空目录验收离线降级。

```powershell
python -B web/deploy/home_context_app.py serve --state-dir android-class-tools/artifacts/home-context/published-review --regions android-class-tools/app/src/main/assets/home_regions.tsv --rotation-defaults web/deploy/home_context/rotation_defaults.json
adb -s <emulator> reverse tcp:8097 tcp:8097
```

调试包使用 Gradle 属性 `ct.homeContextBaseUrl=http://127.0.0.1:8097`。Android 正式包和鸿蒙默认访问 `https://tool.furina.fun`。Android 可用同一 Gradle 属性覆盖地址。

天气服务从 `CT_QWEATHER_API_HOST` 读取和风分配的主机名，密钥由系统凭据 `qweather-api-key` 或本机进程环境 `CT_QWEATHER_API_KEY` 提供。文案生成使用系统凭据 `deepseek-api-key` 或 `DEEPSEEK_API_KEY`。已有任务 AI 的 systemd 凭据可按同一方式装载。运行时只记录批次成功、已有当日尝试或失败。用已配置的凭据执行一次本地生成：

```powershell
python -B web/deploy/home_context_app.py generate --state-dir android-class-tools/artifacts/home-context/published-review
```

定时任务按北京时间整点和半点刷新新闻，每天首次运行尝试生成当日趣味文案。检索文案不可用时，定时任务会限频尝试生成并审核原创短句。AI 只接收公开素材、情境标签和待审核短句。当天生成的原稿、对它的编辑及生成标记在次日零点的定时任务中清除，接口在跨日后立即停止返回旧 AI 文案。

## 卡片热更

Android 与鸿蒙使用 `GET /home-context/content/v1?view=channel`。服务端默认半小时换批。客户端仅在下拉刷新或重新进入首页时选句，停留首页时保持当前主句。从符合英语开关和本地情境条件的全部主句中随机选取。未展示过的主句优先，候选用完后从最早展示的主句开始复用。同一主句跨类型共用一个去重标识。新批次原子替换同一份缓存，历史只存去重标识和展示时间。

服务端默认配置位于 [card_channel.json](card_channel.json)。`periodMinutes` 控制换批，`pollSeconds` 控制有效批次的请求间隔，`show` 控制显示区块，`groups` 管理类型，`contexts` 管理情境匹配。类型权重为 0 时停播，正值允许加入设备的随机候选。可增加符合当前渲染协议的类型，控制台会读取新增类型。天气、日出日落、时段、当天课表和当前课次由设备提供本地匹配依据。

用 `hiddenCredits` 隐藏指定的来源小字，默认隐藏「班级工具站」。编辑完整配置后，在 web 仓发布到 ECS。命令校验并回读新配置，出现错误时恢复上一份。修改配置无需重新构建客户端或重启服务。

~~~powershell
python -B deploy/ecs_home_context.py --card-channel deploy/home_context/card_channel.json
~~~

文案包括英语句子、英语名言、中文诗词、中文趣味、互动语句和近期新闻。英语主句下方显示中文译文，诗词标注作者和篇名。人工文案与新闻显示来源，有链接时可打开原文。新闻使用中国科学院科研动态及国家统计局、NASA 订阅的近三日原始标题。卡片使用最多 36 字的简明中文标题，可打开原始报道。AI 文案审核通过后进入轮播。字号由 `englishTypography` 独立控制，支持 `large` 和 `extraLarge`。

修改字号只更新 ECS 状态目录中的 `presentation.json`，每日文案生成保留此文件，无需重新打包、重启服务或重新配置客户端。在 web 仓运行以下命令切到更大字号，切回时将最后一个参数改为 `large`。命令回读正式 HTTPS 接口，回读失败时恢复原文件。

~~~powershell
python -B deploy/ecs_home_context.py --english-typography extraLarge
~~~

## 接口和部署模板

电脑服务控制台通过 `GET /home-context/content/v1?view=library` 读取完整有效句库，逐条显示内容批次和当前设备投放状态。投放状态以同一份服务端频道为准。添加、编辑、删除经 ECS 云助手执行，沿用现有 ECS 运维权限。保存时校验读取版本。新闻编辑仅在原新闻仍有效时生效。无查询参数的原有接口保留兼容返回。

- 频道响应包含 `generatedAt`、`expiresAt` 和 `card`。`card.items` 包含去重标识、类型、文本、出处以及匹配条件。原有 `view=period` 和管理接口继续提供兼容响应。
- `GET /home-context/weather/v1?region=minhou` 读取指定地区的和风实时天气。地区 ID 使用 Android 内置地名表，`minhou` 固定查询北纬 26.15°、东经 119.15°。响应包含地区、有效时间、现象、温度、可用日出日落与归因。来源缺失或失效返回 503。
- ECS 服务监听 127.0.0.1:8097。Caddy 仅转发这两条只读路径。systemd 按北京时间整点和半点触发 `class-tools-home-context-daily.service`。`qweather-api-key` 由服务器的系统凭据目录提供，天气未配置时继续提供有效文案。

在 web 仓执行 `python -B deploy/ecs_home_context.py --check-bundle` 核对部署包。经授权启用或更新时运行 `python -B deploy/ecs_home_context.py`。可以用 `--reviewed-batch` 上传仍有效的复核批次作为首批内容。脚本复用 ECS 云助手和现有服务端凭据，备份同源路由和涉及的文件，校验配置及 HTTPS 后再启用定时任务。失败时恢复备份。

[DeepSeek 搜索与读取](https://api-docs.deepseek.com/guides/search/) · [DeepSeek 内容审核](https://api-docs.deepseek.com/guides/safety/) · [和风实时天气](https://dev.qweather.com/docs/api/weather/weather-current/) · [国家统计局 RSS](https://www.stats.gov.cn/wzgl/rss/) · [NASA RSS](https://www.nasa.gov/rss-feeds/)
