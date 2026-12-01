# 本地化审阅指南

英文是基准内容和缺译时的回退。简中现行文案是语境和维护者用词参考，用目标语言自然表达，首先保证准确、符合当地习惯，再追求完整。结合目标语言的行业使用习惯选择术语，并保持词义与实际产品能力可追溯。

## 文案与术语

| 概念 | 首选中文记录 | 翻译依据 |
| --- | --- | --- |
| QR Code Generator | 二维码生成器 | 使用当地用户常用的搜索词及正文称呼。QR 是缩写。vCard、Wi‑Fi、ECC 和实际静态交付语义独立。 |
| Image Converter / Image Compressor | 图片格式转换 / 图片压缩 | 让标题和语言中的常见动作一致。转换、缩放和压缩分别对应现有能力。 |
| Regex Tester | 正则表达式测试器 | 可保留 Regex 作为当地开发习惯及目录别名。JavaScript 和 flags 的字面示例保真。 |
| UUID Generator | UUID 生成器 | 保留 UUID、v4、v7 等技术标识，周围动作、版本说明和限制自然翻译。 |
| JSON、SVG、PNG、WebGPU、Shader、Mask、Seed | 按当地术语审阅 | 协议与格式稳定标识保留。用户可能熟悉「掩模」「随机种子」，另一些 Locale 可能普遍用原词。完整说明句应本地化。 |

对每个待审词记录 Locale、稳定术语 ID、推荐译法、适用语境、保留英文原因、同义检索词、实例和审阅人。用共用术语表复用同义语境，短按钮和 SEO 可使用不同自然表述。品牌 Tool4Furry、第三方名称、标准名、命令/代码、样例载荷、用户输入、文件名、许可证正文用原文。不能从翻译修改默认值、功能名称对应关系、文件格式、版本、边界或隐私声明。

## 审阅工作流

在对应 `src/i18n/resources/` 模块从英文建立 Key 并使用命名参数，在 `translations` 下登记 Locale ID。新增共享文案需要明确所有者和消费者；站点壳与目录各有构建期投影，静态工具指南与法务使用结构化字段。运行 `pnpm check` 检查调用参数类型，运行 `pnpm i18n:check` 查看无消费者 Key、参数、复数和英文回退报告。按改动范围查看实际页面及主要操作。

1. 译者按稳定 Key 或带标 ID 的结构化字段翻译，查看实际页面、现行英文和用户动作。先标记变量类型、示例及显示边界。
2. 保留占位符名称及参数类型，允许自然调整顺序。按上下文处理量词、标点、多行、复数、问答和动词。结合实际格式测试百分比、字节、日期、负数、单复数和时区差异。
3. 有意保留英文时在消息或术语层明确标注原因。尚未完成的 UI 文案使用可计数的 fallback。一个词同形不能证明漏译。起源文案更新时复核下游译文和已保留术语。
4. 在实际布局审阅标准/长译文、空态/结果/错误、键盘、焦点和读屏名称。共享日期与时间、Tooltip、Toast 和 Canvas/SVG 的用户提示同样检查。CJK 校验实际字形、换行和混排，德法等加长文案验证按钮、表单、侧栏及菜单的轴向空间。
5. SEO 审阅当地意图及正文自然度，结合目录和 FAQ 检查含义一致。正式语言的 Title、Meta Description、H1、Intro、主要步骤、核心能力与限制、FAQ、名称及目录短文案具备实质本地化；技术术语可以原文出现。不能以 Google 能否收录或机械比例替代验收。

## 法务与完整范围

隐私说明、使用条款和许可说明以英文基准及适用地区版本为依据，保留事实、权利义务、数据处理语义和联系渠道。第三方许可证保留完整原文，译文导读可辅助阅读。

本地化范围覆盖首页、关于、404、品牌、页脚、导航、语言和地区切换、工具目录、分类/角色/搜索、共享 UI、29 工具的工作区及帮助、静态 SEO、法务。Draft 工具仍进入译文工作量及 DEV 验收范围，单独计数且排除正式产物。测试必须覆盖真实文本、资源和可用性交付，自动 Key 报告支撑语言审阅。[统计与回退契约](architecture-contract.md)

