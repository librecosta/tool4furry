import type { ToolPageContent } from '../tool-content';
import { imageStitcherCopy as copy } from './image-stitcher-copy';

export const imageStitcherContent = {
  en: {
    title: 'Image Stitcher - Combine Images & Make Photo Collages | Tool4Furry',
    h1: copy.en.title,
    description: 'Combine images vertically or side by side, stitch screenshots, and create photo grids or collages. Adjust spacing, crop and export in your browser for free.',
    intro: 'Combine chat screenshots into one long image, place photos side by side for a before-and-after comparison, or create a collage of photographs, character artwork and stickers. Choose from five layouts: Vertical, Horizontal, Grid, Justified and Layouts. Drag images directly on the canvas to rearrange them, crop individual photos and customize spacing, corners and background colors.',
    headings: {
      steps: 'How to combine images into one',
      limitations: 'Tips and limitations',
      faq: 'Frequently asked questions',
    },
    steps: [
      '**Add images.** Drag in multiple images, choose files from your device or paste screenshots from your clipboard.',
      '**Choose a layout.** Stack images vertically, place them side by side, or choose a grid, justified rows or a collage template.',
      '**Adjust your images.** Drag to reorder or swap images. Crop, rotate, adjust framing and trim seams where needed.',
      '**Download the result.** Check the preview and output dimensions, then save your image as PNG, JPEG or WebP. WebP is available if your browser can encode it.',
    ],
    limitations: [
      'When combining chat or webpage screenshots, trim the seams between adjacent images to remove overlapping content.',
      'Justified rows preserve the proportions of images with different dimensions while reducing empty space.',
      'Very large images may exceed your browser’s or device’s memory limits. For long images, try exporting as PNG or reducing the output dimensions.',
    ],
    faq: [
      {
        question: 'How do I combine screenshots into one long image?',
        answer: 'Add your screenshots in order, choose Vertical and set the spacing and outer padding to zero. If two screenshots overlap, use Trim Seam to crop the bottom of the first image and the top of the next.',
      },
      {
        question: 'How do I put two photos side by side?',
        answer: 'Add both photos and choose Horizontal. Match their heights, or switch to Advanced mode to keep their original dimensions and adjust their alignment.',
      },
      {
        question: 'How do I make a 3×3 photo grid?',
        answer: 'Add nine images, choose Grid and set the number of columns to three. Select a 1:1 cell ratio for square cells, then customize the spacing, rounded corners and background.',
      },
      {
        question: 'Will my images be cropped if they have different sizes?',
        answer: 'Choose Contain to show each image in full, with the background filling any extra space. Choose Cover to fill each cell, then adjust the framing to decide which part of the image stays visible.',
      },
      {
        question: 'How can I combine artwork with different aspect ratios?',
        answer: 'Choose Justified to arrange images in rows of equal height while preserving their original proportions. This works well for portfolios that mix landscape photos, portraits and character illustrations.',
      },
      {
        question: 'Can I use a transparent background?',
        answer: 'Yes. Choose a transparent background and export as PNG or WebP with transparency support. JPEG requires a solid background.',
      },
      {
        question: 'Will combining images reduce their quality?',
        answer: 'The result depends on the source resolution, layout dimensions, output scale and file format. For screenshots and detailed illustrations, choose PNG and check the output dimensions before downloading.',
      },
      {
        question: 'Are my images uploaded to a server?',
        answer: 'No. Your browser reads, arranges, edits and exports the images directly on your device.',
      },
    ],
  },
  zh: {
    title: '图片拼接 - 在线长图拼接、截图合并与照片拼图 | Tool4Furry',
    h1: copy.zh.title,
    description: '免费在线拼接多张图片，支持横向拼接、纵向长图、截图合并、九宫格和多种拼图模板。拖拽调整图片顺序，自定义间距、圆角和背景，在浏览器本地导出 PNG、JPEG 或 WebP。',
    intro: '将多张聊天截图拼成一张长图，把两张照片并排制作前后对比图，或使用网格和拼图模板整理摄影作品、角色立绘和表情包。图片拼接支持纵向、横向、网格、等高和模板五种布局。你可以直接拖动图片调整位置，单独裁切每张素材，并自定义间距、圆角和背景颜色。',
    headings: {
      steps: '如何将多张图片拼接成一张？',
      limitations: '使用提示',
      faq: '常见问题',
    },
    steps: [
      '**添加图片。** 拖入多张图片、从设备中选择文件，或直接粘贴剪贴板中的截图。',
      '**选择拼接方式。** 使用纵向布局制作长图，横向布局制作对比图，或选择网格、等高布局和拼图模板。',
      '**调整图片。** 拖动图片调整顺序或交换位置，按需裁切、旋转、调整构图和接缝。',
      '**下载图片。** 检查预览和输出尺寸，选择 PNG、JPEG 或 WebP 格式保存。WebP 需浏览器支持编码。',
    ],
    limitations: [
      '拼接聊天记录或网页截图时，可以在相邻图片的接缝处裁掉重复内容。',
      '图片尺寸不一致时，选择等高布局可以保留各张图片的宽高比，同时减少排版中的空白。',
      '拼接较多高清图片时，最终输出尺寸可能受到浏览器和设备内存限制。超长图片可以优先尝试 PNG 格式，或适当降低输出尺寸。',
    ],
    faq: [
      {
        question: '如何将多张截图拼成一张长图？',
        answer: '按顺序添加截图，选择纵向拼接，将图片间距和外边距设为零。如果相邻截图包含重复内容，可以使用接缝调整功能分别裁掉上一张图片的底部和下一张图片的顶部。',
      },
      {
        question: '如何将两张照片并排放在一起？',
        answer: '添加两张照片并选择横向拼接。你可以让图片保持相同高度，也可以在高级模式下保留各自的原始尺寸，并调整对齐方式。',
      },
      {
        question: '如何制作九宫格拼图？',
        answer: '添加九张图片，选择网格布局并将列数设为三。将单元格比例设为 1:1，即可制作方形九宫格。你还可以调整图片间距、圆角和背景颜色。',
      },
      {
        question: '图片尺寸不同，拼接时会被裁切吗？',
        answer: '选择「完整显示」可以保留整张图片，多余空间由背景填充。选择「填满」可以让图片铺满单元格，并通过调整构图决定保留哪些区域。',
      },
      {
        question: '如何拼接多张比例不同的作品？',
        answer: '等高布局会根据每张图片的宽高比自动排列，让同一行中的图片具有相同高度。它适合混合展示横图、竖图、摄影作品和角色立绘。',
      },
      {
        question: '可以使用透明背景吗？',
        answer: '可以。将背景设为透明，并使用 PNG 或支持透明度的 WebP 格式导出。JPEG 不支持透明背景，需要使用纯色背景。',
      },
      {
        question: '拼接图片会降低清晰度吗？',
        answer: '输出清晰度取决于原图分辨率、布局尺寸、缩放比例和导出格式。需要保留截图文字和插画线条时，建议使用 PNG，并检查最终输出尺寸。',
      },
      {
        question: '我的图片会上传到服务器吗？',
        answer: '不会。图片读取、排版、编辑和导出均在你的浏览器中完成。',
      },
    ],
  },
  'zh-Hant': {
    title: '圖片拼接 - 線上合併截圖、製作長圖與相片拼貼 | Tool4Furry',
    h1: copy['zh-Hant'].title,
    description: '免費線上拼接多張圖片，將聊天截圖接成長圖、並排相片或製作九宮格。自訂間距、圓角與背景，直接在瀏覽器匯出 PNG、JPEG 或 WebP。',
    intro: '將多張對話截圖接成一張長圖，並排兩張相片比較前後差異，或把攝影作品、角色立繪和貼圖排成拼貼。可選直向、橫向、格狀、等高和範本五種版面。直接在畫布拖曳換位、個別裁切，再調整間距、圓角與背景色。',
    headings: {
      steps: '如何將多張圖片拼成一張？',
      limitations: '使用訣竅與限制',
      faq: '常見問題',
    },
    steps: [
      '**新增圖片。** 拖入多張圖片、從裝置選取檔案，或貼上剪貼簿中的截圖。',
      '**選擇版面。** 用直向拼接製作長圖，橫向並排比較，或選擇格狀、等高排列或拼貼範本。',
      '**調整圖片。** 拖曳來排序或交換位置，視需要裁切、旋轉、調整構圖與修剪接縫。',
      '**下載圖片。** 確認預覽與輸出尺寸後，儲存為 PNG、JPEG 或瀏覽器支援編碼的 WebP。',
    ],
    limitations: [
      '拼接對話或網頁截圖時，可手動裁掉相鄰圖片接縫處的重複內容。',
      '圖片比例不同時，等高排列可保留原始比例並減少留白。',
      '大量高解析度圖片可能超出瀏覽器或裝置的記憶體限制。長圖可先試用 PNG，或縮小輸出尺寸。',
    ],
    faq: [
      {
        question: '如何把多張截圖接成長圖？',
        answer: '依序加入截圖，選擇直向，將間距與外邊距設為零。使用「修剪接縫」分別裁掉上一張底部和下一張頂部重疊的部分。',
      },
      {
        question: '如何並排兩張相片？',
        answer: '加入兩張相片並選擇橫向。可統一高度，或在進階模式保留原始尺寸並調整對齊方式。',
      },
      {
        question: '如何製作九宮格？',
        answer: '加入九張圖片，選擇格狀，將欄數設為三、格子比例設為 1:1，再調整間距、圓角和背景。',
      },
      {
        question: '尺寸不同的圖片會被裁切嗎？',
        answer: '「完整顯示」保留整張圖片，空白處顯示背景。「填滿」會鋪滿格子，可調整構圖來決定顯示範圍。',
      },
      {
        question: '如何排列不同長寬比的作品？',
        answer: '等高排列讓同一列中的圖片高度一致，並保留各自的比例，適合混排橫幅相片、直幅人像和角色立繪。',
      },
      {
        question: '可以使用透明背景嗎？',
        answer: '可以。選擇透明背景並匯出為 PNG 或支援透明度的 WebP。JPEG 需要單色背景。',
      },
      {
        question: '拼接會影響畫質嗎？',
        answer: '畫質取決於原圖解析度、版面尺寸、輸出比例和檔案格式。若要保留截圖文字與插畫線條，建議選擇 PNG 並確認輸出尺寸。',
      },
      {
        question: '圖片會上傳到伺服器嗎？',
        answer: '不會。圖片的讀取、排版、編輯和匯出都在裝置的瀏覽器中完成。',
      },
    ],
  },
  ja: {
    title: '画像結合 - スクリーンショットをつなげて写真をコラージュ | Tool4Furry',
    h1: copy.ja.title,
    description: '複数の画像を無料で縦や横に結合。スクリーンショットをつなげたり、写真をグリッドに並べたりして、間隔や角丸、背景を調整し、ブラウザーで保存できます。',
    intro: 'チャットのスクリーンショットを縦長の1枚にまとめたり、写真を左右に並べて変化を比較したり、写真やキャラクターの立ち絵、スタンプでコラージュを作ったりできます。縦、横、グリッド、等高、テンプレートの5種類から配置を選び、キャンバス上で画像をドラッグして並べ替えます。個別の切り抜きや間隔、角丸、背景色も調整できます。',
    headings: {
      steps: '複数の画像を1枚にまとめる方法',
      limitations: '使い方のヒントと制限',
      faq: 'よくある質問',
    },
    steps: [
      '**画像を追加します。** 複数の画像をドロップするか、端末から選ぶか、クリップボードからスクリーンショットを貼り付けます。',
      '**配置を選びます。** 長い画像なら縦、比較するなら横を選びます。グリッド、等高配置、コラージュのテンプレートも使えます。',
      '**画像を調整します。** ドラッグで並べ替えや入れ替えを行い、必要に応じて切り抜き、回転、構図やつなぎ目の調整をします。',
      '**画像をダウンロードします。** プレビューと出力サイズを確認し、PNG、JPEG、またはブラウザーが書き出せる場合は WebP で保存します。',
    ],
    limitations: [
      'チャットやウェブページのスクリーンショットは、つなぎ目で重複部分を手動で切り取れます。',
      'サイズの違う画像を等高で並べると、縦横比を保ちながら余白を減らせます。',
      '高解像度の画像を多数つなぐと、ブラウザーや端末のメモリ上限に達する場合があります。長い画像には PNG を試すか、出力サイズを小さくしてください。',
    ],
    faq: [
      {
        question: '複数のスクリーンショットを縦長の1枚にするには？',
        answer: '順に追加して「縦」を選び、間隔と外側の余白をゼロにします。「つなぎ目を調整」で前の画像の下端と次の画像の上端を別々に切り取れます。',
      },
      {
        question: '写真を2枚並べるには？',
        answer: '2枚追加して「横」を選びます。高さを揃えるほか、詳細モードで元のサイズを保ったまま位置を揃えられます。',
      },
      {
        question: '3×3 の写真グリッドを作るには？',
        answer: '画像を9枚追加し、「グリッド」で列数を3、マスの縦横比を 1:1 にします。間隔、角丸、背景も変更できます。',
      },
      {
        question: '画像のサイズが違うと切り取られますか？',
        answer: '「全体表示」では画像全体が入り、余白には背景が表示されます。「枠いっぱい」では枠を埋め、構図の調整で表示範囲を選べます。',
      },
      {
        question: '縦横比の違う作品をまとめるには？',
        answer: '「等高」なら縦横比を保ち、行ごとに高さを揃えます。横長の風景写真、縦長のポートレートや立ち絵を混ぜた作品集に向いています。',
      },
      {
        question: '背景を透明にできますか？',
        answer: 'はい。背景を透明にして PNG または透過対応の WebP で書き出します。JPEG では単色の背景が必要です。',
      },
      {
        question: '結合すると画質が落ちますか？',
        answer: '元画像の解像度、配置サイズ、出力倍率、ファイル形式によります。文字やイラストの線を鮮明に残したいときは、PNG を選び、出力サイズを確認してください。',
      },
      {
        question: '画像はサーバーに送信されますか？',
        answer: 'いいえ。読み込みから配置、編集、書き出しまで、すべて端末のブラウザーで処理します。',
      },
    ],
  },
  ko: {
    title: '이미지 합치기 - 긴 스크린샷과 사진 콜라주 만들기 | Tool4Furry',
    h1: copy.ko.title,
    description: '무료로 사진을 가로나 세로로 합치고 스크린샷을 이어 붙이거나 격자와 콜라주를 만드세요. 간격과 모서리, 배경을 조절하고 브라우저에서 저장하세요.',
    intro: '채팅 화면을 캡처한 이미지 여러 장을 길게 잇거나 사진 두 장을 나란히 놓고 전후를 비교해 보세요. 사진, 캐릭터 일러스트, 스티커로 콜라주를 만들 수도 있습니다. 세로, 가로, 격자, 높이 맞춤, 템플릿 중 하나를 고른 뒤 캔버스에서 드래그해 위치를 바꾸고 사진별로 자르거나 간격, 둥근 모서리, 배경색을 조절하세요.',
    headings: {
      steps: '여러 이미지를 하나로 합치는 방법',
      limitations: '사용 팁과 제한 사항',
      faq: '자주 묻는 질문',
    },
    steps: [
      '**이미지를 추가하세요.** 여러 장을 끌어 놓거나 기기에서 파일을 선택하세요. 클립보드의 스크린샷을 붙여 넣어도 됩니다.',
      '**배치를 선택하세요.** 긴 이미지는 세로로, 비교 사진은 가로로 배치하세요. 격자, 높이 맞춤 배열, 콜라주 템플릿도 쓸 수 있습니다.',
      '**사진을 조정하세요.** 드래그로 순서를 바꾸거나 자리를 맞바꾸세요. 필요에 따라 자르기, 회전, 구도 조정, 이음새 자르기를 사용하세요.',
      '**결과를 다운로드하세요.** 미리보기와 출력 크기를 확인하고 PNG, JPEG 또는 브라우저가 인코딩을 지원하는 경우 WebP로 저장하세요.',
    ],
    limitations: [
      '채팅이나 웹페이지 캡처를 이을 때 이음새에서 겹치는 부분을 직접 자를 수 있습니다.',
      '크기가 다른 사진에 높이 맞춤을 사용하면 원본 비율을 유지하면서 빈 공간을 줄일 수 있습니다.',
      '고해상도 사진을 많이 합치면 브라우저나 기기의 메모리 한도를 넘을 수 있습니다. 긴 이미지는 PNG로 저장하거나 출력 크기를 줄여 보세요.',
    ],
    faq: [
      {
        question: '여러 스크린샷을 길게 이으려면 어떻게 하나요?',
        answer: '순서대로 추가하고 세로를 선택한 다음 간격과 바깥 여백을 0으로 설정하세요. 이음새 자르기로 이전 이미지 아래쪽과 다음 이미지 위쪽을 각각 다듬으세요.',
      },
      {
        question: '사진 두 장을 나란히 놓으려면 어떻게 하나요?',
        answer: '두 장을 추가하고 가로를 선택하세요. 높이를 맞추거나 고급 모드에서 원본 크기를 유지하고 정렬을 조정하세요.',
      },
      {
        question: '3×3 격자를 만들려면 어떻게 하나요?',
        answer: '사진 아홉 장을 추가하고 격자를 선택해 열 수를 3으로 맞추세요. 칸 비율은 1:1로 설정하고 간격, 모서리, 배경을 조정하세요.',
      },
      {
        question: '크기가 다르면 사진이 잘리나요?',
        answer: '전체 표시를 선택하면 사진 전체가 보이고 빈 곳에는 배경이 표시됩니다. 채우기를 선택하면 칸을 가득 채우며 구도 조정으로 보일 부분을 정할 수 있습니다.',
      },
      {
        question: '가로세로 비율이 다른 작품을 어떻게 배치하나요?',
        answer: '‘높이 맞춤’을 선택하면 사진의 원본 비율을 유지하면서 같은 행의 사진 높이를 통일할 수 있습니다. 가로 사진, 세로 인물 사진, 캐릭터 일러스트가 섞인 포트폴리오에 적합합니다.',
      },
      {
        question: '투명 배경을 쓸 수 있나요?',
        answer: '네. 배경을 투명으로 설정하고 PNG나 투명도를 지원하는 WebP로 내보내세요. JPEG에는 단색 배경이 필요합니다.',
      },
      {
        question: '합치면 화질이 떨어지나요?',
        answer: '원본 해상도, 배치 크기, 출력 배율과 형식에 따라 달라집니다. 스크린샷 글자와 일러스트 선을 살리려면 PNG를 선택하고 출력 크기를 확인하세요.',
      },
      {
        question: '사진이 서버에 업로드되나요?',
        answer: '아니요. 이미지 읽기, 배치, 편집과 내보내기를 모두 기기의 브라우저에서 처리합니다.',
      },
    ],
  },
  es: {
    title: 'Unir imágenes - Combinar capturas y crear collages de fotos | Tool4Furry',
    h1: copy.es.title,
    description: 'Une imágenes en vertical o en paralelo, combina capturas y crea collages gratis. Ajusta la separación, recorta y exporta desde el navegador.',
    intro: 'Une varias capturas de un chat en una imagen larga, coloca dos fotos juntas para comparar el antes y el después o crea un collage con fotografías, ilustraciones de personajes y pegatinas. Elige entre cinco diseños: vertical, en fila, rejilla, filas de altura ajustada y plantillas. Arrastra las fotos en el lienzo, recórtalas por separado y ajusta la separación, las esquinas y el fondo.',
    headings: {
      steps: 'Cómo unir varias imágenes en una',
      limitations: 'Consejos y limitaciones',
      faq: 'Preguntas frecuentes',
    },
    steps: [
      '**Añade imágenes.** Arrastra varias imágenes, elige archivos de tu dispositivo o pega capturas del portapapeles.',
      '**Elige un diseño.** Apílalas en vertical, ponlas en fila o elige una rejilla, filas ajustadas o una plantilla de collage.',
      '**Ajusta las imágenes.** Arrastra para reordenarlas o intercambiar posiciones. Recorta, gira, ajusta el encuadre y recorta las uniones según necesites.',
      '**Descarga el resultado.** Comprueba la vista previa y las dimensiones. Guarda en PNG, JPEG o WebP si tu navegador admite la codificación en este formato.',
    ],
    limitations: [
      'Al unir capturas de chats o páginas web, recorta a mano el contenido repetido en las uniones.',
      'Las filas ajustadas conservan las proporciones de cada foto y reducen el espacio vacío.',
      'Muchas fotos de alta resolución pueden superar la memoria disponible del navegador o dispositivo. Para imágenes largas, prueba con PNG o reduce las dimensiones de salida.',
    ],
    faq: [
      {
        question: '¿Cómo uno capturas para crear una imagen larga?',
        answer: 'Añádelas en orden, elige Vertical y pon a cero la separación y el margen exterior. Usa Recortar unión para quitar la parte inferior de una captura y la superior de la siguiente.',
      },
      {
        question: '¿Cómo pongo dos fotos una al lado de la otra?',
        answer: 'Añade las dos y elige En fila. Iguala sus alturas o usa el modo avanzado para conservar sus dimensiones originales y ajustar la alineación.',
      },
      {
        question: '¿Cómo creo una rejilla de 3×3?',
        answer: 'Añade nueve fotos, elige Rejilla y fija tres columnas y la proporción de celda 1:1. Ajusta la separación, las esquinas redondeadas y el fondo.',
      },
      {
        question: '¿Se recortan las fotos de tamaños distintos?',
        answer: 'Encajar muestra cada foto completa y deja el fondo en los huecos. Rellenar cubre la celda y te permite ajustar el encuadre para elegir la parte visible.',
      },
      {
        question: '¿Cómo combino obras con distintas proporciones?',
        answer: 'El diseño Ajustado iguala la altura de las fotos en cada fila sin deformarlas. Funciona bien con paisajes, retratos e ilustraciones de personajes.',
      },
      {
        question: '¿Puedo usar un fondo transparente?',
        answer: 'Sí. Elige un fondo transparente y exporta en PNG o WebP con transparencia. JPEG necesita un fondo de color sólido.',
      },
      {
        question: '¿Pierden calidad las imágenes al unirlas?',
        answer: 'Depende de la resolución original, las dimensiones del diseño, la escala y el formato de salida. Para conservar textos y trazos finos, elige PNG y comprueba las dimensiones finales.',
      },
      {
        question: '¿Se suben mis imágenes a un servidor?',
        answer: 'No. La lectura, la composición, la edición y la exportación se realizan en el navegador de tu dispositivo.',
      },
    ],
  },
  'pt-BR': {
    title: 'Juntar imagens - Unir capturas de tela e fazer colagens | Tool4Furry',
    h1: copy['pt-BR'].title,
    description: 'Junte fotos na vertical ou lado a lado, una capturas de tela e crie grades ou colagens grátis. Ajuste o espaçamento, recorte e exporte pelo navegador.',
    intro: 'Junte capturas de uma conversa em uma imagem longa, coloque fotos lado a lado para comparar o antes e o depois ou faça uma colagem com fotos, ilustrações de personagens e figurinhas. Escolha entre cinco opções de layout: vertical, em linha, grade, linhas justificadas e modelos. Arraste as fotos na tela, recorte cada uma e ajuste o espaçamento, os cantos e a cor de fundo.',
    headings: {
      steps: 'Como juntar várias imagens em uma',
      limitations: 'Dicas e limitações',
      faq: 'Perguntas frequentes',
    },
    steps: [
      '**Adicione imagens.** Arraste várias imagens, escolha arquivos do dispositivo ou cole capturas da área de transferência.',
      '**Escolha o layout.** Empilhe as fotos, coloque uma ao lado da outra ou use uma grade, linhas justificadas ou um modelo de colagem.',
      '**Ajuste as fotos.** Arraste para reordenar ou trocar as posições. Recorte, gire, ajuste o enquadramento e apare as emendas.',
      '**Baixe o resultado.** Confira a prévia e as dimensões finais. Salve em PNG, JPEG ou WebP se o navegador permitir a codificação nesse formato.',
    ],
    limitations: [
      'Ao juntar capturas de conversas ou páginas da web, apare manualmente as partes repetidas nas emendas.',
      'As linhas justificadas preservam as proporções de fotos de tamanhos diferentes e reduzem os espaços vazios.',
      'Muitas fotos em alta resolução podem exceder a memória do navegador ou dispositivo. Para imagens longas, tente PNG ou reduza o tamanho de saída.',
    ],
    faq: [
      {
        question: 'Como juntar vários prints em uma imagem longa?',
        answer: 'Adicione os prints na ordem certa, escolha Vertical e zere o espaçamento e a margem externa. Use Aparar emenda para recortar a base de um print e o topo do próximo.',
      },
      {
        question: 'Como colocar duas fotos lado a lado?',
        answer: 'Adicione as duas e escolha Em linha. Iguale as alturas ou use o modo avançado para manter os tamanhos originais e ajustar o alinhamento.',
      },
      {
        question: 'Como fazer uma grade de 3×3 fotos?',
        answer: 'Adicione nove fotos, escolha Grade e defina três colunas. Use a proporção de célula 1:1 para obter quadrados. Ajuste o espaçamento, os cantos e o fundo.',
      },
      {
        question: 'Fotos de tamanhos diferentes serão cortadas?',
        answer: 'A opção Ajustar mostra a foto inteira com o fundo nos espaços livres. Preencher cobre a célula e permite ajustar o enquadramento para escolher a área visível.',
      },
      {
        question: 'Como combinar trabalhos de proporções diferentes?',
        answer: 'Escolha Justificar para igualar a altura das imagens em cada linha sem distorcê-las. É uma boa opção para portfólios com paisagens, retratos e ilustrações de personagens.',
      },
      {
        question: 'Posso usar fundo transparente?',
        answer: 'Sim. Escolha o fundo transparente e exporte em PNG ou WebP com transparência. JPEG exige uma cor de fundo sólida.',
      },
      {
        question: 'Juntar fotos diminui a qualidade?',
        answer: 'Depende da resolução original, das dimensões do layout, da escala e do formato de saída. Para preservar textos e traços finos, use PNG e confira as dimensões finais.',
      },
      {
        question: 'Minhas fotos são enviadas para um servidor?',
        answer: 'Não. A leitura, a montagem, a edição e a exportação acontecem no navegador do seu dispositivo.',
      },
    ],
  },
  de: {
    title: 'Bilder zusammenfügen - Screenshots verbinden und Collagen erstellen | Tool4Furry',
    h1: copy.de.title,
    description: 'Füge Fotos nebeneinander oder untereinander ein, verbinde Screenshots und erstelle Collagen. Abstände, Zuschnitt und Export sind kostenlos im Browser verfügbar.',
    intro: 'Verbinde Chat-Screenshots zu einem langen Bild, stelle Vorher- und Nachher-Fotos nebeneinander oder gestalte eine Collage aus Fotos, Figurenzeichnungen und Stickern. Zur Wahl stehen fünf Anordnungen: untereinander, nebeneinander, Raster, gleich hohe Zeilen und Vorlagen. Ziehe Bilder direkt auf der Arbeitsfläche an ihren Platz, schneide sie einzeln zu und passe Abstände, Ecken und Hintergrund an.',
    headings: {
      steps: 'So fügst du mehrere Bilder zusammen',
      limitations: 'Tipps und Einschränkungen',
      faq: 'Häufige Fragen',
    },
    steps: [
      '**Bilder hinzufügen.** Ziehe mehrere Bilder ins Fenster, wähle Dateien auf deinem Gerät oder füge Screenshots aus der Zwischenablage ein.',
      '**Anordnung wählen.** Staple die Bilder, lege sie nebeneinander oder nutze ein Raster, gleich hohe Bildzeilen oder eine Collagevorlage.',
      '**Bilder anpassen.** Ziehe die Bilder zum Sortieren oder Tauschen. Passe Zuschnitt, Drehung, Bildausschnitt und Übergänge an.',
      '**Ergebnis herunterladen.** Prüfe Vorschau und Ausgabegröße. Speichere als PNG, JPEG oder, wenn dein Browser es kodieren kann, als WebP.',
    ],
    limitations: [
      'Bei Chat- oder Webseiten-Screenshots kannst du doppelte Bereiche am Übergang von Hand wegschneiden.',
      'Gleich hohe Bildzeilen nutzen den Platz bei unterschiedlichen Bildgrößen besser aus und erhalten die Seitenverhältnisse.',
      'Viele hochauflösende Bilder können den verfügbaren Speicher von Browser oder Gerät übersteigen. Probiere bei langen Bildern PNG oder verkleinere die Ausgabe.',
    ],
    faq: [
      {
        question: 'Wie verbinde ich Screenshots zu einem langen Bild?',
        answer: 'Füge sie der Reihe nach ein, wähle „Vertikal“ und setze Bildabstand und Außenrand auf null. Mit „Übergang kürzen“ schneidest du unten am ersten und oben am nächsten Bild überlappende Bereiche ab.',
      },
      {
        question: 'Wie stelle ich zwei Fotos nebeneinander?',
        answer: 'Füge beide hinzu und wähle „Quer“. Gleiche die Höhen an oder behalte im erweiterten Modus die Originalgrößen bei und passe die Ausrichtung an.',
      },
      {
        question: 'Wie erstelle ich ein 3×3-Raster?',
        answer: 'Füge neun Bilder hinzu. Wähle „Raster“, drei Spalten und das Zellformat 1:1. Passe Abstand, Eckenradius und Hintergrund an.',
      },
      {
        question: 'Werden unterschiedlich große Bilder beschnitten?',
        answer: '„Einpassen“ zeigt das ganze Bild mit Hintergrund in den freien Bereichen. „Ausfüllen“ füllt die Zelle. Du bestimmst den sichtbaren Ausschnitt.',
      },
      {
        question: 'Wie kombiniere ich Werke mit verschiedenen Seitenverhältnissen?',
        answer: '„Zeilen“ gibt allen Bildern einer Zeile dieselbe Höhe und bewahrt ihre Proportionen. Das eignet sich für Portfolios mit Querformaten, Porträts und Figurenzeichnungen.',
      },
      {
        question: 'Kann ich den Hintergrund transparent lassen?',
        answer: 'Ja. Wähle einen transparenten Hintergrund und exportiere als PNG oder WebP mit Transparenz. JPEG braucht einen einfarbigen Hintergrund.',
      },
      {
        question: 'Leidet die Bildqualität beim Zusammenfügen?',
        answer: 'Das hängt von der ursprünglichen Auflösung, dem Layout, der Skalierung und dem Dateiformat ab. Für gut lesbare Schrift und feine Linien wähle PNG und prüfe die Ausgabegröße.',
      },
      {
        question: 'Werden meine Bilder auf einen Server hochgeladen?',
        answer: 'Nein. Dein Browser liest die Bilder ein, ordnet sie an, bearbeitet und exportiert sie direkt auf deinem Gerät.',
      },
    ],
  },
  fr: {
    title: 'Assembler des images - Réunir des captures et créer un collage | Tool4Furry',
    h1: copy.fr.title,
    description: 'Assemblez gratuitement des images en hauteur ou côte à côte. Créez une grille ou un collage, réglez les espacements et exportez depuis votre navigateur.',
    intro: 'Réunissez les captures d’une conversation en une seule image, comparez deux photos avant et après ou créez un collage de photos, de dessins de personnages et d’autocollants. Cinq dispositions sont proposées : colonne, ligne, grille, rangées justifiées et modèles. Déplacez les photos directement sur la zone de travail, recadrez-les séparément et personnalisez l’espacement, les coins et le fond.',
    headings: {
      steps: 'Comment assembler plusieurs images en une seule',
      limitations: 'Conseils et limites',
      faq: 'Questions fréquentes',
    },
    steps: [
      '**Ajoutez vos images.** Déposez plusieurs images, sélectionnez des fichiers sur votre appareil ou collez des captures depuis le presse-papiers.',
      '**Choisissez la disposition.** Empilez les photos, placez-les côte à côte ou choisissez une grille, des rangées justifiées ou un modèle de collage.',
      '**Ajustez les images.** Faites-les glisser pour les réorganiser ou les permuter. Recadrez, faites pivoter et ajustez le cadrage et les jonctions.',
      '**Téléchargez le résultat.** Vérifiez l’aperçu et les dimensions, puis enregistrez en PNG, JPEG ou WebP si votre navigateur peut encoder ce format.',
    ],
    limitations: [
      'Pour les captures de conversations ou de pages web, rognez manuellement les parties qui se répètent à chaque jonction.',
      'Les rangées justifiées limitent les espaces vides tout en conservant les proportions de vos images.',
      'De nombreuses photos haute résolution peuvent dépasser la mémoire disponible sur votre appareil ou dans le navigateur. Pour une image très longue, essayez le PNG ou réduisez les dimensions.',
    ],
    faq: [
      {
        question: 'Comment créer une image longue à partir de captures ?',
        answer: 'Ajoutez les captures dans l’ordre, choisissez Colonne et réglez l’espacement et la marge extérieure sur zéro. Avec Ajuster la jonction, rognez séparément le bas de la première capture et le haut de la suivante.',
      },
      {
        question: 'Comment mettre deux photos côte à côte ?',
        answer: 'Ajoutez-les et choisissez Ligne. Donnez-leur la même hauteur ou passez en mode avancé pour garder leurs dimensions d’origine et régler leur alignement.',
      },
      {
        question: 'Comment créer une grille de 3×3 photos ?',
        answer: 'Ajoutez neuf images, choisissez Grille, puis trois colonnes et des cases au format 1:1. Réglez l’espacement, l’arrondi des coins et le fond.',
      },
      {
        question: 'Les photos de tailles différentes seront-elles recadrées ?',
        answer: 'Adapter montre chaque photo en entier et laisse le fond visible dans les espaces libres. Remplir couvre la case et permet de régler la partie visible en ajustant le cadrage.',
      },
      {
        question: 'Comment réunir des œuvres de proportions différentes ?',
        answer: 'Le mode Justifié donne la même hauteur aux images de chaque rangée sans les déformer. Il convient aux portfolios mêlant paysages, portraits et illustrations de personnages.',
      },
      {
        question: 'Puis-je utiliser un fond transparent ?',
        answer: 'Oui. Sélectionnez un fond transparent et exportez en PNG ou en WebP avec transparence. Le JPEG nécessite un fond uni.',
      },
      {
        question: 'L’assemblage réduit-il la qualité des images ?',
        answer: 'Le résultat dépend de la résolution d’origine, des dimensions de la composition, de l’échelle et du format de sortie. Pour le texte et les traits fins, choisissez le PNG et vérifiez les dimensions finales.',
      },
      {
        question: 'Mes images sont-elles envoyées à un serveur ?',
        answer: 'Non. Votre navigateur lit, dispose, modifie et exporte les images directement sur votre appareil.',
      },
    ],
  },
  ru: {
    title: 'Объединить изображения - Склейка скриншотов и коллажи из фото | Tool4Furry',
    h1: copy.ru.title,
    description: 'Бесплатно соединяйте изображения по вертикали или горизонтали, склеивайте скриншоты и создавайте коллажи. Настройте отступы, обрежьте и сохраните результат в браузере.',
    intro: 'Соберите переписку в один длинный скриншот, поставьте рядом снимки до и после или сделайте коллаж из фотографий, рисунков персонажей и стикеров. Доступны пять вариантов размещения: столбец, один ряд, сетка, ряды с выравниванием по высоте и шаблоны. Перетаскивайте изображения прямо на холсте, обрезайте каждое отдельно, меняйте интервалы, скругление углов и цвет фона.',
    headings: {
      steps: 'Как объединить несколько изображений в одно',
      limitations: 'Советы и ограничения',
      faq: 'Частые вопросы',
    },
    steps: [
      '**Добавьте изображения.** Перетащите несколько файлов, выберите их на устройстве или вставьте скриншоты из буфера обмена.',
      '**Выберите макет.** Расположите снимки друг под другом или рядом, используйте сетку, выровненные ряды или шаблон коллажа.',
      '**Настройте изображения.** Перетаскивайте снимки, чтобы изменить порядок или поменять их местами. Обрежьте, поверните, настройте кадр и подгоните стыки.',
      '**Скачайте результат.** Проверьте вид и размеры изображения. Сохраните его в PNG, JPEG или WebP, если браузер поддерживает кодирование в этом формате.',
    ],
    limitations: [
      'При склейке снимков чата или веб-страницы можно вручную обрезать повторяющиеся участки на стыках.',
      'Выравнивание по высоте в каждом ряду сохраняет пропорции снимков и уменьшает пустоты.',
      'Для множества снимков в высоком разрешении может не хватить памяти браузера или устройства. Для длинного изображения попробуйте PNG или уменьшите размеры результата.',
    ],
    faq: [
      {
        question: 'Как сделать один длинный скриншот из нескольких?',
        answer: 'Добавьте снимки по порядку, выберите «Столбец» и задайте нулевой интервал и внешний отступ. Команда «Обрезать стык» позволяет убрать повторы снизу первого и сверху следующего снимка.',
      },
      {
        question: 'Как поставить два фото рядом?',
        answer: 'Добавьте оба снимка и выберите «В ряд». Выровняйте высоту или оставьте исходные размеры и настройте выравнивание в расширенном режиме.',
      },
      {
        question: 'Как сделать сетку 3×3?',
        answer: 'Добавьте девять фото, выберите «Сетка», укажите три столбца и пропорции ячейки 1:1. Настройте интервалы, скругление углов и фон.',
      },
      {
        question: 'Обрежутся ли изображения разного размера?',
        answer: '«Вписать» показывает весь снимок, оставляя фон по краям. «Заполнить» покрывает всю ячейку. При настройке кадра можно выбрать видимую часть.',
      },
      {
        question: 'Как разместить работы с разными пропорциями?',
        answer: 'Выберите «Ряды». В каждом ряду высота изображений выравнивается с сохранением пропорций. Это удобно для подборок пейзажей, портретов и рисунков персонажей.',
      },
      {
        question: 'Можно ли оставить фон прозрачным?',
        answer: 'Да. Выберите прозрачный фон и сохраните в PNG или WebP с прозрачностью. Для JPEG нужен однотонный фон.',
      },
      {
        question: 'Ухудшится ли качество после склейки?',
        answer: 'Это зависит от разрешения исходников, размеров макета, масштаба и формата экспорта. Чтобы сохранить чёткость текста и линий рисунка, выберите PNG и проверьте итоговые размеры.',
      },
      {
        question: 'Отправляются ли изображения на сервер?',
        answer: 'Нет. Браузер читает, размещает, редактирует и сохраняет изображения на вашем устройстве.',
      },
    ],
  },
  it: {
    title: 'Unire immagini - Affiancare foto e creare collage online | Tool4Furry',
    h1: copy.it.title,
    description: 'Unisci schermate, affianca foto o crea griglie e collage gratis. Regola la spaziatura, ritaglia le immagini ed esporta il risultato nel browser.',
    intro: 'Unisci le schermate di una chat in un’unica immagine lunga, affianca due foto per confrontare il prima e il dopo o crea un collage di scatti, disegni di personaggi e adesivi. Scegli tra cinque disposizioni: colonna, riga, griglia, righe allineate e modelli. Sposta le foto sulla tela, ritagliale singolarmente e personalizza spaziatura, angoli e sfondo.',
    headings: {
      steps: 'Come unire più immagini in una',
      limitations: 'Consigli e limiti',
      faq: 'Domande frequenti',
    },
    steps: [
      '**Aggiungi le immagini.** Trascina più foto, seleziona i file sul dispositivo o incolla schermate dagli appunti.',
      '**Scegli il layout.** Disponi le immagini in colonna o in riga, oppure usa una griglia, righe allineate o un modello di collage.',
      '**Regola le immagini.** Trascinale per riordinarle o scambiarle. Ritaglia, ruota, regola l’inquadratura e rifila le giunzioni.',
      '**Scarica il risultato.** Controlla l’anteprima e le dimensioni finali. Salva in PNG, JPEG o WebP se il browser può codificare questo formato.',
    ],
    limitations: [
      'Per le schermate di chat o pagine web, rifila a mano le parti sovrapposte tra immagini adiacenti.',
      'Le righe allineate riducono gli spazi vuoti senza alterare le proporzioni di foto di dimensioni diverse.',
      'Molte foto ad alta risoluzione possono esaurire la memoria del browser o del dispositivo. Per immagini lunghe, prova PNG o riduci le dimensioni finali.',
    ],
    faq: [
      {
        question: 'Come unisco più schermate in un’immagine lunga?',
        answer: 'Aggiungile in ordine, scegli Colonna e imposta a zero spaziatura e margine esterno. Con Rifila giunzione puoi tagliare il bordo inferiore della prima schermata e quello superiore della successiva.',
      },
      {
        question: 'Come affianco due foto?',
        answer: 'Aggiungile e scegli Riga. Uniforma le altezze oppure passa alla modalità avanzata per mantenere le dimensioni originali e regolare l’allineamento.',
      },
      {
        question: 'Come creo una griglia di 3×3 foto?',
        answer: 'Aggiungi nove immagini, scegli Griglia e imposta tre colonne e il rapporto 1:1 per celle quadrate. Personalizza spaziatura, angoli e sfondo.',
      },
      {
        question: 'Le foto di dimensioni diverse vengono ritagliate?',
        answer: 'Adatta mostra l’intera immagine con lo sfondo negli spazi liberi. Riempi copre la cella e ti permette di scegliere la parte visibile regolando l’inquadratura.',
      },
      {
        question: 'Come combino opere con proporzioni diverse?',
        answer: 'Scegli Allineate per dare alle immagini di ogni riga la stessa altezza mantenendone le proporzioni. È utile per raccolte di paesaggi, ritratti e illustrazioni di personaggi.',
      },
      {
        question: 'Posso usare uno sfondo trasparente?',
        answer: 'Sì. Scegli lo sfondo trasparente ed esporta in PNG o WebP con trasparenza. JPEG richiede uno sfondo a tinta unita.',
      },
      {
        question: 'Unire le immagini riduce la qualità?',
        answer: 'Dipende dalla risoluzione originale, dalle dimensioni del layout, dalla scala e dal formato di uscita. Per testi e linee nitide scegli PNG e controlla le dimensioni finali.',
      },
      {
        question: 'Le mie immagini vengono caricate su un server?',
        answer: 'No. Lettura, composizione, modifica ed esportazione avvengono nel browser sul tuo dispositivo.',
      },
    ],
  },
  nl: {
    title: 'Afbeeldingen samenvoegen - Screenshots verbinden en collages maken | Tool4Furry',
    h1: copy.nl.title,
    description: 'Zet gratis foto’s naast of onder elkaar, voeg screenshots samen of maak een fotoraster. Pas de tussenruimte aan, snijd bij en exporteer in je browser.',
    intro: 'Maak één lange afbeelding van een chat, vergelijk twee foto’s van voor en na of maak een collage van foto’s, personagetekeningen en stickers. Er zijn vijf indelingen: kolom, rij, raster, uitgelijnde rijen en sjablonen. Versleep de afbeeldingen op het canvas, snijd ze afzonderlijk bij en pas de tussenruimte, hoeken en achtergrondkleur aan.',
    headings: {
      steps: 'Zo voeg je meerdere afbeeldingen samen',
      limitations: 'Tips en beperkingen',
      faq: 'Veelgestelde vragen',
    },
    steps: [
      '**Voeg afbeeldingen toe.** Sleep meerdere afbeeldingen naar de editor, kies bestanden op je apparaat of plak screenshots van het klembord.',
      '**Kies een indeling.** Zet de afbeeldingen onder of naast elkaar of gebruik een raster, uitgelijnde rijen of een collagesjabloon.',
      '**Pas de afbeeldingen aan.** Versleep ze om te sorteren of van plaats te wisselen. Draai foto’s, snijd ze bij, pas de uitsnede aan en werk de naden bij.',
      '**Download het resultaat.** Controleer het voorbeeld en de afmetingen. Sla op als PNG, JPEG of WebP als je browser dat formaat kan coderen.',
    ],
    limitations: [
      'Snijd bij screenshots van een chat of webpagina de overlappende delen bij de naden handmatig weg.',
      'Uitgelijnde rijen behouden de verhoudingen van verschillende formaten en beperken lege ruimte.',
      'Veel foto’s met een hoge resolutie kunnen te veel geheugen van je browser of apparaat vragen. Probeer bij lange afbeeldingen PNG of verklein het resultaat.',
    ],
    faq: [
      {
        question: 'Hoe maak ik één lange afbeelding van screenshots?',
        answer: 'Voeg ze op volgorde toe. Kies Kolom en zet de tussenruimte en buitenmarge op nul. Met Naad bijsnijden verwijder je overlap onderaan de ene en bovenaan de volgende afbeelding.',
      },
      {
        question: 'Hoe zet ik twee foto’s naast elkaar?',
        answer: 'Voeg beide foto’s toe en kies Rij. Maak ze even hoog of behoud in de geavanceerde modus de oorspronkelijke afmetingen en pas de uitlijning aan.',
      },
      {
        question: 'Hoe maak ik een raster van 3×3 foto’s?',
        answer: 'Voeg negen afbeeldingen toe, kies Raster en stel drie kolommen en een celverhouding van 1:1 in. Pas tussenruimte, afgeronde hoeken en achtergrond aan.',
      },
      {
        question: 'Worden foto’s van verschillende afmetingen bijgesneden?',
        answer: 'Passend toont de hele foto met de achtergrond in de lege ruimte. Vullend vult de cel. Pas de uitsnede aan om het zichtbare deel te kiezen.',
      },
      {
        question: 'Hoe combineer ik werk met verschillende beeldverhoudingen?',
        answer: 'Kies Uitlijnen. De foto’s per rij worden even hoog en behouden hun verhoudingen. Dit werkt goed voor een portfolio met landschappen, portretten en personagetekeningen.',
      },
      {
        question: 'Kan ik een transparante achtergrond gebruiken?',
        answer: 'Ja. Kies een transparante achtergrond en exporteer als PNG of WebP met transparantie. JPEG vereist een effen achtergrond.',
      },
      {
        question: 'Gaat de kwaliteit achteruit bij het samenvoegen?',
        answer: 'Dit hangt af van de bronresolutie, de indeling, de schaal en het uitvoerformaat. Kies PNG voor tekst en fijne lijnen en controleer de afmetingen vóór het downloaden.',
      },
      {
        question: 'Gaan mijn afbeeldingen naar een server?',
        answer: 'Nee. Je browser leest, plaatst, bewerkt en exporteert de afbeeldingen op je eigen apparaat.',
      },
    ],
  },
  pl: {
    title: 'Łączenie zdjęć - Połącz zrzuty ekranu i twórz kolaże online | Tool4Furry',
    h1: copy.pl.title,
    description: 'Łącz zdjęcia w pionie lub obok siebie, sklejaj zrzuty ekranu i twórz kolaże za darmo. Dostosuj odstępy, przytnij i zapisz obraz w przeglądarce.',
    intro: 'Połącz zrzuty rozmowy w jeden długi obraz, zestaw zdjęcia przed i po zmianie lub ułóż kolaż z fotografii, rysunków postaci i naklejek. Wybierz jeden z pięciu układów: pionowy, poziomy, siatkę, wyrównane rzędy lub szablony. Przeciągaj zdjęcia na płótnie, przycinaj każde z osobna i zmieniaj odstępy, zaokrąglenie narożników i kolor tła.',
    headings: {
      steps: 'Jak połączyć kilka obrazów w jeden',
      limitations: 'Wskazówki i ograniczenia',
      faq: 'Częste pytania',
    },
    steps: [
      '**Dodaj obrazy.** Przeciągnij kilka obrazów, wybierz pliki z urządzenia lub wklej zrzuty ekranu ze schowka.',
      '**Wybierz układ.** Ustaw zdjęcia jedno pod drugim lub obok siebie albo wybierz siatkę, wyrównane rzędy lub szablon kolażu.',
      '**Dostosuj obrazy.** Przeciągaj zdjęcia, aby je uporządkować lub zamienić miejscami. Przytnij je, obróć, ustaw kadr i dopasuj łączenia.',
      '**Pobierz wynik.** Sprawdź podgląd i wymiary. Zapisz jako PNG, JPEG lub WebP, jeśli przeglądarka obsługuje kodowanie w tym formacie.',
    ],
    limitations: [
      'Przy łączeniu zrzutów rozmów i stron internetowych możesz ręcznie przyciąć powtarzające się fragmenty na styku obrazów.',
      'Wyrównane rzędy ograniczają puste miejsca i zachowują proporcje zdjęć o różnych wymiarach.',
      'Wiele zdjęć w dużej rozdzielczości może wyczerpać pamięć przeglądarki lub urządzenia. Przy długich obrazach wypróbuj PNG lub zmniejsz wymiary wyniku.',
    ],
    faq: [
      {
        question: 'Jak połączyć zrzuty ekranu w jeden długi obraz?',
        answer: 'Dodaj je po kolei, wybierz Pionowo i ustaw odstęp oraz margines zewnętrzny na zero. Opcja Przytnij łączenie pozwala przyciąć osobno dół jednego zrzutu i górę kolejnego.',
      },
      {
        question: 'Jak umieścić dwa zdjęcia obok siebie?',
        answer: 'Dodaj oba zdjęcia i wybierz Poziomo. Wyrównaj wysokość lub w trybie zaawansowanym zachowaj oryginalne wymiary i ustaw wyrównanie.',
      },
      {
        question: 'Jak utworzyć siatkę 3×3?',
        answer: 'Dodaj dziewięć zdjęć, wybierz układ Siatka i ustaw trzy kolumny oraz proporcje komórki 1:1. Dopasuj odstępy, zaokrąglenie narożników i tło.',
      },
      {
        question: 'Czy zdjęcia różnych rozmiarów zostaną przycięte?',
        answer: 'Dopasuj pokazuje całe zdjęcie z tłem w wolnych miejscach. Wypełnij zajmuje całą komórkę. Zmień kadr, by wybrać widoczny fragment.',
      },
      {
        question: 'Jak połączyć prace o różnych proporcjach?',
        answer: 'Wybierz Rzędy. Zdjęcia w danym rzędzie mają jednakową wysokość i zachowują proporcje. To dobry układ do prezentacji pejzaży, portretów i rysunków postaci.',
      },
      {
        question: 'Czy tło może być przezroczyste?',
        answer: 'Tak. Wybierz przezroczyste tło i wyeksportuj obraz w formacie PNG lub WebP z przezroczystością. JPEG wymaga jednolitego koloru tła.',
      },
      {
        question: 'Czy łączenie pogarsza jakość zdjęć?',
        answer: 'Wynik zależy od rozdzielczości źródeł, wymiarów układu, skali i formatu pliku. W przypadku tekstu i cienkich linii wybierz PNG i sprawdź wymiary przed pobraniem.',
      },
      {
        question: 'Czy obrazy trafiają na serwer?',
        answer: 'Nie. Odczyt, rozmieszczanie, edycja i eksport odbywają się w przeglądarce na Twoim urządzeniu.',
      },
    ],
  },
  tr: {
    title: 'Görsel birleştirme - Ekran görüntülerini birleştirin ve kolaj yapın | Tool4Furry',
    h1: copy.tr.title,
    description: 'Görselleri ücretsiz olarak alt alta veya yan yana ekleyin, ekran görüntülerini birleştirin ve kolaj yapın. Aralıkları ayarlayın, kırpın ve tarayıcıda kaydedin.',
    intro: 'Sohbet ekran görüntülerini uzun bir görselde birleştirin, öncesi ve sonrası fotoğraflarını yan yana koyun veya fotoğraf, karakter çizimi ve çıkartmalarla kolaj yapın. Dikey, yatay, ızgara, eşit yükseklikte satırlar ve şablonlar olmak üzere beş seçenek vardır. Görselleri tuvalde sürükleyin, ayrı ayrı kırpın, aralıkları, köşeleri ve arka plan rengini ayarlayın.',
    headings: {
      steps: 'Birden çok görsel nasıl birleştirilir?',
      limitations: 'İpuçları ve sınırlar',
      faq: 'Sık sorulan sorular',
    },
    steps: [
      '**Görselleri ekleyin.** Birden fazla görseli sürükleyin, cihazdan dosya seçin veya panodaki ekran görüntülerini yapıştırın.',
      '**Düzeni seçin.** Görselleri alt alta veya yan yana koyun ya da ızgara, satır düzeni veya kolaj şablonu seçin.',
      '**Görselleri düzenleyin.** Sürükleyerek sıralayın veya yerlerini değiştirin. Gerektiğinde kırpın, döndürün, kadrajı ayarlayın ve birleşim yerlerini kırpın.',
      '**Sonucu indirin.** Önizlemeyi ve çıktı boyutlarını kontrol edin. PNG, JPEG veya tarayıcınız kodlamayı destekliyorsa WebP olarak kaydedin.',
    ],
    limitations: [
      'Sohbet veya web sayfası görüntülerinin birleşim yerlerinde tekrarlanan kısımları elle kırpabilirsiniz.',
      'Satır düzeni, farklı boyutlardaki görsellerin oranlarını korur ve boşlukları azaltır.',
      'Çok sayıda yüksek çözünürlüklü fotoğraf tarayıcı veya cihaz belleğini aşabilir. Uzun görsellerde PNG’yi deneyin ya da çıktı boyutlarını küçültün.',
    ],
    faq: [
      {
        question: 'Ekran görüntülerini nasıl tek bir uzun görsel yaparım?',
        answer: 'Sırayla ekleyin, Dikey’i seçin ve aralıkla dış boşluğu sıfırlayın. Birleşim yerini kırp seçeneğiyle ilk görüntünün altını ve sonrakinin üstünü ayrı ayrı kırpın.',
      },
      {
        question: 'İki fotoğrafı nasıl yan yana koyarım?',
        answer: 'İkisini de ekleyip Yatay’ı seçin. Yüksekliklerini eşitleyin veya gelişmiş modda özgün boyutlarını koruyup hizalamayı ayarlayın.',
      },
      {
        question: '3×3 fotoğraf ızgarası nasıl yapılır?',
        answer: 'Dokuz fotoğraf ekleyin, Izgara’yı seçin ve sütun sayısını üç yapın. Kareler için hücre oranını 1:1 seçin. Aralıkları, köşeleri ve arka planı ayarlayın.',
      },
      {
        question: 'Boyutları farklı görseller kırpılır mı?',
        answer: 'Sığdır tüm görseli gösterir, boş alanları arka plan doldurur. Doldur hücreyi kaplar. Kadrajı ayarlayarak görünür kısmı seçebilirsiniz.',
      },
      {
        question: 'Farklı oranlardaki çalışmaları nasıl birleştiririm?',
        answer: 'Satırlar seçeneği her satırdaki görselleri oranlarını koruyarak aynı yüksekliğe getirir. Manzara, portre ve karakter çizimlerini birlikte sergilemek için uygundur.',
      },
      {
        question: 'Saydam arka plan kullanabilir miyim?',
        answer: 'Evet. Saydam arka plan seçip PNG veya saydamlığı destekleyen WebP olarak dışa aktarın. JPEG için düz renk gerekir.',
      },
      {
        question: 'Birleştirme görüntü kalitesini düşürür mü?',
        answer: 'Sonuç kaynak çözünürlüğüne, düzen boyutlarına, çıktı ölçeğine ve biçime bağlıdır. Yazılar ve ince çizgiler için PNG seçip indirmeden önce boyutları kontrol edin.',
      },
      {
        question: 'Görsellerim sunucuya yüklenir mi?',
        answer: 'Hayır. Okuma, yerleştirme, düzenleme ve dışa aktarma cihazınızın tarayıcısında yapılır.',
      },
    ],
  },
  id: {
    title: 'Gabung gambar - Satukan tangkapan layar dan buat kolase foto | Tool4Furry',
    h1: copy.id.title,
    description: 'Gabungkan gambar ke bawah atau berdampingan, sambung tangkapan layar, dan buat kolase gratis. Atur jarak, pangkas, dan ekspor di peramban.',
    intro: 'Satukan tangkapan layar percakapan menjadi gambar panjang, sandingkan foto sebelum dan sesudah, atau buat kolase dari foto, ilustrasi karakter, dan stiker. Pilih satu dari lima tata letak: vertikal, mendatar, kisi, baris sejajar, dan templat. Seret gambar langsung di kanvas, pangkas tiap foto, lalu sesuaikan jarak, sudut, dan warna latar.',
    headings: {
      steps: 'Cara menggabungkan beberapa gambar menjadi satu',
      limitations: 'Tips dan batasan',
      faq: 'Pertanyaan umum',
    },
    steps: [
      '**Tambahkan gambar.** Seret beberapa gambar, pilih berkas dari perangkat, atau tempel tangkapan layar dari papan klip.',
      '**Pilih tata letak.** Susun gambar ke bawah, letakkan berdampingan, atau pilih kisi, baris sejajar, atau templat kolase.',
      '**Sesuaikan gambar.** Seret untuk mengubah urutan atau bertukar posisi. Pangkas, putar, atur bingkai, dan rapikan sambungan sesuai kebutuhan.',
      '**Unduh hasilnya.** Periksa pratinjau dan ukuran keluaran. Simpan sebagai PNG, JPEG, atau WebP jika peramban mendukung pengodean format tersebut.',
    ],
    limitations: [
      'Saat menyambung tangkapan layar percakapan atau halaman web, pangkas bagian yang berulang di sambungan secara manual.',
      'Baris sejajar mempertahankan proporsi gambar yang ukurannya berbeda sekaligus mengurangi ruang kosong.',
      'Banyak gambar beresolusi tinggi dapat melampaui batas memori peramban atau perangkat. Untuk gambar panjang, coba PNG atau perkecil ukuran keluaran.',
    ],
    faq: [
      {
        question: 'Bagaimana cara menyambung tangkapan layar menjadi satu gambar panjang?',
        answer: 'Tambahkan sesuai urutan, pilih Vertikal, lalu atur jarak dan margin luar ke nol. Gunakan Pangkas sambungan untuk memotong bagian bawah gambar pertama dan bagian atas gambar berikutnya.',
      },
      {
        question: 'Bagaimana cara menyandingkan dua foto?',
        answer: 'Tambahkan kedua foto dan pilih Mendatar. Samakan tingginya atau gunakan mode lanjutan untuk mempertahankan ukuran asli dan menyesuaikan perataan.',
      },
      {
        question: 'Bagaimana cara membuat kisi foto 3×3?',
        answer: 'Tambahkan sembilan foto, pilih Kisi dan atur jumlah kolom ke tiga. Gunakan rasio sel 1:1 untuk sel persegi, lalu atur jarak, sudut membulat, dan latar.',
      },
      {
        question: 'Apakah gambar dengan ukuran berbeda akan terpotong?',
        answer: 'Pilih Pas untuk menampilkan seluruh gambar dengan latar di ruang kosong. Penuhi akan mengisi sel. Atur bingkai untuk memilih bagian yang terlihat.',
      },
      {
        question: 'Bagaimana cara menggabungkan karya dengan rasio berbeda?',
        answer: 'Pilih Sejajar agar gambar di setiap baris sama tinggi tanpa mengubah proporsinya. Cocok untuk portofolio berisi foto lanskap, potret, dan ilustrasi karakter.',
      },
      {
        question: 'Bisakah saya memakai latar transparan?',
        answer: 'Bisa. Pilih latar transparan lalu ekspor sebagai PNG atau WebP dengan transparansi. JPEG memerlukan latar berwarna solid.',
      },
      {
        question: 'Apakah kualitas gambar akan menurun?',
        answer: 'Hasilnya bergantung pada resolusi sumber, dimensi tata letak, skala, dan format keluaran. Untuk teks dan garis ilustrasi, pilih PNG dan periksa ukuran akhir sebelum mengunduh.',
      },
      {
        question: 'Apakah gambar saya diunggah ke server?',
        answer: 'Tidak. Peramban membaca, menyusun, mengedit, dan mengekspor gambar di perangkat Anda.',
      },
    ],
  },
} satisfies Record<keyof typeof copy, ToolPageContent>;
