# 字体与资源交付契约

## 当前产物

`SiteLayout.astro` 导入 Fontsource Variable 的 DM Sans 和 Noto Sans SC `wght.css`，两者锁定为 5.3.0。全站只预加载 DM Sans Latin 的实际 CSS 同源 URL。两家族使用 `font-display: swap` 及分片 `unicode-range`。I18N-B 用 Locale Registry 投影的 `data-font-profile="sc"` 保留原有混排回退度量。Latin 页面可按字形需求读取 SC 分片，供语言本地名与用户输入等场景。Global 按页面语言装配 TC、JP、KR 和 Cyrillic 补充家族。现有[字体测试](../../../tests/font-delivery.test.ts)与[构建守卫](../../../scripts/verify-build.mjs)核对预加载、分片、自托管和完整 OFL。

使用上一阶段同提交 `c56fca786af7` 的两区实际静态产物，计数 `dist/{cn,global}/_astro/*.woff2` 并分离公共 CSS 中的 base64 WOFF2。每区公共字体有 100 个独立 WOFF2、共 4,562,376 文件字节（DM Sans 2 个 / 55,160，Noto Sans SC 98 个 / 4,507,216），另有 Noto Sans SC 3 个 CSS 内嵌子集，共 9,292 解码字节。工具及其他字体另有 29 个独立文件、453,544 字节，KaTeX 样式另含一个 3,624 字节的内嵌 WOFF2。独立资源总量和每页实际下载量分别统计。

用 Chromium 1280 × 900、每页独立上下文、本地静态资源响应，等待字体就绪与请求稳定后计数。每次只计请求中实际读取的 `.woff2` 文件的原始长度，内嵌数据、CSS、传输压缩及其他网络开销单独处理。

| 既有正式页面 | DM Sans 请求 | Noto Sans SC 请求 |
| --- | ---: | ---: |
| CN 简中首页 / 工具目录 | 各 1 个 / 36,932 字节 | 各 15 个 / 889,376 字节 |
| CN 简中时间戳转换器 | 1 个 / 36,932 字节 | 16 个 / 940,248 字节 |
| Global 英文首页 / 工具目录 / 时间戳转换器 | 各 1 个 / 36,932 字节 | 各 1 个 / 76,800 字节 |

这说明当前 `unicode-range` 能减少实际请求，影响仍取决于页面文本和本地环境。不同页面、Locale、字体缓存、操作系统和后续用户输入会改变实际请求。英文页面的简中请求是当前首屏基线，I18N-B 在验证菜单时追踪其实际 DOM 字形来源。 [现有排版与延期字体实测](../../styling-foundation-v0.9.md)

## 语言字体策略

| 字体配置 | 站点场景 | 正文字体及回退 |
| --- | --- | --- |
| Latin | en、es、pt-BR、de、fr、it、nl、pl、tr、id | DM Sans Variable，下一层系统 Sans。Latin Extended 按实际字符命中，包括波兰及土耳其字母。 |
| SC | zh，两区 | DM Sans + Noto Sans SC，回退保留现有简中字形及本地度量，检查全角中英混排。 |
| TC | zh-Hant | DM Sans + Noto Sans TC，地区适配的本地繁中字形。验收汉字变体、注音、繁中标点和中英混排。 |
| JP | ja | DM Sans + Noto Sans JP，回退日文系统 Sans，验收假名、常用汉字、长音与标点。 |
| KR | ko | DM Sans + Noto Sans KR，回退韩文系统 Sans，验收 Hangul、Hanja、韩文标点与换行。 |
| Cyrillic | ru | DM Sans 保留拉丁字母表现，Noto Sans Variable 提供西里尔字母。 |