## 东亚语言术语

| 意义 | 繁體中文 | 日本語 | 한국어 |
| --- | --- | --- | --- |
| 图片压缩 | 圖片壓縮 | 画像圧縮 | 이미지 압축 |
| 调整图片大小 | 調整圖片大小 | 画像リサイズ | 이미지 크기 조절 |
| QR 生成 | QR Code 產生器 | QRコード作成 | QR 코드 생성기 |
| 正则表达式 | 正規表示式 | 正規表現 | 정규 표현식 |
| 添加文件 | 新增檔案 | ファイルを追加 | 파일 추가 |
| 下载 | 下載 | ダウンロード | 다운로드 |
| 预览 | 預覽 | プレビュー | 미리보기 |
| 导出 | 匯出 | 書き出し | 내보내기 |

IPv4、JSON、PNG、SVG、UUID 等保留标准拼写。术语用于建立一致预期，界面短标签及 SEO 可以根据上下文调整。I18N-C 译文以 I18N-B 现行英文和相应地区页面为依据。结合实际页面核对较长 SEO、错误提示、CJK 换行与输入法，并保持隐私条款的本地处理、权利义务、许可范围和联系渠道。

## 欧洲及全球语言术语

| 概念 | Español | Português (Brasil) | Deutsch | Français |
| --- | --- | --- | --- | --- |
| 文件 | Archivo | Arquivo | Datei | Fichier |
| 下载 | Descargar | Baixar | Herunterladen | Télécharger |
| 预览 | Vista previa | Visualização | Vorschau | Aperçu |
| 设置 | Configuración | Configurações | Einstellungen | Paramètres |
| 正则表达式 | Expresión regular | Expressão regular | Regulärer Ausdruck | Expression régulière |
| 时间戳 | Marca de tiempo | Timestamp / carimbo de data e hora | Zeitstempel | Horodatage |
| QR 生成 | Generador de códigos QR | Gerador de QR Code | QR-Code-Generator | Générateur de QR codes |

在实际任务中核对长标签、零与小数的复数、文件限制、错误提示、术语一致性和 SEO 自然度。保持格式、按键、协议、品牌、现有样例及法务语义。 [I18N-D 验收](../../evidence/i18n-d/README.md)

## I18N-F 常用操作

| 概念 | Русский | Italiano | Nederlands | Polski | Türkçe | Bahasa Indonesia |
| --- | --- | --- | --- | --- | --- | --- |
| 文件 | Файл | File | Bestand | Plik | Dosya | File |
| 下载 | Скачать | Scarica | Downloaden | Pobierz | İndir | Unduh |
| 预览 | Предварительный просмотр | Anteprima | Voorbeeld | Podgląd | Önizleme | Pratinjau |
| 设置 | Настройки | Impostazioni | Instellingen | Ustawienia | Ayarlar | Pengaturan |
| QR 生成 | Генератор QR-кодов | Generatore di codici QR | QR-codegenerator | Generator kodów QR | QR Kod Oluşturucu | Generator Kode QR |

俄语和波兰语的计数消息按各自 `one`、`few`、`many` 和 `other` 处理。土耳其语目录搜索采用本地大小写匹配，同时支持 ASCII 格式及协议标识的大小写变体。机器数据沿用原有规则。

## 技术字段与模板

- UUID 标准字段 `rand_a`、`rand_b` 保留原拼写。时间戳用 `horodatage`、`Zeitstempel`、`타임스탬프` 等对应术语。法语重复项使用 `doublon`，时间排序使用 `ordre chronologique`。
- Regex 中的捕获组、前瞻、后顾、转义、贪婪与惰性量词按实际语法说明。法语建议 `groupe de capture`、`assertion avant`、`assertion arrière`。程序标记及代码示例保持原样。
- 核对两种花括号语义。`{name}` 由翻译运行时插值，转义后的 `{{name}}` 用作工具可见的字面模板。翻译说明可调整语序，显示的模板名称及出现次数必须保留。
- 涉及大小、像素数、文件数、隐私处理边界、解码成功或发布状态的文案，审阅时对照实际消费者与资源限制。 [I18N-E 语义及资格记录](../../evidence/i18n-e/README.md)
