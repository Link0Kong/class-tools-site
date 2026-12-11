# 网页远程控制接入契约 v1

> **2026-12-11 全端下线**：网页「全部工具 → 远程控制」入口已移除，Windows 导航与页面搜索入口已移除，共享服务 `/drop/remote/*` 默认返回 410（仅显式 `DROP_REMOTE_ENABLED=1` 恢复，health 的 `remote_window_protocol` 为 0）。页面、实现与 `remote-*` 资源保留；恢复入口后按下列协议重新验收。

入口为「全部工具 → 远程控制」，工具键为 remote，地址片段为 #tab=remote。宿主负责班级登录、主题、导航和账号切换。工作台只有在已登录且用户打开工具后才加载。

## Windows 与网页入口

Windows 客户端的「远程控制」提供「控制其他电脑」与「共享本机窗口」。共享方选定一个正在运行的应用窗口，可勾选允许同账号设备申请操控。每个访问请求都在 Windows 端显示「批准」和「拒绝」。已获准查看的会话升级为操控时再次确认。网页沿用「全部工具 → 远程控制」，Windows 控制端使用原生 WinUI 画面与输入区。

需要同时处理文件时，在共享方点击「关联本机文件夹」，在同机浏览器打开文件共享页并填入五分钟有效的一次性关联码，再选择目录或文件、确认写入权限。这台电脑在清单中只出现一次，右栏可独立浏览或下载。Windows 控制端可点击「打开此电脑的文件」用系统浏览器打开该目录，原生窗口会话继续运行。文件共享网页与 Windows 共享页均需保持打开。工具站临时云空间另有独立入口。

## 浏览器共享电脑

网页内置「共享这台电脑」。在电脑浏览器登录班级账号，展开共享设置，选择目录或指定文件并点击「开始共享」。另一台设备登录同一账号，在「我的电脑」选择设备。清单旁的「状态」直接读取最近采样。打开文件面板才建立文件通道，点击「开启预览」才向电脑端申请画面。

网页共享设备列明来源。共享目录默认只读；电脑端可勾选「允许向所选文件夹上传」并授予写权限。仅选择文件时只开放被选文件下载。发送前显示目标目录，电脑端确认写入后呈现成功。选择「临时云空间」进入原有的三天文件传输工具。

电脑端可单独开放屏幕请求。每个请求均可拒绝，同意时由电脑端选择一个屏幕、窗口或标签页。观看者只有预览权限。电脑端可单独结束预览，正在传输的文件继续使用原文件通道。停止全部共享或离开工具会关闭连接并释放句柄。浏览器共享是当次主动授权，电脑休眠或关页后需重新开启。

「体验演示设备」仍提供带标记的本地交互文档、模拟硬件和双显示器，供体验系统键鼠输入等原生适配能力。

站点可在第一次打开工作台前提供原生设备引擎，覆盖内置网页共享适配器。原生设备引擎提供同步工厂 window.ClassToolsRemoteEngineV1.create({headers})。调用 headers() 可取得当次已登录账号的 X-Device-Id 请求头，账号失效后返回空对象。引擎在本人设备服务的同源请求中使用这个头。每个实例属于一个登录会话，dispose 时释放它的订阅、连接和未提交资源。

## 网页共享协议

电脑与访问端通过既有 drop 进程的同源 `POST /drop/remote/{action}` 交换 WebRTC 连接描述。每次请求沿用班级鉴权的 `X-Device-Id`。服务端从鉴权结果取得账号，只返回该账号的共享记录。电脑心跳和访问端协商使用独立的随机凭据，私有凭据只出现在请求体和响应体。设备清单包含 `source: "browser"`。服务仅在内存中保存共享记录和协商信息。

| 操作 | 请求与结果 |
| --- | --- |
| `register`、`list` | 电脑提供 name、system、network 及 files、write、screen 三个布尔值。返回电脑 id、管理 key。list 返回当前账号的 devices。 |
| `status`、`poll`、`stop` | status 按 device 读取带 sampledAt 的采样。电脑用 device、key、network 心跳并领取 offers。stop 撤回整台电脑的共享。心跳超出 90 秒标记离线，保留最近采样至六小时，过期后移除。 |
| `ice`、`offer` | 两端可按 device 获取站点选择的 ICE 配置。访问端提交 device、kind（files 或 screen）和 sdp，返回 peer 和该请求专属的 key。 |
| `answer`、`receive`、`close` | 电脑以管理 key、device、peer 提交应答 sdp 或 deny。访问端凭自己的 key、device、peer 读取接受、拒绝或等待结果，结束后回收。未完成的请求最长 90 秒。 |