候选家族来自 Noto CJK 上游和 Fontsource 对应家族。采用时锁定实际包版本，再测 WOFF2 粒度、CSS 内嵌量及首屏命中。每个采用包提供完整上游 OFL 1.1 与版权声明。自制子集需审计保留字体名称限制及修改、构建溯源，优先采用可重现的现成分片。 [Noto CJK 上游](https://github.com/notofonts/noto-cjk) · [Noto Sans TC](https://fontsource.org/fonts/noto-sans-tc/about) · [Noto Sans JP](https://fontsource.org/fonts/noto-sans-jp/about) · [Noto Sans KR](https://fontsource.org/fonts/noto-sans-kr/about)

## 输出及请求边界

1. 从 Region 的正式语言配置投影允许的字体 Profile。CN 正式产物只含 Latin/SC 公共网页字体。Global 只装配已取得资格的 Profile。DEV 对候选字体与诊断的访问排除在正式构建外。Vite 产物需要验证，单纯 CSS 隐藏不能控制打包粒度。
2. 同一地区公共 CSS 保留 reset、主题 Token、DM Sans 和必要共享别名。页面级字体清单按 Locale 链接本页 Profile 的 CSS。分别检查产物与浏览器请求，确保首屏资源符合语言范围。必要时由 Astro 构建注入显式字体链接，继续使用站点原有 SCSS 与 CSS Variables。当前 `:lang(zh)` 的匹配覆盖范围不再用作 SC 的唯一选择条件，采用显式 Profile 区分繁体中文。
3. 多语言菜单所有行标 `lang`。其他语言的短自名和少数嵌入片段优先用系统字体，避免打开菜单就请求其他语言的整套字体。若有平台缺字，先评估由稳定自名限定的可授权小子集。已有字体大小调整仅适用于实测平台，TC/JP/KR 回退需重新测量。
4. 保留实际用于首屏的单份 DM Sans Latin preload，确保实际产物与 CSS URL 一致。默认按需加载 CJK 分片。若单语言数据支持关键子集 preload，先核对实际收益及覆盖。测试可等候字体测量，产品持续显示可读回退。
5. Code Image Generator 的 JetBrains Mono、Fira Code、IBM Plex Mono 继续按用户创作设置加载，保留许可证、画布合成和字体探测。当前代码在某些 Han 文本上会显式准备 Noto Sans SC，字体拆分后检验该合法消费者，允许工具声明自己的图像文字需求并懒加载原 SC 资源。KaTeX 的公式字体也由其渲染模块交付。
6. 字典与字体用同一发布资格投影。预生成首页只含主页与共享文本，目录仅本语言索引，工作区只获取当前工具和当前语种的已解析消息。SEO 长文和法务由 Astro 静态生成。 [字典交付边界](architecture-contract.md)

## 后续验收

按地区和语言出表，分别比对产物大小、每页静态 CSS、实际首屏和首次打开语言菜单的网络请求、重复字体 URL、字体许可和 CLS/换行。用中英文既有页面作对照，覆盖 CJK 各语种、欧洲语言加长文案、冷/热缓存和人工慢字体。新字体的体积、字形完整性和布局预算以实测确定。使用同一采样方法复测 Chromium、有条件的真实平台和必要移动尺寸。

## I18N-C 字体交付

Noto Sans TC、JP、KR 使用固定版本的 Fontsource Variable `5.3.1`。语言页按 Font Profile 链接对应的 `/_fonts/{tc|jp|kr}/wght.css`，复用包中的 Unicode Range、`font-display: swap` 和 WOFF2 分片。每个 Profile 附同包完整 OFL 和版权声明。DM Sans 仍优先负责拉丁字符，工具创作字体继续使用各自资源契约。

I18N-C 时普通 CN 和 Global 构建排除三个候选 Profile。Global DEV 当时提供三个 Profile，页面只请求对应样式。单语言隔离构建只复制该候选所需 Profile，可用 `node scripts/verify-locale-preview.mjs <Locale>` 检查样式、分片和 OFL。磁盘产物内的分片总量与浏览器按实际字符请求的体积分别计量。

## I18N-D 拉丁字形

西班牙语、巴西葡萄牙语、德语和法语沿用 Latin Profile。隔离构建校验既有 DM Sans Latin / Latin Extended WOFF2 与 CSS 的 Unicode Range 和 `font-display`。Chromium 验收分开记录实际页面的请求和补充字形样本触发的 Latin Extended 请求。Code Image Generator 创作字体、KaTeX 及东亚补充字体沿用各自既有交付路径。 [I18N-D 验收](../../evidence/i18n-d/README.md)

## I18N-E 九语联合验收

九语隔离构建交付 TC、JP、KR 的分片和完整 OFL。每页只链接对应的补充字体 CSS，打开语言菜单可按字形使用共享 SC 回退。浏览器对比首页和代表工具的冷加载，核对菜单没有引入其他补充 Profile。I18N-E 时正式双语产物排除 TC、JP、KR。RC-A 之后，正式 Global 按实际语种交付三个 Profile，各页面链接对应字体 CSS。CN 正式产物继续无需三个补充 Profile。 [实际产物与请求](../../evidence/i18n-e/README.md#浏览器与资源)

## I18N-F 西里尔字形

俄语页面链接 `/_fonts/cyrillic/wght.css`。从 `@fontsource-variable/noto-sans@5.3.0` 原样投影正体 `100–900` 字重、`font-display: swap` 和 Cyrillic `unicode-range`，并随相应 WOFF2 交付上游完整 `OFL.txt`。DM Sans 继续用于拉丁字形。其他页面菜单的 `Русский` 自名沿用系统回退。 [Fontsource Noto Sans](https://fontsource.org/fonts/noto-sans/about)
