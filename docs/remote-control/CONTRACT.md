# 网页远程控制接入契约 v1

入口为「全部工具 → 远程控制」，工具键为 remote，地址片段为 #tab=remote。宿主负责班级登录、主题、导航和账号切换。工作台只有在已登录且用户打开工具后才加载。

## 当前交付

网页实现设备选择、授权目录浏览、文件任务、按需预览、键鼠与触摸输入、沉浸布局。仓内没有可列出绑定电脑并提供文件、遥测和桌面会话的被控端。正式设备列表在未配置引擎时显示接入状态。用户可以单独进入「体验演示设备」。演示画面、硬件读数和设备连接均为模拟，上传文件和编辑的示例文档只保存在当前演示实例中。退出演示或刷新页面会释放这些内容，下载的文件可留在本机。

真实引擎加载于工具站受控的同源网页代码。宿主在第一次进入工作台前提供同步工厂 window.ClassToolsRemoteEngineV1.create({headers})。调用 headers() 可取得当次已登录账号的 X-Device-Id 请求头，账号失效后返回空对象。引擎在本人设备服务的同源请求中使用这个头。每个实例属于一个登录会话，dispose 时释放它的订阅、连接和未提交资源。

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
| runTransfer(id, {signal, onProgress}) | 执行或继续同一任务。onProgress(acknowledgedBytes, totalBytes) 表示已确认字节。上传成功时目标目录已完成提交。下载返回 {blob}，或在引擎已完成用户许可的本地写入时返回 {saved:true}。 |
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

从 web 仓运行下列命令。浏览器脚本使用临时 Edge 配置、回环服务、官方测试身份和模拟设备。结果记录浏览器版本、容器实测宽度和运行通过的场景。

~~~powershell
python -X utf8 tools/build_static_assets.py --check
python -B -X utf8 tools/tests/remote_workbench_check.py --evidence docs/remote-control/qa
~~~

### 网页验收记录

| 场景 | 已观测结果 |
| --- | --- |
| 手机上取会议记录 | 从工作台读取状态，再进入子目录下载。磁盘上的文件内容与源文件一致，桌面会话和全屏调用均为零。 |
| 桌面与文件同时使用 | 操控区可编辑周报。点击网页搜索框后触发输入释放，搜索词只出现在本地。上传、暂停、续传与回下载字节比对通过。 |
| 布局连续性 | 上传期间进出页内沉浸再旋转，桌面只创建一次。窄容器切标签、宽容器恢复双栏。 |
| 输入与坐标 | 浏览器级 IME 组合只提交选定文字一次。长按右键、拖动、双指滚动、触控板相对移动、黑边拒绝及两台模拟显示器上的缩放定位通过。 |
| 权限与离线 | 离线状态保留带时间的上次读数，重连恢复到仅查看。跨账号条目被过滤，授权撤销终止桌面，只写设备仍可使用收件目录。 |

覆盖 360×800、390×844、844×390、768×1024、1366×768、1920×1080、2560×1080。手机与平板使用触摸和视口模拟。三张截图取自实际工具站页面。[桌面宽屏](qa/desktop-wide.png) · [手机竖屏](qa/phone-portrait.png) · [手机横屏](qa/phone-landscape.png) · [机器测试结果](qa/browser-results.json)

真机联调还需要个人电脑绑定服务、授权目录代理、实际传输协议、遥测、桌面采集、双屏拓扑、系统输入与中文文本注入。移动端系统候选栏、刘海安全区以及弱网或系统休眠后的恢复需在实体设备上复验。