站点可配置 `DROP_REMOTE_STUN_URL`、`DROP_REMOTE_TURN_URL`、`DROP_REMOTE_TURN_SECRET`。服务按需签发一小时有效的 TURN REST 凭据。未配置时使用浏览器收集的本地候选。跨网络需要可用的 ICE 路径，直连或穿透失败时界面提示检查网络和中继。文件与视频在各自的 WebRTC 连接中流动，中继启用时存储目的地仍为所选电脑。后端重启后需在电脑端重新共享。

文件通道使用不透明目录、文件和任务 ID，主机在授权根内重新解析句柄。单文件上限 64 MiB，同时接收上限 128 MiB，单目录最多 4096 项。上传以 11 KiB 分片并按最多六片一组发送，接收端确认偏移，收齐后检查同名冲突并提交写入，取消会释放缓存。暂停后可在两端标签页和同一文件连接内续传。恢复上传先查询接收端确认位置，下载验证源文件大小和修改时间。彻底断线或刷新后重新发起。网页主机按实际可用信息报告平台、最近在线及网络估计，CPU、内存、磁盘余量和 Windows 具体构建号留给能读取这些数据的原生被控端。

## Windows 窗口协议 v1

共享登记源为 `windows-window`。Windows 端先查询经班级鉴权的 `POST /drop/remote/capabilities`，要求 `windowVersion == 1`，随后才登记。公开健康端点 `GET /drop/__health` 返回 `remote_window_protocol: 1` 供上线探针读取。所有画面及输入接口使用同源 HTTPS、账号鉴权、设备标识和角色相符的随机凭据。内存中至多保留每个会话的最新 JPEG 和待确认输入，诊断日志不记录正文。本版本的窗口中继可读取传输内容。

| 操作 | 请求方及生效条件 |
| --- | --- |
| `register`、`poll`、`status` | Windows 登记设备名称、系统、屏幕及操控许可。约每 5 秒调取 CPU、物理内存、系统盘可用空间和活动网络类型，逐项上报可用字段。服务的采样时间只在收到新样本时更新。查看状态无需打开窗口会话。 |
| `folder-code`、`register` | Windows 凭自己的设备管理密钥申请一次性关联码，同账号的本机浏览器在选择目录或文件后用该码登记。目录读取、上传和下载继续使用既有 WebRTC 文件通道。关联码使用一次失效，重取使旧码失效。 |
| `window/open`、`window/watch` | 网页或 Windows 申请 view 或 control，获得本次阅览凭据。被控方批准后才捕获所选窗口。watch 按帧序号读取变化的画面及几何版本。 |
| `window/decide`、`window/mode` | 只有持设备管理密钥的共享端能批准当前一次性请求。查看升级须再次许可，拒绝升级保留原预览。降为查看会撤销待处理输入。 |
| `window/input`、`window/pump` | 授权操控后发送归一化坐标、中文提交文本和窗口编辑键。每批最多 32 个事件，序号去重，窗口尺寸改变后清队列。主机确认已执行的事件。待发输入滞留超过 2 秒时只交付释放动作。 |
| `window/end`、`window/end-host`、`stop` | 任一方可结束本次窗口会话。结束本次连接保留独立文件任务。停止整台 Windows 共享会撤回关联目录，网页文件主机在心跳时关闭其连接。仅停止文件共享时仍可继续操作窗口。 |

同一窗口同时允许一个访问者，全服务最多 32 个窗口会话。等待初次授权上限 55 秒，已连接任一方失去心跳超过 12 秒后回收。Windows 端通过窗口客户区和当前 DPI 上下文换算归一化坐标，只对所选窗口所属进程的客户区控件发送输入。画面按比例缩小至最多 1440 × 1080，单帧最多 256 KiB。可用操作含鼠标、滚轮、文本、导航键和标准编辑控件的 Ctrl+A/C/X/V/Z。关闭、最小化、锁屏、不能提供画面的窗口或安全桌面会结束共享。原生路径按窗口工作，没有远端双屏选择或系统全局组合键。

