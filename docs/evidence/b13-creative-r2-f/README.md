# B13-2D-R2-F · 结构化二维码内容

## 载荷与工作区

顶部类型选择器提供 URL、Text、Wi-Fi、vCard、Email、Phone、SMS、Location 和 Event。URL 与 Phone 可直接在顶部输入，其他类型通过内容编辑器确认或取消。草稿仅保留在当前页面会话。确认或行内防抖通过后，`serializeContent` 将最终字符串写入原有 `Recipe.content.value`，再由既有编码、创意生成、预览、验码及导出流程消费。有效载荷变更会取消旧任务并使旧验码与文件失效。原有显式 Seed 优先，自动 Seed 继续由实际载荷取得。

「查看编码内容」显示并复制当前作品使用的完整载荷。Wi-Fi 载荷默认遮盖，用户主动揭示后可复制。密码按用户实际填写值编码，任何获得二维码的人都可能读取该密码。内容与图片识别均在浏览器本地处理。图片识别无损读回可用的 UTF-8 载荷，并在本地切换为 Text。超过当前容量时先进入 Text 编辑器供用户调整。

最终载荷上限为 2,000 UTF-16 代码单元，包含格式字段、百分号编码、转义和折行。界面提供 UTF-8 字节数及实际 QR Version。容量由现有 `qrcode` 按内容分段、Version 与 ECC 决定。字段缺失、格式错误、非法 Unicode、产品输入超限与编码容量不足分别处理。长载荷应选自动或足够高的 Version。用户选定的 ECC、Version 和 Mask 会随内容保留。

## 格式依据

QR 编码器处理最终文本与字节。下列格式定义载荷结构，手机相机及扫码应用决定显示文本或提供对应操作。

