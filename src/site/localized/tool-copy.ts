import { audioVideoToTextCopy } from './audio-video-to-text-copy';
import { avatarCropperCopy } from './avatar-cropper-copy';
import { discordStickerCopy } from './discord-sticker-copy';
import { fursonaBadgeWorkshopCopy } from './fursona-badge-workshop-copy';
import { fursonaColorAdvisorCopy } from './fursona-color-advisor-copy';
import { imageStitcherCopy } from './image-stitcher-copy';
import { imageObjectRemoverCopy } from './image-object-remover-copy';
import { pdfToImagesCopy } from './pdf-to-images-copy';
import { telegramStickerCopy } from './telegram-sticker-copy';
import { videoToAudioCopy } from './video-to-audio-copy';

export const localizedToolCopy = {
  'telegram-sticker-maker': telegramStickerCopy,
  'discord-to-telegram-sticker': discordStickerCopy,
  'avatar-cropper': avatarCropperCopy,
  'fursona-color-advisor': fursonaColorAdvisorCopy,
  'fursona-badge-workshop': fursonaBadgeWorkshopCopy,
  'image-stitcher': imageStitcherCopy,
  'image-object-remover': imageObjectRemoverCopy,
  'pdf-to-images': pdfToImagesCopy,
  'video-to-audio': videoToAudioCopy,
  'audio-video-to-text': audioVideoToTextCopy,
  "background-remover": {
    "zh-Hant": {
      title: "背景移除",
      description: "在本機使用 AI 去背，支援手動修邊、替換背景、裁切與多種匯出格式。",
      summary: "移除圖片背景，自由修整並匯出去背結果。",
    },
    "ja": {
      title: "背景削除",
      description: "端末内の AI で画像の背景を除去。輪郭の手直し、背景の差し替え、切り抜き、複数形式での書き出しに対応。",
      summary: "背景を削除し、切り抜きを整えて画像を書き出せます。",
    },
    "ko": {
      title: "배경 제거",
      description: "기기에서 AI로 이미지 배경을 제거하고, 가장자리 보정, 배경 교체, 자르기 및 여러 형식으로 내보내기를 할 수 있습니다.",
      summary: "이미지 배경을 제거하고 결과를 다듬어 내보내세요.",
    },
    "es": {
      title: "Eliminar fondo",
      description: "Elimina fondos con IA local, afina los recortes, cambia el fondo, recorta y exporta en varios formatos.",
      summary: "Elimina fondos, retoca los recortes y exporta tus imágenes.",
    },
    "pt-BR": {
      title: "Remover fundo",
      description: "Remova fundos com IA local, refine os recortes, troque o fundo e exporte em vários formatos.",
      summary: "Remova fundos, refine os recortes e exporte suas imagens.",
    },
    "de": {
      title: "Hintergrund entfernen",
      description: "Entferne Bildhintergründe mit lokaler KI, verfeinere Kanten, ersetze den Hintergrund und exportiere dein Bild in mehreren Formaten.",
      summary: "Entferne den Hintergrund, verfeinere den Freisteller und exportiere dein Bild.",
    },
    "fr": {
      title: "Suppression d’arrière-plan",
      description: "Supprimez l’arrière-plan de vos images avec une IA locale, affinez le détourage, changez le fond, recadrez et exportez dans plusieurs formats.",
      summary: "Détourez, retouchez et exportez vos images.",
    },
    "ru": {
      title: "Удаление фона",
      description: "Удаляйте фон с помощью локального ИИ, уточняйте края, меняйте фон, кадрируйте и экспортируйте изображения в разных форматах.",
      summary: "Удаляйте фон, редактируйте контуры и сохраняйте изображения.",
    },
    "it": {
      title: "Rimozione sfondo",
      description: "Rimuovi lo sfondo con l’IA sul dispositivo, rifinisci i contorni, cambia sfondo, ritaglia ed esporta in più formati.",
      summary: "Rimuovi lo sfondo, ritocca il risultato ed esporta le immagini.",
    },
    "nl": {
      title: "Achtergrond verwijderen",
      description: "Verwijder fotoachtergronden met lokale AI, werk randen bij, vervang de achtergrond, snijd bij en exporteer in verschillende indelingen.",
      summary: "Verwijder achtergronden, werk uitsneden bij en exporteer je afbeeldingen.",
    },
    "pl": {
      title: "Usuwanie tła",
      description: "Usuwaj tło obrazów lokalnie z pomocą AI. Poprawiaj krawędzie, zmieniaj tło, kadruj i eksportuj do różnych formatów.",
      summary: "Usuń tło, dopracuj wycięcie i wyeksportuj obraz.",
    },
    "tr": {
      title: "Arka plan kaldırma",
      description: "Cihazda çalışan yapay zekâyla arka planı kaldırın, kenarları düzeltin, arka planı değiştirin, kırpın ve farklı biçimlerde dışa aktarın.",
      summary: "Arka planı kaldırın, kesimi düzeltin ve görseli dışa aktarın.",
    },
    "id": {
      title: "Penghapus Latar Belakang",
      description: "Hapus latar gambar dengan AI lokal, rapikan tepi, ganti latar, pangkas, dan ekspor dalam berbagai format.",
      summary: "Hapus latar, rapikan hasil potongan, dan ekspor gambar Anda.",
    },
  },
  "audio-trimmer": {
    "zh-Hant": {
      "title": "音訊剪輯",
      "description": "透過視覺化波形裁切音訊，支援片段試聽、淡入淡出及多格式匯出。",
      "summary": "精確選擇音訊片段，試聽並儲存裁切結果。"
    },
    "ja": {
      "title": "音声トリミング",
      "description": "ブラウザーで波形を操作し、音声を正確にトリミングします。範囲指定、試聴、フェード、複数形式の書き出しに対応し、最大 512 MiB のファイルをローカルで処理します。",
      "summary": "波形を見ながら音声を切り出し、試聴して保存します。"
    },
    "ko": {
      "title": "오디오 자르기",
      "description": "파형에서 오디오를 자르고 재생, 페이드와 여러 출력 형식을 사용합니다.",
      "summary": "오디오 구간을 정밀하게 선택하고 미리 들은 뒤 저장합니다."
    },
    "es": {
      "title": "Recortador de audio",
      "description": "Selecciona, escucha y exporta un fragmento de audio con precisión.",
      "summary": "Selecciona, escucha y exporta un fragmento de audio con precisión."
    },
    "pt-BR": {
      "title": "Cortar áudio",
      "description": "Corte áudio com forma de onda interativa, prévia, fades e exportação em vários formatos.",
      "summary": "Selecione, ouça e exporte trechos de áudio com precisão."
    },
    "de": {
      "title": "Audio schneiden",
      "description": "Audio mit interaktiver Wellenform, Wiedergabe und Blenden schneiden und in verschiedenen Formaten exportieren.",
      "summary": "Audioausschnitte in der Wellenform auswählen, prüfen und exportieren."
    },
    "fr": {
      "title": "Découpe audio",
      "description": "Sélectionnez un extrait sur la forme d’onde, écoutez-le, ajustez les fondus et exportez dans un format pris en charge.",
      "summary": "Découpez et écoutez un extrait audio."
    },
    "it": {
      "title": "Taglio audio",
      "description": "Trim audio con una forma d'onda interattiva, riproduzione, svanire e più formati di esportazione.",
      "summary": "Selezionare, visualizzare e esportare con precisione i clip audio."
    },
    "nl": {
      "title": "Audio knippen",
      "description": "Snij audio met een interactieve golfvorm, afspelen, fades en meerdere exportformaten.",
      "summary": "Selecteer, bekijk en uitvoer met nauwkeurigheid audio clips."
    },
    "tr": {
      "title": "Ses Kırpma",
      "description": "Etkin bir dalga biçimi, oynatma, sönme ve birden fazla ihracat biçimi ile sesyi trim.",
      "summary": "Ses kliplerini doğru bir şekilde seçin, ön izleyin ve ihraç edin."
    },
    "id": {
      "title": "Pemangkas Audio",
      "description": "Trim audio dengan bentuk gelombang interaktif, pemutaran, memudar dan beberapa format ekspor.",
      "summary": "Pilih, pratinjau dan ekspor klip audio dengan presisi."
    },
    "ru": {
      "title": "Обрезка аудио",
      "description": "Сокращение звука с интерактивной формой волны, воспроизведением, отблескиванием и несколькими форматами экспорта.",
      "summary": "Выбирать, просматривать и экспортировать аудиоклипы с точностью."
    },
    "pl": {
      "title": "Przycinanie audio",
      "description": "Skorzystanie dźwięku z interaktywną formą fal, odtwarzaniem, zanurzeniem i wieloma formatami eksportowymi.",
      "summary": "Wybierz, przeglądaj i wyeksportuj nagrania dźwiękowe z precyzją."
    }
  },
  "batch-file-renamer": {
    "zh-Hant": {
      "title": "批次檔案重新命名",
      "description": "預覽命名規則並下載保留原始位元組的 ZIP。",
      "summary": "預覽命名規則並下載保留原始位元組的 ZIP。"
    },
    "ja": {
      "title": "ファイルの一括リネーム",
      "description": "複数ファイルに共通の名前や連番を付け、変更後の名前を確認して ZIP をダウンロードします。アップロードせずにブラウザー内で処理できます。",
      "summary": "複数ファイルの名前をまとめて変更し、連番を付けます。"
    },
    "ko": {
      "title": "일괄 파일 이름 바꾸기",
      "description": "이름 규칙을 적용한 결과를 미리 보고, 파일 내용이 그대로 유지되는 ZIP으로 저장합니다.",
      "summary": "여러 파일 이름을 바꾸고 ZIP으로 다운로드합니다."
    },
    "es": {
      "title": "Renombrar archivos por lotes",
      "description": "Previsualiza los nombres nuevos y descarga un ZIP con el contenido de los archivos intacto.",
      "summary": "Previsualiza los nombres nuevos y descarga un ZIP con el contenido de los archivos intacto."
    },
    "pt-BR": {
      "title": "Renomear arquivos em lote",
      "description": "Confira novos nomes e baixe um ZIP. Os bytes dos seus arquivos são preservados.",
      "summary": "Confira regras de nomenclatura e baixe um ZIP com os arquivos originais."
    },
    "de": {
      "title": "Dateien stapelweise umbenennen",
      "description": "Dateinamen vorab prüfen und Dateien mit unverändertem Inhalt als ZIP speichern.",
      "summary": "Dateinamen vorab prüfen und Dateien mit unverändertem Inhalt als ZIP speichern."
    },
    "fr": {
      "title": "Renommage de fichiers par lot",
      "description": "Préparez une règle de nommage, vérifiez les nouveaux noms et téléchargez une archive ZIP qui conserve les octets des fichiers d’origine.",
      "summary": "Renommez plusieurs fichiers en une fois."
    },
    "it": {
      "title": "Rinomina file in serie",
      "description": "Prevedere le regole di denominazione e scaricare un ZIP con byte di file invariati.",
      "summary": "Prevedere le regole di denominazione e scaricare un ZIP con byte di file invariati."
    },
    "nl": {
      "title": "Bestanden in bulk hernoemen",
      "description": "Zie de naamregels en download een ZIP met onveranderde bestand bytes.",
      "summary": "Zie de naamregels en download een ZIP met onveranderde bestand bytes."
    },
    "tr": {
      "title": "Toplu Dosya Yeniden Adlandırma",
      "description": "Adlandırma kurallarını önizleyin ve değişmemiş dosya baytları olan bir ZIP indirin.",
      "summary": "Adlandırma kurallarını önizleyin ve değişmemiş dosya baytları olan bir ZIP indirin."
    },
    "id": {
      "title": "Ubah Nama Banyak Berkas",
      "description": "Pratinjau aturan penamaan dan unduh ZIP dengan byte file yang tidak berubah.",
      "summary": "Pratinjau aturan penamaan dan unduh ZIP dengan byte file yang tidak berubah."
    },
    "ru": {
      "title": "Пакетное переименование файлов",
      "description": "Просмотреть правила наименования и загрузить ZIP с неизменными байтами файла.",
      "summary": "Просмотреть правила наименования и загрузить ZIP с неизменными байтами файла."
    },
    "pl": {
      "title": "Zbiorcza zmiana nazw plików",
      "description": "Przejrzyj zasady nazwa i pobierz ZIP z niezmienionymi bajtami plików.",
      "summary": "Przejrzyj zasady nazwa i pobierz ZIP z niezmienionymi bajtami plików."
    }
  },
  "code-image-generator": {
    "zh-Hant": {
      "title": "程式碼分享圖片",
      "summary": "自由設計程式碼分享圖片，支援多格式高畫質匯出。",
      "description": "使用語法上色、藝術預設和創意背景產生精美程式碼圖片。"
    },
    "ja": {
      "title": "コード画像作成",
      "summary": "コードの見た目を整え、共有用の画像を作成します。",
      "description": "構文ハイライト付きのコード画像を作成します。プリセット、フォント、背景、ウィンドウの外観、行の強調表示を調整し、PNG、JPEG、WebP、SVG で書き出せます。"
    },
    "ko": {
      "title": "코드 이미지 생성기",
      "summary": "편집 가능한 디자인으로 고해상도 코드 이미지를 내보냅니다.",
      "description": "구문 강조, 디자인 프리셋과 배경을 적용해 코드 이미지를 만듭니다."
    },
    "es": {
      "title": "Generador de imágenes de código",
      "summary": "Diseña y exporta imágenes de código personalizadas y de alta resolución.",
      "description": "Diseña y exporta imágenes de código personalizadas y de alta resolución."
    },
    "pt-BR": {
      "title": "Gerador de imagens de código",
      "summary": "Crie e exporte imagens de código personalizadas em alta resolução.",
      "description": "Crie imagens de código com destaque de sintaxe, estilos e fundos criativos."
    },
    "de": {
      "title": "Code-Bild-Generator",
      "summary": "Individuelle Code-Screenshots gestalten und hochauflösend exportieren.",
      "description": "Code-Bilder mit Syntaxhervorhebung, Designvorlagen und kreativen Hintergründen erstellen."
    },
    "fr": {
      "title": "Images de code",
      "summary": "Créez une image à partir de code source.",
      "description": "Transformez un extrait de code en image. Ajustez la coloration, la typographie et l’arrière-plan, puis exportez votre composition."
    },
    "it": {
      "title": "Generatore di immagini di codice",
      "summary": "Progettare e esportare screenshot personalizzabili ad alta risoluzione.",
      "description": "Crea bellissime immagini di codice con sottolineamento della sintassi, preset artistici e sfondo creativo."
    },
    "nl": {
      "title": "Codeafbeeldingen maken",
      "summary": "Ontwerpen en exporteren aanpasbare screenshots met code van hoge resolutie.",
      "description": "Maak mooie codebeelden met syntaxisopheffing, kunstvoorinstellingen en creatieve achtergronden."
    },
    "tr": {
      "title": "Kod Görseli Oluşturucu",
      "summary": "Yapılandırılabilir, yüksek çözünürlüklü kod ekran görüntüleri tasarlayın ve ihraç edin.",
      "description": "Sözcükleri vurgulamak, sanat ön ayarları ve yaratıcı arka planlarla güzel kod görüntülerini oluşturun."
    },
    "id": {
      "title": "Generator Gambar Kode",
      "summary": "Desain dan ekspor gambar layar resolusi tinggi yang dapat disesuaikan.",
      "description": "Buat gambar kode yang indah dengan pencahayaan sintaksis, preset seni dan latar belakang kreatif."
    },
    "ru": {
      "title": "Генератор изображений кода",
      "summary": "Проектирование и экспорт настраиваемых скриншотов с высоким разрешением.",
      "description": "Создавайте красивые изображения кода с синтаксисным подчеркиванием, художественными предварительными настройками и творческими фонами."
    },
    "pl": {
      "title": "Generator obrazów z kodu",
      "summary": "Projektowanie i eksport dostosowalnych zdjęć ekranu z kodem o wysokiej rozdzielczości.",
      "description": "Stwórz piękne obrazy z kodem z wyróżnieniem syntaxy, ustawieniami artystycznymi i twórczymi tłaami."
    }
  },
  "color-contrast": {
    "zh-Hant": {
      "title": "色彩與對比",
      "description": "轉換 HEX、RGB、HSL，檢測 WCAG 對比並獲取顏色修正建議。",
      "summary": "即時預覽配色、檢查可讀性並調整顏色。"
    },
    "ja": {
      "title": "色変換とコントラスト",
      "description": "HEX、RGB、HSL を相互変換し、WCAG 2.2 のコントラスト比をチェックします。テキストや UI の配色をプレビューし、目標比率に近づける色を確認できます。",
      "summary": "色形式を変換し、文字と背景のコントラストを確認します。"
    },
    "ko": {
      "title": "색상 및 대비",
      "description": "HEX, RGB, HSL을 변환하고 WCAG 대비를 검사하며 적합한 색상을 찾습니다.",
      "summary": "색상 조합을 미리 보고 읽기 쉽도록 조정합니다."
    },
    "es": {
      "title": "Color y contraste",
      "description": "Combina colores, comprueba su legibilidad y ajusta el contraste al instante.",
      "summary": "Combina colores, comprueba su legibilidad y ajusta el contraste al instante."
    },
    "pt-BR": {
      "title": "Cor e contraste",
      "description": "Converta cores HEX, RGB e HSL, verifique o contraste pela WCAG e encontre ajustes de cor.",
      "summary": "Confira combinações de cores e faça ajustes em tempo real para facilitar a leitura."
    },
    "de": {
      "title": "Farbe und Kontrast",
      "description": "HEX-, RGB- und HSL-Farben konvertieren, Kontrast nach WCAG prüfen und Farben gezielt anpassen.",
      "summary": "Farbformate umrechnen, Kontrast nach WCAG prüfen und Farben in der Vorschau abstimmen."
    },
    "fr": {
      "title": "Contraste des couleurs",
      "description": "Comparez la lisibilité de deux couleurs, vérifiez leur rapport de contraste et convertissez leurs valeurs entre HEX, RGB et HSL.",
      "summary": "Vérifiez le contraste et convertissez des couleurs."
    },
    "it": {
      "title": "Colore e contrasto",
      "description": "Convertire i colori HEX, RGB e HSL, verificare il contrasto WCAG e trovare le regolazioni dei colori.",
      "summary": "Prevedere le combinazioni di colori, verificare la leggibilità e regolare i colori in tempo reale."
    },
    "nl": {
      "title": "Kleur en contrast",
      "description": "Convert HEX, RGB en HSL kleuren, controleer het contrast WCAG en zoek kleurinstellingen.",
      "summary": "Bekijk kleurcombinaties, controleer de leesbaarheid en pas kleuren in realtime aan."
    },
    "tr": {
      "title": "Renk ve Kontrast",
      "description": "HEX, RGB ve HSL renkleri dönüştürün, WCAG kontrastını kontrol edin ve renk ayarlarını bulun.",
      "summary": "Renk kombinasyonlarını önceden izleyin, okunabildiğini kontrol edin ve renkleri gerçek zamanlı olarak ayarlayın."
    },
    "id": {
      "title": "Warna dan Kontras",
      "description": "Ubah warna HEX, RGB dan HSL, periksa kontras WCAG, dan temukan penyesuaian warna.",
      "summary": "Pratinjau kombinasi warna, periksa pembacaan, dan atur warna secara real time."
    },
    "ru": {
      "title": "Цвет и контраст",
      "description": "Преобразовать HEX, RGB и HSL цвета, проверить контраст WCAG, и найти цветовые корректировки.",
      "summary": "Просмотреть цветовые комбинации, проверить читаемость и настроить цвета в режиме реального времени."
    },
    "pl": {
      "title": "Kolor i kontrast",
      "description": "Konwertuj kolory HEX, RGB i HSL, sprawdź kontrast WCAG i znajdź regulacje kolorów.",
      "summary": "Przewidzieć kombinacje kolorów, sprawdzić czytelność i dostosować kolory w czasie rzeczywistym."
    }
  },
  "comic-page-organizer": {
    "zh-Hant": {
      "title": "漫畫頁面整理",
      "summary": "本機整理漫畫頁，匯出 ZIP、CBZ 或 PDF。",
      "description": "在瀏覽器本機拖曳排序漫畫與插畫，自訂頁面命名，按需統一圖片格式和品質，匯出 ZIP、CBZ 或獨立 PDF。"
    },
    "ja": {
      "title": "漫画ページ整理",
      "summary": "漫画やイラストを並べ替え、ZIP、CBZ、PDF にまとめます。",
      "description": "漫画のページ画像をブラウザーで並べ替え、ファイル名を調整します。必要に応じて画像形式や品質を変更し、ZIP、CBZ、PDF で保存できます。"
    },
    "ko": {
      "title": "만화 페이지 정리",
      "summary": "만화 페이지를 정리하여 ZIP, CBZ 또는 PDF로 내보냅니다.",
      "description": "페이지 순서와 압축 파일 안의 이름을 정하고, 필요하면 이미지 형식 및 품질을 조정하거나 별도 PDF로 저장하세요."
    },
    "es": {
      "title": "Organizador de páginas de cómic",
      "summary": "Ordena páginas de cómic y exporta el resultado a ZIP, CBZ o PDF.",
      "description": "Ordena páginas de cómic y exporta el resultado a ZIP, CBZ o PDF."
    },
    "pt-BR": {
      "title": "Organizador de páginas de quadrinhos",
      "summary": "Organize páginas de quadrinhos e exporte ZIP, CBZ ou PDF.",
      "description": "Organize páginas no navegador, personalize nomes, converta o formato e ajuste a qualidade se desejar ou exporte um PDF separado."
    },
    "de": {
      "title": "Comicseiten sortieren",
      "summary": "Comicseiten im Browser sortieren und als ZIP, CBZ oder PDF exportieren.",
      "description": "Comicseiten und Illustrationen im Browser sortieren, Dateinamen anpassen, Bildformat und Qualität ändern oder ein separates PDF erstellen."
    },
    "fr": {
      "title": "Organisation de planches de BD",
      "summary": "Triez des planches de BD et préparez leur export.",
      "description": "Importez des planches de bande dessinée, prévisualisez et réorganisez les pages, puis exportez-les en ZIP, CBZ ou PDF."
    },
    "it": {
      "title": "Organizza tavole di fumetti",
      "summary": "Organizzare le pagine fumetti a livello locale e esportare ZIP, CBZ o PDF.",
      "description": "Riordinare le pagine e le illustrazioni di fumetti nel browser, personalizzare i nomi delle pagine di archivio, convertire opzionalmente i formati di immagine e regolare la qualità, o esportare una versione separata PDF."
    },
    "nl": {
      "title": "Strippagina’s ordenen",
      "summary": "Plaats plaatselijke strippagina 's en export ZIP, CBZ of PDF.",
      "description": "Herbestellen van strippagina's en illustraties in je browser, aanpassen van de naam van de archiefpagina's, optieve beeldformaten omzetten en de kwaliteit aanpassen, of een aparte PDF exporteren."
    },
    "tr": {
      "title": "Çizgi Roman Sayfa Düzenleyici",
      "summary": "Yerel olarak çizgi roman sayfalarını düzenleyin ve ZIP, CBZ veya PDF ihracat edin.",
      "description": "Tarayıcınızdaki çizgi roman sayfalarını ve resimlerinizi yeniden düzenleyin, arşiv sayfa isimlerini özelleştirin, seçenek olarak görüntü biçimlerini dönüştürün ve kaliteyi ayarlayın veya ayrı bir PDF ihraç edin."
    },
    "id": {
      "title": "Penata Halaman Komik",
      "summary": "Mengatur halaman komik secara lokal dan mengekspor ZIP, CBZ atau PDF.",
      "description": "Mengatur ulang halaman komik dan ilustrasi di browser Anda, menyesuaikan nama halaman arsip, secara opsional mengkonversi format gambar dan menyesuaikan kualitas, atau mengekspor PDF terpisah."
    },
    "ru": {
      "title": "Сортировка страниц комиксов",
      "summary": "Устраивать комиксы на местном уровне и экспортировать ZIP, CBZ или PDF.",
      "description": "Перезагрузить комиксные страницы и иллюстрации в браузере, настроить имена страниц архива, выбирательно конвертировать форматы изображений и регулировать качество, или экспортировать отдельный PDF."
    },
    "pl": {
      "title": "Porządkowanie stron komiksów",
      "summary": "Organizuj strony komiksów lokalnie i eksportuj ZIP, CBZ lub PDF.",
      "description": "Przepisanie stron komiksów i ilustracji w przeglądarce, dostosowanie nazw stron archiwum, opcjonalne konwersja formatów obrazu i dostosowanie jakości, lub wyeksportowanie oddzielnego PDF."
    }
  },
  "csv-json-converter": {
    "zh-Hant": {
      "title": "CSV／JSON 轉換",
      "summary": "轉換、檢查並匯出 CSV、TSV 和 JSON 資料。",
      "description": "雙向轉換 CSV 與 JSON，支援資料類型設定、數字精度保真及表格預覽。"
    },
    "ja": {
      "title": "CSV・JSON 変換",
      "summary": "CSV、TSV、JSON をブラウザーで変換し、表で結果を確認します。",
      "description": "CSV から JSON、または JSON から CSV や TSV に変換します。区切り文字の検出、型の推定、入れ子のオブジェクト、数値の精度、表のプレビューに対応します。"
    },
    "ko": {
      "title": "CSV / JSON 변환기",
      "summary": "CSV, TSV 및 JSON 데이터를 변환하고 확인한 뒤 내보냅니다.",
      "description": "데이터 유형과 숫자 정밀도를 다루며 CSV와 JSON을 변환하고 표에서 미리 봅니다."
    },
    "es": {
      "title": "Conversor CSV y JSON",
      "summary": "Convierte, inspecciona y exporta datos CSV, TSV y JSON.",
      "description": "Convierte, inspecciona y exporta datos CSV, TSV y JSON."
    },
    "pt-BR": {
      "title": "Conversor CSV e JSON",
      "summary": "Converta, confira e exporte dados CSV, TSV e JSON.",
      "description": "Converta CSV e JSON com tipos configuráveis, preservação da precisão numérica e prévia em tabela."
    },
    "de": {
      "title": "CSV- und JSON-Konverter",
      "summary": "CSV-, TSV- und JSON-Daten konvertieren, prüfen und exportieren.",
      "description": "CSV und JSON mit einstellbaren Datentypen, Zahlenpräzision und Tabellenvorschau konvertieren."
    },
    "fr": {
      "title": "Convertisseur CSV et JSON",
      "summary": "Convertissez des données entre CSV et JSON.",
      "description": "Transformez des tableaux CSV et des données JSON compatibles. Ajustez les paramètres de lecture et vérifiez le résultat avant de l’enregistrer."
    },
    "it": {
      "title": "Convertitore CSV / JSON",
      "summary": "Convertire, ispezionare ed esportare i dati CSV, TSV e JSON.",
      "description": "Convertire CSV e JSON con tipi di dati configurabili, precisione numerica e anteprima delle tabelle."
    },
    "nl": {
      "title": "CSV/JSON-converter",
      "summary": "Omzetten, inspecteren en exporteren CSV, TSV en JSON gegevens.",
      "description": "Convert CSV en JSON met configurerbare gegevenstypen, numerieke precisie en tabelvoorziening."
    },
    "tr": {
      "title": "CSV / JSON Dönüştürücü",
      "summary": "CSV, TSV ve JSON verilerini dönüştürmek, kontrol etmek ve ihraç etmek.",
      "description": "Konfigure edilebilir veri türleri, sayısal hassasiyet ve tablo önizlemeleri ile CSV ve JSON dönüştürün."
    },
    "id": {
      "title": "Konverter CSV / JSON",
      "summary": "Mengubah, memeriksa dan mengekspor data CSV, TSV dan JSON.",
      "description": "Konversi CSV dan JSON dengan jenis data yang dapat dikonfigurasi, presisi numerik dan pratinjau tabel."
    },
    "ru": {
      "title": "Конвертер CSV / JSON",
      "summary": "Перевод, инспекция и экспорт данных CSV, TSV и JSON.",
      "description": "Конвертировать CSV и JSON с конфигурируемыми типами данных, числовой точностью и предварительными данными таблиц."
    },
    "pl": {
      "title": "Konwerter CSV / JSON",
      "summary": "Konwersja, inspekcja i wywóz CSV danych TSV i JSON.",
      "description": "Konwersja CSV i JSON z konfigurowalnymi typami danych, dokładnością liczbową i przeglądami tabel."
    }
  },
  "exif-metadata": {
    "zh-Hant": {
      "title": "EXIF 與圖片中繼資料",
      "summary": "本機檢視 EXIF，批次清理受支援的圖片中繼資料。",
      "description": "在瀏覽器本機檢視 JPEG、PNG、WebP 中可識別的 EXIF 與隱私欄位，批次無損清理中繼資料，逐張下載或打包 ZIP。"
    },
    "ja": {
      "title": "画像の EXIF・メタデータ",
      "summary": "画像の EXIF を確認し、対応するメタデータを削除します。",
      "description": "JPEG、PNG、WebP の EXIF や、機種、撮影日時、GPS などのメタデータを確認します。対応する個人情報を画像の再エンコードなしで一括削除し、結果を画像や ZIP で保存できます。"
    },
    "ko": {
      "title": "EXIF 메타데이터",
      "summary": "EXIF를 보고 지원되는 이미지 메타데이터를 일괄 제거합니다.",
      "description": "JPEG, PNG, WebP에 들어 있는 EXIF와 민감한 정보를 확인하세요. 픽셀을 다시 인코딩하지 않고 지원되는 항목을 일괄 제거한 뒤 이미지나 ZIP으로 저장하세요."
    },
    "es": {
      "title": "Metadatos EXIF",
      "summary": "Consulta los datos EXIF y elimina los metadatos compatibles de varias imágenes.",
      "description": "Consulta los datos EXIF y elimina los metadatos compatibles de varias imágenes."
    },
    "pt-BR": {
      "title": "Metadados EXIF",
      "summary": "Veja dados EXIF e limpe metadados compatíveis no navegador e em lote.",
      "description": "Inspecione dados EXIF e privados reconhecíveis em JPEG, PNG e WebP. Limpe metadados em lote sem recodificar pixels e baixe imagens ou ZIP."
    },
    "de": {
      "title": "EXIF-Metadaten",
      "summary": "EXIF ansehen und unterstützte Bildmetadaten lokal stapelweise entfernen.",
      "description": "EXIF und private Felder in JPEG, PNG und WebP prüfen, unterstützte Metadaten ohne erneute Pixelkodierung im Stapel entfernen und Bilder oder ein ZIP lokal speichern."
    },
    "fr": {
      "title": "Métadonnées EXIF",
      "summary": "Consultez et nettoyez les métadonnées des images.",
      "description": "Consultez les métadonnées des images prises en charge et nettoyez plusieurs fichiers dans le navigateur. Vérifiez les résultats avant de les partager."
    },
    "it": {
      "title": "Metadati EXIF",
      "summary": "Visualizzazione EXIF e metadati di immagine supportati per la pulizia di lotto localmente.",
      "description": "Ispezionare campi riconoscibili EXIF e privati nelle immagini JPEG, PNG e WebP, ripulire i metadati supportati in lotto senza ricodificare i pixel e scaricare le immagini o un ZIP localmente."
    },
    "nl": {
      "title": "EXIF-metagegevens",
      "summary": "Verken EXIF en metadata van de ondersteunde afbeelding op lokaal niveau.",
      "description": "Inspecteer herkenbare EXIF en private velden in JPEG, PNG en WebP afbeeldingen, pak metadata zonder pixelherencodering, en laai afbeeldingen of een ZIP lokaal af."
    },
    "tr": {
      "title": "EXIF Üst Verileri",
      "summary": "EXIF ve seri temiz desteklenen görüntü metadatalarını yerel olarak görüntüleyin.",
      "description": "JPEG, PNG ve WebP görüntülerinde tanınabilir EXIF ve özel alanları inceleyin, pixelleri yeniden kodlamadan desteklenen metadataları parti temizleyin ve görüntüleri veya yerel bir ZIP indirin."
    },
    "id": {
      "title": "Metadata EXIF",
      "summary": "Lihat metadata gambar EXIF dan batch clean yang didukung secara lokal.",
      "description": "Periksa EXIF yang dapat dikenali dan bidang pribadi dalam gambar JPEG, PNG dan WebP, batch bersih metadata yang didukung tanpa mengenkode ulang piksel, dan unduh gambar atau ZIP secara lokal."
    },
    "ru": {
      "title": "Метаданные EXIF",
      "summary": "Просмотр EXIF и очистка поддерживаемых метаданных изображения на местном уровне.",
      "description": "Проверяйте распознаваемые EXIF и частные поля в изображениях JPEG, PNG и WebP, очищайте поддерживаемые метаданные, не перекодируя пиксели, и загружайте изображения или файлы ZIP локально."
    },
    "pl": {
      "title": "Metadane EXIF",
      "summary": "Wyświetlanie EXIF i wyczyszczenie metadanych obrazu wspieranego lokalnie.",
      "description": "Sprawdź rozpoznawalne EXIF i prywatne pola w obrazach JPEG, PNG i WebP, wyczyszcz metadany wspierane bez ponownego kodowania pikseli oraz pobrać obrazy lub numer ZIP na miejscu."
    }
  },
  "file-hash": {
    "zh-Hant": {
      "title": "檔案雜湊",
      "description": "批次計算 MD5、SHA 系列與 CRC32，支援本機雜湊比對。",
      "summary": "拖入檔案自動計算雜湊，支援多種演算法與批次匯出。"
    },
    "ja": {
      "title": "ファイルハッシュ計算",
      "description": "複数ファイルの MD5、SHA-1、SHA-256、SHA-512、CRC32 を計算します。ハッシュ値の比較やコピー、TXT 一覧のダウンロードに対応し、アップロードは不要です。",
      "summary": "ファイルのハッシュ値を計算し、期待値と比較します。"
    },
    "ko": {
      "title": "파일 해시 계산기",
      "description": "브라우저에서 여러 파일의 MD5, SHA, CRC32 체크섬을 계산합니다.",
      "summary": "파일 해시를 계산, 비교하고 내보냅니다."
    },
    "es": {
      "title": "Hash de archivos",
      "description": "Calcula sumas de comprobación MD5, SHA y CRC32 para varios archivos en tu navegador.",
      "summary": "Calcula y compara sumas de verificación de archivos y exporta los resultados."
    },
    "pt-BR": {
      "title": "Hash de arquivos",
      "description": "Calcule valores MD5, SHA e CRC32 para vários arquivos no navegador.",
      "summary": "Calcule e compare hashes de arquivos e exporte os resultados."
    },
    "de": {
      "title": "Datei-Hash berechnen",
      "description": "MD5-, SHA- und CRC32-Prüfsummen für mehrere Dateien lokal berechnen.",
      "summary": "Datei-Hashes im Browser berechnen, vergleichen und exportieren."
    },
    "fr": {
      "title": "Calcul d’empreintes de fichiers",
      "description": "Calculez et comparez des empreintes de fichiers en lot, dont MD5 et SHA-256, directement dans le navigateur.",
      "summary": "Calculez et comparez des empreintes de fichiers."
    },
    "it": {
      "title": "Hash dei file",
      "description": "Calcolare MD5 le somme di controllo SHA e CRC32 localmente per più file.",
      "summary": "Automaticamente hash file, confrontare i risultati di controllo e esportazione."
    },
    "nl": {
      "title": "Bestandshash",
      "description": "Bereken MD5, SHA en CRC32-checksums lokaal voor meerdere bestanden.",
      "summary": "Automatisch hash bestanden, vergelijken checksums en export resultaten."
    },
    "tr": {
      "title": "Dosya Hash Hesaplayıcı",
      "description": "Çoklu dosyalar için MD5, SHA ve CRC32 kontrol toplamlarını yerel olarak hesaplayın.",
      "summary": "Otomatik olarak hash dosyaları, kontrol toplamlarını ve ihracat sonuçlarını karşılaştırın."
    },
    "id": {
      "title": "Penghitung Hash Berkas",
      "description": "Menghitung jumlah pemeriksaan MD5, SHA dan CRC32 secara lokal untuk beberapa file.",
      "summary": "Secara otomatis hash file, bandingkan checksum dan hasil ekspor."
    },
    "ru": {
      "title": "Хеш файла",
      "description": "Вычислить MD5, SHA и CRC32 контрольные суммы локально для нескольких файлов.",
      "summary": "Автоматически хэшировать файлы, сравнивать суммы проверки и экспортировать результаты."
    },
    "pl": {
      "title": "Suma kontrolna pliku",
      "description": "Wylicz MD5, sumy kontrolne SHA i CRC32 lokalnie dla wielu plików.",
      "summary": "Automatycznie hash pliki, porównanie sumy sprawdzania i wyniki eksportowe."
    }
  },
  "image-compressor": {
    "zh-Hant": {
      "title": "圖片壓縮",
      "summary": "線上批次壓縮圖片，在瀏覽器本機比較畫質與檔案大小。",
      "description": "支援 JPEG、PNG、WebP 和受支援的靜態 AVIF 輸入，批次壓縮、預覽並下載圖片或 ZIP。JPEG/WebP 可嘗試目標大小，AVIF 輸出受裝置和尺寸限制；結果不保證更小。"
    },
    "ja": {
      "title": "画像圧縮",
      "summary": "画像をまとめて圧縮し、画質とファイルサイズを比較します。",
      "description": "JPEG、PNG、WebP、および対応する静止 AVIF をブラウザーで圧縮します。圧縮の強さや品質、目標サイズ、画像の寸法を調整し、結果を比較して画像や ZIP を保存できます。"
    },
    "ko": {
      "title": "이미지 압축",
      "summary": "여러 이미지를 압축하고 품질과 파일 크기를 브라우저에서 비교합니다.",
      "description": "이미지를 일괄 압축하고 결과를 비교한 뒤 개별 파일이나 ZIP으로 저장합니다. JPEG와 WebP는 목표 크기를 설정할 수 있고 AVIF는 기기와 이미지 크기에 따라 지원됩니다. 결과 파일이 더 커질 수 있습니다."
    },
    "es": {
      "title": "Compresor de imágenes",
      "summary": "Comprime varias imágenes y compara la calidad y el tamaño antes de descargarlas.",
      "description": "Comprime varias imágenes y compara la calidad y el tamaño antes de descargarlas."
    },
    "pt-BR": {
      "title": "Compressor de imagens",
      "summary": "Comprima imagens em lote e compare tamanho e qualidade no navegador.",
      "description": "Comprima imagens localmente, compare e baixe os resultados ou um ZIP. JPEG e WebP aceitam tamanho-alvo. A saída AVIF depende do dispositivo e das dimensões. Os arquivos podem aumentar."
    },
    "de": {
      "title": "Bilder komprimieren",
      "summary": "Bilder stapelweise komprimieren und Qualität und Dateigröße direkt vergleichen.",
      "description": "Bilder einzeln oder im Stapel lokal komprimieren, vergleichen und als Bilder oder ZIP speichern. JPEG und WebP unterstützen eine Zielgröße. Die AVIF-Ausgabe hängt von Gerät und Abmessungen ab. Dateien können größer werden."
    },
    "fr": {
      "title": "Compresseur d’images",
      "summary": "Réduisez la taille de vos fichiers image.",
      "description": "Réduisez le poids de plusieurs images directement dans le navigateur. Ajustez les paramètres de compression, comparez les résultats et téléchargez-les."
    },
    "it": {
      "title": "Compressione immagini",
      "summary": "Compressione delle immagini di lotto con qualità locale e confronto delle dimensioni dei file.",
      "description": "Comprimere le immagini o i lotti localmente, confrontare i risultati e scaricare le immagini o un ZIP. JPEG / WebP supporta obiettivi di dimensioni; AVIF output dipende dal dispositivo e dalle dimensioni. I file possono diventare più grandi."
    },
    "nl": {
      "title": "Afbeeldingen comprimeren",
      "summary": "Batchbeeldcompressie met lokale kwaliteit en bestandsgrootte vergelijking.",
      "description": "Verzamelingen van afbeeldingen of afbeeldingen op lokaal niveau, vergelijk de resultaten en download afbeeldingen of ZIP. JPEG/WebP steunmaatregeldoelstellingen; AVIF de output is afhankelijk van het apparaat en de afmetingen. De bestanden kunnen groter worden."
    },
    "tr": {
      "title": "Görsel Sıkıştırıcı",
      "summary": "Yerel kalitede ve dosya büyüklüğü karşılaştırması ile seri görüntü sıkıştırılması.",
      "description": "Resimleri veya partileri yerel olarak sıkıştırın, sonuçları karşılaştırın ve resimler veya bir ZIP indirin. JPEG/WebP boyut hedeflerini destekler; AVIF çıkışı cihaz ve boyutlara bağlıdır. Dosyalar daha büyük olabilir."
    },
    "id": {
      "title": "Kompresor Gambar",
      "summary": "Kompresi gambar batch dengan kualitas lokal dan perbandingan ukuran file.",
      "description": "Kompres gambar atau batch secara lokal, bandingkan hasil dan unduh gambar atau ZIP. JPEG/WebP mendukung target ukuran; output AVIF tergantung pada perangkat dan dimensi. File bisa menjadi lebih besar."
    },
    "ru": {
      "title": "Сжатие изображений",
      "summary": "Сжатие партийного изображения с сравнением местного качества и размера файлов.",
      "description": "Сжатие изображений или партий локально, сравнение результатов и загрузка изображений или ZIP. JPEG / WebP поддерживают цели размера; AVIF выход зависит от устройства и размеров. Файлы могут увеличиться."
    },
    "pl": {
      "title": "Kompresor obrazów",
      "summary": "Kompresja obrazu serii z lokalną jakością i porównaniem wielkości plików.",
      "description": "Kompresję obrazów lub partii lokalnie, porównanie wyników i pobieranie obrazów lub ZIP. JPEG / WebP wspierają cele wielkości; AVIF wydajność zależy od urządzenia i wymiarów. Pliki mogą stać się większe."
    }
  },
  "image-converter": {
    "zh-Hant": {
      "title": "圖片格式轉換器",
      "summary": "在瀏覽器本機轉換 PNG、JPEG、WebP 和 AVIF 圖片。",
      "description": "批次轉換 PNG、JPEG、WebP 和受支援的 AVIF 靜態圖片，支援品質調整、預覽與下載，預設清理常見隱私中繼資料。"
    },
    "ja": {
      "title": "画像形式変換",
      "summary": "PNG、JPEG、WebP、AVIF をブラウザーで一括変換します。",
      "description": "PNG、JPEG、WebP、AVIF をアップロードせずに一括変換します。品質を調整してプレビューし、個別ファイルや ZIP を保存できます。一般的なプライベートメタデータは既定で削除されます。"
    },
    "ko": {
      "title": "이미지 형식 변환",
      "summary": "PNG, JPEG, WebP, AVIF를 브라우저에서 변환합니다.",
      "description": "브라우저에서 PNG, JPEG, WebP와 지원되는 AVIF를 일괄 변환합니다. 품질을 조정하고 미리 본 뒤 저장하세요. 일반적인 민감한 메타데이터는 기본적으로 제거합니다."
    },
    "es": {
      "title": "Conversor de imágenes",
      "summary": "Convierte imágenes PNG, JPEG, WebP y AVIF desde tu navegador.",
      "description": "Convierte imágenes PNG, JPEG, WebP y AVIF desde tu navegador."
    },
    "pt-BR": {
      "title": "Conversor de imagens",
      "summary": "Converta PNG, JPEG, WebP e AVIF no seu navegador.",
      "description": "Converta PNG, JPEG, WebP e AVIF compatível em lote no navegador. Ajuste a qualidade, confira a prévia e baixe os resultados. Metadados privados comuns são removidos por padrão."
    },
    "de": {
      "title": "Bildkonverter",
      "summary": "PNG, JPEG, WebP und AVIF lokal umwandeln.",
      "description": "PNG, JPEG, WebP und unterstützte AVIF-Bilder im Browser stapelweise konvertieren. Qualität einstellen, Vorschau prüfen und herunterladen. Gängige private Metadaten werden standardmäßig entfernt."
    },
    "fr": {
      "title": "Convertisseur d’images",
      "summary": "Convertissez plusieurs images sans quitter le navigateur.",
      "description": "Convertissez des images PNG, JPG, WebP et AVIF compatibles directement dans le navigateur. Réglez la qualité, vérifiez l’aperçu et téléchargez les résultats par lot."
    },
    "it": {
      "title": "Convertitore di immagini",
      "summary": "Convertire PNG, JPEG, WebP e AVIF immagini localmente.",
      "description": "Convertire in serie PNG, JPEG, WebP e supporto AVIF immagini nel browser. Aggiustare la qualità, la preview e i risultati di download, eliminando per impostazione predefinita i metadati privati comuni."
    },
    "nl": {
      "title": "Afbeeldingsconverter",
      "summary": "Verander PNG, JPEG, WebP en AVIF afbeeldingen lokaal.",
      "description": "Batch-convert PNG, JPEG, WebP en ondersteunde AVIF afbeeldingen in uw browser. Verstel de kwaliteit, voorziening en downloadresultaten, waarbij gemeenschappelijke private metadata standaard worden verwijderd."
    },
    "tr": {
      "title": "Görsel Dönüştürücü",
      "summary": "Yerel olarak PNG, JPEG, WebP ve AVIF resimleri dönüştürün.",
      "description": "Tarayıcınızdaki PNG, JPEG, WebP ve desteklenen AVIF resimlerini seri dönüştürün. Genel özel metadataları varsayılan olarak kaldırarak kalite, önizleme ve indirme sonuçlarını ayarlayın."
    },
    "id": {
      "title": "Konverter Gambar",
      "summary": "Mengubah PNG, JPEG, WebP dan AVIF gambar secara lokal.",
      "description": "Batch-konversi PNG, JPEG, WebP dan mendukung gambar AVIF di browser Anda. Menyesuaikan kualitas, pratinjau dan hasil unduhan, dengan metadata pribadi umum dihapus secara default."
    },
    "ru": {
      "title": "Конвертер изображений",
      "summary": "Конвертировать изображения PNG, JPEG, WebP и AVIF на местном уровне.",
      "description": "Конвертирование изображений PNG, JPEG, WebP и поддерживаемые AVIF в браузере. Регулирование качества, предварительного просмотра и загрузки результатов, при этом обычные частные метаданные удаляются по умолчанию."
    },
    "pl": {
      "title": "Konwerter obrazów",
      "summary": "Konwertuj zdjęcia PNG, JPEG, WebP i AVIF lokalnie.",
      "description": "Konwersja partii PNG, JPEG, WebP i obsługiwane AVIF obrazy w przeglądarce. Dostosowanie jakości, przeglądu i pobierania wyników, usuwanie domyślnie wspólnych prywatnych metadanych."
    }
  },
  "image-resize-crop": {
    "zh-Hant": {
      "title": "圖片裁切與縮放",
      "summary": "在瀏覽器本機裁切、調整尺寸或批次縮放圖片。",
      "description": "單張裁切與精確尺寸調整，多圖按寬度、高度、最長邊或百分比批次縮放，下載 PNG、JPEG、WebP 或 ZIP。圖片不上傳。"
    },
    "ja": {
      "title": "画像のリサイズと切り抜き",
      "summary": "ブラウザーで画像を切り抜き、1 枚または複数の画像をリサイズします。",
      "description": "画像を切り抜いたり、幅・高さ・長辺・割合を指定して一括リサイズしたりできます。PNG、JPEG、WebP、対応する静止 AVIF をブラウザーで処理します。"
    },
    "ko": {
      "title": "이미지 크기 조절 및 자르기",
      "summary": "브라우저에서 이미지 자르기와 일괄 크기 조절을 합니다.",
      "description": "이미지를 자르거나 너비, 높이, 긴 변, 배율을 기준으로 일괄 크기를 조절하세요. 업로드 없이 PNG, JPEG, WebP 또는 ZIP으로 저장할 수 있습니다."
    },
    "es": {
      "title": "Recortar y redimensionar imágenes",
      "summary": "Recorta, cambia el tamaño de una imagen o redimensiona varias a la vez.",
      "description": "Recorta una imagen o redimensiona varias por ancho, alto, lado más largo o porcentaje. Descarga PNG, JPEG, WebP o un ZIP sin enviar archivos a un servidor."
    },
    "pt-BR": {
      "title": "Redimensionar e recortar imagens",
      "summary": "Recorte e redimensione imagens no navegador, inclusive em lote.",
      "description": "Recorte uma imagem ou redimensione várias por largura, altura, lado maior ou porcentagem. Baixe PNG, JPEG, WebP ou ZIP sem enviar arquivos."
    },
    "de": {
      "title": "Bilder zuschneiden und skalieren",
      "summary": "Bilder im Browser zuschneiden oder einzeln und stapelweise skalieren.",
      "description": "Einzelne Bilder zuschneiden oder im Stapel nach Breite, Höhe, längster Seite oder Prozent skalieren. PNG, JPEG, WebP oder ZIP herunterladen."
    },
    "fr": {
      "title": "Recadrage et redimensionnement d’images",
      "summary": "Recadrez et redimensionnez vos images.",
      "description": "Redimensionnez vos images par lot ou recadrez-les avec des proportions précises. Prévisualisez le résultat et enregistrez les fichiers dans le navigateur."
    },
    "it": {
      "title": "Ridimensiona e ritaglia immagini",
      "summary": "Crop, resizzare o batch resizzare le immagini localmente nel browser.",
      "description": "Raggiustare le immagini singole o ridimensionare il lotto per larghezza, altezza, bordo più lungo o percentuale. Scarica PNG, JPEG, WebP o ZIP senza caricare."
    },
    "nl": {
      "title": "Afbeeldingen schalen en bijsnijden",
      "summary": "Beelden in je browser localiseren, vergrooten of batchvergrooten.",
      "description": "Beweeg afzonderlijke afbeeldingen of vergroot de batch naar breedte, hoogte, langste rand of percentage. Download PNG, JPEG, WebP of ZIP zonder te uploaden."
    },
    "tr": {
      "title": "Görsel Boyutlandırma ve Kırpma",
      "summary": "Tarayıcınızdaki resimleri yerel olarak biçin, boyutlandırın veya seri boyutlandırın.",
      "description": "Bireysel görüntüleri biçin veya genişliğe, yüksekliğe, en uzun kenara veya yüzdesine göre seri boyutlarını değiştirin. Yüklemeden PNG, JPEG, WebP veya ZIP indirin."
    },
    "id": {
      "title": "Ubah Ukuran dan Pangkas Gambar",
      "summary": "Crop, resize atau batch resize gambar secara lokal di browser Anda.",
      "description": "Potong gambar individu atau ubah ukuran batch berdasarkan lebar, tinggi, tepi terpanjang atau persentase. Unduh PNG, JPEG, WebP atau ZIP tanpa mengunggah."
    },
    "ru": {
      "title": "Изменение размера и обрезка изображений",
      "summary": "Вырезать, изменить размер или групповать размеры изображений локально в браузере.",
      "description": "Вырезать отдельные изображения или изменить размеры партии по ширине, высоте, длиннейшему краю или проценту. Скачать PNG, JPEG, WebP или ZIP без загрузки."
    },
    "pl": {
      "title": "Zmiana rozmiaru i kadrowanie obrazów",
      "summary": "Wycięć, zmienić rozmiar lub zestawić rozmiar zdjęć lokalnie w przeglądarce.",
      "description": "Wycięcie indywidualnych obrazów lub rozmiar partii według szerokości, wysokości, najdłuższego krawędzi lub procenta. Pobierz PNG, JPEG, WebP lub ZIP bez przesyłania."
    }
  },
  "image-watermark": {
    "zh-Hant": {
      "title": "圖片浮水印",
      "summary": "本機批次新增文字或 Logo 浮水印，支援旋轉和平鋪。",
      "description": "在瀏覽器本機批次新增文字或 Logo 浮水印，調整旋轉、平鋪、位置與透明度。支援安全靜態 SVG 素材，匯出 PNG、JPEG、WebP 或受裝置與尺寸限制的 AVIF。"
    },
    "ja": {
      "title": "画像に透かしを追加",
      "summary": "画像に文字やロゴの透かしを追加し、まとめて保存します。",
      "description": "文字やロゴの透かしを画像にまとめて追加します。回転、繰り返し、位置、不透明度を調整し、PNG、JPEG、WebP、対応する AVIF で保存します。安全な静的 SVG のロゴに対応します。"
    },
    "ko": {
      "title": "이미지 워터마크",
      "summary": "텍스트와 로고 워터마크를 여러 이미지에 적용합니다.",
      "description": "텍스트나 로고를 이미지에 추가하고 회전, 불투명도, 반복 패턴을 조정하세요. 안전한 정적 SVG 로고를 지원합니다. PNG, JPEG, WebP 또는 기기와 크기 제한을 충족하는 AVIF로 내보낼 수 있습니다."
    },
    "es": {
      "title": "Marca de agua en imágenes",
      "summary": "Aplica marcas de agua de texto o logotipos, incluso en mosaico y por lotes.",
      "description": "Aplica marcas de agua de texto o logotipos, incluso en mosaico y por lotes."
    },
    "pt-BR": {
      "title": "Marca-d’água em imagens",
      "summary": "Adicione marca-d’água de texto ou logotipo em lote, com rotação e repetição.",
      "description": "Adicione marca-d’água com rotação, repetição e opacidade. Aceita logotipos SVG estáticos seguros e exporta PNG, JPEG, WebP e, conforme o dispositivo e as dimensões, AVIF."
    },
    "de": {
      "title": "Wasserzeichen für Bilder",
      "summary": "Text- oder Logo-Wasserzeichen mit Drehung, Kachelung und Deckkraft stapelweise hinzufügen.",
      "description": "Bilder im Browser mit Text- oder Logo-Wasserzeichen versehen. Mit Drehung, Kachelung, Deckkraft, sicheren statischen SVG-Logos und Ausgabe als PNG, JPEG, WebP oder AVIF, je nach Gerät und Bildgröße."
    },
    "fr": {
      "title": "Filigrane sur image",
      "summary": "Ajoutez un filigrane texte ou image.",
      "description": "Ajoutez du texte ou un logo en filigrane, ajustez sa taille, sa position et son opacité, puis traitez vos images par lot."
    },
    "it": {
      "title": "Filigrana per immagini",
      "summary": "Aggiungere segni d'acqua di testo o di logo localmente, con lavorazione a lotti, rotazione e tessitura.",
      "description": "Immagini di watermark locali con testo o loghi, rotazione, schemi a piastrelle e controlli di opacità. Supporta loghi statici sicuri SVG e uscite PNG, JPEG, WebP o limitate a dispositivo e dimensioni AVIF."
    },
    "nl": {
      "title": "Watermerk toevoegen",
      "summary": "Voeg tekst- of logo-watermerken lokaal toe, met batchverwerking, rotatie en tegels.",
      "description": "Watermerkbeelden met tekst of logo's, rotatie, tegelpatronen en opaciteitscontroles. Ondersteunt veilige statische logo's SVG en output PNG, JPEG, WebP of apparaat- en groottebeperkte output AVIF."
    },
    "tr": {
      "title": "Görsele Filigran Ekle",
      "summary": "Toplu işleme, dönüşüm ve kapaklama ile yerel olarak metin veya logo su işaretlerini ekleyin.",
      "description": "Yerel olarak metin veya logo, dönüm, kapaklı kalıplar ve açıklık kontrolü ile su işaretleri görüntüler. Güvenli statik SVG logolarını ve PNG, JPEG, WebP veya cihaz ve boyut sınırlı AVIF çıkışını destekler."
    },
    "id": {
      "title": "Tambahkan Tanda Air ke Gambar",
      "summary": "Tambahkan tanda air teks atau logo secara lokal, dengan pengolahan batch, rotasi dan ubin.",
      "description": "Gambar watermark secara lokal dengan teks atau logo, rotasi, pola ubin dan kontrol opacitas. Mendukung logo SVG statis yang aman dan output AVIF PNG, JPEG, WebP atau perangkat dan ukuran terbatas."
    },
    "ru": {
      "title": "Водяной знак на изображении",
      "summary": "Добавьте текстовые или логотиповые водные знаки локально, с партийной обработкой, вращением и плитками.",
      "description": "Изображения водных знаков локально с текстом или логотипами, вращением, плиточными шаблонами и контролями непрозрачности. Поддерживает безопасные статические SVG логотипы и PNG, JPEG, WebP или устройство- и размер-ограниченный AVIF выход."
    },
    "pl": {
      "title": "Znak wodny na obrazie",
      "summary": "Dodaj znaczki wodne tekstowe lub logo lokalnie, z przetwarzaniem partii, rotacją i płytkami.",
      "description": "Zdjęcia znaku wodnego lokalnie z tekstem lub logo, rotacją, wzórami płytek i kontrolą braku jasności. Wspiera bezpieczne logo statyczne SVG i wyjście PNG, JPEG, WebP lub ograniczone urządzenie i rozmiar AVIF."
    }
  },
  "images-to-pdf": {
    "zh-Hant": {
      "title": "圖片轉 PDF",
      "description": "按原圖比例產生多頁 PDF。",
      "summary": "按原圖比例產生多頁 PDF。"
    },
    "ja": {
      "title": "画像を PDF に変換",
      "description": "PNG と JPEG をまとめてひとつの PDF に変換します。プレビューを見ながら画像をドラッグして並べ替え、アップロードせずにブラウザーからダウンロードできます。",
      "summary": "PNG や JPEG を好きな順番に並べ、PDF に変換します。"
    },
    "ko": {
      "title": "이미지를 PDF로",
      "description": "원본 이미지 비율을 유지하며 여러 페이지로 된 PDF를 만듭니다.",
      "summary": "이미지 비율을 유지해 여러 장을 PDF로 만듭니다."
    },
    "es": {
      "title": "Imágenes a PDF",
      "description": "Crea un PDF de varias páginas respetando las proporciones de tus imágenes.",
      "summary": "Crea un PDF de varias páginas respetando las proporciones de tus imágenes."
    },
    "pt-BR": {
      "title": "Imagens para PDF",
      "description": "Crie um PDF de várias páginas com as proporções originais das imagens.",
      "summary": "Crie um PDF de várias páginas com as proporções originais das imagens."
    },
    "de": {
      "title": "Bilder in PDF umwandeln",
      "description": "Mehrseitige PDFs aus Bildern im ursprünglichen Seitenverhältnis erstellen.",
      "summary": "Mehrseitige PDFs aus Bildern im ursprünglichen Seitenverhältnis erstellen."
    },
    "fr": {
      "title": "Images vers PDF",
      "description": "Créez un PDF à partir de plusieurs images. Vérifiez leur ordre, ajustez la présentation des pages et téléchargez le document.",
      "summary": "Assemblez des images dans un PDF."
    },
    "it": {
      "title": "Immagini in PDF",
      "description": "Crea una pagina multi- PDF con proporzioni di immagine originali.",
      "summary": "Crea una pagina multi- PDF con proporzioni di immagine originali."
    },
    "nl": {
      "title": "Afbeeldingen naar pdf",
      "description": "Creëer een meerpagina PDF met originele afbeeldingsproporties.",
      "summary": "Creëer een meerpagina PDF met originele afbeeldingsproporties."
    },
    "tr": {
      "title": "Görselleri PDF’ye Dönüştür",
      "description": "Orijinal görüntü oranları ile çok sayfalık bir PDF oluşturun.",
      "summary": "Orijinal görüntü oranları ile çok sayfalık bir PDF oluşturun."
    },
    "id": {
      "title": "Ubah Gambar ke PDF",
      "description": "Buat PDF multi-halaman dengan proporsi gambar asli.",
      "summary": "Buat PDF multi-halaman dengan proporsi gambar asli."
    },
    "ru": {
      "title": "Изображения в PDF",
      "description": "Создать многостраничный PDF с оригинальными пропорциями изображения.",
      "summary": "Создать многостраничный PDF с оригинальными пропорциями изображения."
    },
    "pl": {
      "title": "Obrazy do PDF",
      "description": "Tworzenie wielostronnej PDF z oryginalnymi proporcjami obrazu.",
      "summary": "Tworzenie wielostronnej PDF z oryginalnymi proporcjami obrazu."
    }
  },
  "json-formatter": {
    "zh-Hant": {
      "title": "JSON 格式化",
      "description": "即時校驗、格式化和壓縮 JSON，支援語法診斷與樹形結構檢視。",
      "summary": "編輯並校驗 JSON，檢視格式化結果或瀏覽可摺疊的資料樹。"
    },
    "ja": {
      "title": "JSON 整形",
      "description": "JSON をブラウザー内で整形、圧縮、検証します。構文エラーの行と列を確認し、折りたたみ可能なツリーを閲覧できます。数値リテラル、キー順、重複キーを保持します。",
      "summary": "JSON を整形・圧縮し、構文エラーやデータ構造を確認します。"
    },
    "ko": {
      "title": "JSON 포매터",
      "description": "JSON을 검증하고 정렬하거나 압축합니다. 구문 오류와 트리 보기로 구조를 확인할 수 있습니다.",
      "summary": "JSON을 편집하며 오류와 접을 수 있는 트리 구조를 확인합니다."
    },
    "es": {
      "title": "Formateador de JSON",
      "description": "Edita JSON, revisa errores y explora su estructura en un árbol desplegable.",
      "summary": "Edita JSON, revisa errores y explora su estructura en un árbol desplegable."
    },
    "pt-BR": {
      "title": "Formatador de JSON",
      "description": "Valide, formate e minifique JSON, com diagnóstico de sintaxe e navegação em árvore.",
      "summary": "Edite JSON, localize erros e explore a estrutura em uma árvore recolhível."
    },
    "de": {
      "title": "JSON-Formatierer",
      "description": "JSON prüfen, formatieren, minifizieren und im Strukturbaum erkunden.",
      "summary": "JSON prüfen, formatieren, minifizieren und im Strukturbaum erkunden."
    },
    "fr": {
      "title": "Mise en forme JSON",
      "description": "Validez des données JSON, rendez-les plus lisibles ou minifiez-les, puis explorez la structure du document dans le navigateur.",
      "summary": "Formatez et inspectez des données JSON."
    },
    "it": {
      "title": "Formattazione JSON",
      "description": "Validare, formattare e minimizzare JSON con la diagnostica della sintassi e la navigazione sugli alberi.",
      "summary": "Editare JSON, ispezionare gli errori e esplorare la sua struttura in un albero pieghevole."
    },
    "nl": {
      "title": "JSON-formatter",
      "description": "Valideren, formateren en minificeren JSON met syntaxisdiagnostiek en tree browsing.",
      "summary": "Bewerk JSON, inspecteer fouten en onderzoek de structuur in een vouwbaar boom."
    },
    "tr": {
      "title": "JSON Biçimlendirici",
      "description": "Syntax teşhisleri ve ağaç tarama ile JSON'u onaylayın, biçimlendirin ve küçültün.",
      "summary": "JSON'u düzenle, hataları kontrol et ve katlanabilir bir ağaçta yapısını keşfet."
    },
    "id": {
      "title": "Pemformat JSON",
      "description": "Validasi, format dan minify JSON dengan diagnostik sintaksis dan browsing pohon.",
      "summary": "Mengedit JSON, memeriksa kesalahan dan menjelajahi strukturnya dalam pohon lipat."
    },
    "ru": {
      "title": "Форматирование JSON",
      "description": "Валидировать, форматировать и минифицировать JSON с помощью диагностики синтаксиса и просмотра деревьев.",
      "summary": "Редактировать JSON, проверять ошибки и исследовать его структуру в сгибаемом дереве."
    },
    "pl": {
      "title": "Formatowanie JSON",
      "description": "Uważanie, formatowanie i minifikacja JSON za pomocą diagnostyki syntax i przeglądania drzew.",
      "summary": "Edytuj JSON, sprawdź błędy i zbadaj jego strukturę w złożonym drzewie."
    }
  },
  "markdown-editor": {
    "zh-Hant": {
      "title": "Markdown 編輯器",
      "summary": "在統一工作區編輯、預覽並儲存 Markdown 文件。",
      "description": "編寫 Markdown，即時預覽排版，支援格式化編輯及 Markdown / HTML 匯出。"
    },
    "ja": {
      "title": "Markdown エディター",
      "summary": "Markdown を編集し、プレビューを確認しながら保存します。",
      "description": "構文ハイライト、書式設定、GFM の表、数式、スクロール同期を使って Markdown を編集します。ファイルを読み込み、Markdown または HTML に保存できます。"
    },
    "ko": {
      "title": "Markdown 편집기",
      "summary": "한 작업 공간에서 Markdown을 편집하고 미리 보며 저장합니다.",
      "description": "실시간 미리보기와 서식 도구로 Markdown을 작성하고 Markdown 또는 HTML로 저장합니다."
    },
    "es": {
      "title": "Editor de Markdown",
      "summary": "Edita, previsualiza y guarda documentos Markdown en un mismo espacio.",
      "description": "Edita, previsualiza y guarda documentos Markdown en un mismo espacio."
    },
    "pt-BR": {
      "title": "Editor Markdown",
      "summary": "Edite, visualize e salve documentos Markdown em uma só área de trabalho.",
      "description": "Escreva Markdown com prévia em tempo real, ferramentas de formatação e exportação em Markdown ou HTML."
    },
    "de": {
      "title": "Markdown-Editor",
      "summary": "Markdown in einem Arbeitsbereich schreiben, in der Vorschau ansehen und speichern.",
      "description": "Markdown mit Live-Vorschau und Formatierungswerkzeugen schreiben und als Markdown oder HTML speichern."
    },
    "fr": {
      "title": "Éditeur Markdown",
      "summary": "Rédigez et prévisualisez du Markdown.",
      "description": "Rédigez du Markdown, vérifiez le rendu en direct et exportez le résultat au format HTML."
    },
    "it": {
      "title": "Editor Markdown",
      "summary": "Editare, visualizzare e salvare Markdown documenti in uno spazio di lavoro unificato.",
      "description": "Scrivere Markdown con preview dal vivo, strumenti di formattazione e Markdown o esportare HTML."
    },
    "nl": {
      "title": "Markdown-editor",
      "summary": "Bewerken, voorzichtig maken en opslaan van documenten Markdown in een verenigde workspace.",
      "description": "Schrijf Markdown met live preview, formateringstools en Markdown of HTML-export."
    },
    "tr": {
      "title": "Markdown Düzenleyici",
      "summary": "Markdown belgelerini tek bir çalışma alanında düzenle, önizle ve kaydet.",
      "description": "Canlı önizleme, biçimlendirme araçları ve Markdown veya HTML ihracatı ile Markdown yazın."
    },
    "id": {
      "title": "Editor Markdown",
      "summary": "Edit, pratinjau dan menyimpan dokumen Markdown di ruang kerja terpadu.",
      "description": "Tulis Markdown dengan pratinjau langsung, alat pemformatan dan Markdown atau ekspor HTML."
    },
    "ru": {
      "title": "Редактор Markdown",
      "summary": "Редактировать, просматривать и сохранять Markdown документы в едином рабочем пространстве.",
      "description": "Напишите Markdown с помощью просмотра в режиме реального времени, инструментов форматирования и Markdown или экспорта HTML."
    },
    "pl": {
      "title": "Edytor Markdown",
      "summary": "Edytowanie, przeglądanie i zapisywanie Markdown dokumentów w zjednoczonej przestrzeni roboczej.",
      "description": "Napisz Markdown za pomocą live preview, narzędzi formatowania i Markdown lub eksportu HTML."
    }
  },
  "palette-extractor": {
    "zh-Hant": {
      "title": "圖片取色與調色盤",
      "summary": "發現作品中的配色，編輯色卡並製作分享圖。",
      "description": "在瀏覽器本機提取圖片配色，手動取色、編輯色卡、複製色值，下載色卡或圖片與色帶組合的 PNG 分享圖。"
    },
    "ja": {
      "title": "画像からカラーパレットを作成",
      "summary": "画像から色を取り出し、配色を編集してパレットを作成します。",
      "description": "画像から色を抽出し、色見本を選択・編集できます。HEX や RGB をコピーしたり、作品画像付きのパレットカードを PNG で作成したりできます。"
    },
    "ko": {
      "title": "색상 팔레트 추출기",
      "summary": "색상을 찾고 팔레트를 편집해 공유용 이미지를 만듭니다.",
      "description": "이미지에서 색상을 뽑고 견본을 편집해 색상 값을 복사하거나 팔레트 카드 및 색상 띠를 넣은 PNG로 저장하세요."
    },
    "es": {
      "title": "Extractor de paletas",
      "summary": "Extrae colores de una imagen, edita la paleta y crea una lámina para compartir.",
      "description": "Extrae colores de una imagen, edita la paleta y crea una lámina para compartir."
    },
    "pt-BR": {
      "title": "Extrator de paleta de cores",
      "summary": "Descubra cores, edite a paleta e crie uma imagem para compartilhar.",
      "description": "Extraia cores no navegador, escolha e edite amostras, copie valores e baixe cartões de paleta ou uma imagem PNG com faixa de cores."
    },
    "de": {
      "title": "Farbpalette aus Bildern",
      "summary": "Farben aus Bildern ermitteln, bearbeiten und als Palettenkarte teilen.",
      "description": "Bildfarben lokal extrahieren, Farbfelder bearbeiten, Farbwerte kopieren und Palettenkarten oder PNG-Bilder mit Farbleiste erstellen."
    },
    "fr": {
      "title": "Extraction de palettes",
      "summary": "Prélevez les couleurs d’une image.",
      "description": "Repérez les couleurs dominantes d’une image et prélevez des couleurs précises pour composer une palette."
    },
    "it": {
      "title": "Estrazione palette",
      "summary": "Scopri i colori, modifica la tua palette e crea un'opera di arte condivisibile.",
      "description": "Estratti i colori dell'immagine localmente, scegli e modifica gli esemplari, copia i valori dei colori e scarica le schede di palette o PNG opere d'arte con una striscia a colori."
    },
    "nl": {
      "title": "Kleurenpalet extraheren",
      "summary": "Ontdek kleuren, bewerk je palet en maak een deelbaar kunstwerk.",
      "description": "Maak plaatselijk afbeeldingskleuren af, kies en bewerk exemplaren, kopieer kleurwaarden en download paletkaarten of PNG kunstwerken met een kleurstripe."
    },
    "tr": {
      "title": "Renk Paleti Çıkarıcı",
      "summary": "Renkleri keşfet, paletini düzenle ve paylaşılabilir bir eser oluştur.",
      "description": "Resim renkleri yerel olarak çıkarın, numuneyi seçin ve düzenleyin, renk değerlerini kopyalayın ve renk çizgisine sahip palet kartları veya PNG sanat eserlerini indirin."
    },
    "id": {
      "title": "Ekstraktor Palet Warna",
      "summary": "Temukan warna, edit palet Anda dan membuat karya seni yang dapat dibagikan.",
      "description": "Ekstrak warna gambar secara lokal, pilih dan edit swatches, salin nilai warna, dan unduh kartu palet atau karya seni PNG dengan strip warna."
    },
    "ru": {
      "title": "Извлечение палитры",
      "summary": "Откройте цвета, редактируйте свою палитру и создавайте совместные произведения искусства.",
      "description": "Извлечь цвета изображения локально, выбрать и редактировать пробелы, скопировать цветные значения и загрузить карты палитра или PNG художественное произведение с цветной полосой."
    },
    "pl": {
      "title": "Wyodrębnianie palety",
      "summary": "Odkryj kolory, edytuj paletę i tworz dzieło artystyczne.",
      "description": "Wyciągnij lokalnie kolory obrazu, wybierz i edytuj próbki, skopiowaj wartości kolorów i pobierz karty palety lub PNG utwory z paską kolorową."
    }
  },
  "pdf-merge": {
    "zh-Hant": {
      "title": "PDF 合併",
      "description": "在瀏覽器本機按自定順序合併多個 PDF，無需上傳。",
      "summary": "在瀏覽器本機按自定順序合併多個 PDF，無需上傳。"
    },
    "ja": {
      "title": "PDF 結合",
      "description": "複数の PDF を無料で結合し、好きな順番に並べてダウンロードできます。ファイルをアップロードせず、ブラウザー内で処理します。",
      "summary": "複数の PDF の順番を調整し、ひとつのファイルにまとめます。"
    },
    "ko": {
      "title": "PDF 합치기",
      "description": "파일을 업로드하지 않고 브라우저에서 PDF 순서를 정해 합칩니다.",
      "summary": "PDF 파일 순서를 정하고 한 문서로 합칩니다."
    },
    "es": {
      "title": "Unir PDF",
      "description": "Ordena y combina documentos PDF en el navegador, sin subirlos a un servidor.",
      "summary": "Ordena y combina documentos PDF en el navegador, sin subirlos a un servidor."
    },
    "pt-BR": {
      "title": "Juntar PDFs",
      "description": "Reordene e junte PDFs no navegador, sem enviar arquivos.",
      "summary": "Reordene e junte PDFs no navegador, sem enviar arquivos."
    },
    "de": {
      "title": "PDF zusammenführen",
      "description": "PDF-Dateien lokal im Browser sortieren und zu einer Datei zusammenführen.",
      "summary": "PDF-Dateien lokal im Browser sortieren und zu einer Datei zusammenführen."
    },
    "fr": {
      "title": "Fusion de PDF",
      "description": "Combinez plusieurs PDF, réorganisez les fichiers et téléchargez le PDF fusionné. Le traitement s’effectue dans le navigateur.",
      "summary": "Fusionnez plusieurs fichiers PDF."
    },
    "it": {
      "title": "Unione PDF",
      "description": "Unisci gratis più file PDF, disponili nell’ordine che preferisci e scarica il risultato. I file vengono elaborati nel browser, senza essere caricati su un server.",
      "summary": "Riordina e unisci i PDF nel browser."
    },
    "nl": {
      "title": "PDF’s samenvoegen",
      "description": "Voeg gratis meerdere PDF-bestanden samen in de gewenste volgorde. Verwerk en download je bestanden rechtstreeks in je browser, zonder uploads.",
      "summary": "Sorteer en combineer PDF-bestanden in je browser."
    },
    "tr": {
      "title": "PDF Birleştir",
      "description": "Birden fazla PDF dosyasını ücretsiz birleştirin, istediğiniz sıraya koyun ve sonucu indirin. Tüm işlemler dosya yüklemeden tarayıcınızda gerçekleşir.",
      "summary": "PDF dosyalarını tarayıcınızda sıralayın ve birleştirin."
    },
    "id": {
      "title": "Gabungkan PDF",
      "description": "Gabungkan beberapa berkas PDF secara gratis, atur urutannya, lalu unduh hasilnya. Pemrosesan berlangsung secara lokal di browser, tanpa mengunggah berkas ke server.",
      "summary": "Urutkan dan gabungkan berkas PDF di browser."
    },
    "ru": {
      "title": "Объединение PDF",
      "description": "Объедините несколько PDF бесплатно, расположите их в нужном порядке и скачайте результат. Файлы обрабатываются в браузере без отправки на сервер.",
      "summary": "Упорядочивайте и объединяйте PDF прямо в браузере."
    },
    "pl": {
      "title": "Scalanie PDF",
      "description": "Połącz bezpłatnie pliki PDF w wybranej kolejności i pobierz wynik. Przeglądarka przetwarza pliki lokalnie, bez przesyłania ich na serwer.",
      "summary": "Uporządkuj i scal pliki PDF w przeglądarce."
    }
  },
  "pdf-split": {
    "zh-Hant": {
      "title": "PDF 分割",
      "description": "本機預覽選頁，提取 PDF 或將選取的頁面逐頁打包 ZIP。",
      "summary": "本機預覽選頁，提取 PDF 或將選取的頁面逐頁打包 ZIP。"
    },
    "ja": {
      "title": "PDF 分割",
      "description": "PDF をプレビューし、画面上でページを選ぶかページ範囲を入力して抽出します。ひとつの PDF、またはページごとの PDF をまとめた ZIP をダウンロードできます。",
      "summary": "PDF をプレビューして、必要なページだけ取り出します。"
    },
    "ko": {
      "title": "PDF 분할",
      "description": "페이지를 미리 보고 선택한 내용을 한 PDF 또는 페이지별 ZIP으로 저장합니다.",
      "summary": "PDF 페이지를 선택하고 추출합니다."
    },
    "es": {
      "title": "Dividir PDF",
      "description": "Elige las páginas de un PDF y extráelas en un documento o en un ZIP con un PDF por página.",
      "summary": "Elige las páginas de un PDF y extráelas en un documento o en un ZIP con un PDF por página."
    },
    "pt-BR": {
      "title": "Dividir PDF",
      "description": "Veja e selecione páginas no navegador para baixar um PDF único ou um ZIP com arquivos individuais.",
      "summary": "Visualize e extraia páginas de um PDF ou baixe um ZIP por página."
    },
    "de": {
      "title": "PDF teilen",
      "description": "PDF-Seiten in der Vorschau auswählen und als PDF oder einzelne Dateien in einem ZIP speichern.",
      "summary": "PDF-Seiten in der Vorschau auswählen und als PDF oder einzelne Dateien in einem ZIP speichern."
    },
    "fr": {
      "title": "Extraction de pages PDF",
      "description": "Affichez les pages d’un PDF, choisissez celles à extraire et téléchargez le résultat directement dans le navigateur.",
      "summary": "Prévisualisez et extrayez des pages PDF."
    },
    "it": {
      "title": "Divisione PDF",
      "description": "Preview e selezionare le pagine localmente, quindi estrarre un PDF o un per pagina ZIP.",
      "summary": "Preview e selezionare le pagine localmente, quindi estrarre un PDF o un per pagina ZIP."
    },
    "nl": {
      "title": "Pdf splitsen",
      "description": "Preview en selecteer de pagina's lokaal, en haal dan een PDF of een per pagina ZIP uit.",
      "summary": "Preview en selecteer de pagina's lokaal, en haal dan een PDF of een per pagina ZIP uit."
    },
    "tr": {
      "title": "PDF Böl",
      "description": "Yerel olarak sayfaları önizleme ve seçin, sonra bir PDF veya bir sayfa başına ZIP çıkarın.",
      "summary": "Yerel olarak sayfaları önizleme ve seçin, sonra bir PDF veya bir sayfa başına ZIP çıkarın."
    },
    "id": {
      "title": "Pisahkan PDF",
      "description": "Pratinjau dan pilih halaman secara lokal, kemudian ekstrak PDF atau ZIP per halaman.",
      "summary": "Pratinjau dan pilih halaman secara lokal, kemudian ekstrak PDF atau ZIP per halaman."
    },
    "ru": {
      "title": "Разделение PDF",
      "description": "Просмотр и выбор страниц локально, затем извлечь PDF или ZIP на страницу.",
      "summary": "Просмотр и выбор страниц локально, затем извлечь PDF или ZIP на страницу."
    },
    "pl": {
      "title": "Dzielenie PDF",
      "description": "Przejrzyj i wybierz strony lokalnie, a następnie wyciągnij PDF lub ZIP na stronę.",
      "summary": "Przejrzyj i wybierz strony lokalnie, a następnie wyciągnij PDF lub ZIP na stronę."
    }
  },
  "qr-code-generator": {
    "zh-Hant": {
      "title": "QR Code 產生器",
      "description": "產生標準與創意 QR Code，自訂圖形、顏色、定點陣圖樣與背景，支援九種內容類型及多格式下載。",
      "summary": "建立與美化專屬 QR Code。"
    },
    "ja": {
      "title": "QR コード作成",
      "description": "URL、テキスト、Wi-Fi、連絡先などの QR コードを無料で作成できます。模様、位置検出パターン、グラデーション、背景を調整し、PNG、SVG、JPEG で出力します。",
      "summary": "標準またはデザイン付きの QR コードをブラウザーで作成します。"
    },
    "ko": {
      "title": "QR 코드 생성기",
      "description": "아홉 가지 콘텐츠를 표준 또는 디자인 QR 코드로 만들고 도형, 색상, 위치 탐지 패턴과 배경을 꾸밀 수 있습니다.",
      "summary": "나만의 QR 코드를 만들고 꾸밉니다."
    },
    "es": {
      "title": "Generador de códigos QR",
      "description": "Crea códigos QR estándar o artísticos y personaliza su diseño.",
      "summary": "Crea códigos QR estándar o artísticos y personaliza su diseño."
    },
    "pt-BR": {
      "title": "Gerador de código QR",
      "description": "Gere códigos QR padrão ou artísticos para nove tipos de conteúdo e personalize padrões, cores, marcadores e fundos.",
      "summary": "Crie e personalize códigos QR artísticos."
    },
    "de": {
      "title": "QR-Code-Generator",
      "description": "Standard- und Design-QR-Codes für neun Inhaltstypen erstellen. Formen, Farben, Positionsmuster und Hintergründe lassen sich individuell anpassen.",
      "summary": "Individuelle QR-Codes erstellen und gestalten."
    },
    "fr": {
      "title": "Générateur de QR codes",
      "description": "Créez des QR codes pour neuf types de contenu. Personnalisez les motifs, les repères, les dégradés et l’arrière-plan, puis exportez en PNG, SVG ou JPEG.",
      "summary": "Créez et personnalisez des QR codes."
    },
    "it": {
      "title": "Generatore di codici QR",
      "description": "Creare codici QR standard e artistici con schemi, colori, trovatori e sfondo personalizzabili su nove tipi di contenuti.",
      "summary": "Creare e personalizzare codici QR artistici."
    },
    "nl": {
      "title": "QR-codegenerator",
      "description": "Creëer standaard en artistieke QR-codes met aanpasbare patronen, kleuren, zoekmachines en achtergronden in negen inhoudstypen.",
      "summary": "Creëren en aanpassen van artistieke QR-codes."
    },
    "tr": {
      "title": "QR Kod Oluşturucu",
      "description": "Dokuz içerik türü boyunca özelleştirilebilir desenler, renkler, bulucular ve arka planlar ile standart ve sanatsal QR kodları oluşturun.",
      "summary": "Sanatsal QR kodları oluşturun ve özelleştirin."
    },
    "id": {
      "title": "Generator Kode QR",
      "description": "Buat kode QR standar dan artistik dengan pola, warna, finder dan latar belakang yang dapat disesuaikan di sembilan jenis konten.",
      "summary": "Membuat dan menyesuaikan kode artistik QR."
    },
    "ru": {
      "title": "Генератор QR-кодов",
      "description": "Создавайте стандартные и художественные QR-коды для девяти типов содержимого и настраивайте узоры, цвета, позиционные метки и фон.",
      "summary": "Создавайте и оформляйте художественные QR-коды."
    },
    "pl": {
      "title": "Generator kodów QR",
      "description": "Twórz standardowe i artystyczne kody QR dla dziewięciu typów treści. Zmieniaj wzory, kolory, znaczniki pozycjonujące i tło.",
      "summary": "Twórz i dostosowuj artystyczne kody QR."
    }
  },
  "regex-tester": {
    "zh-Hant": {
      "title": "正規表示式測試器",
      "summary": "線上測試正規表示式，比對、替換與提取文字。",
      "description": "即時測試正規表示式，查詢、替換和提取文字，檢視比對結果與表示式解釋。"
    },
    "ja": {
      "title": "正規表現テスター",
      "summary": "JavaScript の正規表現を試し、マッチや置換の結果を確認します。",
      "description": "JavaScript の正規表現をリアルタイムでテストします。キャプチャグループの確認、置換のプレビュー、文字列の抽出、テストケース、構文の解説に対応し、アップロードは不要です。"
    },
    "ko": {
      "title": "정규 표현식 테스터",
      "summary": "정규 표현식으로 일치 부분을 찾아 치환하거나 추출합니다.",
      "description": "실시간 일치 결과, 텍스트 치환 및 추출, 패턴 설명으로 정규 표현식을 테스트합니다."
    },
    "es": {
      "title": "Probador de expresiones regulares",
      "summary": "Prueba expresiones regulares, busca coincidencias, reemplaza y extrae texto.",
      "description": "Prueba expresiones regulares, busca coincidencias, reemplaza y extrae texto."
    },
    "pt-BR": {
      "title": "Testador de regex",
      "summary": "Teste expressões regulares, busque correspondências, substitua e extraia texto.",
      "description": "Teste expressões regulares com busca em tempo real, substituição, extração e explicações de sintaxe."
    },
    "de": {
      "title": "Regex-Tester",
      "summary": "Reguläre Ausdrücke testen, Treffer finden und Text ersetzen oder extrahieren.",
      "description": "Reguläre Ausdrücke mit Live-Suche, Textersetzung, Extraktion und Erläuterungen zu Mustern testen."
    },
    "fr": {
      "title": "Testeur d’expressions régulières",
      "summary": "Testez des expressions régulières sur votre texte.",
      "description": "Testez un motif sur votre texte, inspectez les correspondances et leurs groupes, puis essayez les fonctions de remplacement ou d’extraction."
    },
    "it": {
      "title": "Tester per espressioni regolari",
      "summary": "Provare le espressioni regolari, trovare le corrispondenze, sostituire e estrarre il testo.",
      "description": "Prova le espressioni regolari con l'adattamento dal vivo, la sostituzione del testo, l'estrazione e le spiegazioni dei modelli."
    },
    "nl": {
      "title": "Regex-tester",
      "summary": "Test regelmatige uitdrukkingen, vind overeenkomsten, vervang en extracteer tekst.",
      "description": "Test regelmatige uitdrukkingen met live matching, tekstvervanging, extractie en patroonverklaringen."
    },
    "tr": {
      "title": "Düzenli İfade Test Aracı",
      "summary": "Düzenli ifadeleri test edin, eşleşmeleri bulun, metni değiştirin ve çıkartın.",
      "description": "Düzenli ifadeleri canlı eşleştirme, metin değiştirme, çıkarma ve desen açıklamaları ile test edin."
    },
    "id": {
      "title": "Penguji Ekspresi Reguler",
      "summary": "Uji ekspresi reguler, cari pertandingan, ganti dan ambil teks.",
      "description": "Uji ekspresi reguler dengan pencocokan langsung, penggantian teks, ekstraksi dan penjelasan pola."
    },
    "ru": {
      "title": "Тестер регулярных выражений",
      "summary": "Испытать регулярные выражения, найти совпадения, заменить и извлечь текст.",
      "description": "Испытать регулярные выражения с помощью прямого совпадения, замены текста, извлечения и объяснений шаблонов."
    },
    "pl": {
      "title": "Tester wyrażeń regularnych",
      "summary": "Sprawdź regularne wyrażenia, znajdź dopasowania, zastępuj i wyciągnij tekst.",
      "description": "Sprawdź regularne wyrażenia za pomocą live matching, wymiany tekstu, ekstrakcji i wyjaśnień wzorów."
    }
  },
  "subtitle-tools": {
    "zh-Hant": {
      "title": "字幕工具",
      "description": "視覺化轉換 SRT 與 WebVTT，支援字幕預覽、時間調整和編輯。",
      "summary": "匯入字幕並逐條檢視，轉換格式或調整時間後下載。"
    },
    "ja": {
      "title": "字幕ツール",
      "description": "SRT と WebVTT をブラウザーで変換します。字幕ごとのプレビューやテキスト・時刻の編集、全体のタイミング調整、変換後のファイルの保存に対応します。",
      "summary": "SRT・WebVTT の相互変換と字幕の表示時間を調整します。"
    },
    "ko": {
      "title": "자막 도구",
      "description": "SRT와 WebVTT를 변환하면서 자막 구간을 미리 보고 시간을 조정합니다.",
      "summary": "브라우저에서 자막을 편집, 미리보기 및 변환합니다."
    },
    "es": {
      "title": "Herramientas de subtítulos",
      "description": "Previsualiza, ajusta y convierte subtítulos en el navegador.",
      "summary": "Previsualiza, ajusta y convierte subtítulos en el navegador."
    },
    "pt-BR": {
      "title": "Ferramentas de legendas",
      "description": "Converta SRT e WebVTT com prévia dos blocos de legenda e ajuste de tempos.",
      "summary": "Confira, edite e converta legendas no navegador."
    },
    "de": {
      "title": "Untertitel-Tools",
      "description": "SRT und WebVTT mit Vorschau und einstellbaren Zeitmarken konvertieren.",
      "summary": "Untertitel in der Vorschau prüfen, bearbeiten und lokal konvertieren."
    },
    "fr": {
      "title": "Convertisseur de sous-titres",
      "description": "Vérifiez et convertissez des sous-titres entre SRT et WebVTT directement dans le navigateur.",
      "summary": "Convertissez des sous-titres entre SRT et VTT."
    },
    "it": {
      "title": "Strumenti per sottotitoli",
      "description": "Convertire SRT e WebVTT con preview visivi e aggiustamenti del tempo.",
      "summary": "Visualizzare, modificare e convertire i sottotitoli localmente nel browser."
    },
    "nl": {
      "title": "Ondertitelingstools",
      "description": "Convert SRT en WebVTT met visuele signalvoorziening en timing-aanpassingen.",
      "summary": "Preview, bewerken en omzetten van ondertitels lokaal in je browser."
    },
    "tr": {
      "title": "Altyazı Araçları",
      "description": "SRT ve WebVTT'yi görsel işaret ön görünümleri ve zaman ayarları ile dönüştürün.",
      "summary": "Alt başlıkları tarayıcınızda yerel olarak görüntüleyin, düzenleyin ve dönüştürün."
    },
    "id": {
      "title": "Alat Subtitle",
      "description": "Konversi SRT dan WebVTT dengan pratinjau sinyal visual dan penyesuaian waktu.",
      "summary": "Pratinjau, sunting dan mengkonversi subtitle secara lokal di browser Anda."
    },
    "ru": {
      "title": "Работа с субтитрами",
      "description": "Преобразовать SRT и WebVTT с визуальными предварительными показателями и корректировками времени.",
      "summary": "Просмотр, редактирование и преобразование субтитров локально в браузере."
    },
    "pl": {
      "title": "Narzędzia do napisów",
      "description": "Konwersja SRT i WebVTT z wizualnymi przewidywaniami wskazówek i korektami czasu.",
      "summary": "Poprzedzać, edytować i konwertować podtytuły lokalnie w przeglądarce."
    }
  },
  "svg-converter": {
    "zh-Hant": {
      "title": "SVG 轉換",
      "summary": "在 SVG 與常見圖片格式之間自由轉換。",
      "description": "轉換 SVG 與點陣圖，支援高畫質點陣化、向量化、ICO 圖示產生及圖片封裝。"
    },
    "ja": {
      "title": "SVG 変換",
      "summary": "SVG を画像に変換し、ラスター画像をベクター化します。",
      "description": "SVG を PNG、JPEG、WebP、AVIF、ICO に変換します。ラスター画像のベクター化、ドット絵に適した変換、SVG への画像埋め込みに対応し、ブラウザー内で処理します。"
    },
    "ko": {
      "title": "SVG 변환기",
      "summary": "SVG와 일반 이미지 형식 사이를 변환합니다.",
      "description": "고해상도 래스터화와 벡터화, ICO 만들기, 이미지 삽입을 지원합니다."
    },
    "es": {
      "title": "Conversor SVG",
      "summary": "Convierte entre SVG y los formatos de imagen más habituales.",
      "description": "Convierte entre SVG y los formatos de imagen más habituales."
    },
    "pt-BR": {
      "title": "Conversor de SVG",
      "summary": "Converta entre SVG e formatos comuns de imagem.",
      "description": "Converta SVG e imagens raster com rasterização em alta resolução, vetorização, geração de ICO e incorporação de imagens."
    },
    "de": {
      "title": "SVG-Konverter",
      "summary": "Zwischen SVG und gängigen Bildformaten konvertieren.",
      "description": "SVG und Rastergrafiken mit hochauflösender Rasterung, Vektorisierung, ICO-Ausgabe und Bildeinbettung umwandeln."
    },
    "fr": {
      "title": "Convertisseur SVG",
      "summary": "Convertissez des SVG et vectorisez des images.",
      "description": "Convertissez un fichier SVG en image matricielle ou vectorisez une image dans le navigateur. Ajustez les paramètres et prévisualisez le résultat avant le téléchargement."
    },
    "it": {
      "title": "Convertitore SVG",
      "summary": "Convertire tra SVG e formati di immagini comuni.",
      "description": "Convertire tra SVG e immagini raster con rasterizzazione ad alta risoluzione, vettorizzazione, generazione ICO e inserimento di immagini."
    },
    "nl": {
      "title": "SVG-converter",
      "summary": "Omzetten tussen SVG en gemeenschappelijke beeldformaten.",
      "description": "Converteer tussen SVG en raster afbeeldingen met hoge resolutie rasterisering, vectorisering, ICO-generatie en beeldintegratie."
    },
    "tr": {
      "title": "SVG Dönüştürücü",
      "summary": "SVG ile ortak görüntü biçimleri arasında dönüştürülür.",
      "description": "SVG ve raster görüntüler arasında yüksek çözünürlüklü rasterizasyon, vektörleştirme, ICO üretimi ve görüntü gömülmesi ile dönüştürün."
    },
    "id": {
      "title": "Konverter SVG",
      "summary": "Konversi antara SVG dan format gambar umum.",
      "description": "Konversi antara SVG dan gambar raster dengan rasterisasi resolusi tinggi, vektorisasi, generasi ICO dan embedding gambar."
    },
    "ru": {
      "title": "Конвертер SVG",
      "summary": "Конвертировать между SVG и обычными форматами изображений.",
      "description": "Конвертировать между SVG и растер-изображения с высоким разрешением растерризации, векторизации, ICO генерации и внедрения изображений."
    },
    "pl": {
      "title": "Konwerter SVG",
      "summary": "Konwersja między SVG a powszechnymi formatami obrazu.",
      "description": "Konwersja pomiędzy zdjęciami SVG a rasterami z wysokiej rozdzielczości rasteryzacji, vektoryzacji, generowaniem ICO i wbudowaniem obrazu."
    }
  },
  "text-cleaner": {
    "zh-Hant": {
      "title": "文字清理",
      "description": "即時清理文字空白、空行與換行符，支援快速和進階模式。",
      "summary": "貼上文字即時清理，保留縮排並支援 LF/CRLF。"
    },
    "ja": {
      "title": "テキスト整形",
      "description": "行末の空白や空行、改行コードを整理します。インデントを保持したまま変更内容を確認し、LF または CRLF の TXT ファイルとして保存できます。",
      "summary": "行末の空白や空行を整理し、改行コードを統一します。"
    },
    "ko": {
      "title": "텍스트 정리",
      "description": "공백, 빈 줄과 줄바꿈을 정리한 결과를 실시간으로 미리 봅니다.",
      "summary": "텍스트를 정리하고 LF 또는 CRLF로 내보냅니다."
    },
    "es": {
      "title": "Limpiador de texto",
      "description": "Pega texto, revisa los cambios y elige entre saltos de línea LF y CRLF.",
      "summary": "Pega texto, revisa los cambios y elige entre saltos de línea LF y CRLF."
    },
    "pt-BR": {
      "title": "Limpar texto",
      "description": "Limpe espaços, linhas em branco e quebras de linha com prévia em tempo real.",
      "summary": "Cole o texto, veja a limpeza em tempo real e escolha entre LF e CRLF."
    },
    "de": {
      "title": "Text bereinigen",
      "description": "Leerzeichen, leere Zeilen und Zeilenenden mit Vorschau bereinigen.",
      "summary": "Leerzeichen, leere Zeilen und Zeilenenden mit Vorschau bereinigen."
    },
    "fr": {
      "title": "Nettoyage de texte",
      "description": "Nettoyez les espaces, les lignes vides et les fins de ligne. Prévisualisez les modifications avant de copier ou de télécharger le texte.",
      "summary": "Nettoyez et harmonisez le format d’un texte."
    },
    "it": {
      "title": "Pulizia del testo",
      "description": "Spazio bianco pulito, linee vuote e fine linee con anteprima dal vivo.",
      "summary": "Collare il testo, prevedere la pulizia e scegliere l'uscita LF o CRLF."
    },
    "nl": {
      "title": "Tekst opschonen",
      "description": "Schoon witte ruimte, lege lijnen en lijn eindingen met live previews.",
      "summary": "Pas tekst in, maak een voorproefreiniging en kies LF- of CRLF -uitgang."
    },
    "tr": {
      "title": "Metin Temizleyici",
      "description": "Temiz beyaz alan, boş çizgiler ve canlı önizleme ile çizgi sonları.",
      "summary": "Metni yapıştır, ön görüntü temizleme ve LF veya CRLF çıkışı seçin."
    },
    "id": {
      "title": "Pembersih Teks",
      "description": "Ruang putih bersih, garis kosong dan akhir baris dengan pratinjau langsung.",
      "summary": "Tempelkan teks, perhatikan pembersihan dan pilih output LF atau CRLF."
    },
    "ru": {
      "title": "Очистка текста",
      "description": "Чистое белое пространство, пустые линии и концы с прямыми просмотрами.",
      "summary": "Вставить текст, просмотреть очистку и выбрать выход LF или CRLF."
    },
    "pl": {
      "title": "Czyszczenie tekstu",
      "description": "Czyste białe przestrzenie, puste linie i zakończenia linii z przedprzedziałami.",
      "summary": "Wklej tekst, wyprzedzaj czyszczenie i wybierz wyjście LF lub CRLF."
    }
  },
  "text-diff": {
    "zh-Hant": {
      "title": "文字比對",
      "description": "即時逐行對比文字，檢視新增、刪除和對應行號。",
      "summary": "雙欄編輯並檢視文字差異，支援篩選變化與匯出報告。"
    },
    "ja": {
      "title": "テキスト差分比較",
      "description": "2 つのテキストを並べ、追加・削除・変更なしの行を確認できます。行番号の表示や行末の空白を無視する設定、差分レポートの TXT 保存に対応します。",
      "summary": "2 つのテキストを並べて、行ごとの差分を確認します。"
    },
    "ko": {
      "title": "텍스트 비교",
      "description": "텍스트를 줄 단위로 비교하고 추가, 삭제와 줄 번호를 실시간으로 확인합니다.",
      "summary": "두 텍스트의 변경 내용을 보고 비교 보고서를 저장합니다."
    },
    "es": {
      "title": "Comparador de textos",
      "description": "Edita ambas versiones, revisa las diferencias y exporta un informe legible.",
      "summary": "Edita ambas versiones, revisa las diferencias y exporta un informe legible."
    },
    "pt-BR": {
      "title": "Comparar textos",
      "description": "Compare textos linha por linha, com inclusões, exclusões e numeração atualizadas em tempo real.",
      "summary": "Edite as duas versões, veja as mudanças e exporte um relatório de diferenças."
    },
    "de": {
      "title": "Texte vergleichen",
      "description": "Texte Zeile für Zeile vergleichen und Ergänzungen, Löschungen und Zeilennummern erkennen.",
      "summary": "Zwei Texte Zeile für Zeile prüfen und die Unterschiede als Bericht speichern."
    },
    "fr": {
      "title": "Comparaison de textes",
      "description": "Collez deux textes et repérez les lignes ajoutées, supprimées ou modifiées dans un aperçu comparatif.",
      "summary": "Comparez deux textes ligne par ligne."
    },
    "it": {
      "title": "Confronto di testi",
      "description": "Confronta la riga di testo con le aggiunte, le cancellazioni e i numeri di riga.",
      "summary": "Modificare entrambe le versioni, esaminare le modifiche ed esportare un rapporto di differenze leggibile."
    },
    "nl": {
      "title": "Tekst vergelijken",
      "description": "Vergelijk tekst lijn voor lijn met live toevoegingen, verwijderingen en lijnnummers.",
      "summary": "Beide versies bewerken, wijzigingen bekijken en een leesbaar diff-rapport exporteren."
    },
    "tr": {
      "title": "Metin Karşılaştırma",
      "description": "Metin satırını canlı eklemeler, silmeler ve satır numaralarıyla karşılaştırın.",
      "summary": "Her iki versiyonu de düzenleyin, değişiklikleri gözden geçirin ve okuyabilir bir farklılık raporunu ihraç edin."
    },
    "id": {
      "title": "Pembanding Teks",
      "description": "Bandingkan teks baris demi baris dengan penambahan langsung, penghapusan dan nomor baris.",
      "summary": "Mengedit kedua versi, meninjau perubahan dan mengekspor laporan perbedaan yang dapat dibaca."
    },
    "ru": {
      "title": "Сравнение текста",
      "description": "Сравните строку по строке с добавлением, удалением и номерами строки.",
      "summary": "Редактировать обе версии, пересмотреть изменения и экспортировать читаемый отчет о различиях."
    },
    "pl": {
      "title": "Porównanie tekstu",
      "description": "Porównuj tekst linii po linii z dodatkami, usunięciami i liczbami linii.",
      "summary": "Edytuj obie wersje, przeglądaj zmiany i wyeksportuj czytelny raport różnicy."
    }
  },
  "timestamp-converter": {
    "zh-Hant": {
      "title": "時間戳記轉換",
      "description": "雙向轉換 Unix 時間戳記與日期，支援秒、毫秒、ISO 8601 和時區顯示。",
      "summary": "輸入時間戳記或選擇日期，即時檢視 UTC、本機時間及其他格式。"
    },
    "ja": {
      "title": "タイムスタンプ変換",
      "description": "Unix タイムスタンプと日時を相互変換します。秒、ミリ秒、ISO 8601、UTC、ローカル時刻に対応し、日時の選択やタイムゾーン指定、結果のコピーができます。",
      "summary": "Unix タイムスタンプと日時を相互に変換します。"
    },
    "ko": {
      "title": "타임스탬프 변환기",
      "description": "밀리초 단위 정밀도와 시간대를 지원하는 유닉스 타임스탬프·날짜 변환기입니다.",
      "summary": "타임스탬프 또는 날짜를 입력해 유닉스, ISO, UTC와 현지 시간을 확인합니다."
    },
    "es": {
      "title": "Conversor de marcas de tiempo",
      "description": "Convierte entre marcas de tiempo Unix y fechas ISO, UTC o locales.",
      "summary": "Convierte entre marcas de tiempo Unix y fechas ISO, UTC o locales."
    },
    "pt-BR": {
      "title": "Conversor de timestamp",
      "description": "Converta timestamps Unix e datas, com precisão de milissegundos e suporte a fusos horários.",
      "summary": "Informe um timestamp ou data e confira o resultado em Unix, ISO, UTC e hora local."
    },
    "de": {
      "title": "Zeitstempel umrechnen",
      "description": "Unix-Zeitstempel und Kalenderdaten millisekundengenau mit Zeitzonen umrechnen.",
      "summary": "Zeitstempel und Datum millisekundengenau umrechnen und Zeitzonen berücksichtigen."
    },
    "fr": {
      "title": "Convertisseur d’horodatages",
      "description": "Convertissez des horodatages Unix et des dates. Choisissez l’unité ou le fuseau horaire et comparez les représentations de la même date.",
      "summary": "Convertissez des dates et des horodatages Unix."
    },
    "it": {
      "title": "Convertitore di timestamp",
      "description": "Convertire timestamps e date Unix con precisione milliseconda e supporto per i fuso orario.",
      "summary": "Inserisci un timestamp o una data per visualizzare i risultati di Unix, ISO, UTC e tempo locale."
    },
    "nl": {
      "title": "Tijdstempelconverter",
      "description": "Unix tijdstempels en data omzetten met milliseconde precisie en ondersteuning van tijdzones.",
      "summary": "Voer in: een tijdstempel of datum om Unix, ISO, UTC en lokale tijd resultaten te bekijken."
    },
    "tr": {
      "title": "Zaman Damgası Dönüştürücü",
      "description": "Milisaniye hassasiyeti ve zaman bölümü desteği ile Unix zaman damgaları ve tarihleri dönüştürün.",
      "summary": "Unix, ISO, UTC ve yerel zaman sonuçlarını görüntülemek için bir zaman damgasını veya tarihini girin."
    },
    "id": {
      "title": "Konverter Stempel Waktu",
      "description": "Mengubah timestamp dan tanggal Unix dengan presisi millisecond dan dukungan zona waktu.",
      "summary": "Masukkan timestamp atau tanggal untuk melihat hasil Unix, ISO, UTC dan waktu lokal."
    },
    "ru": {
      "title": "Конвертер меток времени",
      "description": "Конвертировать часовые марки и даты в Unix с помощью миллисекундной точности и поддержки часовых поясов.",
      "summary": "Введите часовую печать или дату для просмотра результатов Unix, ISO, UTC и местного времени."
    },
    "pl": {
      "title": "Konwerter znaczników czasu",
      "description": "Konwertuj znaki czasu i daty Unix z precyzją millisekund i obsługą strefy czasowej.",
      "summary": "Wprowadź znacznik czasu lub datę, aby wyświetlić wyniki Unix, ISO, UTC i lokalnego czasu."
    }
  },
  "url-base64": {
    "zh-Hant": {
      "title": "URL 與 Base64 編解碼",
      "description": "即時進行 URL 和 Base64 文字編解碼，支援 UTF-8、Base64URL 與進階編碼規則。",
      "summary": "選擇編碼方式和方向，即時轉換文字並複製或下載。"
    },
    "ja": {
      "title": "URL・Base64 エンコード／デコード",
      "description": "URL の文字列や UTF-8 の Base64 をブラウザーでエンコード・デコードします。URL 構成要素、フォーム値、Base64URL、パディング設定、TXT 保存に対応します。",
      "summary": "URL や UTF-8 テキストをエンコード・デコードします。"
    },
    "ko": {
      "title": "URL 및 Base64",
      "description": "URL 및 Base64 텍스트를 UTF-8 및 고급 옵션으로 인코딩하거나 디코딩합니다.",
      "summary": "텍스트를 실시간으로 변환하고 복사하거나 저장합니다."
    },
    "es": {
      "title": "Codificador URL y Base64",
      "description": "Codifica y decodifica texto al instante. Copia o descarga el resultado.",
      "summary": "Codifica y decodifica texto al instante. Copia o descarga el resultado."
    },
    "pt-BR": {
      "title": "URL e Base64",
      "description": "Codifique e decodifique URL e Base64 em UTF-8, com opções avançadas.",
      "summary": "Alterne o tipo e a direção da conversão e copie ou baixe o resultado."
    },
    "de": {
      "title": "URL und Base64",
      "description": "URL- und Base64-Text mit UTF-8 und erweiterten Kodierungsoptionen kodieren und dekodieren.",
      "summary": "URL und Base64 mit UTF-8 und erweiterten Einstellungen kodieren und dekodieren."
    },
    "fr": {
      "title": "Encodage URL et Base64",
      "description": "Encodez ou décodez du texte et des fichiers avec les modes URL et Base64 pris en charge. Le traitement se fait dans le navigateur.",
      "summary": "Encodez et décodez des données URL ou Base64."
    },
    "it": {
      "title": "URL e Base64",
      "description": "Encode e decodificare l'URL e il testo Base64 con UTF-8 e le opzioni avanzate di codec.",
      "summary": "Cambiare codec e indicazioni, convertire il testo in diretta e copiare o scaricare i risultati."
    },
    "nl": {
      "title": "URL en Base64",
      "description": "Codeer en decodeer URL en Base64 tekst met UTF-8 en geavanceerde codecopties.",
      "summary": "Verwissel codecs en instructies, zet tekst live om en kopieer of download de resultaten."
    },
    "tr": {
      "title": "URL ve Base64",
      "description": "URL ve Base64 metnini UTF-8 ve gelişmiş codec seçenekleri ile kodlama ve çözme.",
      "summary": "Kodekleri ve yönlendirmeleri değiştirin, metni canlı dönüştürün ve sonuçları kopyalayın veya indirin."
    },
    "id": {
      "title": "URL dan Base64",
      "description": "Encode dan dekode URL dan teks Base64 dengan UTF-8 dan opsi codec lanjutan.",
      "summary": "Mengganti kode dan petunjuk, mengkonversi teks langsung, dan menyalin atau mendownload hasil."
    },
    "ru": {
      "title": "URL и Base64",
      "description": "Энкодирование и декодирование URL и текста Base64 с UTF-8 и передовыми вариантами кодека.",
      "summary": "Сменяйте кодеки и указания, конвертируйте текст в прямом эфире и копируйте или скачивайте результаты."
    },
    "pl": {
      "title": "URL i Base64",
      "description": "Kodując i dekodując adres URL oraz tekst Base64 z opcjami kodeksowymi zaawansowanymi UTF-8.",
      "summary": "Zmieniaj kodeksy i wskazówki, konwertuj tekst na żywo i skopiować lub pobrać wyniki."
    }
  },
  "uuid-generator": {
    "zh-Hant": {
      "title": "UUID 產生器",
      "summary": "產生、轉換與驗證 UUID。",
      "description": "快速或批次產生多版本 UUID，支援格式轉換、驗證及時間戳記解析。"
    },
    "ja": {
      "title": "UUID 生成",
      "summary": "UUID を生成し、形式の変換や検証を行います。",
      "description": "UUIDv4、UUIDv7 などを生成します。一括生成、名前空間、表記形式の変換、検証、タイムスタンプ解析に対応し、TXT、JSON、CSV、SQL で出力できます。"
    },
    "ko": {
      "title": "UUID 생성기",
      "summary": "UUID를 생성, 변환하고 검증합니다.",
      "description": "여러 버전의 UUID를 하나씩 또는 일괄 생성하고 형식 변환, 유효성 검증 및 시간 정보 확인을 할 수 있습니다."
    },
    "es": {
      "title": "Generador de UUID",
      "summary": "Genera, convierte y valida identificadores UUID.",
      "description": "Genera, convierte y valida identificadores UUID."
    },
    "pt-BR": {
      "title": "Gerador de UUID",
      "summary": "Gere, converta e valide UUIDs.",
      "description": "Gere UUIDs individuais ou em lote em várias versões, converta formatos, valide identificadores e leia timestamps."
    },
    "de": {
      "title": "UUID-Generator",
      "summary": "UUIDs generieren, umwandeln und validieren.",
      "description": "UUIDs verschiedener Versionen einzeln oder in Serie generieren, Formate konvertieren, Kennungen prüfen und Zeitstempel auslesen."
    },
    "fr": {
      "title": "Générateur d’UUID",
      "summary": "Générez, validez et inspectez des UUID.",
      "description": "Générez des UUID individuellement ou par lot. Validez des valeurs existantes, inspectez leur structure et convertissez leur représentation."
    },
    "it": {
      "title": "Generatore UUID",
      "summary": "Generare, convertire e convalidare UUID.",
      "description": "Generare singoli o batch UUID su più versioni, convertire formati, convalidare identificatori e decodificare timestamp."
    },
    "nl": {
      "title": "UUID-generator",
      "summary": "UUID's genereren, omzetten en valideren.",
      "description": "Het genereren van individuele of batch UUID's in meerdere versies, het omzetten van formaten, het valideren van identificaties en het decoderen van tijdstempels."
    },
    "tr": {
      "title": "UUID Oluşturucu",
      "summary": "UUID'leri oluşturun, dönüştürün ve doğrulayın.",
      "description": "Çoklu sürümler arasında bireysel veya seri UUID'leri oluşturun, biçimleri dönüştürün, kimlik kimliklerini doğrulayın ve zaman damgalarını çözün."
    },
    "id": {
      "title": "Generator UUID",
      "summary": "Menghasilkan, mengkonversi dan memvalidasi UUID.",
      "description": "Menghasilkan UUID individu atau batch di beberapa versi, mengkonversi format, memvalidasi identifier dan mendekode timestamp."
    },
    "ru": {
      "title": "Генератор UUID",
      "summary": "Генерация, конвертация и проверка UUID.",
      "description": "Генерация индивидуальных или партийных UUID в нескольких версиях, преобразование форматов, проверка идентификаторов и расшифровка временных штампов."
    },
    "pl": {
      "title": "Generator UUID",
      "summary": "Tworzenie, konwersja i zatwierdzenie UUID.",
      "description": "Generuj indywidualne lub serijne identyfikatory UUID w wielu wersjach, konwertuj formaty, zatwierdź identyfikatory i odszyfruj znaki czasowe."
    }
  },
  "video-frame-extractor": {
    "zh-Hant": {
      "title": "影片影格擷取",
      "summary": "從本機影片提取、整理並匯出圖片。",
      "description": "精確提取影片畫面，支援單一影格擷取畫面、批次提取及影片影格縮圖一覽表。"
    },
    "ja": {
      "title": "動画フレーム抽出",
      "summary": "動画のフレームを切り出し、画像やサムネイル一覧を保存します。",
      "description": "動画からフレームを正確に切り出し、画像の保存、間隔指定による一括抽出、サムネイル一覧の作成ができます。最大 2 GiB の動画をローカルで処理し、PNG、JPEG、WebP、ZIP で出力します。"
    },
    "ko": {
      "title": "동영상 프레임 추출기",
      "summary": "동영상의 프레임을 캡처하고 정리해 저장합니다.",
      "description": "동영상에서 정확한 프레임을 추출하고 여러 이미지나 캡처 모음 시트로 만듭니다."
    },
    "es": {
      "title": "Extractor de fotogramas de vídeo",
      "summary": "Captura, organiza y exporta fotogramas de tus vídeos.",
      "description": "Captura, organiza y exporta fotogramas de tus vídeos."
    },
    "pt-BR": {
      "title": "Extrair quadros de vídeo",
      "summary": "Capture, organize e exporte quadros de vídeos do seu dispositivo.",
      "description": "Extraia quadros com precisão, exporte imagens em lote e crie folhas de contato."
    },
    "de": {
      "title": "Einzelbilder aus Videos",
      "summary": "Einzelbilder aus lokalen Videos extrahieren, sortieren und exportieren.",
      "description": "Präzise Einzelbilder aus Videos extrahieren, im Stapel verarbeiten und Kontaktbögen erstellen."
    },
    "fr": {
      "title": "Extraction d’images vidéo",
      "summary": "Extrayez des images et des planches-contact d’une vidéo.",
      "description": "Sélectionnez une image dans votre vidéo ou créez une planche-contact dans le navigateur. Prévisualisez et téléchargez les résultats."
    },
    "it": {
      "title": "Estrazione fotogrammi",
      "summary": "Capture, organizzare ed esportare fotogrammi da video locali.",
      "description": "Estraggere fotogrammi video precisi, immagini di lotto e creare fogli di contatto."
    },
    "nl": {
      "title": "Videoframes extraheren",
      "summary": "Graaf, organiseren en exporteren van lokale video's.",
      "description": "Extracteer nauwkeurige videoframes, batchbeelden en maak contactfolios."
    },
    "tr": {
      "title": "Video Karesi Çıkarıcı",
      "summary": "Yerel videolardan çerçeveleri yakalayın, organize edin ve ihraç edin.",
      "description": "Tam video çerçeveleri çıkarın, seri görüntüler oluşturun ve temas sayfaları oluşturun."
    },
    "id": {
      "title": "Ekstraktor Bingkai Video",
      "summary": "Mengambil, mengatur dan mengekspor frame dari video lokal.",
      "description": "Ekstrak bingkai video yang tepat, batch gambar dan membuat lembar kontak."
    },
    "ru": {
      "title": "Извлечение кадров из видео",
      "summary": "Захватывать, организовывать и экспортировать кадры из местных видео.",
      "description": "Извлечь точные видеокадры, снять партийное изображение и создать контактные листы."
    },
    "pl": {
      "title": "Wyodrębnianie klatek z wideo",
      "summary": "Złapać, zorganizować i eksportować ramy z lokalnych filmów.",
      "description": "Wyciągnij precyzyjne ramy wideo, zestaw obrazów i tworz karty kontaktowe."
    }
  },
  "zip-manager": {
    "zh-Hant": {
      "title": "ZIP 壓縮與解壓縮",
      "description": "建立包含目錄的 ZIP，瀏覽並提取現有歸檔。",
      "summary": "建立包含目錄的 ZIP，瀏覽並提取現有歸檔。"
    },
    "ja": {
      "title": "ZIP 作成・展開",
      "description": "ブラウザーで ZIP を作成し、アーカイブのフォルダーを確認して、必要なファイルを取り出せます。フォルダーパス付きの圧縮に対応し、アップロードは不要です。",
      "summary": "ZIP を作成したり、アーカイブから必要なファイルだけ取り出したりできます。"
    },
    "ko": {
      "title": "ZIP 관리",
      "description": "폴더 구조가 있는 ZIP을 만들거나 기존 압축 파일에서 필요한 파일을 꺼냅니다.",
      "summary": "ZIP 압축 파일을 만들고 열거나 필요한 파일을 추출합니다."
    },
    "es": {
      "title": "Gestor de archivos ZIP",
      "description": "Crea archivos ZIP con carpetas, explora su contenido y extrae archivos.",
      "summary": "Crea archivos ZIP con carpetas, explora su contenido y extrae archivos."
    },
    "pt-BR": {
      "title": "Gerenciador de ZIP",
      "description": "Crie arquivos ZIP com pastas, abra ZIPs existentes e extraia os arquivos desejados.",
      "summary": "Crie arquivos ZIP com pastas e extraia o conteúdo de ZIPs existentes."
    },
    "de": {
      "title": "ZIP-Manager",
      "description": "ZIP-Archive mit Ordnern erstellen, durchsuchen und Dateien entpacken.",
      "summary": "ZIP-Archive mit Ordnern erstellen, durchsuchen und Dateien entpacken."
    },
    "fr": {
      "title": "Gestionnaire ZIP",
      "description": "Créez des archives ZIP, parcourez leur contenu ou extrayez des fichiers directement dans le navigateur.",
      "summary": "Créez et ouvrez des archives ZIP."
    },
    "it": {
      "title": "Gestione ZIP",
      "description": "Crea ZIP con cartelle, naviga archivi e estraggeri file.",
      "summary": "Crea ZIP con cartelle, naviga archivi e estraggeri file."
    },
    "nl": {
      "title": "ZIP-beheer",
      "description": "ZIP's maken met mappen, archieven bekijken en bestanden extraheren.",
      "summary": "ZIP's maken met mappen, archieven bekijken en bestanden extraheren."
    },
    "tr": {
      "title": "ZIP Yöneticisi",
      "description": "Dizinlerle ZIP oluşturun, arşivleri tarayın ve dosyaları çıkarın.",
      "summary": "Dizinlerle ZIP oluşturun, arşivleri tarayın ve dosyaları çıkarın."
    },
    "id": {
      "title": "Pengelola ZIP",
      "description": "Buat ZIP dengan folder, browsing arsip dan ekstrak file.",
      "summary": "Buat ZIP dengan folder, browsing arsip dan ekstrak file."
    },
    "ru": {
      "title": "Управление ZIP-архивами",
      "description": "Создайте ZIP с папками, просматривайте архивы и извлекайте файлы.",
      "summary": "Создайте ZIP с папками, просматривайте архивы и извлекайте файлы."
    },
    "pl": {
      "title": "Menedżer archiwów ZIP",
      "description": "Tworzyć ZIP z folderami, przeglądać archiwa i wyciągać pliki.",
      "summary": "Tworzyć ZIP z folderami, przeglądać archiwa i wyciągać pliki."
    }
  }
} as const;