## 绑定与授权

鉴权拒绝的错误在 error.status 提供 401 或 403，失权时清除对应状态。设备清单暂时读不到时保留独立传输和桌面通道，各通道继续核对自己的授权。

引擎服务通过班级会话识别账号，按绑定关系和当前授权返回设备。每次打开目录、读写数据、申请或操作桌面都会在服务端和被控端核对授权，设备 ID、文件 ID 和浏览器传入的目标信息均不能代替授权。授权撤回后，服务端主动终止相关能力，并推送新的设备清单。目录由被控端解析为授权根中的实际对象，解析链接、重解析点和目录变更后仍须落在允许范围内。

| 能力 | 生产者及网页用法 |
| --- | --- |
| 设备清单 | listDevices() 返回 Promise<Device[]>。subscribeDevices(listener) 可选，回调提供完整清单，返回取消订阅函数。工作台在可见时每 15 秒核对一次清单，用户也可刷新。 |
| 状态 | status.read 允许展示系统版本、最近在线时间和采样。getStatus(deviceId) 返回 Promise<Sample>。离线时可以提供最后一次采样。 |
| 屏幕 | screen.view 允许 openDesktop。选设备、浏览文件和读取状态都不会请求桌面会话。 |
| 输入 | input.send 与 screen.view 同时具备，设备在线且用户点击「开始操控」后才能发送。仅查看设备也可使用放大和平移。 |
| 目录 | files.list 允许 listDirectory(deviceId, directoryId)。null 表示默认授权根，ID 为设备内的不透明标识。 |
| 文件 | files.read 允许下载指定文件。files.write 允许上传到指定授权目录。只写设备可在 Device.uploadTarget 提供 {id, path} 作为收件目录。 |
| 授权变更 | 被移除的设备、已撤销的文件权限与注销操作会释放对应任务或会话。等待授权和离线设备保留状态标记。 |

Device 包含 id、accountSid、name、availability、permissions。availability 的值为 online、offline、pending。accountSid 是本次许可的账号，由服务端绑定关系产生，网页还会与当前身份核对。system、lastSeen、monitors、uploadTarget 按授权提供。系统名称和网络描述使用展示文本。时间戳以 Unix 毫秒表示。

Sample 使用 sampledAt，按采样能力可选提供 cpuPercent、memoryUsedBytes、memoryTotalBytes、diskFreeBytes、network。缺少的指标省略，0 是有效读数。账号切换时清除内存样本。采样的新鲜度以采样时间和设备在线状态呈现。

## 授权目录与传输任务

listDirectory 返回 {id, path, breadcrumbs, entries}。breadcrumbs 按授权根到当前目录的顺序提供 {id, name}。entry 提供 {id, name, kind, size}，kind 为 directory 或 file，size 单位为字节。path 只用于发送前确认与任务记录。切换目录后，已确认任务仍使用原来的 directoryId。

| 方法 | 参数与结果 |
| --- | --- |
| beginTransfer(request) | 异步创建任务。request 含 deviceId、directoryId、direction、name、size、requestId、signal。upload 附浏览器 File，download 附 entryId。返回 {id, size, offset, resumable}。 |
| runTransfer(id, {signal, onProgress, onCommitting}) | 执行或继续同一任务。onProgress(acknowledgedBytes, totalBytes) 表示已确认字节。onCommitting 可标记已进入最终写入，界面等待回执。上传成功时目标目录已完成提交。下载返回 {blob}，或在引擎已完成用户许可的本地写入时返回 {saved:true}。 |
| cancelTransfer(id) | 异步、幂等，丢弃尚未完成的分片或临时文件。重复取消和已经移除的任务均可安全处理。 |

调用方在同一适配器实例内保持 requestId 稳定。服务端按已验证账号、设备和任务去重。上传在所有字节验证后原子提交，名称冲突返回明确错误。引擎提供续传时，暂停会中止当前 runTransfer 的信号，保留任务 ID。恢复后由引擎查询已确认偏移，校验源文件、目标目录及下载源版本，再从该偏移继续。可恢复的传输错误设置 error.retryable=true。未提供续传能力的中断显示结果，允许用户重新发起。当次页面中的布局切换不会重新建任务。跨刷新续传需引擎另行提供持久任务与源文件再授权。