| 类型 | 载荷示例或结构 | 格式细节 |
| --- | --- | --- |
| URL | `https://example.com` | 检查 HTTP(S) 和主机，保留输入的路径、大小写、查询、Fragment 和已有百分号编码。 |
| Text | `Hello, world!` | 使用多行编辑器，保留首尾空白、CR、LF、CRLF 和 Unicode 组合字符。 |
| Wi-Fi | `WIFI:T:WPA;S:LibreCosta-Guest;P:example123;;` | 采用扫码应用广泛使用的事实格式，支持 WPA/WPA2 Personal、旧式 WEP、`nopass` 及 `H:true`。转义分号、冒号、逗号、反斜杠和双引号。SSID 上限 32 UTF-8 字节，密码按所选加密校验。开放网络省略密码字段。[ZXing Barcode Contents](https://github.com/zxing/zxing/wiki/Barcode-Contents) |
| vCard | `VCARD` 3.0，样例联系人 Alex Morgan | `N`、`FN` 和 `ADR` 按结构输出，可选字段为空时省略对应属性。转义文本与换行，使用 CRLF，并在代码点边界按最多 75 UTF-8 字节折行。[RFC 2426](https://www.rfc-editor.org/rfc/rfc2426.html) |
| Email | `mailto:hello@example.com?subject=Hello&body=Welcome` | 收件人与查询字段分开编码，空格编码为 `%20`，正文换行使用 `%0D%0A`，主题禁止换行以保留邮件头边界。[RFC 6068](https://www.rfc-editor.org/rfc/rfc6068.html) |
| Phone | `tel:+12025550123` | 支持带 `+` 和国家区号的全球号码。编码时移除常见视觉分隔符，本地号码需用户补足国家区号。[RFC 3966](https://www.rfc-editor.org/rfc/rfc3966.html) |
| SMS | `sms:+12025550123?body=Hello%20there` | 全球号码规则同上。正文使用 UTF-8 百分号编码，正文为空时省略 `body`。[RFC 5724](https://www.rfc-editor.org/rfc/rfc5724.html) |
| Location | `geo:30.5728,104.0668` | 使用 WGS84 的纬度、经度顺序。纬度范围 −90 至 90，经度范围 −180 至 180，保留小数精度。[RFC 5870](https://www.rfc-editor.org/rfc/rfc5870.html) |
| Event | `VCALENDAR` 2.0 包裹一个 `VEVENT`，样例为 Creative Workshop | 采用完整日历对象，含 `PRODID`、`VERSION` 与 `VEVENT` 的 `UID` 和 `DTSTAMP`。定时事件按 UTC、浏览器本地或 IANA 时区换算成 UTC，拒绝夏令时跳过或重复的墙上时间。全天活动以 `DATE` 输出，并使用排他的结束日期。事件标识与时间戳在同一活动编辑生命周期内保持稳定。[RFC 5545](https://www.rfc-editor.org/rfc/rfc5545.html) |

## Chromium 与实际文件复检

使用 Chromium 完成 CN 中文 Light / Dark 1280 px 桌面和 Global 英文 Light 390 px 手机模拟视口复核。确认类型菜单、Wi-Fi 密码与载荷遮盖、查看与复制、取消草稿、本地图片识别及全屏内容编辑。全屏日历支持键盘打开、选择焦点与逐层 Escape 关闭。截图保留默认「暮色光斑」背景。二维码样本选用白色背景，便于后续实体设备扫描。

- 浏览器截图。 [中文 Light 类型菜单](cn-light-types.png)、[中文 Dark Wi-Fi](cn-dark-wifi.png)、[全屏联系人编辑器](cn-light-fullscreen-vcard.png)、[英文 390 px 日历编辑器](global-light-event-390.png)。
- 九种 Standard 样本均为 512 × 512 px 实际 PNG 下载。 [联系表](content-types.png)、[原尺寸样本](samples/)、[实际载荷](payloads.json)。
- 基础方阵创意样本也使用统一下载链路。 [Wi-Fi JPEG](samples/creative-wifi.jpeg)、[vCard PNG](samples/creative-vcard.png)、[Event SVG](samples/creative-event.svg)。

对下载后的实际 PNG / JPEG 像素和重新栅格化为 512 × 512 px 的 SVG，用 jsQR 1.4.0 与离线 ZXing-C++ 3.1.1 分别复检。12 个样本均与完整字符串和 UTF-8 字节一致。样例 Text 含首尾空白和混合 CR、LF、CRLF，重新导入其 PNG 后仍保留原文。Event 按 Asia/Shanghai 显示的 10:00–11:00 序列化为 02:00–03:00 UTC。文件名沿用现有毫秒时间戳规则。 [逐文件尺寸、版本、字节数及读回记录](decode-results.json)。

25 个定向测试文件的 355 项测试通过，覆盖序列化、现有 QR 管线、草稿确认及取消、容量不足保留旧载荷、旧文件失效、共享日期控件、素材、Image Fusion Lab 和发布契约。

本地 `pnpm check`、`pnpm build:cn` 和 `pnpm build:global` 均通过。每个地区输出 56 个正式工具详情页，二维码 Draft 路由、私有资源及 DEV Lab 继续隔离。工具数量为 29 Total / 28 Published / 1 Draft。

## iOS 与 Android 真机验收清单

分别用 iOS 和 Android 的原生相机扫描证据中的九种 Standard 样本。记录机型、系统版本、相机或扫码应用、系统时区、是否读出原文，以及实际提供的操作。第三方扫码应用结果单独记录。原生相机没有提供对应操作时，记录它显示的内容或提示。下表为待实测项目。

| 类型 | 核对原生扫码行为 |
| --- | --- |
| URL | 是否提供打开网页的操作，目标是否为样例地址。 |
| Text | 是否显示准确原文。多行或 Unicode 样本额外核对换行和字符。 |
| Wi-Fi | 是否提供加入网络的操作，SSID 是否正确。WPA、开放网、隐藏网和旧式 WEP 分别记录。实际连接仅核对已知测试网络。 |
| vCard | 是否提供添加或编辑联系人，姓名、组织、电话、邮件和网址是否进入正确字段。 |
| Email | 是否打开邮件草稿，收件人、主题与正文是否正确。停在草稿即可。 |
| Phone | 是否预填拨号号码，是否保留国家区号。停在拨号前即可。 |
| SMS | 是否预填号码和正文，两项分别记录。停在草稿即可。 |
| Location | 是否提供地图操作，坐标顺序及落点是否正确。 |
| Event | 是否提供活动预览或导入，标题与本地开始、结束时间是否对应 UTC 样例。用额外全天样本检查排他结束日和跨日显示。 |

软件解码、载荷格式及设备实际操作分开记录。设备行为结论以实际扫码记录为准。
