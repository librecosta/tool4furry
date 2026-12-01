# Changelog

记录重要功能、公开行为、兼容性与工程能力变化，不代替 Git 历史。普通文案、局部样式或测试夹具小修不要求逐条记录；重大架构取舍另见 [ADRs](docs/decisions/README.md)。

截至 2026-10-30，仓库没有 Git Tag 或 GitHub Release。`package.json` 的包版本和内部 V0.x 阶段名不是正式产品发布记录；源码 Published、静态构建就绪与实际部署分别管理。当前 CN/Global 均未部署，已有成果统一放在 Unreleased；今后依据真实 Tag/Release 整理版本段落，不追溯编造版本号或发布日期。

## Unreleased

### Added

- G2-F3 为内部设计系统补齐原生元素配方及八个公共组件族。DEV Gallery 提供实际交互和 Available / Planned 目录。文件进度、按钮加载及 Markdown 菜单开始复用对应基础。[验收记录](docs/evidence/g2-f3/README.md)

- I18N-F 为站点和全部 29 款工具补齐俄语、意大利语、荷兰语、波兰语、土耳其语和印度尼西亚语。Global 正式构建增至十五语，CN 继续提供中英文。[验收记录](docs/evidence/i18n-f/README.md)

- QR Code Generator（Draft）恢复原沉浸式工作台及 Motion 轮播，下方平铺完整参数。时序、校正和 C2 恢复原型绘制选项，PNG、SVG、JPEG 一次点击即可验码并下载。[R2-E0 验收](docs/evidence/b13-creative-r2-e0/README.md)

- QR Code Generator（Draft）完成十款创意风格、七种 A2 线型及 2D Studio，接入半调素材和本地二维码识别。工作区保留 AI 占位，实际文件继续验码后开放下载。[R2-C3/D 样本与验收](docs/evidence/b13-creative-r2-c3-d/README.md)

- QR Code Generator（Draft）新增十三款 Finder 图案，恢复七款几何风格的原型搭配。当前 Recipe 与 ModuleBody 收敛为单一契约，旧配方及恢复入口已移除。[R2-C2 作品与验收](docs/evidence/b13-creative-r2-c2/README.md)

- QR Code Generator（Draft）加入七款基础几何候选，支持可重复种子、实色及逐图元或全码线性/径向渐变。现有标准二维码、静区和功能格保护继续生效，实际 SVG、PNG、JPEG 验码后开放下载。[R2-C1 样本与验收](docs/evidence/b13-creative-r2-c1/README.md)