「直接传到电脑」使用以上接口。用户选择「临时云空间」时导航到已有文件传输工具，并使用其现有分片上传、同账号共享及 72 小时保留逻辑。两类任务有独立的存储目标和授权。[文件传输服务契约](../../drop/CONTRACT.md)

## 桌面与输入

openDesktop(deviceId, {signal, onState, onCaret, onGeometry}) 返回一个 Promise。创建过程支持取消。session.monitor 为当前 Monitor，session.monitors 为可选列表。真实视频通过 session.stream 提供 MediaStream，网页使用 playsinline 播放。内置演示通过 session.attach(element) 绘制交互文档。selectMonitor(id) 异步返回已经切换完成的 Monitor，从完成时刻起帧与输入都属于该显示器。切换期间禁止输入。close() 释放会话、媒体轨、输入状态和连接。

Monitor 包含 {id, name, width, height, scale}，宽高是该显示器捕获帧的物理像素。scale 表示 Windows 的 1.25、1.5 等缩放比例，仅供描述。视频尺寸或显示方向变化时引擎调用 onGeometry(monitor)，与对应的新帧同步。后端把归一化输入换为当前显示器物理像素，再加虚拟桌面原点。涉及 DIP 的接口由被控端转换一次。

| session.input(event) | 有序事件 |
| --- | --- |
| pointer | {type, monitorId, action, button, x, y}。action 为 down、move、up。button 使用 DOM 编号，左键为 0，右键为 2。 |
| wheel | {type, monitorId, dx, dy, x, y}。增量采用 CSS 像素，正 dy 向下。 |
| key | {type, monitorId, action, code, repeat?}。code 使用 KeyboardEvent.code，按下与释放分别传送，用于修饰键、组合键和编辑键。 |
| text | {type, monitorId, text}。字符串是已经提交的文本，输入法预编辑不发送。 |
| release | {type:"release", monitorId}。释放这个会话持有的全部按键和按钮，允许重复调用。 |

input 同步接受事件并在适配器内有序传送。失败时抛错或触发连接状态回调。坐标 (0,0) 为所选画面左上，(1,1) 为右下边界，接收方将边界限制到最后一个有效像素。网页以实际显示帧矩形换算点击，避开黑边，原始大小按每源像素一个 CSS 像素显示。缩放、平移和系统 DPI 均不会改变传输坐标系。

onState 可报告 connected、reconnecting、disconnected。引擎在连接关闭、授权撤回、会话租约超时或丢失输入通道时主动释放所有输入，防止浏览器离线后留下按键。连接恢复后界面回到仅查看，用户重新开始操控。onCaret({monitorId, x, y}) 提供当前编辑位置，使用同一坐标系，供软键盘出现时调整局部放大视图。被控端可通过文本服务或应用可访问性接口提供准确插入点。

设备变更、关闭预览、离开工具和注销会结束桌面。侧栏切换、桌面失焦、系统窗口失焦和页面隐藏会释放按键。页内沉浸及系统全屏共用原有桌面对象。文件任务独立于桌面，切换工具后仍可在本次账号会话中继续。

## 验收入口

从 web 仓运行下列命令。双端脚本使用两个独立的 Edge 配置、实际 drop 信令和官方测试身份夹具。单端脚本检查模拟双屏、输入和多尺寸布局。

~~~powershell
python -X utf8 tools/build_static_assets.py --check
python -B -X utf8 tools/tests/remote_workbench_check.py --evidence docs/remote-control/qa
python -B -X utf8 tools/tests/remote_browser_peer_check.py --evidence docs/remote-control/qa
# 在 Windows 仓先构建 tests/RemoteWindow.Check；生产网络与账号均不参与
python -B -X utf8 tools/tests/remote_windows_check.py --evidence docs/remote-control/qa
$env:NO_PROXY='127.0.0.1,localhost'
python -B -m pytest -q -p no:cacheprovider drop/tests/test_drop_app.py drop/tests/test_remote_browser.py drop/tests/test_remote_windows.py
~~~

### Windows 与网页联调

