import type { ToolPageContent } from '../tool-content';
import { fursonaBadgeWorkshopCopy } from './fursona-badge-workshop-copy';

export const fursonaBadgeWorkshopContent = {
  en: {
    title: 'Fursona Badge Maker & 3D Preview | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.en.title,
    description: 'Create custom furry convention badges with double-sided templates, character cutouts, creative QR codes and lanyards. Preview in 3D and export high-resolution PNG artwork.',
    intro: 'Start with your character artwork and design a badge that feels like your own. Create a rectangular or custom-shaped fursona badge, design both sides, customize the lanyard and hardware, and explore different surface finishes in an interactive 3D workspace before exporting your artwork.',
    features: [
      '**Rectangular and silhouette badges.** Create portrait or landscape rectangular badges, or generate a custom outline from transparent character artwork. Adjust physical dimensions, thickness, outline margins and nameplate placement.',
      '**Double-sided badge design.** Choose from five front-side and three back-side templates, including minimal artwork, portraits, character profiles, full-bleed posters, character displays and QR contact layouts. Import complete badge artwork if you already have a design.',
      '**Artwork and backgrounds.** Import your own character images, adjust their composition and scale, customize image frames where supported, and choose curated backgrounds, custom images and colors.',
      '**Automatic background removal.** Use fast or detailed browser-based models to prepare transparent character artwork for badge designs and custom silhouettes.',
      '**Creative QR codes.** Encode links or plain text with nine QR styles and customizable colors. Use your own image with the image halftone style, or customize two independent QR codes in the dual-code template.',
      '**Personalized lanyards.** Design both sides of the ribbon with solid colors, stripes, text or repeating images. Adjust its dimensions and choose a ring, swivel hook or lobster clasp.',
      '**Live 3D preview.** Rotate and inspect your badge and lanyard with five surface finishes: glossy, matte, frosted, grain and rubber. Explore their appearance under different lighting conditions.',
      '**High-resolution exports.** Preview the actual output before downloading badge artwork, full-length lanyard designs or a 3D product render. Export both sides together as a ZIP archive.',
    ],
    steps: [
      '**Choose a badge shape:** Start with a rectangular badge or generate a custom silhouette from transparent character artwork. Adjust the dimensions and physical properties.',
      '**Design both sides:** Choose templates, add character artwork, text and QR codes, and customize the backgrounds and colors.',
      '**Customize the lanyard:** Set the ribbon dimensions, design its inner and outer surfaces, and choose the hardware type and metal color.',
      '**Inspect the 3D product:** Rotate, pan and zoom to explore the finished design under different surface finishes and lighting conditions.',
      '**Preview and export:** Select the artwork or product render you need, inspect the output preview, and download the PNG files or a double-sided ZIP archive.',
    ],
    limitations: [
      'Custom silhouettes depend on the transparency and shape of the source artwork. Background removal can prepare opaque images, while complex silhouettes may require adjustments to the outline margin and smoothing.',
      'The 3D preview requires WebGL support. Background removal downloads model resources when first used, and processing speed depends on your device.',
      'Badge and lanyard artwork is exported at 300 PPI, while product renders have a 2400-pixel long edge. Practical image sizes depend on browser and device resources.',
      'Creative QR code readability depends on the style, color contrast, background, printed size and surface finish. Test your design with a phone before production.',
      'The workshop provides fixed-layout templates and complete artwork import rather than a freeform layer editor, professional prepress software or manufacturing-ready CAD files.',
      'The 3D materials and physical structure are visual references. Confirm dimensions, cutting requirements, hole placement, printed colors and hardware specifications with your manufacturer.',
    ],
    faq: [
      {
        question: 'What can I create with Fursona Badge Workshop?',
        answer: 'You can design badges for furry conventions, fursuit events, social gatherings or personal collections. Create a rectangular badge or a custom-shaped character badge, customize its lanyard, and inspect the finished design in 3D.',
      },
      {
        question: 'How do I make a custom-shaped badge from my fursona artwork?',
        answer: 'Select the silhouette shape in the 3D workspace and import transparent character artwork. The tool generates an outline from the character. If your image has a solid background, use background removal first, then adjust the outline margin, smoothing and nameplate placement.',
      },
      {
        question: 'Can I design the front and back separately?',
        answer: 'Yes. Both sides share the same physical badge shape, but their templates, artwork, text, backgrounds and supported QR content can be edited independently. You can also import complete artwork for either side.',
      },
      {
        question: 'What can I put in a badge QR code?',
        answer: 'QR codes can contain links or plain text, making them useful for personal websites, social profiles, portfolios and other contact information. Choose a creative style and color, then test the code with your phone before printing.',
      },
      {
        question: 'Can the inside and outside of the lanyard have different designs?',
        answer: 'Yes. Each side supports solid colors, stripes, typography and repeating image patterns. The inner side can also reuse the outer design. Both sides can be exported separately.',
      },
      {
        question: 'Can I preview different badge materials?',
        answer: 'Yes. The 3D workspace includes glossy, matte, frosted, grain and rubber finishes, along with different lighting conditions, physical thicknesses, lanyards and metallic hardware.',
      },
      {
        question: 'Can I send the exported artwork to a badge manufacturer?',
        answer: "Yes, as artwork or design references. Badge faces and lanyard designs are exported as PNG images at 300 PPI, based on the selected physical dimensions. Confirm the manufacturer's file, cutting and printing requirements before placing an order.",
      },
      {
        question: 'Is my character artwork uploaded to a server?',
        answer: 'No. Image editing, silhouette generation, QR creation, background removal, 3D rendering and exporting take place locally in your browser. Tool resources such as curated images and background removal models are downloaded when needed.',
      },
    ],
  },
  zh: {
    title: '兽牌工坊 - 在线兽牌设计与 3D 预览 | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.zh.title,
    description: '在线制作兽牌与兽展胸牌，支持矩形和角色轮廓、双面模板、创意二维码及挂绳印花设计。实时预览三维材质与连接件，导出高清牌面、挂绳图案和成品效果图。',
    intro: '从一张角色立绘开始，设计属于你的兽牌。选择矩形或角色轮廓，编辑正反面图案，搭配挂绳、连接件及表面工艺，在三维工作台中观察成品效果，并将设计导出为可供制作参考的高清图片。',
    features: [
      '**矩形与角色轮廓。** 支持横版和竖版矩形兽牌，也可以根据透明角色素材生成异形轮廓，调整实体尺寸、厚度、外缘留边及文字底板位置。',
      '**双面牌面设计。** 提供五套正面模板及三套背面模板，涵盖极简主视觉、肖像、图文身份、全幅海报、立绘展示及二维码联络。也支持直接导入完整设计图。',
      '**图片与背景。** 导入自己的角色图片，调整构图、缩放及适用模板的图片区尺寸，选择精选背景、自定义图片与颜色。',
      '**自动抠图。** 使用浏览器端快速或精细模型移除图片背景，为角色立绘和轮廓兽牌准备透明素材。',
      '**创意二维码。** 支持普通文字与链接，提供九种二维码样式及自定义颜色。图像半调样式可以使用自己的图片，双码模板支持分别编辑两个二维码。',
      '**个性化挂绳。** 独立设计织带内外侧的纯色、条纹、文字及重复图案，调整物理规格，并选择圆环扣、旋转挂扣或龙虾扣。',
      '**实时三维预览。** 从不同角度观察兽牌与挂绳，体验光面、哑面、细磨砂、颗粒和橡胶五种表面质感，以及不同灯光下的反射效果。',
      '**高清素材导出。** 在导出前查看真实产物预览，下载正反面图案、完整挂绳印花或三维成品效果图。双面素材可自动打包为 ZIP。',
    ],
    steps: [
      '**选择兽牌形状：** 使用矩形牌面，或导入透明角色图片生成异形轮廓，调整尺寸及实体规格。',
      '**设计正反面：** 选择适合的牌面模板，添加角色名称、文字、图片及二维码，调整背景和配色。',
      '**设计挂绳：** 设置织带尺寸及内外侧印花，选择连接件类型与金属颜色。',
      '**观察三维成品：** 旋转、平移和缩放兽牌，切换表面工艺与灯光，检查整体设计效果。',
      '**预览并导出：** 选择需要的交付内容，确认实际预览后下载高清 PNG 或双面 ZIP 文件。',
    ],
    limitations: [
      '角色轮廓依赖图片的透明通道及有效主体。不透明图片可以先使用自动抠图功能处理，复杂轮廓可能需要调整留边和平滑程度。',
      '三维预览依赖浏览器的 WebGL 支持。自动抠图首次使用时需要下载模型资源，实际处理速度取决于设备性能。',
      '牌面及挂绳印花采用 300 PPI 像素密度导出，成品效果图的长边为 2400 像素。实际可处理的图片尺寸受浏览器及设备资源影响。',
      '创意二维码的识读效果与样式、颜色对比、背景、印刷尺寸及表面工艺有关，建议使用手机扫描确认。',
      '当前提供固定版式模板及完整设计图导入，不提供自由图层编辑、专业印前排版或可生产的三维 CAD 文件。',
      '三维材质和实体结构用于视觉设计参考，不代表实际制造规格。制作前应与商家确认尺寸、裁切、孔位、印刷颜色及连接件要求。',
    ],
    faq: [
      {
        question: '兽牌工坊可以制作什么？',
        answer: '你可以设计用于兽展、兽装活动、社交交流或个人收藏的兽牌，包括矩形胸牌和依据角色立绘生成的异形挂牌，同时设计配套挂绳并观察三维成品效果。',
      },
      {
        question: '如何使用自己的兽设图片制作异形兽牌？',
        answer: '在三维工作区选择角色轮廓，导入带透明背景的角色图片，工具会根据主体生成实体轮廓。如果图片没有透明背景，可以先使用自动抠图，再调整外缘留边、平滑程度及文字底板位置。',
      },
      {
        question: '可以分别设计兽牌的正面和背面吗？',
        answer: '可以。正反面共用同一个实体形状，但图案、模板、文字、背景及适用的二维码内容可以独立编辑。也可以直接导入自己已经设计好的完整牌面。',
      },
      {
        question: '兽牌上的二维码可以链接到哪些内容？',
        answer: '二维码支持普通文字及链接，可以用于个人主页、社交媒体、作品集或其他联系入口。你可以选择创意样式及颜色，并在导出前使用手机测试识读效果。',
      },
      {
        question: '挂绳的内侧和外侧可以使用不同图案吗？',
        answer: '可以。内外侧分别支持纯色、条纹、文字和图案印花，也可以让内侧复用外侧设计。两面的最终图案可以分别导出。',
      },
      {
        question: '可以预览不同材质的兽牌吗？',
        answer: '可以。三维工作台提供光面、哑面、细磨砂、颗粒和橡胶五种表面工艺，并支持不同灯光、实体厚度、挂绳和金属连接件的观察。',
      },
      {
        question: '导出的图片可以交给商家制作实体兽牌吗？',
        answer: '可以作为制作素材或设计参考。兽牌正反面及挂绳印花以 300 PPI 的像素密度输出 PNG 图片，并保留实际设计尺寸关系。正式制作前仍需确认商家的文件、裁切及印刷要求。',
      },
      {
        question: '我的角色图片会上传到服务器吗？',
        answer: '不会。图片编辑、轮廓生成、二维码制作、自动抠图、三维渲染及导出均在浏览器本地完成。精选素材和抠图模型等工具资源按需从网络加载。',
      },
    ],
  },
  'zh-Hant': {
    title: '獸牌工坊 - 線上獸牌設計與 3D 預覽 | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy['zh-Hant'].title,
    description: '線上製作獸牌與獸展胸牌，支援矩形和角色輪廓、雙面範本、創意 QR 碼及掛繩印花設計。即時預覽 3D 材質與連線件，匯出高解析度牌面、掛繩圖案和成品效果圖。',
    intro: '從一張角色立繪開始，設計屬於你的獸牌。選擇矩形或角色輪廓，編輯正反面圖案，搭配掛繩、連線件及表面工藝，在 3D 工作臺中觀察成品效果，並將設計匯出為可供製作參考的高解析度圖片。',
    features: [
      '**矩形與角色輪廓。** 支援橫式和直式矩形獸牌，也可以根據透明角色素材生成不規則造型輪廓，調整實體尺寸、厚度、外緣留邊及文字底板位置。',
      '**雙面牌面設計。** 提供五套正面範本及三套背面範本，涵蓋極簡主視覺、肖像、圖文身份、全幅海報、立繪展示及 QR 碼聯絡。也支援直接匯入完整設計圖。',
      '**圖片與背景。** 匯入自己的角色圖片，調整構圖、縮放及適用範本的圖片區尺寸，選擇精選背景、自訂圖片與顏色。',
      '**自動去背。** 使用瀏覽器端快速或精細模型移除圖片背景，為角色立繪和輪廓獸牌準備透明素材。',
      '**創意 QR 碼。** 支援普通文字與連結，提供九種 QR 碼樣式及自訂顏色。影像半調樣式可以使用自己的圖片，雙碼範本支援分別編輯兩個 QR 碼。',
      '**個人化掛繩。** 獨立設計織帶內外側的純色、條紋、文字及重複圖案，調整物理規格，並選擇圓環扣、旋轉掛扣或龍蝦扣。',
      '**即時 3D 預覽。** 從不同角度觀察獸牌與掛繩，體驗光面、霧面、細磨砂、顆粒和橡膠五種表面質感，以及不同燈光下的反射效果。',
      '**高解析度素材匯出。** 在匯出前檢視真實產物預覽，下載正反面圖案、完整掛繩印花或 3D 成品效果圖。雙面素材可自動封裝為 ZIP。',
    ],
    steps: [
      '**選擇獸牌形狀：** 使用矩形牌面，或匯入透明角色圖片生成不規則造型輪廓，調整尺寸及實體規格。',
      '**設計正反面：** 選擇適合的牌面範本，新增角色名稱、文字、圖片及 QR 碼，調整背景和配色。',
      '**設計掛繩：** 設定織帶尺寸及內外側印花，選擇連線件型別與金屬顏色。',
      '**觀察 3D 成品：** 旋轉、平移和縮放獸牌，切換表面工藝與燈光，檢查整體設計效果。',
      '**預覽並匯出：** 選擇需要的交付內容，確認實際預覽後下載高解析度 PNG 或雙面 ZIP 檔案。',
    ],
    limitations: [
      '角色輪廓依賴圖片的透明通道及有效主體。不透明圖片可以先使用自動去背功能處理，複雜輪廓可能需要調整留邊和平滑程度。',
      '3D 預覽依賴瀏覽器的 WebGL 支援。自動去背首次使用時需要下載模型檔案，實際處理速度取決於裝置效能。',
      '牌面及掛繩印花采用 300 PPI 畫素密度匯出，成品效果圖的長邊為 2400 畫素。實際可處理的圖片尺寸受瀏覽器及裝置資源影響。',
      '創意 QR 碼的識讀效果與樣式、顏色對比、背景、印刷尺寸及表面工藝有關，建議使用手機掃描確認。',
      '當前提供固定版式範本及完整設計圖匯入，不提供自由圖層編輯、專業印前排版或可生產的 3D CAD 檔案。',
      '3D 材質和實體結構用於視覺設計參考，不代表實際製造規格。製作前應與商家確認尺寸、裁切、孔位、印刷顏色及連線件要求。',
    ],
    faq: [
      {
        question: '獸牌工坊可以製作什麼？',
        answer: '你可以設計用於獸展、獸裝活動、社交交流或個人收藏的獸牌，包括矩形胸牌和依據角色立繪生成的不規則造型掛牌，同時設計配套掛繩並觀察 3D 成品效果。',
      },
      {
        question: '如何使用自己的獸設圖片製作不規則造型獸牌？',
        answer: '在 3D 工作區選擇角色輪廓，匯入帶透明背景的角色圖片，工具會根據主體生成實體輪廓。如果圖片沒有透明背景，可以先使用自動去背，再調整外緣留邊、平滑程度及文字底板位置。',
      },
      {
        question: '可以分別設計獸牌的正面和背面嗎？',
        answer: '可以。正反面共用同一個實體形狀，但圖案、範本、文字、背景及適用的 QR 碼內容可以獨立編輯。也可以直接匯入自己已經設計好的完整牌面。',
      },
      {
        question: '獸牌上的 QR 碼可以連結到哪些內容？',
        answer: 'QR 碼支援普通文字及連結，可以用於個人主頁、社交媒體、作品集或其他聯絡入口。你可以選擇創意樣式及顏色，並在匯出前使用手機測試識讀效果。',
      },
      {
        question: '掛繩的內側和外側可以使用不同圖案嗎？',
        answer: '可以。內外側分別支援純色、條紋、文字和圖案印花，也可以讓內側複用外側設計。兩面的最終圖案可以分別匯出。',
      },
      {
        question: '可以預覽不同材質的獸牌嗎？',
        answer: '可以。3D 工作臺提供光面、霧面、細磨砂、顆粒和橡膠五種表面工藝，並支援不同燈光、實體厚度、掛繩和金屬連線件的觀察。',
      },
      {
        question: '匯出的圖片可以交給商家制作實體獸牌嗎？',
        answer: '可以作為製作素材或設計參考。獸牌正反面及掛繩印花以 300 PPI 的畫素密度輸出 PNG 圖片，並保留實際設計尺寸關係。正式製作前仍需確認商家的檔案、裁切及印刷要求。',
      },
      {
        question: '我的角色圖片會上傳到伺服器嗎？',
        answer: '不會。圖片編輯、輪廓生成、QR 碼製作、自動去背、3D 算繪及匯出均在瀏覽器本地完成。精選素材和去背模型等工具資源按需從網路載入。',
      },
    ],
  },
  ja: {
    title: 'ファーソナバッジ作成と3Dプレビュー | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.ja.title,
    description: '両面テンプレート、キャラクターの切り抜き、クリエイティブなQRコード、ストラップを使って、ファーリーイベント用のバッジを作成。3Dで確認し、高解像度のPNGを書き出せます。',
    intro: 'キャラクターのイラストから、自分だけのバッジを作りましょう。長方形またはキャラクターの輪郭に沿った形で両面をデザインし、ストラップと金具を選べます。書き出す前に、3Dワークスペースで表面の仕上がりを確認できます。',
    features: [
      '**長方形とシルエット。** 縦型・横型の長方形バッジを作成したり、背景が透明なキャラクターイラストから輪郭を生成したりできます。実寸、厚さ、輪郭の余白、文字プレートの位置を調整できます。',
      '**両面デザイン。** 表面5種、裏面3種のテンプレートを用意しています。シンプルな図柄、肖像、プロフィール、全面ポスター、立ち絵、QRコード付き連絡先などに対応し、完成済みのデザインも読み込めます。',
      '**画像と背景。** キャラクター画像を読み込み、構図や拡大率、対応テンプレートの画像枠を調整できます。用意された背景のほか、好きな画像や色も使えます。',
      '**背景の自動除去。** ブラウザーで動作する高速・高精細モデルで、バッジのデザインや輪郭の生成に使う透過画像を作れます。',
      '**クリエイティブなQRコード。** リンクやテキストを9種のスタイルでコード化し、色を変更できます。ハーフトーンのスタイルには画像を指定でき、QRコード2個のテンプレートでは各コードを別々に編集できます。',
      '**オリジナルのストラップ。** ベルトの内側と外側に、単色、ストライプ、文字、繰り返し画像を設定できます。寸法を調整し、リング、回転フック、カニカンから金具を選べます。',
      '**リアルタイム3Dプレビュー。** バッジとストラップを回転させ、光沢、マット、細目マット、粒状、ゴム調の5種の仕上げを、異なる照明で確認できます。',
      '**高解像度の書き出し。** バッジの図柄、ストラップ全長の印刷柄、3Dの完成イメージを、実際の出力で確認してからダウンロードできます。両面はZIPにまとめられます。',
    ],
    steps: [
      '**形状を選ぶ：** 長方形のバッジを選ぶか、背景が透明なキャラクターイラストから輪郭を生成します。寸法や厚さなどを調整します。',
      '**両面をデザインする：** テンプレートを選び、キャラクター画像、文字、QRコードを追加して、背景や配色を調整します。',
      '**ストラップを作る：** ベルトの寸法と内側・外側の印刷柄を決め、金具の種類と金属色を選びます。',
      '**3Dで仕上がりを確認する：** 回転、移動、ズームで角度を変え、表面の仕上げや照明を切り替えます。',
      '**プレビューして書き出す：** 必要な図柄や3D画像を選び、プレビューを確認してからPNGまたは両面入りのZIPをダウンロードします。',
    ],
    limitations: [
      '輪郭の生成は元画像の透過と形状に依存します。不透明な画像は背景除去で処理でき、複雑な輪郭では余白や平滑化の調整が必要な場合があります。',
      '3DプレビューにはWebGL対応が必要です。背景除去の初回使用時にはモデルをダウンロードします。処理速度は端末の性能に依存します。',
      'バッジとストラップの図柄は300 PPIで書き出され、3D画像の長辺は2400ピクセルです。扱える画像サイズはブラウザーと端末のリソースによって異なります。',
      'クリエイティブなQRコードの読み取りやすさは、スタイル、色のコントラスト、背景、印刷時のサイズ、表面の仕上げに左右されます。制作前にスマートフォンで読み取りを確認してください。',
      '固定レイアウトのテンプレートと完成済みデザインの読み込みに対応します。自由なレイヤー編集、専門的な印刷用データの面付け、製造用CADファイルは対象外です。',
      '3Dで表示される材質や構造は外観を検討するためのものです。寸法、裁断、穴の位置、印刷色、金具の仕様は製造元に確認してください。',
    ],
    faq: [
      {
        question: 'ファーソナバッジ工房では何を作れますか？',
        answer: 'ファーリーイベント、着ぐるみの集まり、交流会、個人コレクション向けのバッジをデザインできます。長方形やキャラクターの輪郭に沿ったバッジを作り、ストラップを組み合わせて、3Dで仕上がりを確認できます。',
      },
      {
        question: '自分のファーソナのイラストから、輪郭に沿ったバッジを作るには？',
        answer: '3Dワークスペースでシルエットの形状を選び、背景が透明なキャラクター画像を読み込みます。キャラクターの外形から輪郭が作られます。背景がある画像は先に背景を除去し、輪郭の余白、平滑化、文字プレートの位置を調整してください。',
      },
      {
        question: '表面と裏面を別々にデザインできますか？',
        answer: 'はい。物理的な形状は共通ですが、テンプレート、図柄、文字、背景、対応するQRコードの内容は独立して編集できます。どちらの面にも完成済みのデザインを読み込めます。',
      },
      {
        question: 'バッジのQRコードにはどんな内容を入れられますか？',
        answer: 'リンクやテキストを入れられます。個人サイト、SNS、ポートフォリオ、連絡先などに使えます。スタイルや配色を選び、印刷前にスマートフォンで読み取れるか確認してください。',
      },
      {
        question: 'ストラップの内側と外側で異なる柄を使えますか？',
        answer: 'はい。両面に単色、ストライプ、文字、繰り返し画像を別々に設定できます。内側に外側と同じ柄を使うこともでき、書き出しは面ごとに行えます。',
      },
      {
        question: 'バッジの表面仕上げを比較できますか？',
        answer: 'はい。光沢、マット、細目マット、粒状、ゴム調の5種を、異なる照明や厚さ、ストラップ、金属製の金具と組み合わせて3Dで確認できます。',
      },
      {
        question: '書き出した画像を製造元に渡せますか？',
        answer: '制作素材やデザインの参考として使えます。バッジ両面とストラップの図柄は、指定した実寸に基づいて300 PPIのPNGで出力されます。発注前にファイル形式、裁断、印刷の要件を製造元に確認してください。',
      },
      {
        question: 'キャラクター画像はサーバーにアップロードされますか？',
        answer: 'いいえ。画像編集、輪郭生成、QRコードの作成、背景除去、3D表示、書き出しはブラウザー内で行われます。用意された画像や背景除去モデルなどのツール用リソースは、必要に応じてダウンロードされます。',
      },
    ],
  },
  ko: {
    title: '퍼소나 배지 만들기 및 3D 미리보기 | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.ko.title,
    description: '양면 템플릿, 캐릭터 누끼, 창작 QR 코드와 목걸이 줄을 이용해 퍼리 행사 배지를 만드세요. 3D로 미리 보고 고해상도 PNG 도안을 내보낼 수 있습니다.',
    intro: '캐릭터 일러스트에서 시작해 나만의 퍼소나 배지를 만들어 보세요. 직사각형이나 캐릭터 윤곽을 선택하고 앞뒷면을 디자인한 뒤, 목걸이 줄과 연결 부품을 조합하세요. 도안을 내보내기 전에 3D 작업 공간에서 다양한 표면 마감을 살펴볼 수 있습니다.',
    features: [
      '**직사각형과 윤곽 배지.** 세로형과 가로형 직사각형 배지를 만들거나 투명 배경의 캐릭터 일러스트에서 윤곽을 생성할 수 있습니다. 실제 크기, 두께, 윤곽 여백과 이름판 위치를 조정하세요.',
      '**양면 배지 디자인.** 앞면 5종과 뒷면 3종의 템플릿을 제공합니다. 미니멀 도안, 인물 이미지, 캐릭터 프로필, 전면 포스터, 캐릭터 일러스트, QR 연락처 레이아웃 중에서 선택하거나 완성한 도안을 가져올 수 있습니다.',
      '**이미지와 배경.** 캐릭터 이미지를 가져와 구도와 크기를 조정하고, 지원되는 템플릿의 이미지 영역을 변경하세요. 제공되는 배경이나 원하는 이미지와 색을 사용할 수 있습니다.',
      '**자동 배경 제거.** 브라우저에서 작동하는 빠른 모델 또는 정밀 모델로 배지와 윤곽에 사용할 투명 캐릭터 이미지를 준비할 수 있습니다.',
      '**창작 QR 코드.** 링크나 일반 텍스트를 9가지 스타일과 원하는 색으로 표현할 수 있습니다. 이미지 하프톤 스타일에 직접 고른 이미지를 넣거나, QR 코드 2개가 있는 템플릿에서 코드를 각각 편집하세요.',
      '**맞춤 목걸이 줄.** 줄 안팎에 단색, 줄무늬, 글자 또는 반복 이미지를 넣을 수 있습니다. 실제 크기를 정하고 링, 회전 고리, 랍스터 잠금장치 중에서 선택하세요.',
      '**실시간 3D 미리보기.** 배지와 목걸이 줄을 돌려 보며 유광, 무광, 미세 무광, 입자 질감, 고무 질감의 다섯 가지 마감과 조명에 따른 차이를 확인하세요.',
      '**고해상도 내보내기.** 배지 도안, 목걸이 줄 전체 인쇄 도안이나 완성품 3D 이미지를 실제 파일로 미리 본 뒤 다운로드하세요. 양면 도안은 ZIP으로 묶을 수 있습니다.',
    ],
    steps: [
      '**배지 모양 선택:** 직사각형을 선택하거나 투명 배경의 캐릭터 일러스트에서 윤곽을 만들고 크기와 실제 규격을 조정하세요.',
      '**앞뒷면 디자인:** 템플릿을 고르고 캐릭터 이미지와 글자, QR 코드를 넣은 뒤 배경과 색을 조정하세요.',
      '**목걸이 줄 디자인:** 줄의 크기와 안팎의 인쇄 도안을 정하고, 연결 부품 유형과 금속 색상을 고르세요.',
      '**3D로 완성품 확인:** 배지를 회전·이동·확대하면서 서로 다른 표면 마감과 조명에서 완성품을 살펴보세요.',
      '**미리 보고 내보내기:** 필요한 도안이나 완성품 이미지를 고르고 실제 미리보기를 확인한 뒤 PNG 또는 양면 ZIP을 다운로드하세요.',
    ],
    limitations: [
      '윤곽은 원본 이미지의 투명도와 모양에 따라 달라집니다. 불투명한 이미지는 먼저 배경을 제거할 수 있으며, 복잡한 모양은 윤곽 여백과 매끄럽게 처리하는 정도를 조절해야 할 수 있습니다.',
      '3D 미리보기에는 WebGL을 지원하는 브라우저가 필요합니다. 배경 제거 모델은 처음 사용할 때 다운로드하며, 처리 속도는 기기 성능에 따라 달라집니다.',
      '배지와 목걸이 줄 도안은 300 PPI로 출력되며, 완성품 이미지의 긴 변은 2400픽셀입니다. 처리 가능한 이미지 크기는 브라우저와 기기의 리소스에 따라 달라집니다.',
      '창작 QR 코드의 인식 여부는 스타일, 색 대비, 배경, 인쇄 크기와 표면 마감에 따라 달라집니다. 제작 전에 휴대전화로 스캔해 보세요.',
      '고정 레이아웃 템플릿과 완성 도안 가져오기를 제공합니다. 자유로운 레이어 편집, 전문 인쇄 전처리, 제조용 CAD 파일은 지원하지 않습니다.',
      '3D 재질과 구조는 시각적 참고용입니다. 제작 전에 크기, 재단, 구멍 위치, 인쇄 색상과 연결 부품 사양을 제작 업체와 확인하세요.',
    ],
    faq: [
      {
        question: '퍼소나 배지 공방에서 무엇을 만들 수 있나요?',
        answer: '퍼리 행사, 퍼슈트 행사, 친목 모임이나 개인 소장용 배지를 디자인할 수 있습니다. 직사각형 배지나 캐릭터 모양 배지와 어울리는 목걸이 줄을 만들고 완성품을 3D로 살펴볼 수 있습니다.',
      },
      {
        question: '내 퍼소나 일러스트로 캐릭터 모양의 배지를 만들려면 어떻게 하나요?',
        answer: '3D 작업 공간에서 캐릭터 윤곽을 선택하고 배경이 투명한 캐릭터 이미지를 가져오세요. 캐릭터 형태에 따라 윤곽을 생성합니다. 배경이 있는 이미지는 먼저 배경을 제거한 후 윤곽 여백, 매끄럽게 처리하는 정도와 이름판 위치를 조정하세요.',
      },
      {
        question: '앞면과 뒷면을 따로 디자인할 수 있나요?',
        answer: '네. 실제 배지 모양은 같지만 템플릿, 도안, 글자, 배경과 지원되는 QR 코드 내용은 따로 편집할 수 있습니다. 각 면에 완성한 도안을 가져올 수도 있습니다.',
      },
      {
        question: '배지의 QR 코드에 어떤 내용을 넣을 수 있나요?',
        answer: '링크나 일반 텍스트를 넣을 수 있어 개인 웹사이트, 소셜 프로필, 포트폴리오, 연락처 등에 활용할 수 있습니다. 원하는 스타일과 색상을 정하고 인쇄하기 전에 휴대전화로 스캔해 보세요.',
      },
      {
        question: '목걸이 줄의 안팎에 서로 다른 도안을 쓸 수 있나요?',
        answer: '네. 양쪽에 단색, 줄무늬, 글자, 반복 이미지를 각각 넣을 수 있습니다. 안쪽에 바깥쪽 도안을 그대로 적용할 수도 있으며, 각 면을 따로 내보낼 수 있습니다.',
      },
      {
        question: '배지의 다양한 재질을 미리 볼 수 있나요?',
        answer: '네. 3D 작업 공간에서 유광, 무광, 미세 무광, 입자 질감, 고무 질감을 선택하고, 조명, 실제 두께, 목걸이 줄과 금속 연결 부품에 따른 모습을 살펴볼 수 있습니다.',
      },
      {
        question: '내보낸 도안을 배지 제작 업체에 전달할 수 있나요?',
        answer: '네. 제작 도안이나 디자인 참고 자료로 사용할 수 있습니다. 배지 앞뒷면과 목걸이 줄 도안은 지정한 실제 크기를 기준으로 300 PPI PNG로 출력됩니다. 주문 전에 파일, 재단 및 인쇄 요건을 업체에 확인하세요.',
      },
      {
        question: '캐릭터 이미지가 서버에 업로드되나요?',
        answer: '아니요. 이미지 편집, 윤곽 생성, QR 코드 제작, 배경 제거, 3D 표시와 내보내기는 브라우저 안에서 이루어집니다. 제공 이미지와 배경 제거 모델 등 도구 리소스는 필요할 때 다운로드합니다.',
      },
    ],
  },
  es: {
    title: 'Diseña insignias fursona con vista previa en 3D | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.es.title,
    description: 'Crea acreditaciones furry para convenciones con plantillas de doble cara, siluetas de personajes, códigos QR creativos y cordones. Previsualízalas en 3D y exporta PNG en alta resolución.',
    intro: 'Parte de una ilustración de tu personaje y diseña una insignia a tu gusto. Elige un formato rectangular o una silueta personalizada, diseña ambas caras, personaliza el cordón y sus enganches y explora distintos acabados en un espacio 3D interactivo antes de exportar.',
    features: [
      '**Insignias rectangulares y de silueta.** Crea insignias rectangulares verticales u horizontales o genera un contorno a partir de una ilustración transparente. Ajusta las dimensiones físicas, el grosor, el margen del contorno y la posición de la placa del nombre.',
      '**Diseño de doble cara.** Elige entre cinco plantillas de anverso y tres de reverso, con diseños minimalistas, retratos, perfiles de personajes, carteles a sangre, ilustraciones de personajes y composiciones de contacto con QR. También puedes importar un diseño completo.',
      '**Imágenes y fondos.** Importa imágenes de tu personaje, ajusta el encuadre y la escala, modifica el marco de imagen en las plantillas compatibles y elige entre fondos seleccionados, imágenes propias y colores.',
      '**Eliminación automática del fondo.** Usa un modelo rápido o detallado en el navegador para preparar ilustraciones transparentes para las insignias y sus siluetas.',
      '**Códigos QR creativos.** Codifica enlaces o texto con nueve estilos QR y colores personalizables. Usa una imagen propia en el estilo de semitono o configura dos códigos independientes en la plantilla de doble QR.',
      '**Cordones personalizados.** Diseña ambas caras con colores lisos, rayas, texto o imágenes repetidas. Ajusta las dimensiones y elige una anilla, un gancho giratorio o un cierre de mosquetón.',
      '**Vista previa 3D en directo.** Gira e inspecciona la insignia y el cordón con cinco acabados: brillante, mate, satinado, granulado y goma. Observa su aspecto con distintas iluminaciones.',
      '**Exportación en alta resolución.** Comprueba el resultado real antes de descargar el diseño de la insignia, el estampado completo del cordón o una imagen 3D del producto. Exporta las dos caras juntas en un ZIP.',
    ],
    steps: [
      '**Elige la forma:** Parte de una insignia rectangular o crea una silueta a partir de una ilustración transparente. Ajusta las dimensiones y las propiedades físicas.',
      '**Diseña ambas caras:** Elige las plantillas, añade imágenes, texto y códigos QR y personaliza los fondos y los colores.',
      '**Personaliza el cordón:** Ajusta las dimensiones de la cinta, diseña sus caras interna y externa y elige el enganche y el color del metal.',
      '**Inspecciona el producto en 3D:** Gira, desplaza y amplía la vista para comprobar el diseño con distintos acabados e iluminaciones.',
      '**Previsualiza y exporta:** Elige el diseño o la imagen del producto, revisa la vista previa y descarga los PNG o un ZIP con ambas caras.',
    ],
    limitations: [
      'Las siluetas dependen de la transparencia y la forma de la imagen original. Puedes quitar el fondo de una imagen opaca. Los contornos complejos pueden requerir ajustes del margen y el suavizado.',
      'La vista 3D requiere WebGL. La eliminación del fondo descarga los modelos al usarlos por primera vez y su velocidad depende del dispositivo.',
      'Los diseños de insignias y cordones se exportan a 300 PPI. El lado mayor de las imágenes 3D mide 2400 píxeles. El tamaño de imagen viable depende de los recursos del navegador y del dispositivo.',
      'La legibilidad de los QR creativos depende del estilo, el contraste, el fondo, el tamaño de impresión y el acabado. Prueba el código con un móvil antes de fabricar.',
      'El taller ofrece plantillas de composición fija e importación de diseños completos. No ofrece edición libre por capas, preimpresión profesional ni archivos CAD listos para fabricar.',
      'Los materiales 3D y la estructura física sirven de referencia visual. Confirma las dimensiones, el corte, la posición del orificio, los colores de impresión y los enganches con el fabricante.',
    ],
    faq: [
      {
        question: '¿Qué puedo crear con el Taller de insignias fursona?',
        answer: 'Puedes diseñar insignias para convenciones furry, eventos de fursuit, encuentros sociales o colecciones personales. Crea una insignia rectangular o con la silueta de tu personaje, personaliza el cordón e inspecciona el resultado en 3D.',
      },
      {
        question: '¿Cómo hago una insignia con la silueta de mi fursona?',
        answer: 'Elige la forma de silueta en el espacio 3D e importa una imagen transparente. La herramienta extrae el contorno del personaje. Si la imagen tiene fondo, quítalo primero y ajusta el margen, el suavizado y la posición de la placa del nombre.',
      },
      {
        question: '¿Puedo diseñar el anverso y el reverso por separado?',
        answer: 'Sí. Ambas caras comparten la forma física, pero puedes editar por separado las plantillas, imágenes, textos, fondos y contenido QR admitido. También puedes importar un diseño completo para cualquiera de ellas.',
      },
      {
        question: '¿Qué puedo incluir en el código QR de una insignia?',
        answer: 'Puedes incluir enlaces o texto, por ejemplo, un sitio web, un perfil social, un portafolio u otro contacto. Elige un estilo y un color y prueba el código con el móvil antes de imprimir.',
      },
      {
        question: '¿Pueden tener diseños distintos el interior y el exterior del cordón?',
        answer: 'Sí. Cada cara admite colores lisos, rayas, texto e imágenes repetidas. El interior también puede reutilizar el diseño exterior. Ambas caras pueden exportarse por separado.',
      },
      {
        question: '¿Puedo previsualizar distintos materiales?',
        answer: 'Sí. El espacio 3D incluye acabados brillante, mate, satinado, granulado y de goma, así como distintas iluminaciones, grosores, cordones y enganches metálicos.',
      },
      {
        question: '¿Puedo enviar los diseños exportados a un fabricante?',
        answer: 'Sí, como archivos de diseño o referencia. Las caras y los estampados se exportan como PNG a 300 PPI según las dimensiones elegidas. Antes de encargar la fabricación, confirma los requisitos de archivo, corte e impresión.',
      },
      {
        question: '¿Se sube la imagen de mi personaje a un servidor?',
        answer: 'No. La edición de imágenes, la generación de siluetas, la creación de QR, la eliminación del fondo, el renderizado 3D y la exportación se realizan en tu navegador. Recursos como las imágenes seleccionadas y los modelos se descargan cuando hacen falta.',
      },
    ],
  },
  'pt-BR': {
    title: 'Crie crachás de fursona com visualização 3D | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy['pt-BR'].title,
    description: 'Crie crachás furry para convenções com modelos de dupla face, silhuetas de personagens, códigos QR criativos e cordões. Visualize em 3D e exporte artes em PNG de alta resolução.',
    intro: 'Comece com a ilustração do seu personagem e crie um crachá do seu jeito. Escolha um formato retangular ou uma silhueta personalizada, desenhe frente e verso, personalize o cordão e o fecho e explore acabamentos no espaço 3D interativo antes de exportar sua arte.',
    features: [
      '**Crachás retangulares e com silhueta.** Crie um crachá retangular na horizontal ou na vertical, ou gere um contorno a partir de uma ilustração com transparência. Ajuste dimensões, espessura, margem do contorno e posição da placa de nome.',
      '**Design de dupla face.** Escolha entre cinco modelos de frente e três de verso, com visuais minimalistas, retratos, perfis de personagens, pôsteres até a borda, exibição de personagens e layouts de contato com QR. Você também pode importar uma arte pronta.',
      '**Imagens e fundos.** Importe imagens do seu personagem, ajuste enquadramento e escala, personalize a área da imagem nos modelos compatíveis e escolha fundos selecionados, imagens próprias e cores.',
      '**Remoção automática do fundo.** Use um modelo rápido ou detalhado no navegador para preparar ilustrações transparentes para os crachás e as silhuetas.',
      '**Códigos QR criativos.** Codifique links ou texto com nove estilos de QR e cores ajustáveis. Use uma imagem própria no estilo de meio-tom ou configure dois códigos independentes no modelo de QR duplo.',
      '**Cordões personalizados.** Crie os dois lados da fita com cores sólidas, listras, texto ou imagens repetidas. Ajuste as dimensões e escolha uma argola, um gancho giratório ou um fecho mosquetão.',
      '**Visualização 3D em tempo real.** Gire e inspecione o crachá e o cordão com cinco acabamentos: brilhante, fosco, acetinado, granulado e emborrachado. Veja como ficam sob diferentes condições de luz.',
      '**Exportações em alta resolução.** Veja o resultado real antes de baixar a arte do crachá, a estampa do cordão inteiro ou a imagem 3D do produto. Exporte os dois lados juntos em um ZIP.',
    ],
    steps: [
      '**Escolha o formato:** Comece com um crachá retangular ou gere uma silhueta a partir de uma ilustração transparente. Ajuste as dimensões e as propriedades físicas.',
      '**Crie os dois lados:** Escolha os modelos, adicione imagens, textos e códigos QR e personalize os fundos e as cores.',
      '**Personalize o cordão:** Defina as dimensões da fita, desenhe os lados interno e externo e escolha o tipo de fecho e a cor do metal.',
      '**Confira o produto em 3D:** Gire, desloque a vista e ajuste o zoom para conferir o design com diferentes acabamentos e iluminações.',
      '**Visualize e exporte:** Escolha a arte ou a imagem do produto, confira a prévia e baixe os PNGs ou um ZIP com os dois lados.',
    ],
    limitations: [
      'As silhuetas dependem da transparência e da forma da imagem original. A remoção do fundo ajuda a preparar imagens opacas. Contornos complexos podem exigir ajustes na margem e na suavização.',
      'A visualização 3D requer WebGL. A remoção do fundo baixa os arquivos do modelo no primeiro uso. A velocidade depende do dispositivo.',
      'As artes de crachá e cordão são exportadas a 300 PPI. O lado maior das imagens 3D mede 2400 pixels. Os tamanhos viáveis dependem dos recursos do navegador e do dispositivo.',
      'A leitura dos QR criativos depende do estilo, contraste, fundo, tamanho de impressão e acabamento. Teste o código com um celular antes da produção.',
      'A oficina oferece modelos com layout fixo e importação de artes prontas. Não oferece edição livre em camadas, pré-impressão profissional nem arquivos CAD prontos para fabricação.',
      'Os materiais em 3D e a estrutura física servem como referência visual. Confirme com o fabricante as dimensões, o corte, a posição do furo, as cores de impressão e os fechos.',
    ],
    faq: [
      {
        question: 'O que posso criar na Oficina de crachás de fursona?',
        answer: 'Você pode criar crachás para convenções furry, eventos de fursuit, encontros ou coleções pessoais. Faça um crachá retangular ou no contorno do personagem, personalize o cordão e confira o resultado em 3D.',
      },
      {
        question: 'Como faço um crachá no formato da minha fursona?',
        answer: 'Selecione o formato de silhueta no espaço 3D e importe uma ilustração com transparência. A ferramenta gera o contorno do personagem. Se a imagem tiver fundo, remova-o primeiro e ajuste a margem, a suavização e a posição da placa de nome.',
      },
      {
        question: 'Posso criar a frente e o verso separadamente?',
        answer: 'Sim. Os dois lados têm o mesmo formato físico, mas os modelos, imagens, textos, fundos e conteúdo QR compatível podem ser editados separadamente. Você também pode importar uma arte pronta para qualquer lado.',
      },
      {
        question: 'O que posso incluir no código QR de um crachá?',
        answer: 'É possível incluir links ou texto, como páginas pessoais, redes sociais, portfólios ou outros contatos. Escolha um estilo e uma cor e teste o código com o celular antes de imprimir.',
      },
      {
        question: 'O lado interno e o externo do cordão podem ter estampas diferentes?',
        answer: 'Sim. Cada lado aceita cores sólidas, listras, texto e imagens em padrão repetido. O lado interno também pode usar o design externo. Os dois podem ser exportados separadamente.',
      },
      {
        question: 'Posso visualizar materiais diferentes para o crachá?',
        answer: 'Sim. O espaço 3D oferece acabamentos brilhante, fosco, acetinado, granulado e emborrachado, além de opções de iluminação, espessura, cordão e fechos metálicos.',
      },
      {
        question: 'Posso enviar as artes exportadas a um fabricante?',
        answer: 'Sim, como arquivos de arte ou referências de design. Os lados do crachá e as estampas são exportados como PNG a 300 PPI, conforme as dimensões escolhidas. Confirme os requisitos de arquivo, corte e impressão antes de encomendar.',
      },
      {
        question: 'A imagem do meu personagem é enviada a um servidor?',
        answer: 'Não. A edição de imagens, a geração de silhuetas, os códigos QR, a remoção de fundo, a renderização 3D e a exportação acontecem no navegador. Recursos como imagens selecionadas e modelos de remoção de fundo são baixados quando necessário.',
      },
    ],
  },
  de: {
    title: 'Fursona-Badges gestalten mit 3D-Vorschau | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.de.title,
    description: 'Erstelle Badges für Furry-Conventions mit doppelseitigen Vorlagen, freigestellten Figuren, kreativen QR-Codes und Schlüsselbändern. Prüfe sie in 3D und exportiere hochauflösende PNG-Motive.',
    intro: 'Gestalte aus deiner Charakterillustration ein eigenes Fursona-Badge. Wähle ein Rechteck oder eine individuelle Silhouette, entwirf beide Seiten und passe Band und Verschlüsse an. Vor dem Export kannst du im interaktiven 3D-Arbeitsbereich verschiedene Oberflächen prüfen.',
    features: [
      '**Rechteckige Badges und Silhouetten.** Gestalte rechteckige Badges im Hoch- oder Querformat oder erstelle eine Kontur aus einer freigestellten Figur. Passe Abmessungen, Stärke, Konturrand und Position des Schriftfelds an.',
      '**Doppelseitiges Design.** Wähle aus fünf Vorlagen für die Vorderseite und drei für die Rückseite. Dazu gehören minimalistische Motive, Porträts, Charakterprofile, randlose Poster, Figurenansichten und Kontaktlayouts mit QR-Codes. Du kannst auch fertige Motive importieren.',
      '**Bilder und Hintergründe.** Importiere Charakterbilder und passe Bildausschnitt, Größe und bei geeigneten Vorlagen den Bildrahmen an. Wähle einen bereitgestellten Hintergrund oder verwende eigene Bilder und Farben.',
      '**Automatische Hintergrundentfernung.** Verwende ein schnelles oder detailliertes Modell im Browser, um freigestellte Figuren für Badges und individuelle Silhouetten vorzubereiten.',
      '**Kreative QR-Codes.** Kodiere Links oder Klartext mit neun QR-Stilen und anpassbaren Farben. Verwende für den Halbtonstil ein eigenes Bild oder passe in der Doppel-QR-Vorlage zwei Codes unabhängig voneinander an.',
      '**Individuelle Schlüsselbänder.** Gestalte beide Bandseiten mit Unifarben, Streifen, Text oder wiederholten Bildern. Passe die Maße an und wähle Ring, Drehkarabiner oder Karabinerverschluss.',
      '**Live-3D-Vorschau.** Drehe Badge und Band und prüfe fünf Oberflächen – glänzend, matt, fein satiniert, körnig und gummiert – bei unterschiedlicher Beleuchtung.',
      '**Hochauflösender Export.** Prüfe die tatsächliche Ausgabe und lade dann Badge-Motive, den Banddruck in voller Länge oder eine 3D-Produktansicht herunter. Beide Seiten lassen sich als ZIP bündeln.',
    ],
    steps: [
      '**Badgeform wählen:** Beginne mit einem Rechteck oder erzeuge aus einer freigestellten Figur eine Silhouette. Passe die Maße und physischen Eigenschaften an.',
      '**Beide Seiten gestalten:** Wähle Vorlagen, füge Bilder, Text und QR-Codes hinzu und passe Hintergründe und Farben an.',
      '**Schlüsselband gestalten:** Lege die Maße und den Aufdruck für Innen- und Außenseite fest. Wähle Verschlusstyp und Metallfarbe.',
      '**Produkt in 3D prüfen:** Drehe und verschiebe die Ansicht oder zoome, um Oberflächen und Beleuchtung am fertigen Entwurf zu vergleichen.',
      '**Vorschau und Export:** Wähle die Motive oder die 3D-Ansicht, prüfe die Ausgabe und lade PNG-Dateien oder ein ZIP für beide Seiten herunter.',
    ],
    limitations: [
      'Individuelle Silhouetten hängen von Transparenz und Form des Ausgangsbilds ab. Bei deckenden Bildern lässt sich zuerst der Hintergrund entfernen. Komplexe Konturen können Anpassungen am Rand und an der Glättung erfordern.',
      'Für die 3D-Vorschau ist WebGL erforderlich. Bei der ersten Hintergrundentfernung werden Modelldateien geladen. Die Verarbeitungsgeschwindigkeit hängt vom Gerät ab.',
      'Badge- und Bandmotive werden mit 300 PPI exportiert, 3D-Produktbilder mit 2400 Pixeln an der langen Seite. Die verarbeitbare Bildgröße hängt von Browser und Gerät ab.',
      'Die Lesbarkeit kreativer QR-Codes hängt von Stil, Farbkontrast, Hintergrund, Druckgröße und Oberfläche ab. Teste den Code vor der Herstellung mit dem Smartphone.',
      'Die Werkstatt bietet feste Layoutvorlagen und den Import fertiger Motive. Freie Ebenenbearbeitung, professionelle Druckvorstufe und produktionsfertige CAD-Dateien gehören nicht zum Funktionsumfang.',
      'Materialien und Geometrie dienen der Vorschau. Kläre Maße, Zuschnitt, Lochposition, Druckfarben und Befestigungsteile mit dem Hersteller.',
    ],
    faq: [
      {
        question: 'Was kann ich mit der Fursona-Badge-Werkstatt gestalten?',
        answer: 'Du kannst Badges für Furry-Conventions, Fursuit-Events, Treffen oder deine Sammlung gestalten. Erstelle ein rechteckiges oder figurförmiges Badge, gestalte das passende Band und prüfe das Ergebnis in 3D.',
      },
      {
        question: 'Wie mache ich aus meiner Fursona-Illustration ein Badge mit eigener Kontur?',
        answer: 'Wähle im 3D-Arbeitsbereich die Silhouette und importiere die freigestellte Figur. Das Werkzeug erzeugt die Kontur aus ihrer Form. Entferne bei einem deckenden Hintergrund zuerst den Hintergrund und passe dann Rand, Glättung und Position des Schriftfelds an.',
      },
      {
        question: 'Kann ich Vorder- und Rückseite getrennt gestalten?',
        answer: 'Ja. Die physische Badgeform ist dieselbe. Vorlagen, Motive, Text, Hintergründe und unterstützte QR-Inhalte kannst du getrennt bearbeiten. Fertige Motive lassen sich für jede Seite importieren.',
      },
      {
        question: 'Was kann ein QR-Code auf dem Badge enthalten?',
        answer: 'QR-Codes können Links oder Klartext enthalten, etwa zu einer Website, einem sozialen Profil, Portfolio oder anderen Kontaktmöglichkeiten. Wähle Stil und Farbe und teste den Code vor dem Druck mit dem Smartphone.',
      },
      {
        question: 'Können Innen- und Außenseite des Schlüsselbands unterschiedlich aussehen?',
        answer: 'Ja. Gestalte jede Seite mit Unifarben, Streifen, Text oder wiederholten Bildmustern. Innen kann auch das äußere Design übernommen werden. Beide Seiten lassen sich separat exportieren.',
      },
      {
        question: 'Kann ich unterschiedliche Badge-Oberflächen in der Vorschau sehen?',
        answer: 'Ja. Der 3D-Arbeitsbereich bietet glänzende, matte, fein satinierte, körnige und gummierte Oberflächen. Du kannst Beleuchtung, Stärke, Band und Metallverschluss variieren.',
      },
      {
        question: 'Kann ich den Export an einen Badge-Hersteller schicken?',
        answer: 'Ja, als Motivdatei oder Designreferenz. Vorder- und Rückseite sowie das Bandmotiv werden gemäß den gewählten Maßen als PNG mit 300 PPI ausgegeben. Kläre vor der Bestellung die Vorgaben für Datei, Zuschnitt und Druck.',
      },
      {
        question: 'Wird meine Charakterillustration auf einen Server hochgeladen?',
        answer: 'Nein. Bildbearbeitung, Konturen, QR-Codes, Hintergrundentfernung, 3D-Darstellung und Export laufen lokal im Browser. Bereitgestellte Bilder und Modelle zur Hintergrundentfernung werden bei Bedarf heruntergeladen.',
      },
    ],
  },
  fr: {
    title: 'Créez des badges fursona avec un aperçu 3D | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.fr.title,
    description: 'Créez des badges pour conventions furry avec des modèles recto verso, des personnages détourés, des codes QR créatifs et des tours de cou. Prévisualisez-les en 3D et exportez des PNG haute résolution.',
    intro: 'Partez de l’illustration de votre personnage pour concevoir un badge à votre image. Choisissez une forme rectangulaire ou personnalisée, créez les deux faces et personnalisez le tour de cou et ses attaches. Explorez les finitions dans l’espace de travail 3D avant l’export.',
    features: [
      '**Badges rectangulaires ou détourés.** Créez un rectangle vertical ou horizontal, ou générez un contour à partir d’une illustration sur fond transparent. Ajustez les dimensions réelles, l’épaisseur, la marge du contour et la position du cartouche de texte.',
      '**Conception recto verso.** Choisissez parmi cinq modèles de recto et trois de verso : visuel minimaliste, portrait, profil de personnage, affiche à fond perdu, illustration de personnage ou coordonnées par code QR. Vous pouvez aussi importer un visuel complet.',
      '**Images et arrière-plans.** Importez vos personnages, ajustez le cadrage et l’échelle et, selon le modèle, la zone de l’image. Utilisez un fond de la sélection, une image personnelle ou vos propres couleurs.',
      '**Suppression automatique du fond.** Utilisez le modèle rapide ou détaillé dans le navigateur pour obtenir des personnages sur fond transparent, adaptés aux badges et aux silhouettes personnalisées.',
      '**Codes QR créatifs.** Encodez des liens ou du texte avec neuf styles et des couleurs personnalisables. Ajoutez votre image au style en demi-teintes ou personnalisez deux codes indépendants dans le modèle à double code QR.',
      '**Tours de cou personnalisés.** Donnez aux deux côtés du ruban des aplats, des rayures, du texte ou des images répétées. Ajustez les dimensions et choisissez un anneau, un mousqueton pivotant ou un fermoir mousqueton.',
      '**Aperçu 3D en direct.** Faites pivoter le badge et son tour de cou pour examiner cinq finitions — brillante, mate, satinée fine, grainée et caoutchoutée — sous différents éclairages.',
      '**Exports haute résolution.** Vérifiez le fichier réel avant de télécharger les visuels du badge, l’impression du ruban sur toute sa longueur ou un rendu 3D. Regroupez les deux faces dans un ZIP.',
    ],
    steps: [
      '**Choisir la forme :** Partez d’un rectangle ou générez une silhouette personnalisée à partir d’un personnage sur fond transparent. Ajustez ses dimensions et ses propriétés physiques.',
      '**Concevoir les deux faces :** Choisissez les modèles, ajoutez le personnage, le texte et les codes QR, puis réglez le fond et les couleurs.',
      '**Personnaliser le tour de cou :** Définissez les dimensions et les motifs intérieur et extérieur du ruban, puis choisissez le type d’attache et la couleur du métal.',
      '**Examiner le produit en 3D :** Faites pivoter la vue, déplacez-la et zoomez pour comparer les finitions et les éclairages.',
      '**Prévisualiser et exporter :** Sélectionnez les visuels ou le rendu souhaités, vérifiez l’aperçu et téléchargez les PNG ou un ZIP contenant les deux faces.',
    ],
    limitations: [
      'Les silhouettes dépendent de la transparence et de la forme de l’image d’origine. Vous pouvez détourer une image opaque. Les formes complexes peuvent nécessiter des réglages de marge et de lissage.',
      'L’aperçu 3D nécessite WebGL. Les ressources du modèle de détourage sont téléchargées à la première utilisation. La vitesse de traitement dépend de l’appareil.',
      'Les visuels du badge et du tour de cou sont exportés à 300 PPI. Le bord le plus long du rendu 3D mesure 2400 pixels. La taille des images traitables dépend du navigateur et de l’appareil.',
      'La lisibilité des codes QR créatifs dépend du style, du contraste, du fond, de la taille imprimée et de la finition. Vérifiez le résultat avec un téléphone avant la fabrication.',
      'L’atelier propose des modèles fixes et l’import de visuels complets. Il ne fournit ni éditeur de calques libre, ni logiciel de prépresse professionnel, ni fichiers CAO prêts pour la fabrication.',
      'Les matériaux et la structure 3D servent de référence visuelle. Confirmez les dimensions, la découpe, le placement du trou, les couleurs imprimées et les attaches avec votre fabricant.',
    ],
    faq: [
      {
        question: 'Que puis-je créer avec l’Atelier de badges fursona ?',
        answer: 'Concevez des badges pour des conventions furry, des événements en fursuit, des rencontres ou des collections personnelles. Créez un badge rectangulaire ou détouré, ajoutez son tour de cou et examinez le résultat en 3D.',
      },
      {
        question: 'Comment créer un badge détouré à partir de mon illustration de fursona ?',
        answer: 'Dans l’espace 3D, choisissez la silhouette et importez votre personnage sur fond transparent. L’outil suit la forme du personnage. Si l’image comporte un fond, détourez-la d’abord, puis ajustez la marge, le lissage et la position du cartouche.',
      },
      {
        question: 'Puis-je concevoir le recto et le verso séparément ?',
        answer: 'Oui. La forme physique est commune. Les modèles, visuels, textes, arrière-plans et contenus QR compatibles se modifient indépendamment. Vous pouvez aussi importer un visuel complet pour chaque face.',
      },
      {
        question: 'Que puis-je mettre dans le code QR du badge ?',
        answer: 'Des liens ou du texte brut, par exemple pour un site personnel, un profil social, un portfolio ou d’autres coordonnées. Choisissez un style et des couleurs, puis testez le code avec un téléphone avant l’impression.',
      },
      {
        question: 'Puis-je utiliser des motifs différents à l’intérieur et à l’extérieur du tour de cou ?',
        answer: 'Oui. Chaque côté accepte des aplats, des rayures, du texte et des motifs d’images répétés. L’intérieur peut aussi reprendre le motif extérieur. L’export peut se faire côté par côté.',
      },
      {
        question: 'Puis-je prévisualiser différents matériaux pour le badge ?',
        answer: 'Oui. L’espace 3D permet de comparer les finitions brillante, mate, satinée fine, grainée et caoutchoutée, avec différents éclairages, épaisseurs, tours de cou et attaches métalliques.',
      },
      {
        question: 'Puis-je transmettre les visuels exportés à un fabricant ?',
        answer: 'Oui, comme fichiers de création ou références de design. Les faces du badge et le motif du tour de cou sont exportés en PNG à 300 PPI selon les dimensions sélectionnées. Confirmez les exigences de fichier, de découpe et d’impression avant de commander.',
      },
      {
        question: 'Mon illustration est-elle envoyée sur un serveur ?',
        answer: 'Non. L’édition des images, la création des contours et des codes QR, le détourage, le rendu 3D et l’export se font dans le navigateur. Les images proposées et les modèles de détourage sont téléchargés uniquement au besoin.',
      },
    ],
  },
  ru: {
    title: 'Создание бейджей фурсоны с 3D-просмотром | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.ru.title,
    description: 'Создавайте бейджи для фурри-конвентов с двусторонними шаблонами, контурами персонажей, авторскими QR-кодами и лентами. Просматривайте их в 3D и экспортируйте PNG в высоком разрешении.',
    intro: 'Возьмите рисунок своего персонажа за основу и создайте бейдж по своему вкусу. Выберите прямоугольную или фигурную форму, оформите обе стороны, настройте ленту и крепление и оцените разные покрытия в интерактивном 3D-пространстве перед экспортом.',
    features: [
      '**Прямоугольные и фигурные бейджи.** Создайте вертикальный или горизонтальный бейдж либо постройте контур по рисунку с прозрачным фоном. Настройте размеры, толщину, отступ от контура и положение плашки с именем.',
      '**Двустороннее оформление.** Пять шаблонов лицевой стороны и три оборотной включают минималистичные композиции, портреты, профили персонажей, плакаты во весь формат, демонстрацию персонажа и контактные макеты с QR-кодами. Можно импортировать готовый макет.',
      '**Изображения и фоны.** Добавляйте рисунки персонажа, меняйте композицию и масштаб, настраивайте область изображения в подходящих шаблонах и выбирайте фоны из подборки, свои изображения или цвета.',
      '**Автоматическое удаление фона.** Быстрая и точная модели работают в браузере и помогают подготовить прозрачные изображения для бейджей и фигурных контуров.',
      '**Авторские QR-коды.** Кодируйте ссылки или текст, выбирайте из девяти стилей и настраивайте цвета. Для полутонового стиля можно использовать своё изображение, а в двойном шаблоне — настроить два независимых кода.',
      '**Индивидуальная лента.** Оформите обе стороны однотонным цветом, полосами, текстом или повторяющимися изображениями. Настройте размеры и выберите кольцо, поворотный крючок или карабин.',
      '**Просмотр в 3D в реальном времени.** Поворачивайте бейдж и ленту и рассматривайте пять покрытий: глянцевое, матовое, мелкозернистое, зернистое и резиновое. Сравнивайте их при разном освещении.',
      '**Экспорт в высоком разрешении.** Перед скачиванием оцените готовый макет бейджа, развёртку ленты целиком или 3D-изображение изделия. Обе стороны можно экспортировать в одном ZIP-архиве.',
    ],
    steps: [
      '**Выберите форму бейджа:** Начните с прямоугольника или создайте контур по прозрачному рисунку. Настройте размеры и физические параметры.',
      '**Оформите обе стороны:** Выберите шаблоны, добавьте рисунки, текст и QR-коды, настройте фон и цвета.',
      '**Настройте ленту:** Задайте размеры, оформите внутреннюю и внешнюю стороны, выберите крепление и цвет металла.',
      '**Рассмотрите изделие в 3D:** Поворачивайте, смещайте и приближайте обзор, чтобы оценить разные покрытия при разном освещении.',
      '**Проверьте и экспортируйте:** Выберите макет или изображение изделия, проверьте предпросмотр и скачайте PNG или ZIP с обеими сторонами.',
    ],
    limitations: [
      'Фигурная форма зависит от прозрачности и контура исходного рисунка. У непрозрачного изображения можно удалить фон. Для сложных контуров может понадобиться настроить отступ и сглаживание.',
      'Для 3D-просмотра нужна поддержка WebGL. При первом удалении фона загружается модель. Скорость обработки зависит от устройства.',
      'Макеты бейджа и ленты экспортируются с плотностью 300 PPI. Длинная сторона 3D-изображения составляет 2400 пикселей. Допустимые размеры зависят от ресурсов браузера и устройства.',
      'Читаемость QR-кодов зависит от стиля, контраста, фона, размера печати и покрытия. Перед изготовлением проверьте код телефоном.',
      'Мастерская предлагает шаблоны с фиксированной компоновкой и импорт готовых макетов. Свободного редактирования слоёв, профессиональной допечатной вёрстки и производственных CAD-файлов нет.',
      'Материалы и конструкция в 3D служат визуальным ориентиром. Согласуйте с производителем размеры, резку, положение отверстия, цвета печати и требования к креплению.',
    ],
    faq: [
      {
        question: 'Что можно сделать в мастерской бейджей фурсоны?',
        answer: 'Можно создать бейдж для фурри-конвента, мероприятия в фурсьюте, встречи или личной коллекции. Выберите прямоугольную или фигурную форму, оформите ленту и осмотрите изделие в 3D.',
      },
      {
        question: 'Как сделать фигурный бейдж по рисунку моей фурсоны?',
        answer: 'Выберите фигурную форму в 3D-пространстве и импортируйте рисунок с прозрачным фоном. Инструмент построит контур персонажа. Если есть фон, сначала удалите его, затем настройте отступ, сглаживание и положение плашки с именем.',
      },
      {
        question: 'Можно ли оформить лицевую и оборотную стороны отдельно?',
        answer: 'Да. Форма общая, но шаблон, изображения, текст, фон и поддерживаемое содержимое QR-кодов можно менять независимо. Для каждой стороны можно импортировать готовый макет.',
      },
      {
        question: 'Что можно поместить в QR-код на бейдже?',
        answer: 'Ссылку или текст, например адрес личного сайта, профиля, портфолио или другие контакты. Выберите стиль и цвет и проверьте код телефоном до печати.',
      },
      {
        question: 'Могут ли внутренняя и внешняя стороны ленты отличаться?',
        answer: 'Да. Для каждой стороны доступны однотонная заливка, полосы, текст и повторяющиеся изображения. Внутренняя сторона также может повторять внешнюю. Стороны можно экспортировать отдельно.',
      },
      {
        question: 'Можно ли посмотреть, как выглядят разные материалы?',
        answer: 'Да. В 3D доступны глянцевое, матовое, мелкозернистое, зернистое и резиновое покрытия, разные варианты освещения и толщины, а также ленты и металлические крепления.',
      },
      {
        question: 'Можно ли отправить экспортированные макеты изготовителю?',
        answer: 'Да, как исходные изображения или образец дизайна. Стороны бейджа и лента экспортируются в PNG с плотностью 300 PPI согласно выбранным размерам. До заказа уточните требования к файлам, резке и печати.',
      },
      {
        question: 'Загружается ли рисунок моего персонажа на сервер?',
        answer: 'Нет. Редактирование, построение контуров, создание QR-кодов, удаление фона, 3D-визуализация и экспорт выполняются в вашем браузере. Изображения из подборки и модели для удаления фона скачиваются по мере необходимости.',
      },
    ],
  },
  it: {
    title: 'Crea badge fursona con anteprima 3D | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.it.title,
    description: 'Crea badge furry per le convention con modelli fronte-retro, sagome di personaggi, codici QR creativi e cordini. Guardali in 3D ed esporta la grafica in PNG ad alta risoluzione.',
    intro: 'Parti da un\'illustrazione del tuo personaggio e crea un badge a modo tuo. Scegli una forma rettangolare o una sagoma, progetta entrambi i lati, personalizza cordino e aggancio e prova le diverse finiture nello spazio 3D interattivo prima di esportare.',
    features: [
      '**Badge rettangolari e sagomati.** Crea un badge rettangolare verticale o orizzontale, oppure genera un contorno da una grafica trasparente. Regola dimensioni fisiche, spessore, margine del contorno e posizione della targhetta del nome.',
      '**Progettazione fronte-retro.** Scegli cinque modelli per il fronte e tre per il retro, tra grafica essenziale, ritratti, profili, poster a tutta superficie, illustrazioni di personaggi e impaginazioni di contatto con QR. Puoi anche importare una grafica completa.',
      '**Immagini e sfondi.** Importa le immagini del tuo personaggio, regola inquadratura e scala, modifica la cornice dove previsto e scegli tra sfondi selezionati, immagini personalizzate e colori.',
      '**Rimozione automatica dello sfondo.** Prepara immagini trasparenti per le grafiche e le sagome usando un modello rapido o più preciso, direttamente nel browser.',
      '**Codici QR creativi.** Codifica link o testo con nove stili QR e colori personalizzabili. Usa una tua immagine nello stile a mezzitoni o configura due codici indipendenti nel modello con doppio QR.',
      '**Cordini personalizzati.** Disegna entrambi i lati con tinte unite, strisce, testo o immagini ripetute. Imposta le dimensioni e scegli un anello, un gancio girevole o un moschettone.',
      '**Anteprima 3D in tempo reale.** Ruota e osserva badge e cordino con cinque finiture: lucida, opaca, satinata, granulosa e gommata. Esplora come appaiono con illuminazioni diverse.',
      '**Esportazione ad alta risoluzione.** Controlla l\'anteprima effettiva prima di scaricare la grafica del badge, la stampa del cordino per intero o un\'immagine 3D del prodotto. Esporta insieme i due lati in uno ZIP.',
    ],
    steps: [
      '**Scegli la forma del badge:** Parti da un rettangolo o genera una sagoma da un\'illustrazione trasparente. Regola le dimensioni e le proprietà fisiche.',
      '**Progetta entrambi i lati:** Scegli i modelli, aggiungi illustrazioni, testi e codici QR, poi personalizza sfondi e colori.',
      '**Personalizza il cordino:** Imposta le dimensioni del nastro, disegna lato interno ed esterno e scegli l\'aggancio e il colore del metallo.',
      '**Esamina il prodotto in 3D:** Ruota, sposta e ingrandisci la vista per controllare il risultato con finiture e illuminazioni diverse.',
      '**Controlla ed esporta:** Scegli la grafica o l\'immagine del prodotto, verifica l\'anteprima e scarica i PNG o uno ZIP con entrambi i lati.',
    ],
    limitations: [
      'Le sagome dipendono dalla trasparenza e dalla forma dell\'immagine originale. La rimozione dello sfondo può preparare le immagini opache. Per i contorni complessi può essere necessario regolare margine e smussatura.',
      'L\'anteprima 3D richiede WebGL. I modelli per la rimozione dello sfondo vengono scaricati al primo utilizzo. La velocità di elaborazione dipende dal dispositivo.',
      'Le grafiche di badge e cordino si esportano a 300 PPI. Il lato lungo delle immagini 3D misura 2400 pixel. Le dimensioni utilizzabili dipendono dalle risorse del dispositivo e del browser.',
      'La leggibilità dei codici QR creativi dipende da stile, contrasto, sfondo, dimensioni di stampa e finitura. Prova a scansionarli con un telefono prima della produzione.',
      'Il laboratorio offre modelli a impaginazione fissa e importazione di grafiche complete. Non include un editor a livelli libero, strumenti professionali di prestampa o file CAD pronti per la produzione.',
      'I materiali e la struttura fisica in 3D sono riferimenti visivi. Concorda con il produttore dimensioni, taglio, posizione del foro, colori di stampa e specifiche dell\'aggancio.',
    ],
    faq: [
      {
        question: 'Cosa posso creare con il Laboratorio di badge fursona?',
        answer: 'Puoi progettare badge per convention furry, eventi in fursuit, incontri o collezioni personali. Realizza un badge rettangolare o con la sagoma del personaggio, personalizza il cordino e controlla il risultato in 3D.',
      },
      {
        question: 'Come creo un badge sagomato da un disegno della mia fursona?',
        answer: 'Seleziona la forma sagomata nello spazio 3D e importa un\'illustrazione trasparente. Lo strumento traccia il contorno del personaggio. Se l\'immagine ha uno sfondo, rimuovilo prima e poi regola margine, smussatura e posizione della targhetta.',
      },
      {
        question: 'Posso progettare fronte e retro separatamente?',
        answer: 'Sì. La forma fisica è la stessa, ma puoi modificare in modo indipendente modelli, grafiche, testo, sfondi e contenuti QR supportati. Puoi anche importare una grafica completa per ciascun lato.',
      },
      {
        question: 'Cosa posso inserire nel codice QR di un badge?',
        answer: 'Puoi inserire link o testo, per esempio siti personali, profili social, portfolio o altri recapiti. Scegli uno stile e un colore, poi prova il codice con il telefono prima di stampare.',
      },
      {
        question: 'Il lato interno e quello esterno del cordino possono avere grafiche diverse?',
        answer: 'Sì. Ogni lato supporta tinte unite, strisce, testo e motivi di immagini ripetute. Il lato interno può anche riprendere il disegno esterno. Puoi esportare i due lati separatamente.',
      },
      {
        question: 'Posso vedere un\'anteprima dei diversi materiali del badge?',
        answer: 'Sì. Lo spazio 3D offre finiture lucida, opaca, satinata, granulosa e gommata, con diverse illuminazioni, spessori, cordini e agganci metallici.',
      },
      {
        question: 'Posso inviare le grafiche esportate al produttore?',
        answer: 'Sì, come grafiche o riferimenti per il design. Fronte, retro e stampe del cordino si esportano in PNG a 300 PPI in base alle dimensioni scelte. Verifica i requisiti di file, taglio e stampa prima di ordinare.',
      },
      {
        question: 'L\'illustrazione del mio personaggio viene caricata su un server?',
        answer: 'No. Modifica delle immagini, creazione delle sagome e dei QR, rimozione dello sfondo, rendering 3D ed esportazione avvengono nel browser. Le risorse, come le immagini selezionate e i modelli di rimozione dello sfondo, si scaricano all\'occorrenza.',
      },
    ],
  },
  nl: {
    title: 'Maak fursonabadges met een 3D-voorbeeld | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.nl.title,
    description: 'Maak badges voor furryconventies met dubbelzijdige sjablonen, personagesilhouetten, creatieve QR-codes en draagkoorden. Bekijk ze in 3D en exporteer PNG\'s in hoge resolutie.',
    intro: 'Begin met een afbeelding van je personage en ontwerp een badge die bij je past. Kies een rechthoekige of eigen vorm, ontwerp beide kanten, pas het draagkoord en de sluiting aan en bekijk verschillende afwerkingen in de interactieve 3D-werkruimte voordat je het ontwerp exporteert.',
    features: [
      '**Rechthoekige badges en silhouetbadges.** Maak een staande of liggende rechthoekige badge of genereer een contour uit een transparante afbeelding. Stel de afmetingen, dikte, marge rond de contour en positie van het naambalkje in.',
      '**Dubbelzijdig ontwerp.** Kies uit vijf sjablonen voor de voorkant en drie voor de achterkant, met onder meer minimalistische ontwerpen, portretten, personageprofielen, posters tot aan de rand, personagepresentaties en contactindelingen met QR-codes. Je kunt ook een compleet ontwerp importeren.',
      '**Afbeeldingen en achtergronden.** Importeer afbeeldingen van je personage, pas de uitsnede en schaal aan, wijzig het afbeeldingskader in geschikte sjablonen en kies een achtergrond uit de selectie, een eigen afbeelding of een kleur.',
      '**Automatische achtergrondverwijdering.** Gebruik een snel of nauwkeurig model in de browser om transparante afbeeldingen voor badges en silhouetten te maken.',
      '**Creatieve QR-codes.** Codeer links of tekst met negen QR-stijlen en instelbare kleuren. Gebruik een eigen afbeelding in de halftoonstijl of stel twee onafhankelijke codes in met het dubbele QR-sjabloon.',
      '**Persoonlijke draagkoorden.** Ontwerp beide kanten met effen kleuren, strepen, tekst of herhalende afbeeldingen. Pas de afmetingen aan en kies een ring, draaibare haak of musketonhaak.',
      '**Live 3D-voorbeeld.** Draai en bekijk je badge en koord met vijf afwerkingen: glanzend, mat, fijn gematteerd, korrelig en rubber. Vergelijk ze onder verschillende belichtingen.',
      '**Export in hoge resolutie.** Bekijk het echte resultaat voordat je het badgeontwerp, de volledige koordopdruk of een 3D-productafbeelding downloadt. Exporteer beide kanten samen als ZIP.',
    ],
    steps: [
      '**Kies een badgevorm:** Begin met een rechthoek of genereer een silhouet uit een transparante afbeelding. Stel de afmetingen en fysieke eigenschappen in.',
      '**Ontwerp beide kanten:** Kies sjablonen, voeg afbeeldingen, tekst en QR-codes toe en pas achtergronden en kleuren aan.',
      '**Personaliseer het draagkoord:** Stel de afmetingen in, ontwerp de binnen- en buitenkant en kies de sluiting en metaalkleur.',
      '**Bekijk het product in 3D:** Draai, verschuif en zoom om het ontwerp met verschillende afwerkingen en belichtingen te bekijken.',
      '**Controleer en exporteer:** Kies het ontwerp of de productafbeelding, controleer het voorbeeld en download de PNG\'s of een ZIP van beide kanten.',
    ],
    limitations: [
      'Silhouetten hangen af van de transparantie en vorm van de bronafbeelding. Verwijder zo nodig de achtergrond. Bij complexe contouren moet je mogelijk de marge en afvlakking aanpassen.',
      'Voor het 3D-voorbeeld is WebGL nodig. Bij het eerste gebruik downloadt de achtergrondverwijdering modelbestanden. De snelheid hangt af van je apparaat.',
      'Badge- en koordontwerpen worden geëxporteerd met 300 PPI. De langste zijde van de productafbeelding is 2400 pixels. Bruikbare afbeeldingsformaten hangen af van je browser en apparaat.',
      'De leesbaarheid van creatieve QR-codes hangt af van de stijl, het kleurcontrast, de achtergrond, het afdrukformaat en de afwerking. Test de code vóór productie met je telefoon.',
      'Het atelier biedt sjablonen met een vaste indeling en import van complete ontwerpen. Het heeft geen vrije lagen-editor, professionele prepressfuncties of CAD-bestanden voor productie.',
      'De 3D-materialen en fysieke structuur dienen als visuele referentie. Stem afmetingen, snijwerk, plaats van het gaatje, drukkleuren en sluiting af met de fabrikant.',
    ],
    faq: [
      {
        question: 'Wat kan ik maken met het Fursonabadge-atelier?',
        answer: 'Je kunt badges ontwerpen voor furryconventies, fursuitevenementen, ontmoetingen of je eigen verzameling. Maak een rechthoekige of gevormde badge, personaliseer het koord en bekijk het resultaat in 3D.',
      },
      {
        question: 'Hoe maak ik een badge in de vorm van mijn fursona?',
        answer: 'Kies de silhouetvorm in de 3D-werkruimte en importeer een transparante afbeelding. De tool genereert de contour van het personage. Verwijder zo nodig eerst de achtergrond en pas daarna de marge, afvlakking en positie van het naambalkje aan.',
      },
      {
        question: 'Kan ik de voor- en achterkant apart ontwerpen?',
        answer: 'Ja. Beide kanten delen de vorm, maar je kunt sjablonen, afbeeldingen, tekst, achtergronden en ondersteunde QR-inhoud apart bewerken. Je kunt ook voor elke kant een compleet ontwerp importeren.',
      },
      {
        question: 'Wat kan ik in de QR-code op een badge zetten?',
        answer: 'De code kan een link of tekst bevatten, bijvoorbeeld voor een persoonlijke site, sociaal profiel, portfolio of andere contactinformatie. Kies een stijl en kleur en test de code met je telefoon voordat je afdrukt.',
      },
      {
        question: 'Kunnen binnen- en buitenkant van het koord verschillende ontwerpen hebben?',
        answer: 'Ja. Elke kant ondersteunt effen kleuren, strepen, tekst en herhalende afbeeldingen. De binnenkant kan ook het ontwerp van de buitenkant overnemen. Je kunt beide kanten apart exporteren.',
      },
      {
        question: 'Kan ik verschillende badgematerialen bekijken?',
        answer: 'Ja. De 3D-werkruimte biedt glanzende, matte, fijn gematteerde, korrelige en rubberen afwerkingen, verschillende belichtingen en diktes, draagkoorden en metalen sluitingen.',
      },
      {
        question: 'Kan ik het geëxporteerde ontwerp naar een fabrikant sturen?',
        answer: 'Ja, als ontwerpbestand of visuele referentie. Badgevlakken en koordopdrukken worden als PNG geëxporteerd met 300 PPI, op basis van de gekozen maten. Vraag vóór bestelling naar de bestands-, snij- en drukvereisten.',
      },
      {
        question: 'Wordt mijn personageafbeelding naar een server geüpload?',
        answer: 'Nee. Bewerken, silhouetten maken, QR-codes aanmaken, achtergrondverwijdering, 3D-weergave en export gebeuren in je browser. Geselecteerde afbeeldingen en modellen voor achtergrondverwijdering worden indien nodig gedownload.',
      },
    ],
  },
  pl: {
    title: 'Projektuj identyfikatory fursony z podglądem 3D | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.pl.title,
    description: 'Twórz identyfikatory na konwenty furry, korzystając z dwustronnych szablonów, sylwetek postaci, kreatywnych kodów QR i smyczy. Oglądaj je w 3D i eksportuj grafikę PNG w wysokiej rozdzielczości.',
    intro: 'Zacznij od ilustracji swojej postaci i zaprojektuj identyfikator po swojemu. Wybierz prostokąt lub własny obrys, zaprojektuj obie strony, dopasuj smycz i zapięcie, a przed eksportem sprawdź różne wykończenia w interaktywnej przestrzeni 3D.',
    features: [
      '**Identyfikatory prostokątne i konturowe.** Utwórz pionowy lub poziomy prostokąt albo wygeneruj obrys z grafiki z przezroczystym tłem. Zmień wymiary, grubość, margines obrysu i położenie tabliczki z nazwą.',
      '**Projekt dwustronny.** Pięć szablonów przodu i trzy tyłu obejmują układy minimalistyczne, portrety, profile, plakaty do krawędzi, prezentacje postaci i układy kontaktowe z QR. Możesz także zaimportować gotową grafikę.',
      '**Grafiki i tła.** Importuj ilustracje postaci, ustawiaj kadr i skalę, zmieniaj pole obrazu w obsługiwanych szablonach i wybieraj tła z kolekcji, własne obrazy lub kolory.',
      '**Automatyczne usuwanie tła.** Korzystaj z szybkiego lub dokładnego modelu w przeglądarce, aby przygotować przezroczyste ilustracje do identyfikatorów i własnych obrysów.',
      '**Kreatywne kody QR.** Koduj linki lub tekst w dziewięciu stylach o zmiennych kolorach. Użyj własnego obrazu w stylu półtonowym lub ustaw dwa niezależne kody w podwójnym szablonie.',
      '**Spersonalizowane smycze.** Zaprojektuj obie strony, używając jednolitego koloru, pasków, tekstu lub powtarzanych obrazów. Ustaw wymiary i wybierz kółko, obrotowy haczyk lub karabińczyk.',
      '**Podgląd 3D na żywo.** Obracaj identyfikator i smycz i sprawdzaj pięć wykończeń: połysk, mat, drobny mat, ziarniste i gumowe. Porównaj je w różnym oświetleniu.',
      '**Eksport w wysokiej rozdzielczości.** Przed pobraniem obejrzyj rzeczywistą grafikę identyfikatora, pełny nadruk smyczy lub wizualizację 3D. Obie strony możesz wyeksportować w jednym ZIP-ie.',
    ],
    steps: [
      '**Wybierz kształt:** Zacznij od prostokąta lub wygeneruj obrys z przezroczystej grafiki. Ustaw wymiary i parametry fizyczne.',
      '**Zaprojektuj obie strony:** Wybierz szablony, dodaj ilustracje, tekst i kody QR, a następnie dopasuj tła i kolory.',
      '**Dopasuj smycz:** Ustaw wymiary taśmy, zaprojektuj stronę wewnętrzną i zewnętrzną oraz wybierz zapięcie i kolor metalu.',
      '**Obejrzyj produkt w 3D:** Obracaj, przesuwaj i przybliżaj widok, aby sprawdzić efekt przy różnych wykończeniach i oświetleniu.',
      '**Sprawdź i eksportuj:** Wybierz grafikę lub wizualizację produktu, sprawdź podgląd i pobierz PNG lub ZIP z obiema stronami.',
    ],
    limitations: [
      'Własne obrysy zależą od przezroczystości i kształtu grafiki źródłowej. Z nieprzezroczystego obrazu można usunąć tło. Złożone kontury mogą wymagać zmiany marginesu i wygładzenia.',
      'Podgląd 3D wymaga obsługi WebGL. Przy pierwszym usuwaniu tła pobierane są pliki modelu. Szybkość zależy od urządzenia.',
      'Grafiki identyfikatora i smyczy są eksportowane w 300 PPI. Dłuższy bok wizualizacji ma 2400 pikseli. Obsługiwane rozmiary zależą od zasobów przeglądarki i urządzenia.',
      'Czytelność kreatywnych kodów QR zależy od stylu, kontrastu, tła, rozmiaru druku i wykończenia. Przed produkcją sprawdź kod telefonem.',
      'Pracownia udostępnia szablony o stałym układzie i import gotowych grafik. Nie zapewnia swobodnej edycji warstw, profesjonalnego przygotowania do druku ani plików CAD do produkcji.',
      'Materiały i konstrukcja w 3D służą jako odniesienie wizualne. Uzgodnij z producentem wymiary, sposób cięcia, położenie otworu, kolory druku i wymagania dotyczące zapięcia.',
    ],
    faq: [
      {
        question: 'Co mogę stworzyć w Pracowni identyfikatorów fursony?',
        answer: 'Możesz zaprojektować identyfikatory na konwenty furry, wydarzenia fursuitowe, spotkania lub do własnej kolekcji. Wybierz prostokąt albo kształt postaci, dopasuj smycz i obejrzyj efekt w 3D.',
      },
      {
        question: 'Jak utworzyć identyfikator w kształcie mojej fursony?',
        answer: 'Wybierz kształt konturowy w przestrzeni 3D i zaimportuj przezroczystą ilustrację. Narzędzie wygeneruje obrys postaci. Jeśli grafika ma tło, usuń je, po czym dopasuj margines, wygładzenie i położenie tabliczki z nazwą.',
      },
      {
        question: 'Czy można osobno zaprojektować przód i tył?',
        answer: 'Tak. Obie strony mają ten sam fizyczny kształt, ale można niezależnie ustawiać szablony, grafiki, tekst, tła i obsługiwaną zawartość QR. Dla każdej strony można zaimportować gotową grafikę.',
      },
      {
        question: 'Co można zapisać w kodzie QR identyfikatora?',
        answer: 'Kod może zawierać link lub tekst, na przykład stronę osobistą, profil społecznościowy, portfolio lub inne dane kontaktowe. Wybierz styl i kolor i przetestuj kod telefonem przed drukiem.',
      },
      {
        question: 'Czy wewnętrzna i zewnętrzna strona smyczy mogą mieć inne wzory?',
        answer: 'Tak. Każda obsługuje jednolite kolory, paski, tekst i powtarzające się obrazy. Wewnętrzna może też używać projektu zewnętrznej. Obie strony można eksportować oddzielnie.',
      },
      {
        question: 'Czy mogę obejrzeć różne materiały identyfikatora?',
        answer: 'Tak. W przestrzeni 3D można zobaczyć połysk, mat, drobny mat, powierzchnię ziarnistą i gumową, różne oświetlenie i grubości, a także smycze i metalowe zapięcia.',
      },
      {
        question: 'Czy mogę wysłać wyeksportowane grafiki producentowi?',
        answer: 'Tak, jako materiały graficzne lub wzór. Obie strony identyfikatora i nadruk smyczy są eksportowane do PNG w 300 PPI zgodnie z wybranymi wymiarami. Przed zamówieniem ustal wymagania dotyczące plików, cięcia i druku.',
      },
      {
        question: 'Czy grafika mojej postaci jest wysyłana na serwer?',
        answer: 'Nie. Edycja grafiki, generowanie obrysów i kodów QR, usuwanie tła, wizualizacja 3D i eksport odbywają się lokalnie w przeglądarce. Zasoby takie jak wybrane ilustracje i modele do usuwania tła pobierane są w razie potrzeby.',
      },
    ],
  },
  tr: {
    title: 'Fursona Rozeti Tasarlama ve 3B Önizleme | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.tr.title,
    description: 'Furry etkinlikleri için çift taraflı şablonlar, karakter silüetleri, yaratıcı QR kodları ve askılarla rozetler oluşturun. 3B önizleyin ve yüksek çözünürlüklü PNG olarak dışa aktarın.',
    intro: 'Karakter çiziminizle başlayarak size özgü bir rozet tasarlayın. Dikdörtgen veya özel bir silüet seçin, iki yüzü tasarlayın, boyun askısını ve klipsi kişiselleştirin, dışa aktarmadan önce etkileşimli 3B çalışma alanında farklı yüzeyleri inceleyin.',
    features: [
      '**Dikdörtgen ve silüet rozetler.** Dikey veya yatay dikdörtgen rozet oluşturun ya da şeffaf karakter çiziminden özel bir dış hat üretin. Boyutları, kalınlığı, dış hat payını ve isimliğin konumunu ayarlayın.',
      '**Çift taraflı rozet tasarımı.** Beş ön ve üç arka yüz şablonunda sade görseller, portreler, karakter profilleri, kenara kadar uzanan posterler, karakter sunumları ve QR iletişim düzenleri bulunur. Hazır bir tasarımı da içe aktarabilirsiniz.',
      '**Görseller ve arka planlar.** Karakter görsellerinizi içe aktarın, kadrajı ve ölçeği ayarlayın, desteklenen şablonlarda görsel alanını değiştirin. Seçili arka planlar, kendi görselleriniz ve renkler arasından seçim yapın.',
      '**Otomatik arka plan kaldırma.** Rozet ve silüetler için şeffaf karakter görselleri hazırlamak üzere tarayıcıda çalışan hızlı veya ayrıntılı modeli kullanın.',
      '**Yaratıcı QR kodları.** Bağlantı veya düz metin kodlayın, dokuz QR stili arasından seçim yapın ve renkleri özelleştirin. Yarım ton stilinde kendi görselinizi kullanın veya çift kodlu şablonda iki bağımsız QR kodu ayarlayın.',
      '**Kişiselleştirilmiş boyun askıları.** Şeridin iki yüzünü düz renkler, çizgiler, metin veya tekrarlanan görsellerle tasarlayın. Boyutları ayarlayın ve halka, döner kanca veya karabina seçin.',
      '**Canlı 3B önizleme.** Rozeti ve askıyı döndürün, parlak, mat, ince buzlu, grenli ve kauçuk olmak üzere beş yüzeyi inceleyin. Farklı aydınlatmalarda nasıl göründüklerine bakın.',
      '**Yüksek çözünürlüklü dışa aktarma.** Rozet tasarımını, askının tam boy baskısını veya 3B ürün görselini indirmeden önce gerçek çıktıyı inceleyin. İki yüzü bir ZIP arşivinde dışa aktarın.',
    ],
    steps: [
      '**Rozet şeklini seçin:** Dikdörtgenle başlayın veya şeffaf karakter görselinden silüet oluşturun. Boyutları ve fiziksel özellikleri ayarlayın.',
      '**İki yüzü tasarlayın:** Şablonları seçin, karakter görselleri, metin ve QR kodları ekleyin, arka planları ve renkleri ayarlayın.',
      '**Boyun askısını kişiselleştirin:** Şerit boyutlarını ayarlayın, iç ve dış yüzü tasarlayın, bağlantı parçasını ve metal rengini seçin.',
      '**Ürünü 3B olarak inceleyin:** Farklı yüzeyler ve aydınlatmalar altında sonucu görmek için döndürün, görünümü kaydırın ve yakınlaştırın.',
      '**Önizleyin ve dışa aktarın:** Tasarımı veya ürün görselini seçin, önizlemeyi kontrol edin ve PNG dosyalarını veya çift taraflı ZIP arşivini indirin.',
    ],
    limitations: [
      'Özel silüetler kaynak görselin şeffaflığına ve biçimine bağlıdır. Opak görsellerin arka planını kaldırabilirsiniz. Karmaşık dış hatlarda kenar payını ve yumuşatmayı ayarlamak gerekebilir.',
      '3B önizleme WebGL desteği gerektirir. Arka plan kaldırma ilk kullanımda model dosyalarını indirir. İşlem hızı cihazınıza bağlıdır.',
      'Rozet ve askı tasarımları 300 PPI olarak dışa aktarılır. Ürün görsellerinin uzun kenarı 2400 pikseldir. Kullanılabilir görsel boyutları tarayıcı ve cihaz kaynaklarına bağlıdır.',
      'Yaratıcı QR kodlarının okunabilirliği stile, renk kontrastına, arka plana, baskı boyutuna ve yüzeye bağlıdır. Üretimden önce telefonla test edin.',
      'Atölyede sabit düzenli şablonlar ve hazır tasarım içe aktarma vardır. Serbest katman düzenleme, profesyonel baskı hazırlığı veya üretime hazır CAD dosyaları sunulmaz.',
      '3B malzemeler ve fiziksel yapı görsel referanstır. Boyutları, kesimi, delik konumunu, baskı renklerini ve bağlantı özelliklerini üreticiyle doğrulayın.',
    ],
    faq: [
      {
        question: 'Fursona Rozeti Atölyesi ile ne yapabilirim?',
        answer: 'Furry buluşmaları, fursuit etkinlikleri, sosyal buluşmalar veya koleksiyonunuz için rozet tasarlayabilirsiniz. Dikdörtgen ya da karakter biçiminde bir rozet oluşturun, askıyı kişiselleştirin ve sonucu 3B inceleyin.',
      },
      {
        question: 'Fursona çizimimden özel şekilli rozet nasıl oluştururum?',
        answer: '3B çalışma alanında silüet şeklini seçin ve şeffaf karakter çizimini içe aktarın. Araç karakterin dış hattını oluşturur. Arka plan varsa önce kaldırın, ardından kenar payını, yumuşatmayı ve isimliğin konumunu ayarlayın.',
      },
      {
        question: 'Ön ve arka yüzü ayrı ayrı tasarlayabilir miyim?',
        answer: 'Evet. İki yüzün fiziksel şekli aynıdır. Şablonlar, görseller, metin, arka planlar ve desteklenen QR içeriği ayrı düzenlenebilir. Her yüz için hazır tasarım da içe aktarabilirsiniz.',
      },
      {
        question: 'Rozetteki QR koduna ne koyabilirim?',
        answer: 'Kişisel siteniz, sosyal profiliniz, portföyünüz veya başka iletişim bilgileriniz için bağlantı ya da düz metin ekleyebilirsiniz. Stil ve renk seçin, baskıdan önce kodu telefonla test edin.',
      },
      {
        question: 'Askının iç ve dış yüzlerinde farklı tasarımlar olabilir mi?',
        answer: 'Evet. Her yüzde düz renk, çizgi, metin ve tekrarlanan görseller kullanılabilir. İç yüz, dış yüzün tasarımını da kullanabilir. İki yüz ayrı ayrı dışa aktarılabilir.',
      },
      {
        question: 'Farklı rozet malzemelerini önizleyebilir miyim?',
        answer: 'Evet. 3B çalışma alanında parlak, mat, ince buzlu, grenli ve kauçuk yüzeyleri, farklı aydınlatmaları, kalınlıkları, askıları ve metal bağlantı parçalarını inceleyebilirsiniz.',
      },
      {
        question: 'Dışa aktardığım tasarımları rozet üreticisine gönderebilir miyim?',
        answer: 'Evet, baskı görseli veya tasarım referansı olarak. Rozet yüzleri ve askı baskıları seçilen fiziksel boyutlara göre 300 PPI PNG olarak dışa aktarılır. Siparişten önce dosya, kesim ve baskı gereksinimlerini doğrulayın.',
      },
      {
        question: 'Karakter çizimim sunucuya yükleniyor mu?',
        answer: 'Hayır. Görsel düzenleme, silüet ve QR oluşturma, arka plan kaldırma, 3B görüntüleme ve dışa aktarma tarayıcınızda yapılır. Seçili görseller ve arka plan kaldırma modelleri gerektiğinde indirilir.',
      },
    ],
  },
  id: {
    title: 'Pembuat Lencana Fursona dengan Pratinjau 3D | Tool4Furry',
    h1: fursonaBadgeWorkshopCopy.id.title,
    description: 'Buat lencana konvensi furry dengan templat dua sisi, siluet karakter, kode QR kreatif, dan tali lanyard. Lihat dalam 3D dan ekspor desain sebagai PNG beresolusi tinggi.',
    intro: 'Mulai dari ilustrasi karakter, lalu buat lencana sesuai seleramu. Pilih bentuk persegi panjang atau siluet khusus, rancang kedua sisi, sesuaikan tali dan pengait, lalu coba berbagai jenis permukaan di ruang kerja 3D interaktif sebelum mengekspor desain.',
    features: [
      '**Lencana persegi panjang dan siluet.** Buat lencana persegi panjang vertikal atau horizontal, atau buat garis luar dari ilustrasi transparan. Atur ukuran fisik, ketebalan, margin garis luar, dan posisi pelat nama.',
      '**Desain lencana dua sisi.** Pilih dari lima templat depan dan tiga templat belakang, termasuk desain minimalis, potret, profil karakter, poster hingga tepi, tampilan karakter, dan tata letak kontak dengan QR. Kamu juga bisa mengimpor desain yang sudah jadi.',
      '**Gambar dan latar belakang.** Impor ilustrasi karakter, atur komposisi dan skala, sesuaikan bidang gambar pada templat yang mendukungnya, lalu pilih latar dari koleksi, gambar sendiri, atau warna.',
      '**Penghapusan latar otomatis.** Gunakan model cepat atau terperinci di peramban untuk menyiapkan ilustrasi transparan bagi lencana dan siluet karakter.',
      '**Kode QR kreatif.** Masukkan tautan atau teks dengan sembilan gaya QR dan warna yang dapat disesuaikan. Pakai gambar sendiri untuk gaya halftone atau atur dua kode secara terpisah pada templat QR ganda.',
      '**Tali lanyard khusus.** Rancang kedua sisi dengan warna polos, garis, teks, atau gambar berulang. Sesuaikan ukuran dan pilih cincin, pengait putar, atau kait karabiner.',
      '**Pratinjau 3D langsung.** Putar dan amati lencana dan tali dengan lima jenis permukaan: mengilap, matte, buram halus, berbutir, dan karet. Lihat tampilannya di bawah pencahayaan berbeda.',
      '**Ekspor beresolusi tinggi.** Lihat hasil ekspor sebelum mengunduh desain lencana, cetakan tali sepanjang bentangan, atau gambar produk 3D. Ekspor kedua sisi sebagai satu arsip ZIP.',
    ],
    steps: [
      '**Pilih bentuk lencana:** Mulai dari persegi panjang atau buat siluet dari ilustrasi transparan. Atur ukuran dan spesifikasi fisik.',
      '**Rancang kedua sisi:** Pilih templat, tambahkan ilustrasi, teks, dan kode QR, lalu sesuaikan latar dan warna.',
      '**Sesuaikan tali lanyard:** Atur ukuran tali, buat desain sisi dalam dan luar, lalu pilih pengait dan warna logam.',
      '**Lihat produk dalam 3D:** Putar, geser, dan perbesar tampilan untuk memeriksa desain dengan berbagai permukaan dan pencahayaan.',
      '**Lihat pratinjau dan ekspor:** Pilih desain atau gambar produk, periksa hasilnya, lalu unduh PNG atau ZIP berisi kedua sisi.',
    ],
    limitations: [
      'Siluet bergantung pada transparansi dan bentuk gambar sumber. Hapus latar untuk menyiapkan gambar buram tanpa transparansi. Garis luar yang rumit mungkin perlu penyesuaian margin dan penghalusan.',
      'Pratinjau 3D memerlukan WebGL. Penghapusan latar mengunduh model saat pertama digunakan. Kecepatan pemrosesan bergantung pada perangkat.',
      'Desain lencana dan tali diekspor pada 300 PPI. Sisi terpanjang gambar produk adalah 2400 piksel. Ukuran gambar yang dapat diproses bergantung pada peramban dan perangkat.',
      'Keterbacaan kode QR kreatif bergantung pada gaya, kontras, latar, ukuran cetak, dan permukaan. Uji kode dengan ponsel sebelum produksi.',
      'Bengkel ini menyediakan templat bertata letak tetap dan impor desain jadi. Penyuntingan lapisan bebas, persiapan pracetak profesional, dan berkas CAD siap produksi tidak tersedia.',
      'Bahan dan struktur fisik dalam 3D berfungsi sebagai acuan visual. Konfirmasikan ukuran, pemotongan, posisi lubang, warna cetak, dan spesifikasi pengait kepada produsen.',
    ],
    faq: [
      {
        question: 'Apa yang bisa kubuat dengan Bengkel Lencana Fursona?',
        answer: 'Kamu bisa merancang lencana untuk konvensi furry, acara fursuit, pertemuan, atau koleksi pribadi. Buat lencana persegi panjang atau sesuai bentuk karakter, sesuaikan tali, lalu periksa hasilnya dalam 3D.',
      },
      {
        question: 'Bagaimana cara membuat lencana berbentuk fursonaku?',
        answer: 'Pilih bentuk siluet di ruang kerja 3D dan impor ilustrasi transparan. Alat ini akan membuat garis luar karakter. Jika gambar memiliki latar, hapus latarnya terlebih dahulu, lalu atur margin, penghalusan, dan posisi pelat nama.',
      },
      {
        question: 'Bisakah aku merancang bagian depan dan belakang secara terpisah?',
        answer: 'Bisa. Kedua sisi memakai bentuk fisik yang sama, tetapi templat, ilustrasi, teks, latar, dan konten QR yang didukung dapat diedit terpisah. Kamu juga bisa mengimpor desain jadi untuk masing-masing sisi.',
      },
      {
        question: 'Apa yang dapat dimasukkan ke kode QR pada lencana?',
        answer: 'Kode QR dapat berisi tautan atau teks biasa, misalnya situs pribadi, profil media sosial, portofolio, atau kontak lain. Pilih gaya dan warna, lalu uji dengan ponsel sebelum mencetak.',
      },
      {
        question: 'Bisakah sisi dalam dan luar tali memakai desain berbeda?',
        answer: 'Bisa. Tiap sisi mendukung warna polos, garis, teks, dan pola gambar berulang. Sisi dalam juga bisa memakai desain sisi luar. Kedua sisi bisa diekspor terpisah.',
      },
      {
        question: 'Bisakah aku melihat berbagai bahan lencana?',
        answer: 'Bisa. Ruang kerja 3D menyediakan permukaan mengilap, matte, buram halus, berbutir, dan karet, serta berbagai pencahayaan, ketebalan, tali, dan pengait logam.',
      },
      {
        question: 'Bisakah desain yang diekspor dikirim ke produsen lencana?',
        answer: 'Bisa, sebagai bahan desain atau acuan. Desain kedua sisi dan cetak tali diekspor sebagai PNG pada 300 PPI berdasarkan ukuran fisik yang dipilih. Pastikan persyaratan berkas, pemotongan, dan pencetakan sebelum memesan.',
      },
      {
        question: 'Apakah ilustrasi karakterku diunggah ke server?',
        answer: 'Tidak. Penyuntingan gambar, pembuatan siluet dan QR, penghapusan latar, perenderan 3D, dan ekspor berjalan secara lokal di perambanmu. Sumber daya seperti gambar pilihan dan model penghapus latar diunduh saat dibutuhkan.',
      },
    ],
  },
} satisfies Record<keyof typeof fursonaBadgeWorkshopCopy, ToolPageContent>;
