# B13-D2 二维码发布候选验收

> **历史验收证据**。下文保留当时的实测及 Draft 判断。RC-A 按维护者反馈及决定提升二维码源码资格并保留 SP1。 [现行发布记录](../rc-a/README.md)

2026-11-30 在 CN 和 Global 生成本地静态候选产物。基线为 `8cb82b42f1b2`。候选构建临时使用 Registry 的 Published 状态，以便检查真实静态页面和资源。交付提交中的 Registry 保持 Draft。构成派 SP1 的默认作品复检阻断 L2，正式统计为 **29 款工具、28 Published、1 Draft，每区 56 个工具详情页**。

## 默认作品

全部样本从 Chromium 工作台实际下载，统一载荷 `https://example.com`，使用实际初始背景浅沙 `#F2E6D6`、暮色光斑 Cover、图片不透明度 50%。每款使用自身默认的编码和绘制配置。jsQR 1.4.0 和离线 ZXing-C++ 3.1.1 分别比较解码文本和完整 UTF-8 字节。SVG 在文件声明尺寸栅格化，透明样本在白色底上复检。

[十一款实际默认作品](default-presets.png) · [逐文件哈希、时间戳文件名和验码记录](default-readback.json)

| 默认 512 px PNG | jsQR | ZXing-C++ |
| --- | --- | --- |
| Standard | 通过 | 通过 |
| A1 基础方阵 | 通过 | 通过 |
| A1C 轻圆点 | 未读回 | 通过 |
| A1P 行星点阵 | 未读回 | 通过 |
| R1 柔方 | 未读回 | 通过 |
| C1 流线 | 通过 | 通过 |
| H1 六角 | 未读回 | 通过 |
| A2 交错线（Interlock） | 未读回 | 通过 |
| SP1 构成派 | 未读回 | 未读回 |
| C2 图像半调（Pixel、程序山景） | 未读回 | 通过 |
| G1 渐变 | 未读回 | 通过 |

Standard 的 512 px PNG、SVG 和 JPEG 均双通过。SP1 复现使用 DSJ、ECC M、Version 2、Mask 2、色块及 X 笔画宽度均为 45%。[实际下载的默认 512 px PNG](sp1-default-512.png)、同尺寸 SVG/JPEG、1024 px 和 2400 px PNG 均未被两套解码器完整读回。ZXing-C++ 报校验错误。样本均能下载，保留原作品供维护者确认。

补测中，A2 Cross 的 512 px PNG 双失败，A1 搭配 DSJ Soft 或 Bracket 的 512 px PNG 仅 ZXing-C++ 通过。A1C 和 C2 在 1024 px PNG 由两套解码器均未读回，同一预设的 512 px PNG 由 ZXing-C++ 读回。像素尺寸和图案设置会影响结果。[当前质量待办](../../research/qr-creative-r2/quality-backlog.md)

## 九种内容与工作台

九类 Standard 的实际 512 px PNG 均由两套解码器逐字和按 UTF-8 字节读回。Chromium 核对了 URL 查询和片段保真、Text 的首尾空白与 CR/LF/CRLF、Wi-Fi 密码遮盖和主动显示、vCard 折行、邮件及短信百分号编码、国际号码、地理坐标，以及 Asia/Shanghai 活动的 UTC 输出。另测含 Unicode 和特殊字符的 Wi-Fi、vCard 及 SMS，草稿取消、载荷复制、两类容量错误、样式切换保留载荷。定向测试覆盖 Event 的夏令时边界、全天日期和稳定 UID / DTSTAMP。A1 的 Event SVG、Wi-Fi JPEG、vCard PNG 均由 ZXing-C++ 读回。Wi-Fi JPEG 和一次新 UID 的 Event SVG 未被 jsQR 读回。

[九类实际作品](nine-content-types.png) · [九类载荷与解码记录](structured-readback.json) · [Unicode、转义及重复试验](structured-readback-repeated.json)

Chromium 核对 CN 1280 px Light 与 Dark、Global 英文 Light 390 px 模拟视口、全屏编辑器、风格及定位选择、后台素材加载和本地图片。C2 使用程序山景、共享「冬日之狼」与本地 PNG 真正更新预览，可恢复山景。静态候选页面加载时仅请求暮色光斑高清 AVIF，打开选择器后直到确认其他素材才请求其高清图。

[CN Light 内容菜单](cn-light-types.png) · [CN Dark Wi-Fi 编辑](cn-dark-wifi.png) · [CN 全屏联系人编辑](cn-light-fullscreen-vcard.png) · [Global 390 px 工作台](global-light-studio-390.png) · [Global 390 px 日历编辑](global-light-event-390.png) · [C2 共享素材作品](global-c2-assets.png)

## 文件交付

实际下载复核包括标准 PNG、创意 SVG/JPEG、透明 PNG/SVG、本地图片背景完整作品、仅二维码图形、结构化载荷和 C2。复检签名、媒体格式、尺寸、SVG 的自包含图片及 viewBox、透明通道、JPEG 底色和质量。仅图形 SVG 无背景图片，透明 PNG 和 SVG 的已测样本角点 alpha 为 0。JPEG 的已测底色为不透明，质量 50 和 90 的实际文件不同。连续下载时间戳文件名不同。切回 Standard 后重新下载能读回实际当前作品，定向工作台测试覆盖过期任务及文件失效。

[C2 及实际交付记录](delivery-readback.json) · [390 px 快速导出的实际 Blob MIME](actual-blob-mime.json) · [格式与任务绑定契约](../../research/qr-creative-r2/verification-contract.md)

## 双区 SEO 与资源

CN `/tools/qr-code-generator/`、`/en/tools/qr-code-generator/` 和 Global `/tools/qr-code-generator/`、`/zh/tools/qr-code-generator/` 四个候选静态页通过核对。含双语 Title、Description、唯一 H1、专属 32/128 px 像素图标、4 项步骤、6 项支持和限制、4 组 FAQ、正确 canonical 和语言替代链接、OG/Twitter 元数据，无 Draft noindex。候选每区 58 个工具详情页，Sitemap、llms.txt、目录、分类、导航及相关推荐按 Registry 资格生效。最终 Draft 的两区构建各为 56 个详情页，公开产物排除 QR 实现和发现入口。

构建守卫覆盖 QR 私有工作台、序列化、编码、CSS、验码 Worker、qrcode MIT 和 jsQR Apache-2.0 NOTICE、共享素材选择器及日期时间控件的合法消费者。两区继续隔离 Image Fusion DEV Lab、实验图、Fixture 和研究探针。Creative Asset Library 仍向正式消费者提供资源。Chromium 分别观察两区的首页、时间戳转换器、代码图片生成器及二维码页面，QR 专属资源仅在二维码路由请求。[实际网络请求及 NOTICE 复核](resource-requests.json)

## 资格和后续范围

Chromium 工作台、实际文件、响应式、运行时、双语静态候选及资源隔离均完成复核。`pnpm check` 报告 0 错误、0 警告、0 提示。31 个定向测试文件共 377 项通过。CN 与 Global 的候选和最终 Draft 构建均通过。SP1 默认样本仍有复现，L2 发布资格暂缓。预览验码属于参考提示，文件使用当前作品和当前输出设置直接交付。

Firefox、Safari、实体 iOS/Android、扫码后的系统操作、印刷、复杂光照、透明作品叠加实际背景后的识读及峰值内存属 L3，尚未复核。样本结果仅适用于记录的具体参数、格式、尺寸和解码器。
