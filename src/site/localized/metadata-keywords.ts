import type { Locale } from '../../i18n/locale';
import { getLocalized, type Localized } from '../../i18n/localized';
import type { PageVariant, StaticPageKey } from '../page-variants';
import { domains, groups } from '../taxonomy';

// Build-only search metadata. Tool keywords default to the localized Registry title and supplements.
const pages = {
  en: {
    home: 'Tool4Furry, furry tools, online tools, creative tools, browser tools',
    catalog: 'Tool4Furry toolbox, creative tool catalog, image tools, file utilities',
    about: 'Tool4Furry, LibreCosta, open source, furry creators',
    privacy: 'Tool4Furry privacy, local file processing, appearance preferences, website analytics',
    terms: 'Tool4Furry terms of use, asset rights, BSD-3-Clause, processing limits',
  },
  zh: {
    home: 'Tool4Furry, Furry 创作工具, 在线工具, 浏览器工具, 素材处理',
    catalog: 'Tool4Furry 工具箱, 创作工具目录, 图像工具, 文件工具',
    about: 'Tool4Furry, LibreCosta, 开源项目, Furry 创作者',
    privacy: 'Tool4Furry 隐私, 本地文件处理, 外观偏好, 网站访问统计',
    terms: 'Tool4Furry 使用条款, 素材权利, BSD-3-Clause, 处理限制',
  },
  'zh-Hant': {
    home: 'Tool4Furry, Furry 創作工具, 線上工具, 瀏覽器工具, 素材處理',
    catalog: 'Tool4Furry 工具箱, 創作工具目錄, 圖片工具, 檔案工具',
    about: 'Tool4Furry, LibreCosta, 開放原始碼, Furry 創作者',
    privacy: 'Tool4Furry 隱私, 本機檔案處理, 外觀偏好, 網站瀏覽統計',
    terms: 'Tool4Furry 使用條款, 素材權利, BSD-3-Clause, 處理限制',
  },
  ja: {
    home: 'Tool4Furry, ケモノ創作ツール, オンラインツール, ブラウザーツール, 素材加工',
    catalog: 'Tool4Furry ツール一覧, 創作ツール, 画像ツール, ファイル操作',
    about: 'Tool4Furry, LibreCosta, オープンソース, ケモノ創作',
    privacy: 'Tool4Furry のプライバシー, ローカルファイル処理, 外観設定, アクセス解析',
    terms: 'Tool4Furry 利用規約, 素材の権利, BSD-3-Clause, 処理の制限',
  },
  ko: {
    home: 'Tool4Furry, 퍼리 창작 도구, 온라인 도구, 브라우저 도구, 소재 편집',
    catalog: 'Tool4Furry 도구 모음, 창작 도구 목록, 이미지 도구, 파일 도구',
    about: 'Tool4Furry, LibreCosta, 오픈 소스, 퍼리 창작자',
    privacy: 'Tool4Furry 개인정보, 로컬 파일 처리, 테마 설정, 웹사이트 통계',
    terms: 'Tool4Furry 이용약관, 소재에 대한 권리, BSD-3-Clause, 처리 제한',
  },
  es: {
    home: 'Tool4Furry, herramientas furry, herramientas en línea, herramientas creativas, herramientas de navegador',
    catalog: 'caja de herramientas Tool4Furry, catálogo de herramientas, edición de imágenes, utilidades de archivos',
    about: 'Tool4Furry, LibreCosta, código abierto, creadores furry',
    privacy: 'privacidad de Tool4Furry, procesamiento local de archivos, preferencias de apariencia, analítica web',
    terms: 'condiciones de uso de Tool4Furry, derechos sobre los recursos, BSD-3-Clause, límites de procesamiento',
  },
  'pt-BR': {
    home: 'Tool4Furry, ferramentas furry, ferramentas online, ferramentas criativas, ferramentas para navegador',
    catalog: 'caixa de ferramentas Tool4Furry, catálogo de ferramentas, edição de imagens, utilitários de arquivos',
    about: 'Tool4Furry, LibreCosta, código aberto, criadores furry',
    privacy: 'privacidade do Tool4Furry, processamento local de arquivos, preferências de aparência, estatísticas do site',
    terms: 'termos de uso do Tool4Furry, direitos sobre materiais, BSD-3-Clause, limites de processamento',
  },
  de: {
    home: 'Tool4Furry, Furry-Tools, Online-Tools, Kreativtools, Browser-Tools',
    catalog: 'Tool4Furry-Werkzeugkasten, Werkzeugkatalog, Bildbearbeitung, Dateitools',
    about: 'Tool4Furry, LibreCosta, Open Source, Furry-Kreative',
    privacy: 'Tool4Furry-Datenschutz, lokale Dateiverarbeitung, Darstellungseinstellungen, Webanalyse',
    terms: 'Tool4Furry-Nutzungsbedingungen, Rechte an Materialien, BSD-3-Clause, Verarbeitungsgrenzen',
  },
  fr: {
    home: 'Tool4Furry, outils furry, outils en ligne, outils de création, outils pour navigateur',
    catalog: 'boîte à outils Tool4Furry, catalogue d’outils, traitement d’images, utilitaires de fichiers',
    about: 'Tool4Furry, LibreCosta, code source ouvert, créateurs furry',
    privacy: 'confidentialité sur Tool4Furry, traitement local des fichiers, préférences d’affichage, statistiques du site',
    terms: 'conditions d’utilisation de Tool4Furry, droits sur les fichiers, BSD-3-Clause, limites de traitement',
  },
  ru: {
    home: 'Tool4Furry, инструменты для фурри, онлайн-инструменты, инструменты для творчества, инструменты в браузере',
    catalog: 'набор инструментов Tool4Furry, каталог инструментов, обработка изображений, работа с файлами',
    about: 'Tool4Furry, LibreCosta, открытый исходный код, фурри-авторы',
    privacy: 'конфиденциальность Tool4Furry, локальная обработка файлов, настройки оформления, веб-аналитика',
    terms: 'условия использования Tool4Furry, права на материалы, BSD-3-Clause, ограничения обработки',
  },
  it: {
    home: 'Tool4Furry, strumenti furry, strumenti online, strumenti creativi, strumenti per browser',
    catalog: 'strumenti Tool4Furry, catalogo degli strumenti, modifica delle immagini, utilità per file',
    about: 'Tool4Furry, LibreCosta, codice sorgente aperto, creatori furry',
    privacy: 'privacy di Tool4Furry, elaborazione locale dei file, preferenze di aspetto, statistiche del sito',
    terms: 'condizioni d’uso di Tool4Furry, diritti sui materiali, BSD-3-Clause, limiti di elaborazione',
  },
  nl: {
    home: 'Tool4Furry, furry-tools, online tools, creatieve tools, browsertools',
    catalog: 'Tool4Furry-gereedschapskist, toolcatalogus, beeldbewerking, bestandstools',
    about: 'Tool4Furry, LibreCosta, opensourcecode, furry-makers',
    privacy: 'Tool4Furry-privacy, lokale bestandsverwerking, weergavevoorkeuren, webstatistieken',
    terms: 'Tool4Furry-gebruiksvoorwaarden, rechten op bestanden, BSD-3-Clause, verwerkingslimieten',
  },
  pl: {
    home: 'Tool4Furry, narzędzia dla furry, narzędzia online, narzędzia twórcze, narzędzia w przeglądarce',
    catalog: 'narzędzia Tool4Furry, katalog narzędzi, obróbka obrazów, narzędzia do plików',
    about: 'Tool4Furry, LibreCosta, otwarty kod źródłowy, twórcy furry',
    privacy: 'prywatność w Tool4Furry, lokalne przetwarzanie plików, ustawienia wyglądu, statystyki witryny',
    terms: 'warunki korzystania z Tool4Furry, prawa do materiałów, BSD-3-Clause, ograniczenia przetwarzania',
  },
  tr: {
    home: 'Tool4Furry, furry araçları, çevrimiçi araçlar, yaratıcı araçlar, tarayıcı araçları',
    catalog: 'Tool4Furry araç kutusu, araç kataloğu, görsel düzenleme, dosya araçları',
    about: 'Tool4Furry, LibreCosta, açık kaynak, furry içerik üreticileri',
    privacy: 'Tool4Furry gizlilik, yerel dosya işleme, görünüm tercihleri, web istatistikleri',
    terms: 'Tool4Furry kullanım koşulları, içerik üzerindeki haklar, BSD-3-Clause, işleme sınırları',
  },
  id: {
    home: 'Tool4Furry, alat furry, alat online, alat kreatif, alat di browser',
    catalog: 'kotak alat Tool4Furry, katalog alat, pengeditan gambar, utilitas berkas',
    about: 'Tool4Furry, LibreCosta, sumber terbuka, kreator furry',
    privacy: 'privasi Tool4Furry, pemrosesan berkas lokal, preferensi tampilan, statistik situs',
    terms: 'ketentuan penggunaan Tool4Furry, hak atas materi, BSD-3-Clause, batas pemrosesan',
  },
} satisfies Record<Locale, Record<StaticPageKey, string>>;

