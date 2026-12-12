# 知识工坊第三方代码与字体

浏览器运行库随网页同源分发。网页入口按需加载公式、图表、结构图及语法高亮。加装知识工坊不要求主站首页加载这些脚本。构建工作目录为 `web/knowledge-build`，固定版本、正式 npm tarball 地址与 SHA-512 integrity 均保存在 package-lock.json。2026-12-02 使用官方 registry 执行 `npm audit --omit=dev`，131 个生产依赖的公告统计为 0。该检查仅覆盖当时数据库收录的公告。

| 依赖与版本 | 许可证及源码 | 实际使用 |
| --- | --- | --- |
| Acorn 8.15.0 | [Acorn](https://github.com/acornjs/acorn)，MIT | 教学示例语法分析，授权文本随核心库和离线 HTML 分发 |
| markdown-it 15.0.3、markdown-it-footnote 4.0.0 | [markdown-it 锁定源码 a8c00d4](https://github.com/markdown-it/markdown-it/tree/a8c00d474ec9b304fad9b71c16d6fa8b4909279e)、[脚注插件](https://github.com/markdown-it/markdown-it-footnote)，MIT | 研究 fence 规则的缩进、分隔符长度和 token.map 行区间；protocol.js 使用解析器输出区分正文、源码与组件。text-entry.js 禁用 HTML，补充行内公式、资源引用规则。 |
| DOMPurify 3.5.1 | [源码 64db587](https://github.com/cure53/DOMPurify/tree/64db587148c15e3c7be227f360e0c6d2f139e536)、[安全公告](https://github.com/cure53/DOMPurify/security/advisories)。选择 Apache-2.0 | 清理 Markdown 与高亮生成物、HTML 导入，并对隔离图表输出再过滤。SVG 教学组件另由服务端及 surface.js 使用收紧的图元、属性与引用规则重建。 |
| ECharts 6.1.0、zrender 6.1.0 | [源码 c5a48f5](https://github.com/apache/echarts/tree/c5a48f5f97d23e5379720870b8444cd05b50ffb4)、[zrender](https://github.com/ecomfe/zrender)，Apache-2.0 与 BSD-3-Clause（以随包 NOTICE/LICENSE 为准） | 研究 core/echarts 的 SVG 导出、布局和实例销毁；data.js 通过公开 API 生成受控 option、调整大小与销毁。[内存生命周期讨论](https://github.com/apache/echarts/issues/7002) |
| Mermaid 12.4.1 | [发行标签及 MIT 许可证](https://github.com/mermaid-js/mermaid/tree/mermaid%4012.4.1)、[安全设置](https://mermaid.js.org/config/usage)、[公告](https://github.com/mermaid-js/mermaid/security/advisories) | 独立页面固定初始化 strict、禁用 HTML label，限制边/字符/时间，仅输入文本、返回 SVG。无需向创作者暴露 Mermaid 配置。保留发行包中 Pele 的 MIT 通告。 |
| KaTeX 0.19.1 | [源码 8000fbd](https://github.com/KaTeX/KaTeX/tree/8000fbd4e29cca2c0cb1e88b745af3ed2f436b66)、[安全选项](https://katex.org/docs/security.html)，MIT | 行内与独立公式使用 trust:false、maxSize、maxExpand。保留完整字体集与对应 CSS，网页及离线截图可显示公式。 |
| KaTeX 字体 | 字体内部 name 表的 copyright、保留名称与 SIL OFL 1.1 全文在 `knowledge-build/notices/KaTeX-fonts-OFL.txt` | 本地分发原始 ttf/woff/woff2，保留名称和嵌入许可；未修改字形。 |
| jsep 1.6.0 | [源码 b1f66cb](https://github.com/EricSmekens/jsep/tree/b1f66cb043c12cb63a5dd866a5969b3e78b368e6)，MIT | expression.js 只使用语法树解析，限制节点数、深度及函数和操作符，禁止成员访问和动态 JS。 |
| highlight.js 11.12.0 | [官方源码](https://github.com/highlightjs/highlight.js)，BSD-3-Clause | highlight-entry.js 选择 C/C++、JS、Python、JSON、SQL、XML、CSS。保留源码、限制行数，无法识别的语言按纯文本显示。 |
| Papa Parse 5.7.1 | [官方源码](https://github.com/mholt/PapaParse)，MIT | CSV 引号、转义及数据行解析；导出设置 escapeFormulae。 |
| esbuild 0.28.2 | [官方源码](https://github.com/evanw/esbuild)，MIT | 仅供开发者制作 text.js 与 highlight.js，平台可执行文件不随网页分发。 |
| qrcode-generator 2.0.4、html-to-image 1.11.13 | [二维码](https://github.com/kazuhikoarase/qrcode-generator)、[图像导出](https://github.com/bubkoo/html-to-image)，MIT | 分享卡和静态导出分别本地加载，版本完整性及研究见 RESEARCH.md；独立许可证随 tools/knowledge/vendor 分发。 |
| jsPDF 4.2.1 | [上游源码与 MIT 许可](https://github.com/parallax/jsPDF)、[安全公告](https://github.com/parallax/jsPDF/security/advisories) | 本地按需加载官方 UMD 发行文件。export.js 将已授权、已净化的文章快照分成 A4 页面，使用 addImage 写入。该 PDF 为图像页。锁文件与第三方声明分别在 knowledge-export-build/package-lock.json 和 tools/knowledge/vendor/THIRD-PARTY-NOTICES.txt。 |

## 原生客户端

Android 使用 Rhino 1.8.1 解释随包模型，Windows 与控制台使用 Jint 4.17.0，HarmonyOS 直接加载随包模块。模型的 PDF 导出使用 fflate 0.8.2 解码已授权的 PNG，并使用 svgpath 2.6.0 规范化图元路径。构建时使用 TypeScript 5.9.3 为 Android 生成兼容语法。各个生成文件附带实际打入包的 JS 依赖许可。[Rhino](https://github.com/mozilla/rhino) · [Jint](https://github.com/sebastienros/jint) · [fflate](https://github.com/101arrowz/fflate) · [svgpath](https://github.com/fontello/svgpath)

## 传递依赖与分发

build.mjs 从锁文件收集生产包的 LICENSE、COPYING、NOTICE 和 THIRD_PARTY_NOTICES，加上字体版权/保留名与 OFL 正文。分发目录 `tools/knowledge/core/vendor/THIRD-PARTY-NOTICES.txt` 保留这些文本。锁定树还包含 ISC、MIT、PSF-2.0、BSD-2-Clause、BSD-3-Clause、Unlicense、0BSD 等声明。DOMPurify 选 Apache-2.0。Mermaid 的布局依赖 elkjs 0.12.2 提供 EPL-2.0 或 GPL-3.0-or-later，此处选 EPL-2.0，保留许可，并在分发通告提供该版本可取得的完整源代码。没有修改 elkjs。正式分发时应包括通告、字体和源代码取得方式。[elkjs 对应源码 4ef2a1d](https://github.com/kieler/elkjs/tree/4ef2a1def157aab8a5ba6ae0807f888c982f8f7d)

## 重建与核验

在 `web/knowledge-build` 使用受信任的本地 Node.js 和 npm，审阅 manifest 与 lock 后运行下列命令。构建使用 npm 的官方发行文件和公开 API；首次安装也禁用依赖生命周期脚本。构建不需要运行远程安装脚本。

```powershell
npm ci --ignore-scripts --registry=https://registry.npmjs.org
npm audit --omit=dev --registry=https://registry.npmjs.org
node build.mjs
```

比较重建后的 registry.json、vendor 脚本、字体、许可证与原件。依赖升级须重新检查公告、许可证表达式、静态文件完整性、后端限制和移动端测试。`tools/tests/knowledge_renderer_check.py` 使用真实浏览器及环回资源服务器，可核对 Mermaid 沙箱、八类图、十二种数据展示、降级、导出校验和六篇文章。

导出工具在独立目录 `web/knowledge-export-build` 使用相同的安装、审计和构建命令。生产锁文件包含 jsPDF 的依赖树。本次对两个前端目录执行 npm audit，均未报告已知漏洞。构建脚本收集随发行文件一同提供的许可证、版权与第三方使用声明。

## Android 原生封面

Android 采用 `com.caverock:androidsvg-aar:1.4` 的公开 API 将服务端过滤后的 SVG 绘制到固定尺寸的 Canvas 位图。实际 Maven POM 声明 Apache-2.0，没有传递依赖。Maven Central AAR 与本机 Gradle 使用的 AAR 的 SHA-256 均为 `02a5b08a2b35d2d58eb2eaca9d84ac00fb341da725fdbd653ea3ed130437e95a`。2026-12-03 按准确坐标和版本查询 OSV，未返回已登记公告。上游当前正式版历史较长，应用在解析前独立检查允许的元素、引用、字节、深度和节点数，并关闭内部实体。来源声明和完整许可证随应用资源 `app/src/main/assets/licenses/androidsvg.txt` 分发。[发行源码](https://github.com/BigBadaboom/androidsvg/tree/Release_1.4) · [Maven Central](https://central.sonatype.com/artifact/com.caverock/androidsvg-aar/1.4)