- Video Frame Extractor（Draft）新增精确帧定位、四种提取模式、原始分辨率图片、帧画廊和联系表。支持分块读取 2 GiB 视频和可取消的流式 ZIP 导出。[视频取帧说明](docs/general-toolbox-v0.8.md#video-frame-extractor--v08-b17-d1)

- 新增按需 CodeMirror 6 TextEditor、插槽式 TextEditorPane 和等宽双栏 TextWorkbench；Text Cleaner（仍为 Draft）改为快速/高级实时清理，默认保留缩进，支持明确 LF/CRLF、编辑器内复制/TXT 下载和基本统计。移除本工具旧 50 万字符配额，保留其他文本工具与发布资格，编辑器依赖及完整 MIT 通知按 Draft 资源隔离。

- V0.8-A / A2 共新增 22 款双语通用 Draft：首批 PDF、文件、文本、编码、颜色、二维码和音频工具，以及第二批 Markdown、视频取帧、CSV/JSON、代码分享图、SVG 转 PNG、Regex 和 UUIDv4。复用既有工作区与发布门，安全预览、任务失效和输出预算由工具局部管理；原有七款 Published 不变，无专属图标或部署。能力和验收见 [通用工具说明](docs/general-toolbox-v0.8.md)。

- V0.7-B 新增四款双语 Draft：Image Compressor 的有界目标大小压缩/比较/ZIP；Comic Page Organizer 的排序、封面、逐页预览与原字节 ZIP/CBZ；Image Watermark 的文字/图片批量水印与 PNG/JPEG/WebP；EXIF Metadata 的可靠字段读取、隐私标记和无损清理。复用现有资源/串行/输出验证与发布门，集中集成，不提升 Published 或部署。

- V0.7-A2-B 新增 Palette Extractor 完整双语 Draft：有界 OKLCH 候选提色与六种倾向、手动色卡编辑/图片取色、复制及基础 PNG、三套固定分享模板与可用设备的系统文件分享；图片仅在浏览器本地处理，专属依赖、样式和 MIT 通知隔离于生产产物。未提升 Published 或部署。

- V0.7-A1-B 补齐 Image Resize & Crop 首版功能：共享多文件集合、独立单图草稿、单张/批量切换、四种批量缩放规则与默认不放大、逐项失败/重试/取消、独立下载和 ZIP。单图与批量共用重型处理通道，验证结果累计有界，过期任务/ZIP 快照不能交付；继续保持 CN/Global 双语 Draft，未提升资格或部署。下一阶段集中体验精修与正式资格验收。

- V0.7-A1-A 新增 Image Resize & Crop 单图 Draft：自由/固定比例裁剪、指针/键盘控制、精确宽高与百分比、实时构图预览、PNG/JPEG/WebP 单次绘制导出和下载；复用本地图片验证/隐私/资源与串行通道，CN/Global 双语 DEV 可访问，生产排除专属页面和资源。未实现批量、未提升 Published、未部署。

- Astro SSG 双地区双语浏览器工具平台、静态信息页与统一主题/产品外壳。
- 首个源码 Published 的 Image Converter：PNG/JPEG/WebP/受限静态 AVIF 互转，批量/文件夹导入、预览、逐项下载和 ZIP。
- AVIF 单线程编码按需加载、独立预算与 Worker 生命周期；默认常见隐私元数据清理，受限 JPEG 作者/版权白名单保留。
- 真实 Registry 驱动的首页/导航/工具目录，以及双语 SEO、OG、Canonical/hreflang、Sitemap 和静态发现/安全文件。

### Changed

- RC-A 将 QR Code Generator 调整为 CN / Global Published，保留 SP1、全部创意风格和非阻断式预览验码。全站为 29 Published / 0 Draft。
- Global 启用九种正式语言，CN 保持中英文。语言资格直接来自 `publishedLocales`，翻译缺口继续可追踪。Beta 验证按风险及变更范围选择。
- 首页精选改用二维码生成器替换取色工具。导航精选收敛为二维码和代码分享图，保留完整工具箱入口。两处精选遵循显式配置。
- RC-A 将 Global 的首发语言范围定为十五种，并安排在扩展完成后准备首次生产上线。[RC-A 验收](docs/evidence/rc-a/README.md)

- Code Image Generator 改为画布主导的 CodeMirror 工作区，使用按需 Shiki 语法高亮、本地编程字体与统一图像排版。支持八套外观预设、独立背景、三种窗口装饰、重点行与多格式导出，维持 Draft。[作品与验收](docs/evidence/b19-code-image/README.md)

- CSV / JSON Converter 升级为双栏 CodeMirror 工作区，Worker 支持 64 MiB CSV、JSON 数字字面量保真，以及可分页的表格和完整文件下载。B18-D2 补齐双语静态 SEO，下载文件名使用本地毫秒时间戳，取得 CN/Global Published 源码资格。[正式产物验收](docs/evidence/b18-csv-json/README.md#b18-d2-正式产物验收)

- Video Frame Extractor 完成双语静态 SEO，获得 CN/Global Published 源码资格。逐帧提取严格使用所选半开时间区间。[B17-D2 验收](docs/evidence/b17-video/README.md#b17-d2-正式产物验收)

- Markdown Editor 改为一体式 CodeMirror 工作区，支持格式化、分栏同步滚动、安全预览及 Markdown / 离线 HTML 交付。英文示例展示 GFM、GitHub Alerts、语法高亮和数学公式。B16-D2 增加双语静态指南，并取得 CN/Global Published 源码资格。

- Audio Trimmer 获得 CN/Global Published 源码资格，新增双语静态 SEO。正式产物支持符合环境能力的 MP3、WAV、FLAC、AAC/M4A 与 Opus/OGG 导出，并随工具交付 LAME 源码、重新链接和替换材料。

- Audio Trimmer（Draft）改为全宽波形工作区，支持 512 MiB 内的长音频、保留或删除选区、循环试听、样本级裁切、淡化及多格式本地导出。MP3 仅用于 DEV 分发核查。

- Color & Contrast 获得 CN/Global Published 源码资格，新增双语静态 SEO，并对从下方舍入到 WCAG 阈值的比值标注 `<`。正式构建复核选色样式归属及真实剪贴板值。
- Color & Contrast（Draft）改为双颜色工作区，支持不透明 HEX/RGB/HSL 实时转换、独立复制、选色浮层、屏幕取色、配色交换和英文预览。按未舍入比值检查 WCAG 2.2 阈值，并提供可应用的单侧对比度修正。

- QR Code Generator（Draft）改为场景主导工作区。三个程序化地貌可切换到同一 WebGL2 Canvas 内由矩阵构建的三维二维码，正视帧单独验证；二维 PNG/SVG 与三维截图独立导出。

- ZIP Manager（Draft）改为创建/打开双模式和响应式目录树，分离任务与结果、支持文件夹选择和单文件图标下载；统一无边框三按钮及自定义毫秒时间戳命名，保留路径/CRC/解压预算与原字节打包行为。

- Images to PDF 完成双语静态 SEO、真实图片 PDF 下载复核及 CN/Global 源码 Published 资格收尾；保留既有画廊与宽松资源策略，当前 29 款工具为 10 Published / 19 Draft，未部署。

- Images to PDF（Draft）改为真实图片画廊，复用漫画拖拽/触控/键盘排序与现有缩放预览；缩略图按可见范围串行生成并有界缓存，PDF 按当前页序直接嵌入 PNG/JPEG。独立宽松资源策略以性能提醒替代旧数量/体积/总像素门槛，其他工具预算不变；取消与过期结果隔离、三等宽按钮和每次下载的毫秒文件名同步完善。

- PDF Split 完成 V0.8-B2-D1 双语 SEO、真实选页 PDF/ZIP 复检与 CN/Global 源码 Published 资格收尾，按需交付 PDF.js 本地预览及完整许可；当前 29 款工具为 9 Published / 20 Draft。PDF Merge / Split 下载改为点击时生成安全源名与本地毫秒时间戳，重复下载不重建文件；未部署。

- PDF Split（Draft）增加本地 PDF.js 真实缩略图和放大预览、点击/有序范围统一选页、全部/已选视图及紧凑的提取/下载/清空操作行；逐页 ZIP 改为只导出所选页面并保留原页码。预览按需串行且有界，pdf-lib 输出与正式资源隔离保持不变。

- V0.9 全站 Astro、React、29 款工具与 DEV Lab 完成 SCSS Modules / CSS Variables 迁移；移除 StyleX 依赖、插件、主题类及兼容刷新链路。保留紫色交互、Base UI、Motion、dnd-kit 和 8 Published / 21 Draft 资格，未部署。

- 接入已验收的 22 款新工具像素图标，共 29 款 / 58 张原字节 PNG；导航总精选独立于首页四槽，增加六种身份筛选与像素工具网格。Astro、React 和 Canvas 共用原生交互与 Registry 过滤，工具发布资格不变。

- 组件内部的工具像素图标、首页插画、社群图标/QQ 二维码与 Wavefield 海报统一迁入 `src/assets/`，通过静态 URL 导入生成带哈希资源，保留原字节、像素与页面语义。清理重复 Ko-fi 副本和弃用装饰；固定公开品牌、Favicon、OG、许可与 NOTICE 继续留在 `public/`，构建守卫改从最终 HTML 验证真实资源及既有 SHA-256。

- 修复漫画整理 Published 后遗漏的目录、导航、首页和发布测试预期，保留独立 Draft/地区隔离断言；Palette 下拉交互测试等待 Portal 选项并验证键盘打开，避免依赖 jsdom 的鼠标布局时序。正式产物守卫补齐漫画静态正文、真实实现和完整 PDF 许可检查，不修改工具业务或 CI 工作流。

- 2026-11-02：根据维护者决定，Comic Page Organizer 的源码发布资格提升至 CN/Global Published；尚未部署或重复构建。B2-D1 未覆盖的真实格式转换归档验收仍待补充，不宣称 L2 全部通过。

- V0.7-B2-D1 完成漫画页整理的双语 SEO 与短元数据，明确原格式 ZIP/CBZ、可选转换和独立 PDF 的能力与隐私边界。原格式归档已实际复检，转换归档验收因浏览器安全检查受阻，L2 尚未完成，继续 Draft；未部署。

- V0.7-B2-C1-R2 增加漫画 ZIP/CBZ 自定义 Unicode 页名前缀、快速/高级参数与可选 JPEG/PNG/WebP/受限 AVIF 统一转换。默认原字节归档不变，转换逐页懒生成、复检并按背压写入，按实际字节约束输出；PDF 保持独立设置与预算，继续 Draft。

- V0.7-B2-C1-R1 为 Comic Page Organizer 增加独立文件/缩略图预算、受控流式 ZIP/CBZ 与按需 PDF 导出，保留画廊、原字节归档和结果版本隔离。格式单选与主导出统一，操作图标改为选择/预览/删除；不支持直接保存时继续有界普通下载，PDF 使用独立规模限制。继续 Draft。

- V0.7-B2-C1 将 Comic Page Organizer 改为行优先紧凑画廊，图片浮层、直接拖排、触屏长按与键盘排序共用实际页面顺序；重置自然排序稳定处理同名文件，移除独立封面设置。逐页阅读和原字节 ZIP/CBZ 保持现有验证、取消与快照隔离，继续 Draft。

- V0.7-B3-D1 完成 Image Watermark 冻结双语 SEO 与 L2 Beta 资格收尾，提升 CN/Global 源码 Published。正式产物包含文字/Logo 批量水印、旋转平铺、安全静态 SVG、按需 AVIF 与完整 react-colorful MIT 通知，沿用既有首页身份与发现投影；Comic Page Organizer 继续 Draft，未部署。

- V0.7-B3-C1 完善 Image Watermark 快速/高级参数、显式重置、单点旋转和有界平铺，支持设备预算内的高清 Logo、严格白名单静态 SVG 与现有按需 AVIF 编码。预览/导出共用绘制，取消和参数变更继续隔离旧结果；颜色弹层复用 react-colorful，文件主内容可选择预览，公共下拉选项增加间隔。保留 Draft，未部署。

- V0.7-B4-D1 完成 EXIF Metadata 冻结双语 SEO 与 L2 Beta 资格收尾，提升 CN/Global 源码 Published。正式构建包含批量无损清理、字段前后对照、原图查看与完整 exifr MIT 通知，复用既有画家/运营入口及公开发现投影；漫画整理和水印仍为 Draft，未部署。

- V0.7-B4-C1 将 EXIF Metadata 扩展为共享文件列表、文件夹导入、单项/批量无损清理与成功结果 ZIP，加入主题斑马纹元数据表和前后字段对照，移除图片预览。检测/清理复用唯一串行通道、现有安全清理与预算，失败可隔离重试，仍保持 Draft。

- V0.7-B1-D1 完成 Image Compressor 冻结双语 SEO 与 Beta 审计，按维护者授权提升源码 Published，保留 C1-R1 最长边步进器。首页、创作身份和发现文件沿用 Registry 投影，AVIF 复用既有按需 Worker/WASM 及许可；漫画整理、水印和 EXIF 继续保持 Draft。B1 收尾，未部署或创建 Tag/Release。

- V0.7-B1-C1 将 Image Compressor 调整为文件列表 / 设置双栏与移动单栏，增加文件夹入口、独立快速/高级草稿和按格式区分的三档强度。复用既有 AVIF Worker/WASM、输出预算与真实格式复检，取消/超时回收仍受原串行通道管理；目标大小仅用于 JPEG/WebP。保持 Draft，不改其他工具业务或发布资格。

- V0.7-A2-D2 完成 Palette Extractor L2 Beta 审计并按维护者授权提升源码为 Published；先同步本地 D1 冻结双语 SEO。CN/Global 正式构建各包含三款工具、17 个 HTML 页面与 16 个公开发现 URL，首页复用画家/动画师既有精选，完整分发 Color Thief / react-colorful MIT 通知。794 项测试与双地区构建通过，真实 Chromium 桌面/手机视口及 9 个 PNG 下载完成核验；L3 真机/跨浏览器与压力范围见模块说明。A2 功能收尾，未部署或创建 Tag/Release。

- V0.7-A2-C4-R2 移除 Palette 系统分享，仅以 PNG 下载交付；分享画布与设置区收敛为自然流，下载跟随设置。新增颜色改用轻量 MIT `react-colorful`；工具模态框右上关闭统一为 44px 轻表面 X，保留键盘焦点与返回。Palette 仍为 Draft。

- V0.7-A2-C4-R1：Palette Extractor（Draft）：分享图收敛为四方向图片与紧凑色带、原图及六种固定比例；移除标题/品牌/日期/装饰等复杂配置。新增颜色支持原生选色与 HEX 同步，专注采样所有色块共用临时预览，色卡操作间距更清晰。

- V0.7-A2-C3 区分指针焦点、键盘焦点和选中态，统一两款图片工作区的焦点边界；Palette 取色增加独立临时预览、Quiet 下拉、Ghost 操作与紧凑新增颜色 Popover。公共 Toast 加强顶部浮层辨识度，保留 Base UI 计时/暂停语义；算法、分享模板和 Draft 资格不变。

- V0.7-A2-C2 整理 Palette 中央画布与响应式工具栏，加入稳定 ID 的颜色位置标记、选择与拖动取色，折叠限制并移除重复工作区说明；导出复用共享唯一命名。公共 Toast 改为紧凑居中提示与连续成功去重，保留错误、可访问性和 Reduced Motion；量化、分享模板及 Draft 资格不变。

- V0.7-A2-C1 将 Palette 调整为纵向创作工作区和紧凑单行色卡，复用 SelectField、缩放/平移几何及专注取色 Dialog；三款图片工具统一轻量状态过渡，保留立即可见的键盘焦点和 Reduced Motion。提色算法、分享模板与 Draft 资格不变。

- V0.7-A1-D2 完成 Image Resize & Crop L2 Beta 资格审计，并按维护者授权提升为 Published。两地区各包含两款工具、完整双语页面、发现链接、按需裁剪资源及 ISC 声明；验证当前 Chromium 桌面/手机视口与实际输出，修复共享 StyleX 在多 CSS 产物中的注入目标，继续保留 Draft/Lab/Fixture 隔离。A1 首版收尾；源码资格不代表部署，L3 跨浏览器/真机与性能压力验证仍按需跟进。

- V0.7-A1-C3 将单图裁剪整合为轻量工作区：缩放/平移、适应画面、预览位图 100%、同区裁剪/构图切换和共享草稿的专注编辑；桌面侧栏、手机横向工具栏，移除下方重复预览。按实际 DOM 尺寸映射裁剪坐标，视图变化不改参数或有效结果，多指冲突保护选区；图片处理、批量/ZIP、隐私及 Draft 发布契约不变。

- V0.7-A1-C2 让 Resize 构图预览默认可见并扩大显示面积；两款图片工具共享原图/结果/并排对比，每侧独立缩放与平移，手机上下排列。任务行显示原图与有效结果的懒加载缩略图，Resize 增加逐项预览；参数失效及时移除结果 URL。公共 Tooltip 悬停改为 150ms，裁剪帮助支持点击，Resize 快速/高级选择态使用 Lavender，「不放大原图」补充简短说明；处理与发布契约不变。

- V0.7-A1-C1 统一两款工具的居中标题与简洁简介，完整功能说明下移至静态指南。Image Resize & Crop 分开工作方式与快速/高级层级，集中文件管理，以裁剪画面为主，单图一次点击完成验证下载；批量改为紧凑任务行及按状态操作。沿用 Converter 的 Token、选择态与表单样式，折叠限制/帮助/预览，保留错误与第三方授权分发；图片处理、任务/ZIP 契约和 Draft 资格不变。

- E2-C 明确 Contract、Unit/Component、Build Artifact 与 Browser Smoke 的职责；专项夹具采集真实构建图并核对 Loader/资源归属，以成功构建后的反例识别提前加载、Draft 依赖泄漏和 Loader 互换，保持日常单 Job CI 不变。
- E2-B 将逐工具编译期资格统一由 Registry 生成，保留显式 Loader 与单一发布来源；隔离源码夹具验证多工具/多地区、私有 JS/Worker/WASM/CSS 排除、共享依赖和发布状态回退，构建守卫按真实地区 Registry 核对路由与目录。
- 完成 D2 源码资格审计，两地区正式静态产物与所需资源可构建；未执行线上部署。
- E1 将 README/AGENTS 整理为简洁入口，建立架构/工作流、四项稳定契约、两条既有决策 ADR 与统一文档索引；五份阶段长文完整归档，保留原路径当前说明和全部研究/验收数据。