const topics = {
  batch: {
    en: 'batch processing', zh: '批量处理', 'zh-Hant': '批次處理', ja: '一括処理', ko: '일괄 처리',
    es: 'procesamiento por lotes', 'pt-BR': 'processamento em lote', de: 'Stapelverarbeitung', fr: 'traitement par lots',
    ru: 'пакетная обработка', it: 'elaborazione in blocco', nl: 'batchverwerking', pl: 'przetwarzanie wsadowe',
    tr: 'toplu işleme', id: 'pemrosesan massal',
  },
  dimensions: {
    en: 'image dimensions', zh: '图片尺寸', 'zh-Hant': '圖片尺寸', ja: '画像サイズ', ko: '이미지 크기',
    es: 'dimensiones de imagen', 'pt-BR': 'dimensões da imagem', de: 'Bildabmessungen', fr: 'dimensions d’image',
    ru: 'размеры изображения', it: 'dimensioni delle immagini', nl: 'afbeeldingsafmetingen', pl: 'wymiary obrazu',
    tr: 'görsel boyutları', id: 'dimensi gambar',
  },
  colors: {
    en: 'color swatches', zh: '色板', 'zh-Hant': '色票', ja: '色見本', ko: '색상 견본',
    es: 'muestras de color', 'pt-BR': 'amostras de cores', de: 'Farbfelder', fr: 'nuanciers',
    ru: 'образцы цветов', it: 'campioni di colore', nl: 'kleurstalen', pl: 'próbki kolorów',
    tr: 'renk örnekleri', id: 'sampel warna',
  },
  pageOrder: {
    en: 'reorder pages', zh: '页面排序', 'zh-Hant': '頁面排序', ja: 'ページの並べ替え', ko: '페이지 순서 변경',
    es: 'reordenar páginas', 'pt-BR': 'reordenar páginas', de: 'Seiten neu anordnen', fr: 'réorganiser les pages',
    ru: 'изменение порядка страниц', it: 'riordinare le pagine', nl: 'pagina’s herschikken', pl: 'zmiana kolejności stron',
    tr: 'sayfaları yeniden sıralama', id: 'urut ulang halaman',
  },
  watermarks: {
    en: 'text and logo overlays', zh: '文字与标志叠加', 'zh-Hant': '疊加文字與標誌', ja: '文字・ロゴの重ね合わせ', ko: '텍스트·로고 삽입',
    es: 'superponer texto y logotipos', 'pt-BR': 'sobrepor texto e logotipos', de: 'Text und Logo überlagern', fr: 'incruster du texte ou un logo',
    ru: 'наложение текста и логотипа', it: 'sovrapporre testo e logo', nl: 'tekst en logo’s over afbeeldingen', pl: 'nakładanie tekstu i logo',
    tr: 'metin ve logo bindirme', id: 'menambahkan teks dan logo',
  },
  metadata: {
    en: 'remove photo metadata', zh: '清理照片元数据', 'zh-Hant': '清除相片中繼資料', ja: '写真のメタデータ削除', ko: '사진 메타데이터 삭제',
    es: 'eliminar metadatos de fotos', 'pt-BR': 'remover metadados de fotos', de: 'Fotometadaten entfernen', fr: 'supprimer les métadonnées photo',
    ru: 'удаление метаданных фотографий', it: 'rimuovere i metadati delle foto', nl: 'fotometadata verwijderen', pl: 'usuwanie metadanych zdjęć',
    tr: 'fotoğraf meta verilerini silme', id: 'hapus metadata foto',
  },
  pageSelection: {
    en: 'extract pages', zh: '提取页面', 'zh-Hant': '擷取頁面', ja: 'ページの抽出', ko: '페이지 추출',
    es: 'extraer páginas', 'pt-BR': 'extrair páginas', de: 'Seiten extrahieren', fr: 'extraire des pages',
    ru: 'извлечение страниц', it: 'estrarre pagine', nl: 'pagina’s extraheren', pl: 'wyodrębnianie stron',
    tr: 'sayfa ayıklama', id: 'ekstrak halaman',
  },
  archives: {
    en: 'archive extraction', zh: '解压归档', 'zh-Hant': '解壓縮檔案', ja: 'アーカイブの展開', ko: '압축 파일 풀기',
    es: 'descomprimir archivos', 'pt-BR': 'extrair arquivos compactados', de: 'Archive entpacken', fr: 'décompresser des archives',
    ru: 'распаковка архивов', it: 'estrarre archivi', nl: 'archieven uitpakken', pl: 'rozpakowywanie archiwów',
    tr: 'arşivleri açma', id: 'ekstrak arsip',
  },
  integrity: {
    en: 'file integrity check', zh: '文件完整性校验', 'zh-Hant': '檔案完整性驗證', ja: 'ファイルの整合性確認', ko: '파일 무결성 검사',
    es: 'verificar integridad de archivos', 'pt-BR': 'verificar integridade de arquivos', de: 'Dateiintegrität prüfen', fr: 'vérifier l’intégrité des fichiers',
    ru: 'проверка целостности файлов', it: 'verificare l’integrità dei file', nl: 'bestandsintegriteit controleren', pl: 'sprawdzanie integralności plików',
    tr: 'dosya bütünlüğü denetimi', id: 'pemeriksaan integritas berkas',
  },
  whitespace: {
    en: 'trailing whitespace', zh: '行尾空白', 'zh-Hant': '行尾空白', ja: '行末の空白', ko: '줄 끝 공백',
    es: 'espacios al final de línea', 'pt-BR': 'espaços no fim da linha', de: 'Leerzeichen am Zeilenende', fr: 'espaces en fin de ligne',
    ru: 'пробелы в конце строк', it: 'spazi a fine riga', nl: 'spaties aan het einde van regels', pl: 'spacje na końcu wiersza',
    tr: 'satır sonu boşlukları', id: 'spasi di akhir baris',
  },
  diff: {
    en: 'line-by-line difference', zh: '逐行差异', 'zh-Hant': '逐行差異', ja: '行単位の差分', ko: '줄 단위 차이',
    es: 'diferencias línea por línea', 'pt-BR': 'diferenças linha por linha', de: 'zeilenweise Unterschiede', fr: 'différences ligne par ligne',
    ru: 'построчное сравнение', it: 'differenze riga per riga', nl: 'verschillen per regel', pl: 'różnice wiersz po wierszu',
    tr: 'satır satır farklar', id: 'perbedaan per baris',
  },
  transcription: {
    en: 'speech to text',
    zh: '语音转文字',
    'zh-Hant': '語音轉文字',
    ja: '音声認識',
    ko: '음성 인식',
    es: 'voz a texto',
    'pt-BR': 'voz em texto',
    de: 'Spracherkennung',
    fr: 'reconnaissance vocale',
    ru: 'распознавание речи',
    it: 'riconoscimento vocale',
    nl: 'spraak naar tekst',
    pl: 'rozpoznawanie mowy',
    tr: 'konuşmayı metne çevirme',
    id: 'ucapan ke teks',
  },
  subtitleTiming: {
    en: 'subtitle timing', zh: '字幕时间轴', 'zh-Hant': '字幕時間軸', ja: '字幕のタイミング調整', ko: '자막 타이밍',
    es: 'sincronización de subtítulos', 'pt-BR': 'sincronização de legendas', de: 'Untertitel synchronisieren', fr: 'synchroniser les sous-titres',
    ru: 'синхронизация субтитров', it: 'sincronizzare i sottotitoli', nl: 'ondertiteling synchroniseren', pl: 'synchronizacja napisów',
    tr: 'altyazı zamanlaması', id: 'sinkronisasi subtitel',
  },
  validation: {
    en: 'syntax validation', zh: '语法校验', 'zh-Hant': '語法驗證', ja: '構文チェック', ko: '구문 검사',
    es: 'validación de sintaxis', 'pt-BR': 'validação de sintaxe', de: 'Syntaxprüfung', fr: 'validation de la syntaxe',
    ru: 'проверка синтаксиса', it: 'verifica della sintassi', nl: 'syntaxiscontrole', pl: 'sprawdzanie składni',
    tr: 'sözdizimi doğrulama', id: 'validasi sintaksis',
  },
  decoding: {
    en: 'text encoding and decoding', zh: '文本编码与解码', 'zh-Hant': '文字編碼與解碼', ja: 'テキストのエンコードとデコード', ko: '텍스트 인코딩·디코딩',
    es: 'codificar y decodificar texto', 'pt-BR': 'codificar e decodificar texto', de: 'Text kodieren und dekodieren', fr: 'encoder et décoder du texte',
    ru: 'кодирование и декодирование текста', it: 'codificare e decodificare testo', nl: 'tekst coderen en decoderen', pl: 'kodowanie i dekodowanie tekstu',
    tr: 'metin kodlama ve çözme', id: 'enkode dan dekode teks',
  },
  time: {
    en: 'date and time conversion', zh: '日期时间转换', 'zh-Hant': '日期時間轉換', ja: '日時の変換', ko: '날짜·시간 변환',
    es: 'conversión de fechas y horas', 'pt-BR': 'conversão de datas e horários', de: 'Datum und Uhrzeit umrechnen', fr: 'conversion de dates et d’heures',
    ru: 'преобразование даты и времени', it: 'conversione di date e orari', nl: 'datum en tijd omzetten', pl: 'konwersja daty i godziny',
    tr: 'tarih ve saat dönüştürme', id: 'konversi tanggal dan waktu',
  },
  artisticQr: {
    en: 'custom QR designs', zh: '创意二维码样式', 'zh-Hant': '自訂 QR Code 樣式', ja: 'QRコードのデザイン', ko: '맞춤 QR 코드 디자인',
    es: 'diseños personalizados de QR', 'pt-BR': 'design personalizado de QR Code', de: 'individuelle QR-Code-Designs', fr: 'codes QR personnalisés',
    ru: 'оформление QR-кодов', it: 'codici QR personalizzati', nl: 'QR-codes vormgeven', pl: 'własne projekty kodów QR',
    tr: 'özel QR kod tasarımları', id: 'desain kode QR kustom',
  },
  accessibility: {
    en: 'text accessibility', zh: '文字无障碍', 'zh-Hant': '文字無障礙', ja: '文字のアクセシビリティ', ko: '텍스트 접근성',
    es: 'accesibilidad del texto', 'pt-BR': 'acessibilidade do texto', de: 'barrierefreier Text', fr: 'accessibilité du texte',
    ru: 'доступность текста', it: 'accessibilità del testo', nl: 'toegankelijkheid van tekst', pl: 'dostępność tekstu',
    tr: 'metin erişilebilirliği', id: 'aksesibilitas teks',
  },
  audio: {
    en: 'waveform editing', zh: '音频波形编辑', 'zh-Hant': '音訊波形編輯', ja: '波形編集', ko: '파형 편집',
    es: 'edición de formas de onda', 'pt-BR': 'edição de formas de onda', de: 'Wellenform bearbeiten', fr: 'montage sur forme d’onde',
    ru: 'редактирование звуковой волны', it: 'modifica della forma d’onda', nl: 'golfvormbewerking', pl: 'edycja przebiegu dźwięku',
    tr: 'dalga biçimi düzenleme', id: 'edit bentuk gelombang',
  },
  preview: {
    en: 'live preview', zh: '实时预览', 'zh-Hant': '即時預覽', ja: 'リアルタイムプレビュー', ko: '실시간 미리보기',
    es: 'vista previa en directo', 'pt-BR': 'prévia em tempo real', de: 'Live-Vorschau', fr: 'aperçu en direct',
    ru: 'предпросмотр в реальном времени', it: 'anteprima in tempo reale', nl: 'livevoorbeeld', pl: 'podgląd na żywo',
    tr: 'anlık önizleme', id: 'pratinjau langsung',
  },
  video: {
    en: 'video contact sheets', zh: '视频缩略图拼版', 'zh-Hant': '影片縮圖總覽', ja: '動画のコンタクトシート', ko: '동영상 프레임 모아 보기',
    es: 'hojas de fotogramas', 'pt-BR': 'folhas de contato de vídeo', de: 'Kontaktbögen aus Videos', fr: 'planches de vignettes vidéo',
    ru: 'контактные листы из видео', it: 'provini a contatto da video', nl: 'contactvellen van video’s', pl: 'arkusze miniatur wideo',
    tr: 'video kare tablosu', id: 'lembar kontak video',
  },
  tabular: {
    en: 'tabular data conversion', zh: '表格数据转换', 'zh-Hant': '表格資料轉換', ja: '表データの変換', ko: '표 데이터 변환',
    es: 'conversión de datos tabulares', 'pt-BR': 'conversão de dados tabulares', de: 'Tabellendaten umwandeln', fr: 'conversion de données tabulaires',
    ru: 'преобразование табличных данных', it: 'conversione di dati tabellari', nl: 'tabelgegevens omzetten', pl: 'konwersja danych tabelarycznych',
    tr: 'tablo verisi dönüştürme', id: 'konversi data tabel',
  },
  code: {
    en: 'syntax-highlighted screenshots', zh: '带语法高亮的代码截图', 'zh-Hant': '具語法標示的程式碼截圖', ja: '構文ハイライト付きコード画像', ko: '구문 강조 코드 스크린샷',
    es: 'capturas de código con resaltado', 'pt-BR': 'capturas de código com realce de sintaxe', de: 'Code-Screenshots mit Syntaxhervorhebung', fr: 'captures de code avec coloration syntaxique',
    ru: 'снимки кода с подсветкой синтаксиса', it: 'immagini di codice con evidenziazione', nl: 'codeschermafbeeldingen met syntaxisaccentuering',
    pl: 'zrzuty kodu z kolorowaniem składni', tr: 'sözdizimi vurgulu kod görselleri', id: 'tangkapan kode dengan penyorotan sintaksis',
  },
  vector: {
    en: 'image vectorization', zh: '图像矢量化', 'zh-Hant': '圖片向量化', ja: '画像のベクター化', ko: '이미지 벡터화',
    es: 'vectorización de imágenes', 'pt-BR': 'vetorização de imagens', de: 'Bildvektorisierung', fr: 'vectorisation d’images',
    ru: 'векторизация изображений', it: 'vettorizzazione di immagini', nl: 'afbeeldingen vectoriseren', pl: 'wektoryzacja obrazów',
    tr: 'görsel vektörleştirme', id: 'vektorisasi gambar',
  },
  regex: {
    en: 'capture groups', zh: '捕获组', 'zh-Hant': '擷取群組', ja: 'キャプチャグループ', ko: '캡처 그룹',
    es: 'grupos de captura', 'pt-BR': 'grupos de captura', de: 'Erfassungsgruppen', fr: 'groupes de capture',
    ru: 'группы захвата', it: 'gruppi di cattura', nl: 'vastleggroepen', pl: 'grupy przechwytujące',
    tr: 'yakalama grupları', id: 'grup tangkap',
  },
  identifiers: {
    en: 'bulk identifier generation', zh: '批量生成标识符', 'zh-Hant': '批次產生識別碼', ja: '識別子の一括生成', ko: '식별자 일괄 생성',
    es: 'generación masiva de identificadores', 'pt-BR': 'geração de identificadores em lote', de: 'IDs in Serie erzeugen', fr: 'génération d’identifiants en lot',
    ru: 'пакетная генерация идентификаторов', it: 'generazione in blocco di identificatori', nl: 'identificatoren in bulk genereren',
    pl: 'masowe generowanie identyfikatorów', tr: 'toplu tanımlayıcı oluşturma', id: 'pembuatan pengenal massal',
  },
} satisfies Record<string, Record<Locale, string>>;