两个隔离 Edge 配置、真实 Win32 EDIT 应用窗口、产品的原生共享与控制类、同一个测试账号及回环 HTTP 服务共同运行。手机竖屏取文件时窗口会话数为零。网页获取仅查看许可后不能输入，再次申请操控可以拒绝或批准。获准后真实点击、Ctrl+A 和中文编辑都由 Win32 文档回读确认。等待批准期间转到文件搜索框，浏览器保留本地焦点。在同一会话上传约 8.3 MiB 附件，经历暂停、续传、沉浸和旋转，源与目标 SHA-256 一致。被控方可停止访问，Windows 控制端随后独立取得画面并改写同一测试窗口。

[桌面操控与传输](qa/windows-desktop-wide.png) · [手机竖屏取件](qa/windows-phone-portrait.png) · [手机横屏操控](qa/windows-phone-landscape.png) · [九项端到端检查与七种视口数据](qa/windows-results.json) · [上线与回滚](RELEASE_READINESS.md)

### 双浏览器联调

Windows 上的两个隔离 Edge 浏览器通过实际 WebRTC 交换文件和视频。登录由官方测试账号夹具提供。目录写入使用电脑端浏览器的 OPFS 目录句柄，单文件只读回退使用操作系统临时目录中的磁盘文件。画面来自电脑端通过浏览器原生选择器授权的独立测试标签页，实测视频轨包含可解码的帧。测试启动参数只在本机隔离配置中允许可互达的本地 ICE 地址，并定向选择该测试标签页。

| 场景 | 验证 |
| --- | --- |
| 独立取状态和文件 | 清单的状态入口创建零个文件或视频连接。390×844 进入子目录下载会议记录，磁盘字节一致，屏幕申请与捕获均为零。 |
| 上传和续传 | 二进制文件写入后 SHA-256 一致。零字节文件、重名拒绝、传输中取消无残留均通过。暂停后从已确认偏移继续，上传分片无重复。 |
| 桌面与文件同时使用 | 先拒绝后重新同意屏幕共享，接收端取得真实视频帧。另一份文件在同一预览会话中经页内、沉浸及旋转后完成，电脑端文件摘要一致。 |
| 撤销与只读 | 停止共享后画面结束，清单移除设备。重新选择磁盘文件开启只读共享后，只能下载指定文件。 |

[桌面同时预览和传文件](qa/peer-desktop-wide.png) · [手机竖屏取文件](qa/peer-phone-portrait.png) · [手机横屏沉浸预览](qa/peer-phone-landscape.png) · [双端实测数据和文件摘要](qa/peer-results.json)

### 演示引擎与网页交互回归

| 场景 | 已观测结果 |
| --- | --- |
| 手机上取会议记录 | 从工作台读取状态，再进入子目录下载。磁盘上的文件内容与源文件一致，桌面会话和全屏调用均为零。 |
| 桌面与文件同时使用 | 操控区可编辑周报。点击网页搜索框后触发输入释放，搜索词只出现在本地。上传、暂停、续传与回下载字节比对通过。 |
| 布局连续性 | 上传期间进出页内沉浸再旋转，桌面只创建一次。窄容器切标签、宽容器恢复双栏。 |
| 输入与坐标 | 浏览器级 IME 组合只提交选定文字一次。长按右键、拖动、双指滚动、触控板相对移动、黑边拒绝及两台模拟显示器上的缩放定位通过。 |
| 权限与离线 | 离线状态保留带时间的上次读数，重连恢复到仅查看。跨账号条目被过滤，授权撤销终止桌面，只写设备仍可使用收件目录。 |

覆盖 360×800、390×844、844×390、768×1024、1366×768、1920×1080、2560×1080。手机与平板使用触摸和视口模拟。三张截图取自实际工具站页面。[桌面宽屏](qa/desktop-wide.png) · [手机竖屏](qa/phone-portrait.png) · [手机横屏](qa/phone-landscape.png) · [机器测试结果](qa/browser-results.json)

实体手机和平板的系统输入法、125%／150% 显示器间拖动真实窗口、跨公网 TURN、Microsoft Office 与 GPU 窗口兼容性、锁屏及睡眠恢复列入发布前现场验收。当前交付范围为有人值守的应用窗口和主动授权的文件目录。
