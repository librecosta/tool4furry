import type { ToolPageContent } from '../tool-content';
import { pdfToImagesCopy } from './pdf-to-images-copy';

export const pdfToImagesContent = {
  en: {
    title: 'PDF to Images – Convert PDF to PNG, JPG & WebP | Tool4Furry',
    h1: pdfToImagesCopy.en.title,
    description: 'Convert PDF pages to PNG, JPG or WebP images. Select pages, adjust resolution, and download individual images or a ZIP archive directly in your browser.',
    intro: 'Save a diagram, a slide or an entire PDF as separate images. Preview a page before downloading it, or select several pages to save together.',
    steps: [
      '**Choose a PDF.** Drag in a file or open it from your device. All pages start selected.',
      '**Set the output.** Choose a format and resolution. Advanced mode lets you enter a custom DPI, adjust JPEG or WebP quality and choose the background.',
      '**Download.** Use the download icon on a page to save it directly. The main button saves one selected page as an image or several as a ZIP.',
    ],
    limitations: [
      'Open one unencrypted PDF at a time, up to 32 MiB and 1,000 pages. If an image is too large for your device, lower the DPI or convert fewer pages at a time.',
      'WebP is available when your browser can encode it. A transparent background in PNG or WebP preserves unpainted areas. White shapes and photos remain visible.',
    ],
    faq: [
      {
        question: 'How do I convert only certain pages?',
        answer: 'Click the thumbnails or enter a range such as 1-5, 8, 10-12. Each selected page appears once, in the original PDF order.',
      },
      {
        question: 'What’s the difference between 72, 150 and 300 DPI?',
        answer: '72 DPI makes a small preview. Try 150 DPI for reading on screen or 300 DPI for fine detail. Doubling the DPI doubles both pixel dimensions.',
      },
      {
        question: 'Should I choose PNG, JPEG or WebP?',
        answer: 'PNG keeps text and lines sharp. JPEG works well for photos. WebP can produce smaller images with transparency.',
      },
      {
        question: 'Is my PDF uploaded?',
        answer: 'No. Your browser reads the PDF, converts the pages and creates the ZIP on your device.',
      },
    ],
  },
  zh: {
    title: 'PDF 转图片 – 将 PDF 转换为 PNG、JPG 和 WebP | Tool4Furry',
    h1: pdfToImagesCopy.zh.title,
    description: '在线将 PDF 页面转换为 PNG、JPG 或 WebP 图片，支持页面选择、分辨率调整、单张下载及 ZIP 批量下载。文件在浏览器本地处理。',
    intro: '把 PDF 中的图表、课件或整份文档逐页保存为图片。可以先放大预览，再下载某一页，也可以一次导出多页。',
    steps: [
      '**添加 PDF。** 从设备选择文件或拖入工作台，默认选中全部页面。',
      '**设置输出。** 选择图片格式和分辨率。高级模式可自定义 DPI、调整 JPEG 或 WebP 质量，并设置背景。',
      '**下载图片。** 点击页面下方的下载图标可直接保存该页。使用主下载按钮时，单页保存为图片，多页打包为 ZIP。',
    ],
    limitations: [
      '一次处理一份未加密的 PDF，文件最大 32 MiB，最多 1000 页。若超出设备处理能力，可降低 DPI 或分批转换。',
      '浏览器支持编码时才提供 WebP。PNG 和 WebP 的透明背景仅作用于页面未绘制的区域，已有的白色图形和照片会保留。',
    ],
    faq: [
      {
        question: '如何只转换 PDF 中的指定页面？',
        answer: '点击缩略图勾选页面，或在页码范围中输入 1-5, 8, 10-12。重复页码只导出一次，图片按 PDF 原始页序排列。',
      },
      {
        question: '72、150、300 DPI 有什么区别？',
        answer: '72 DPI 适合快速预览，150 DPI 适合屏幕阅读，300 DPI 可呈现更细的线条。DPI 翻倍时，图片的像素宽度和高度都会翻倍。',
      },
      {
        question: 'PNG、JPEG、WebP 应该如何选择？',
        answer: '文字和线稿建议使用 PNG，照片较多的页面可选 JPEG。需要透明背景又想减小文件体积时，可以试试 WebP。',
      },
      {
        question: '转换需要上传 PDF 吗？',
        answer: '不需要。读取 PDF、生成图片和打包 ZIP 都在当前设备的浏览器中完成。',
      },
    ],
  },
  'zh-Hant': {
    title: 'PDF 轉圖片 – 將 PDF 轉換為 PNG、JPG 和 WebP | Tool4Furry',
    h1: pdfToImagesCopy['zh-Hant'].title,
    description: '將 PDF 頁面轉為 PNG、JPG 或 WebP 圖片。選取頁面、調整解析度，再逐張下載或打包成 ZIP，檔案全程在瀏覽器內處理。',
    intro: '把 PDF 中的圖表、簡報或整份文件逐頁存成圖片。可放大預覽後下載單頁，也可一次匯出多頁。',
    steps: [
      '**加入 PDF。** 從裝置選擇檔案或拖曳到工作區，預設會選取所有頁面。',
      '**設定輸出。** 選擇圖片格式與解析度。進階模式可自訂 DPI、調整 JPEG 或 WebP 畫質並設定背景。',
      '**下載圖片。** 按頁面下方的下載圖示可直接儲存該頁。使用主要下載按鈕時，單頁存成圖片，多頁打包成 ZIP。',
    ],
    limitations: [
      '一次可處理一份未加密的 PDF，檔案最大 32 MiB，最多 1,000 頁。若超出裝置限制，請降低 DPI 或分批轉換。',
      '瀏覽器支援編碼時才提供 WebP。PNG 和 WebP 的透明背景僅適用於未繪製內容的區域，原有的白色圖形和照片會保留。',
    ],
    faq: [
      {
        question: '如何只轉換 PDF 中的指定頁面？',
        answer: '點選縮圖或輸入頁碼範圍，例如 1-5, 8, 10-12。每頁只匯出一次，並依 PDF 原始頁序排列。',
      },
      {
        question: '72、150、300 DPI 有什麼差別？',
        answer: '72 DPI 適合快速預覽，150 DPI 適合在螢幕上閱讀，300 DPI 可保留更細緻的線條。DPI 加倍時，圖片的像素寬度與高度都會加倍。',
      },
      {
        question: '該選 PNG、JPEG 還是 WebP？',
        answer: '文字與線稿適合用 PNG，照片較多的頁面可選 JPEG。想保留透明背景又縮小檔案時，可試試 WebP。',
      },
      {
        question: '轉換時需要上傳 PDF 嗎？',
        answer: '不用。讀取 PDF、產生圖片和打包 ZIP 都在裝置上的瀏覽器內完成。',
      },
    ],
  },
  ja: {
    title: 'PDF を画像に変換 – PNG・JPG・WebP で保存 | Tool4Furry',
    h1: pdfToImagesCopy.ja.title,
    description: 'PDF のページを PNG、JPG、WebP に変換。ページと解像度を選んで、画像を 1 枚ずつ、または ZIP でまとめてダウンロードできます。処理はブラウザー内で完結します。',
    intro: 'PDF の図表やスライドをページごとに画像にできます。拡大プレビューで確認してから、必要なページだけでも、文書全体でも保存できます。',
    steps: [
      '**PDF を開く。** ファイルを選ぶか、作業エリアにドロップします。最初は全ページが選択されています。',
      '**出力を設定する。** 形式と解像度を選びます。詳細モードでは DPI の指定、JPEG や WebP の画質調整、背景の設定ができます。',
      '**画像を保存する。** 各ページのダウンロードアイコンでそのページを保存できます。メインのボタンでは、選択が 1 ページなら画像、複数なら ZIP で保存されます。',
    ],
    limitations: [
      '一度に開けるのは暗号化されていない PDF 1 件です。上限は 32 MiB、1,000 ページです。端末の上限を超えた場合は DPI を下げるか、ページを分けて変換してください。',
      'WebP はブラウザーがエンコードに対応している場合に選べます。PNG と WebP の背景を透明にしても、白く塗られた部分や写真はそのまま残ります。',
    ],
    faq: [
      {
        question: '指定したページだけを画像にするには？',
        answer: 'サムネイルをクリックするか、ページ範囲に 1-5, 8, 10-12 のように入力します。重複は除かれ、元の PDF の順番で保存されます。',
      },
      {
        question: '72、150、300 DPI の違いは？',
        answer: '小さなプレビューには 72 DPI、画面で読むには 150 DPI、細かい線を見たい場合は 300 DPI が目安です。DPI を 2 倍にすると縦横のピクセル数がそれぞれ 2 倍になります。',
      },
      {
        question: 'PNG、JPEG、WebP のどれを選べばいいですか？',
        answer: '文字や線画には PNG、写真が多いページには JPEG が向いています。背景を透明にしつつ容量を抑えたい場合は WebP を試してください。',
      },
      {
        question: 'PDF はサーバーにアップロードされますか？',
        answer: 'いいえ。PDF の読み込みから画像の変換、ZIP の作成まで、端末のブラウザー内で行います。',
      },
    ],
  },
  ko: {
    title: 'PDF를 이미지로 변환 – PNG, JPG, WebP로 저장 | Tool4Furry',
    h1: pdfToImagesCopy.ko.title,
    description: 'PDF 페이지를 PNG, JPG 또는 WebP로 변환하세요. 브라우저에서 페이지와 해상도를 선택한 후 이미지를 하나씩 다운로드하거나 ZIP으로 받을 수 있습니다.',
    intro: 'PDF의 도표나 슬라이드를 페이지별 이미지로 저장하세요. 미리보기를 확대해 확인한 뒤 한 페이지만 받거나 문서 전체를 한 번에 저장할 수 있습니다.',
    steps: [
      '**PDF 열기.** 기기에서 파일을 선택하거나 작업 영역에 끌어다 놓으세요. 처음에는 모든 페이지가 선택됩니다.',
      '**출력 설정하기.** 형식과 해상도를 선택하세요. 고급 모드에서는 DPI를 직접 입력하고 JPEG 또는 WebP 품질과 배경을 조정할 수 있습니다.',
      '**이미지 다운로드하기.** 페이지 아래의 다운로드 아이콘으로 해당 페이지만 저장하세요. 기본 다운로드 버튼을 누르면 선택한 페이지가 하나일 때는 이미지로, 여러 개일 때는 ZIP으로 저장됩니다.',
    ],
    limitations: [
      '한 번에 암호화되지 않은 PDF 한 개를 처리합니다. 파일당 최대 32 MiB, 1,000페이지까지 지원합니다. 기기 한도를 초과하면 DPI를 낮추거나 여러 번에 나눠 변환하세요.',
      '브라우저가 WebP 인코딩을 지원할 때만 WebP를 선택할 수 있습니다. PNG와 WebP에서 배경을 투명하게 해도 흰색으로 채운 영역과 사진은 그대로 남습니다.',
    ],
    faq: [
      {
        question: 'PDF에서 원하는 페이지만 변환하려면 어떻게 하나요?',
        answer: '썸네일을 클릭하거나 페이지 범위에 1-5, 8, 10-12처럼 입력하세요. 중복된 페이지는 한 번만 저장되며 원본 PDF 순서를 따릅니다.',
      },
      {
        question: '72, 150, 300 DPI는 어떻게 다른가요?',
        answer: '작은 미리보기에는 72 DPI, 화면에서 읽을 때는 150 DPI, 섬세한 선을 표현할 때는 300 DPI가 적합합니다. DPI를 두 배로 높이면 가로와 세로 픽셀 수가 각각 두 배가 됩니다.',
      },
      {
        question: 'PNG, JPEG, WebP 중 무엇을 선택해야 하나요?',
        answer: '텍스트와 선화는 PNG, 사진이 많은 페이지는 JPEG가 적합합니다. 투명 배경을 유지하면서 파일 크기를 줄이려면 WebP를 사용해 보세요.',
      },
      {
        question: 'PDF가 서버에 업로드되나요?',
        answer: '아니요. PDF 읽기, 이미지 변환, ZIP 생성 모두 기기의 브라우저에서 처리됩니다.',
      },
    ],
  },
  es: {
    title: 'PDF a imágenes – Convertir PDF a PNG, JPG y WebP | Tool4Furry',
    h1: pdfToImagesCopy.es.title,
    description: 'Convierte páginas de un PDF a PNG, JPG o WebP. Elige las páginas y la resolución y descarga imágenes individuales o un ZIP desde el navegador.',
    intro: 'Guarda como imágenes las páginas de un informe, una presentación o un documento completo. Amplía la vista previa para comprobar cada página antes de descargarla.',
    steps: [
      '**Abre un PDF.** Elige un archivo del dispositivo o arrástralo al área de trabajo. Al principio se seleccionan todas las páginas.',
      '**Configura la salida.** Elige el formato y la resolución. En el modo avanzado puedes indicar los DPI, ajustar la calidad de JPEG o WebP y elegir el fondo.',
      '**Descarga las imágenes.** El icono de cada página la guarda por separado. El botón principal descarga una imagen si seleccionas una página o un ZIP si seleccionas varias.',
    ],
    limitations: [
      'Abre un PDF sin cifrar de hasta 32 MiB y 1000 páginas cada vez. Si se supera el límite del dispositivo, reduce los DPI o convierte las páginas en varios grupos.',
      'WebP está disponible si tu navegador puede codificarlo. En PNG y WebP, solo las zonas sin contenido se vuelven transparentes. Las formas blancas y las fotos se conservan.',
    ],
    faq: [
      {
        question: '¿Cómo convierto solo algunas páginas del PDF?',
        answer: 'Haz clic en las miniaturas o escribe un intervalo como 1-5, 8, 10-12. Cada página se guarda una vez, en el orden del PDF original.',
      },
      {
        question: '¿Qué diferencia hay entre 72, 150 y 300 DPI?',
        answer: 'Usa 72 DPI para una vista previa pequeña, 150 DPI para leer en pantalla o 300 DPI para ver detalles finos. Al duplicar los DPI se duplican el ancho y el alto en píxeles.',
      },
      {
        question: '¿Me conviene PNG, JPEG o WebP?',
        answer: 'PNG mantiene nítidos los textos y las líneas. JPEG funciona bien con fotos. Prueba WebP si quieres reducir el tamaño y conservar la transparencia.',
      },
      {
        question: '¿Se sube el PDF a un servidor?',
        answer: 'No. La lectura del PDF, la conversión de las páginas y la creación del ZIP se realizan en el navegador de tu dispositivo.',
      },
    ],
  },
  'pt-BR': {
    title: 'PDF para imagens – Converter PDF em PNG, JPG e WebP | Tool4Furry',
    h1: pdfToImagesCopy['pt-BR'].title,
    description: 'Converta páginas de PDF em PNG, JPG ou WebP. Escolha as páginas, ajuste a resolução e baixe as imagens individualmente ou em um ZIP pelo navegador.',
    intro: 'Salve páginas com gráficos ou slides como imagens. Amplie a prévia para conferir os detalhes e baixe uma página, várias ou o documento inteiro.',
    steps: [
      '**Abra o PDF.** Selecione um arquivo no dispositivo ou arraste-o para a área de trabalho. Todas as páginas começam selecionadas.',
      '**Configure a saída.** Escolha o formato e a resolução. No modo avançado, defina um valor de DPI, ajuste a qualidade de JPEG ou WebP e escolha o fundo.',
      '**Baixe as imagens.** O ícone de cada página permite salvá-la separadamente. O botão principal baixa uma imagem para uma página ou um ZIP para várias.',
    ],
    limitations: [
      'Processe um PDF sem criptografia por vez, com até 32 MiB e 1.000 páginas. Se o dispositivo atingir o limite, reduza o DPI ou converta as páginas em grupos menores.',
      'A opção WebP depende do suporte do navegador à codificação. Em PNG e WebP, a transparência se aplica apenas às áreas vazias. Formas brancas e fotos permanecem visíveis.',
    ],
    faq: [
      {
        question: 'Como converter apenas algumas páginas do PDF?',
        answer: 'Clique nas miniaturas ou informe um intervalo como 1-5, 8, 10-12. Cada página aparece uma única vez, na ordem do PDF.',
      },
      {
        question: 'Qual é a diferença entre 72, 150 e 300 DPI?',
        answer: 'Use 72 DPI para prévias pequenas, 150 DPI para leitura na tela e 300 DPI para detalhes finos. Dobrar o DPI dobra a largura e a altura em pixels.',
      },
      {
        question: 'Qual formato escolher entre PNG, JPEG e WebP?',
        answer: 'PNG mantém textos e linhas nítidos. JPEG é indicado para fotos. Experimente WebP para reduzir o tamanho do arquivo e manter a transparência.',
      },
      {
        question: 'O PDF é enviado para um servidor?',
        answer: 'Não. O navegador lê o PDF, converte as páginas e cria o ZIP no seu dispositivo.',
      },
    ],
  },
  de: {
    title: 'PDF in Bilder – PDF in PNG, JPG und WebP umwandeln | Tool4Furry',
    h1: pdfToImagesCopy.de.title,
    description: 'Wandle PDF-Seiten in PNG, JPG oder WebP um. Wähle Seiten und Auflösung und lade die Bilder einzeln oder als ZIP direkt im Browser herunter.',
    intro: 'Speichere eine Seite mit einer Grafik, einzelne Folien oder ein ganzes PDF als Bilder. In der vergrößerten Vorschau kannst du die Seiten vor dem Download prüfen.',
    steps: [
      '**PDF öffnen.** Wähle eine Datei aus oder ziehe sie in den Arbeitsbereich. Anfangs sind alle Seiten ausgewählt.',
      '**Ausgabe einstellen.** Wähle Format und Auflösung. Im erweiterten Modus kannst du den DPI-Wert eingeben, die Qualität von JPEG und WebP anpassen und den Hintergrund wählen.',
      '**Bilder herunterladen.** Das Downloadsymbol an einer Seite speichert diese einzeln. Die Hauptschaltfläche liefert bei einer ausgewählten Seite ein Bild, bei mehreren eine ZIP-Datei.',
    ],
    limitations: [
      'Öffne jeweils ein unverschlüsseltes PDF mit bis zu 32 MiB und 1.000 Seiten. Bei Speicherproblemen hilft ein niedrigerer DPI-Wert oder die Verarbeitung in kleineren Gruppen.',
      'WebP steht zur Verfügung, wenn dein Browser das Format erzeugen kann. Bei PNG und WebP bleiben mit transparentem Hintergrund nur unbemalte Bereiche durchsichtig. Weiße Flächen und Fotos aus dem PDF bleiben erhalten.',
    ],
    faq: [
      {
        question: 'Wie wandle ich nur bestimmte Seiten um?',
        answer: 'Klicke auf die Miniaturen oder gib einen Bereich wie 1-5, 8, 10-12 ein. Jede Seite wird einmal in der Reihenfolge des PDFs gespeichert.',
      },
      {
        question: 'Was unterscheidet 72, 150 und 300 DPI?',
        answer: '72 DPI eignen sich für kleine Vorschauen, 150 DPI zum Lesen am Bildschirm und 300 DPI für feine Details. Der doppelte DPI-Wert verdoppelt Breite und Höhe in Pixeln.',
      },
      {
        question: 'Wann eignen sich PNG, JPEG und WebP?',
        answer: 'PNG hält Schrift und Linien scharf. JPEG eignet sich für Fotos. WebP kann die Dateigröße reduzieren und Transparenz erhalten.',
      },
      {
        question: 'Wird mein PDF hochgeladen?',
        answer: 'Nein. Dein Browser liest das PDF, wandelt die Seiten um und erstellt die ZIP-Datei auf deinem Gerät.',
      },
    ],
  },
  fr: {
    title: 'PDF en images – Convertir un PDF en PNG, JPG et WebP | Tool4Furry',
    h1: pdfToImagesCopy.fr.title,
    description: 'Convertissez les pages d’un PDF en PNG, JPG ou WebP. Réglez la résolution et téléchargez les images une par une ou dans un ZIP depuis votre navigateur.',
    intro: 'Enregistrez une page illustrée, quelques diapositives ou tout un PDF sous forme d’images. Agrandissez l’aperçu pour vérifier les détails avant de télécharger.',
    steps: [
      '**Ouvrez un PDF.** Choisissez un fichier ou déposez-le dans l’espace de travail. Toutes les pages sont sélectionnées au départ.',
      '**Réglez la sortie.** Choisissez le format et la résolution. Le mode avancé permet de saisir les DPI, de régler la qualité JPEG ou WebP et de choisir le fond.',
      '**Téléchargez les images.** L’icône de chaque page permet de l’enregistrer séparément. Le bouton principal télécharge une image pour une seule page ou un ZIP pour plusieurs pages.',
    ],
    limitations: [
      'Ouvrez un seul PDF non chiffré à la fois, de 32 MiB et 1 000 pages maximum. Si votre appareil atteint ses limites, réduisez la résolution ou procédez par petits groupes de pages.',
      'WebP est proposé si le navigateur sait l’encoder. En PNG et WebP, seules les zones vierges deviennent transparentes. Les formes blanches et les photos restent visibles.',
    ],
    faq: [
      {
        question: 'Comment convertir uniquement certaines pages du PDF ?',
        answer: 'Cliquez sur les miniatures ou indiquez une plage comme 1-5, 8, 10-12. Chaque page est enregistrée une seule fois, dans l’ordre du PDF.',
      },
      {
        question: 'Quelle différence entre 72, 150 et 300 DPI ?',
        answer: 'Choisissez 72 DPI pour un petit aperçu, 150 DPI pour lire à l’écran et 300 DPI pour les détails fins. Doubler les DPI double la largeur et la hauteur en pixels.',
      },
      {
        question: 'Quel format choisir entre PNG, JPEG et WebP ?',
        answer: 'PNG garde les textes et les traits nets. JPEG convient aux photos. WebP permet souvent de réduire la taille du fichier tout en conservant la transparence.',
      },
      {
        question: 'Mon PDF est-il envoyé à un serveur ?',
        answer: 'Non. La lecture du PDF, la conversion des pages et la création du ZIP se font dans le navigateur de votre appareil.',
      },
    ],
  },
  ru: {
    title: 'PDF в изображения – Конвертация PDF в PNG, JPG и WebP | Tool4Furry',
    h1: pdfToImagesCopy.ru.title,
    description: 'Преобразуйте страницы PDF в PNG, JPG или WebP. Выберите нужные страницы и разрешение, скачайте изображения по одному или ZIP-архивом прямо в браузере.',
    intro: 'Сохраните страницу с диаграммой, несколько слайдов или весь документ в виде изображений. Перед скачиванием можно увеличить любую страницу и проверить детали.',
    steps: [
      '**Откройте PDF.** Выберите файл на устройстве или перетащите его в рабочую область. По умолчанию выбраны все страницы.',
      '**Настройте вывод.** Выберите формат и разрешение. В расширенном режиме можно указать значение DPI, настроить качество JPEG или WebP и выбрать фон.',
      '**Скачайте изображения.** Значок загрузки под страницей сохраняет только её. Основная кнопка скачивает одну выбранную страницу как изображение, а несколько страниц — как ZIP-архив.',
    ],
    limitations: [
      'За один раз можно открыть один незашифрованный PDF размером до 32 МиБ и объёмом до 1 000 страниц. Если ресурсов устройства не хватает, уменьшите DPI или обрабатывайте страницы небольшими группами.',
      'WebP доступен, если браузер поддерживает кодирование в этом формате. В PNG и WebP прозрачными становятся только незаполненные области. Белые фигуры и фотографии сохраняются.',
    ],
    faq: [
      {
        question: 'Как преобразовать только нужные страницы PDF?',
        answer: 'Нажмите на миниатюры или введите диапазон, например 1-5, 8, 10-12. Каждая страница сохраняется один раз в порядке исходного PDF.',
      },
      {
        question: 'Чем отличаются 72, 150 и 300 DPI?',
        answer: '72 DPI подходят для небольшого превью, 150 DPI — для чтения с экрана, 300 DPI — для мелких деталей. При удвоении DPI ширина и высота в пикселях тоже удваиваются.',
      },
      {
        question: 'Что выбрать — PNG, JPEG или WebP?',
        answer: 'PNG сохраняет чёткость текста и линий. JPEG подходит для фотографий. WebP позволяет уменьшить размер файла и сохранить прозрачность.',
      },
      {
        question: 'Загружается ли PDF на сервер?',
        answer: 'Нет. Браузер читает PDF, преобразует страницы и создаёт ZIP-архив на вашем устройстве.',
      },
    ],
  },
  it: {
    title: 'Da PDF a immagini – Converti PDF in PNG, JPG e WebP | Tool4Furry',
    h1: pdfToImagesCopy.it.title,
    description: 'Converti le pagine di un PDF in PNG, JPG o WebP. Seleziona le pagine, regola la risoluzione e scarica le immagini singolarmente o in un file ZIP dal browser.',
    intro: 'Salva come immagini una pagina con un grafico, alcune diapositive o l’intero PDF. Ingrandisci l’anteprima per controllare i dettagli prima di scaricare.',
    steps: [
      '**Apri il PDF.** Scegli un file dal dispositivo o trascinalo nell’area di lavoro. All’inizio sono selezionate tutte le pagine.',
      '**Imposta l’uscita.** Scegli il formato e la risoluzione. In modalità avanzata puoi specificare i DPI, regolare la qualità JPEG o WebP e scegliere lo sfondo.',
      '**Scarica le immagini.** L’icona sotto ogni pagina la salva singolarmente. Il pulsante principale scarica un’immagine per una pagina o uno ZIP per più pagine.',
    ],
    limitations: [
      'Apri un PDF non cifrato alla volta, fino a 32 MiB e 1.000 pagine. Se il dispositivo raggiunge i suoi limiti, riduci i DPI o converti le pagine a gruppi.',
      'WebP è disponibile se il browser ne supporta la codifica. Con PNG e WebP diventano trasparenti solo le aree vuote. Le forme bianche e le foto restano visibili.',
    ],
    faq: [
      {
        question: 'Come posso convertire solo alcune pagine del PDF?',
        answer: 'Fai clic sulle miniature o inserisci un intervallo come 1-5, 8, 10-12. Ogni pagina viene salvata una sola volta, nell’ordine del PDF.',
      },
      {
        question: 'Che differenza c’è tra 72, 150 e 300 DPI?',
        answer: 'Scegli 72 DPI per una piccola anteprima, 150 DPI per leggere sullo schermo e 300 DPI per i dettagli fini. Raddoppiando i DPI raddoppiano larghezza e altezza in pixel.',
      },
      {
        question: 'Quale formato scegliere tra PNG, JPEG e WebP?',
        answer: 'PNG mantiene nitidi testo e linee. JPEG è adatto alle foto. Prova WebP per ridurre le dimensioni del file mantenendo la trasparenza.',
      },
      {
        question: 'Il PDF viene caricato su un server?',
        answer: 'No. Il browser legge il PDF, converte le pagine e crea lo ZIP sul tuo dispositivo.',
      },
    ],
  },
  nl: {
    title: 'PDF naar afbeeldingen – PDF omzetten naar PNG, JPG en WebP | Tool4Furry',
    h1: pdfToImagesCopy.nl.title,
    description: 'Zet PDF-pagina’s om naar PNG, JPG of WebP. Kies de pagina’s en de resolutie en download de afbeeldingen los of als ZIP in je browser.',
    intro: 'Bewaar een pagina met een grafiek, enkele dia’s of een hele PDF als afbeeldingen. Vergroot het voorbeeld om de details te bekijken voordat je downloadt.',
    steps: [
      '**Open een PDF.** Kies een bestand op je apparaat of sleep het naar het werkgebied. Alle pagina’s zijn eerst geselecteerd.',
      '**Stel de uitvoer in.** Kies het formaat en de resolutie. In de geavanceerde modus kun je zelf een DPI-waarde invoeren, de JPEG- of WebP-kwaliteit aanpassen en de achtergrond kiezen.',
      '**Download de afbeeldingen.** Met het pictogram onder een pagina sla je die apart op. De hoofdknop downloadt één geselecteerde pagina als afbeelding of meerdere pagina’s als ZIP.',
    ],
    limitations: [
      'Open één onversleutelde PDF tegelijk van maximaal 32 MiB en 1.000 pagina’s. Verlaag de DPI of verwerk minder pagina’s tegelijk als je apparaat de limiet bereikt.',
      'WebP is beschikbaar als je browser dit formaat kan maken. Bij PNG en WebP worden alleen lege delen transparant. Witte vormen en foto’s blijven zichtbaar.',
    ],
    faq: [
      {
        question: 'Hoe zet ik alleen bepaalde pagina’s van een PDF om?',
        answer: 'Klik op de miniaturen of voer een bereik in, bijvoorbeeld 1-5, 8, 10-12. Elke pagina wordt één keer opgeslagen, in de volgorde van de PDF.',
      },
      {
        question: 'Wat is het verschil tussen 72, 150 en 300 DPI?',
        answer: 'Gebruik 72 DPI voor een klein voorbeeld, 150 DPI om op een scherm te lezen en 300 DPI voor fijne details. Bij een dubbele DPI-waarde verdubbelen de breedte en hoogte in pixels.',
      },
      {
        question: 'Kies ik PNG, JPEG of WebP?',
        answer: 'PNG houdt tekst en lijnen scherp. JPEG is geschikt voor foto’s. Probeer WebP voor kleinere bestanden met een transparante achtergrond.',
      },
      {
        question: 'Wordt mijn PDF geüpload?',
        answer: 'Nee. Je browser leest de PDF, zet de pagina’s om en maakt het ZIP-bestand op je apparaat.',
      },
    ],
  },
  pl: {
    title: 'PDF na obrazy – Konwersja PDF na PNG, JPG i WebP | Tool4Furry',
    h1: pdfToImagesCopy.pl.title,
    description: 'Zamień strony PDF na obrazy PNG, JPG lub WebP. Wybierz strony i rozdzielczość, a następnie pobierz obrazy osobno lub jako archiwum ZIP w przeglądarce.',
    intro: 'Zapisz stronę z wykresem, kilka slajdów lub cały dokument jako obrazy. Przed pobraniem możesz powiększyć podgląd i sprawdzić szczegóły.',
    steps: [
      '**Otwórz PDF.** Wybierz plik z urządzenia lub przeciągnij go do obszaru roboczego. Początkowo zaznaczone są wszystkie strony.',
      '**Ustaw parametry.** Wybierz format i rozdzielczość. W trybie zaawansowanym możesz wpisać wartość DPI, ustawić jakość JPEG lub WebP i wybrać tło.',
      '**Pobierz obrazy.** Ikona pod stroną pozwala zapisać ją osobno. Główny przycisk pobiera jedną zaznaczoną stronę jako obraz, a kilka stron jako archiwum ZIP.',
    ],
    limitations: [
      'Możesz otworzyć jeden niezaszyfrowany PDF o rozmiarze do 32 MiB i liczbie stron do 1000. Jeśli brakuje zasobów urządzenia, zmniejsz DPI lub konwertuj strony partiami.',
      'WebP jest dostępny, gdy przeglądarka obsługuje kodowanie w tym formacie. W PNG i WebP przezroczyste stają się tylko puste obszary. Białe kształty i zdjęcia pozostają widoczne.',
    ],
    faq: [
      {
        question: 'Jak zamienić na obrazy tylko wybrane strony PDF?',
        answer: 'Kliknij miniatury lub wpisz zakres, np. 1-5, 8, 10-12. Każda strona zostanie zapisana tylko raz, w kolejności z pliku PDF.',
      },
      {
        question: 'Czym różnią się wartości 72, 150 i 300 DPI?',
        answer: 'Wybierz 72 DPI do małego podglądu, 150 DPI do czytania na ekranie lub 300 DPI do drobnych szczegółów. Podwojenie DPI podwaja szerokość i wysokość obrazu w pikselach.',
      },
      {
        question: 'Który format wybrać — PNG, JPEG czy WebP?',
        answer: 'PNG zachowuje ostrość tekstu i linii. JPEG sprawdza się przy zdjęciach. Wypróbuj WebP, jeśli zależy Ci na mniejszym pliku z przezroczystym tłem.',
      },
      {
        question: 'Czy PDF jest przesyłany na serwer?',
        answer: 'Nie. Przeglądarka odczytuje PDF, konwertuje strony i tworzy archiwum ZIP na Twoim urządzeniu.',
      },
    ],
  },
  tr: {
    title: 'PDF’yi görüntüye dönüştür – PNG, JPG ve WebP | Tool4Furry',
    h1: pdfToImagesCopy.tr.title,
    description: 'PDF sayfalarını PNG, JPG veya WebP’ye dönüştürün. Sayfaları ve çözünürlüğü seçip görüntüleri tarayıcınızdan tek tek veya ZIP olarak indirin.',
    intro: 'Grafik içeren bir sayfayı, birkaç slaydı veya PDF’nin tamamını görüntü olarak kaydedin. İndirmeden önce ayrıntıları görmek için önizlemeyi büyütebilirsiniz.',
    steps: [
      '**PDF’yi açın.** Cihazınızdan bir dosya seçin veya çalışma alanına sürükleyin. Başlangıçta tüm sayfalar seçilidir.',
      '**Çıktıyı ayarlayın.** Biçimi ve çözünürlüğü seçin. Gelişmiş modda DPI değerini girebilir, JPEG veya WebP kalitesini ayarlayabilir ve arka planı seçebilirsiniz.',
      '**Görüntüleri indirin.** Sayfanın altındaki simgeyle yalnızca o sayfayı kaydedin. Ana indirme düğmesi tek sayfayı görüntü, birden fazla sayfayı ZIP olarak indirir.',
    ],
    limitations: [
      'Her seferinde en fazla 32 MiB boyutunda ve 1.000 sayfalık tek bir şifresiz PDF açabilirsiniz. Cihazın sınırına ulaşırsanız DPI değerini düşürün veya sayfaları gruplar hâlinde dönüştürün.',
      'WebP seçeneği, tarayıcı bu biçimde kodlamayı destekliyorsa görünür. PNG ve WebP’de yalnızca boş alanlar şeffaflaşır. Beyaz şekiller ve fotoğraflar korunur.',
    ],
    faq: [
      {
        question: 'Yalnızca belirli PDF sayfalarını nasıl dönüştürürüm?',
        answer: 'Küçük resimlere tıklayın veya 1-5, 8, 10-12 gibi bir aralık girin. Her sayfa PDF’deki sırayla yalnızca bir kez kaydedilir.',
      },
      {
        question: '72, 150 ve 300 DPI arasındaki fark nedir?',
        answer: 'Küçük bir önizleme için 72 DPI, ekranda okumak için 150 DPI, ince ayrıntılar için 300 DPI seçin. DPI iki katına çıktığında piksel cinsinden genişlik ve yükseklik de iki katına çıkar.',
      },
      {
        question: 'PNG, JPEG veya WebP’den hangisini seçmeliyim?',
        answer: 'PNG metin ve çizgileri net tutar. JPEG fotoğraflar için uygundur. Şeffaflığı korurken dosya boyutunu küçültmek için WebP’yi deneyin.',
      },
      {
        question: 'PDF dosyam sunucuya yüklenir mi?',
        answer: 'Hayır. Tarayıcı PDF’yi okur, sayfaları dönüştürür ve ZIP dosyasını cihazınızda oluşturur.',
      },
    ],
  },
  id: {
    title: 'PDF ke Gambar – Ubah PDF ke PNG, JPG, dan WebP | Tool4Furry',
    h1: pdfToImagesCopy.id.title,
    description: 'Ubah halaman PDF menjadi gambar PNG, JPG, atau WebP. Pilih halaman dan resolusi, lalu unduh gambar satu per satu atau sebagai ZIP langsung di peramban.',
    intro: 'Simpan halaman berisi diagram, beberapa slide, atau seluruh PDF sebagai gambar. Perbesar pratinjau untuk memeriksa detail sebelum mengunduh.',
    steps: [
      '**Buka PDF.** Pilih berkas dari perangkat atau seret ke area kerja. Semua halaman otomatis dipilih saat berkas dibuka.',
      '**Atur keluaran.** Pilih format dan resolusi. Dalam mode lanjutan, Anda dapat menentukan DPI, mengatur kualitas JPEG atau WebP, dan memilih latar.',
      '**Unduh gambar.** Ikon di bawah halaman menyimpan halaman itu saja. Tombol utama mengunduh satu halaman sebagai gambar atau beberapa halaman sebagai ZIP.',
    ],
    limitations: [
      'Buka satu PDF tanpa enkripsi dalam satu waktu, maksimal 32 MiB dan 1.000 halaman. Jika perangkat mencapai batasnya, turunkan DPI atau konversi secara bertahap.',
      'WebP tersedia jika peramban mendukung pengodeannya. Pada PNG dan WebP, hanya area kosong yang menjadi transparan. Bentuk berwarna putih dan foto tetap terlihat.',
    ],
    faq: [
      {
        question: 'Bagaimana cara mengubah halaman tertentu saja?',
        answer: 'Klik gambar mini atau masukkan rentang seperti 1-5, 8, 10-12. Setiap halaman disimpan sekali sesuai urutan PDF asli.',
      },
      {
        question: 'Apa perbedaan 72, 150, dan 300 DPI?',
        answer: 'Gunakan 72 DPI untuk pratinjau kecil, 150 DPI untuk membaca di layar, dan 300 DPI untuk detail halus. Jika DPI digandakan, lebar dan tinggi dalam piksel juga menjadi dua kali lipat.',
      },
      {
        question: 'Sebaiknya pilih PNG, JPEG, atau WebP?',
        answer: 'PNG menjaga ketajaman teks dan garis. JPEG cocok untuk foto. Coba WebP untuk memperkecil berkas sambil mempertahankan transparansi.',
      },
      {
        question: 'Apakah PDF saya diunggah ke server?',
        answer: 'Tidak. Peramban membaca PDF, mengonversi halaman, dan membuat arsip ZIP di perangkat Anda.',
      },
    ],
  },
} satisfies Record<keyof typeof pdfToImagesCopy, ToolPageContent>;