type ToolKeywords = readonly [keyof typeof topics, ...string[]] | Localized<string>;
const tools: Readonly<Partial<Record<string, ToolKeywords>>> = {
  'image-object-remover': {
    en: 'AI object remover, image object remover, remove unwanted objects, remove people from photos, remove text from image, watermark remover, image inpainting, photo cleanup',
    zh: '图片物体消除, AI消除笔, 图片去杂物, 照片去路人, 图片去文字, 图片去水印, 图片修复, 污点修复, 在线消除笔, AI图片修复',
    'zh-Hant': 'AI 物件移除, 照片去路人, 移除雜物, 去除圖片文字, 去浮水印, 去日期, 污點修補, 瀏覽器修圖',
    ja: 'AI 消しゴム, 写真の不要物を消す, 通行人の消去, 画像の文字を消す, 透かし除去, 日付を消す, 写真のシミ補正, ブラウザーで画像編集',
    ko: 'AI 지우개, 사진 개체 지우기, 행인 지우기, 이미지 글자 제거, 워터마크 제거, 날짜 지우기, 사진 얼룩 보정, 브라우저 사진 편집',
    es: 'borrador de objetos con IA, quitar personas de fotos, eliminar texto de imágenes, borrar marcas de agua, quitar fechas, corregir manchas, retocar fotos en el navegador',
    'pt-BR': 'borracha com IA, remover objetos de fotos, apagar pessoas da foto, tirar texto de imagem, remover marca d’água, apagar data, corrigir manchas, editar fotos no navegador',
    de: 'KI-Radierer, Objekte aus Fotos entfernen, Passanten entfernen, Text aus Bildern löschen, Wasserzeichen entfernen, Datum entfernen, Flecken retuschieren, Fotos im Browser bearbeiten',
    fr: 'gomme magique IA, effacer un objet sur une photo, retirer les passants, supprimer du texte, retirer un filigrane, effacer une date, corriger les taches, retouche dans le navigateur',
    ru: 'ластик с ИИ, убрать лишние объекты с фото, удалить прохожих, убрать текст с картинки, удалить водяной знак, убрать дату, ретушь пятен, обработка фото в браузере',
    it: 'gomma IA, rimuovere oggetti dalle foto, cancellare passanti, eliminare scritte dalle immagini, togliere filigrane, rimuovere date, correggere macchie, ritocco nel browser',
    nl: 'AI-gum, objecten uit foto verwijderen, voorbijgangers weghalen, tekst uit afbeelding wissen, watermerk verwijderen, datum wissen, vlekjes retoucheren, fotobewerking in de browser',
    pl: 'gumka AI, usuwanie obiektów ze zdjęć, usuwanie przechodniów, usuwanie napisów, usuwanie znaku wodnego, usuwanie daty, retusz plam, edycja zdjęć w przeglądarce',
    tr: 'yapay zekâ ile nesne silme, fotoğraftan insan silme, resimden yazı silme, filigran kaldırma, tarih silme, leke giderme, tarayıcıda fotoğraf düzenleme',
    id: 'penghapus objek AI, hapus orang dari foto, hapus tulisan di gambar, hilangkan tanda air, hapus tanggal, bersihkan noda foto, edit foto di peramban',
  },
  'image-converter': ['batch', 'PNG', 'JPEG', 'WebP', 'AVIF'],
  'image-resize-crop': ['dimensions', 'batch', 'PNG', 'JPEG'],
  'palette-extractor': ['colors', 'HEX', 'RGB', 'PNG'],
  'image-compressor': ['batch', 'JPEG', 'PNG', 'WebP'],
  'comic-page-organizer': ['pageOrder', 'CBZ', 'ZIP', 'PDF'],
  'image-watermark': ['watermarks', 'batch', 'PNG', 'JPEG'],
  'exif-metadata': ['metadata', 'EXIF', 'GPS'],
  'pdf-merge': ['pageOrder', 'PDF'],
  'pdf-split': ['pageSelection', 'PDF', 'ZIP'],
  'pdf-to-images': ['pageSelection', 'PDF', 'PNG', 'JPG', 'JPEG', 'WebP', 'DPI', 'ZIP'],
  'images-to-pdf': ['pageOrder', 'PNG', 'JPEG', 'PDF'],
  'zip-manager': ['archives', 'ZIP'],
  'batch-file-renamer': ['preview', 'ZIP'],
  'file-hash': ['integrity', 'MD5', 'SHA-256', 'CRC32'],
  'text-cleaner': ['whitespace', 'LF', 'CRLF'],
  'text-diff': ['diff', 'whitespace', 'TXT'],
  'subtitle-tools': ['subtitleTiming', 'SRT', 'WebVTT'],
  'json-formatter': ['validation', 'JSON'],
  'url-base64': ['decoding', 'UTF-8', 'Base64URL'],
  'timestamp-converter': ['time', 'Unix', 'ISO 8601', 'UTC'],
  'qr-code-generator': ['artisticQr', 'Wi-Fi', 'SVG', 'PNG'],
  'color-contrast': ['accessibility', 'WCAG 2.2', 'HEX', 'HSL'],
  'audio-trimmer': ['audio', 'MP3', 'WAV', 'FLAC'],
  'video-to-audio': ['batch', 'MP4', 'MP3', 'WAV', 'FLAC', 'M4A', 'OGG'],
  'audio-video-to-text': ['transcription', 'Whisper', 'MP3', 'MP4', 'TXT', 'SRT', 'VTT'],
  'markdown-editor': ['preview', 'GFM', 'HTML'],
  'video-frame-extractor': ['video', 'PNG', 'JPEG', 'WebP'],
  'csv-json-converter': ['tabular', 'CSV', 'TSV', 'JSON'],
  'code-image-generator': ['code', 'PNG', 'WebP', 'SVG'],
  'svg-converter': ['vector', 'SVG', 'PNG', 'ICO'],
  'regex-tester': ['regex', 'JavaScript', 'RegExp'],
  'uuid-generator': ['identifiers', 'UUIDv4', 'UUIDv7', 'CSV'],
};

function keywordLabel(keyword: string, locale: Locale) {
  return Object.hasOwn(topics, keyword) ? topics[keyword as keyof typeof topics][locale] : keyword;
}

export function getPageKeywords({ tool, key, locale }: PageVariant): string {
  if (!tool) return pages[locale][key];
  const keywords = tools[tool.id];
  if (keywords && 'en' in keywords) return getLocalized(keywords, locale);
  const title = getLocalized(tool.copy, locale).title;
  const supplements = keywords?.map(keyword => keywordLabel(keyword, locale)) ?? [
    getLocalized(domains[tool.category], locale),
    getLocalized(groups[tool.group], locale),
  ];
  return [...new Set([title, ...supplements])].join(', ');
}
