import type { ToolPageContent } from '../tool-content';
import { imageObjectRemoverCopy as copy } from './image-object-remover-copy';

export const imageObjectRemoverContent = {
  en: {
    title: 'AI Object Remover - Remove Unwanted Objects Online | Tool4Furry',
    h1: copy.en.title,
    description: 'Remove unwanted objects, people, text and watermarks from photos for free. Brush over an area and let AI repair it in your browser. No image uploads required.',
    intro: 'Remove people and power lines from travel photos, clean up text on screenshots, or fix small imperfections in illustrations and transparent stickers. Brush over an area and AI will use the surrounding colors, textures and shapes to fill it in. For small marks and scratches on smooth backgrounds, Local Repair works without downloading an AI model.',
    headings: {
      steps: 'How to remove objects from an image',
      limitations: 'Tips and limitations',
      faq: 'Frequently asked questions',
    },
    steps: [
      '**Choose an image.** Drop a still PNG, JPEG, WebP or AVIF image into the editor, or open one from your device. Your browser must be able to decode the image.',
      '**Brush over the object.** Cover the object along with any shadows or reflections. Drag with the left mouse button to select and the right mouse button to erase part of the selection.',
      '**Repair the image.** Choose AI Erase or Local Repair. Hold the compare button to see the original, or undo the edit and adjust your selection.',
      '**Download the result.** Save as PNG by default, or switch to Advanced mode to adjust the surrounding area for AI Erase, output format and image quality.',
    ],
    limitations: [
      'AI Erase estimates what belongs in the selected area. Large selections, facial features and detailed line art can produce unexpected results. Try working in smaller sections.',
      'AI Erase downloads a model and runtime files on first use. Local Repair works without an AI model.',
      'Transparent images retain their original transparency during repair. Colors and outlines near transparent edges may change.',
    ],
    faq: [
      {
        question: 'What’s the difference between AI Erase and Local Repair?',
        answer: 'AI Erase uses the surrounding image to fill in the selected area. It works well for objects, people and clutter against detailed backgrounds. Local Repair uses nearby pixels and is usually faster for small marks, scratches and smooth backgrounds.',
      },
      {
        question: 'How do I remove people or unwanted objects from a photo?',
        answer: 'Brush over the entire object, including its shadow, and run AI Erase. If part of the object remains, use a smaller brush for another pass or undo the edit and refine your selection.',
      },
      {
        question: 'Can I remove text and watermarks from an image?',
        answer: 'Yes. You can remove text, timestamps, temporary labels and watermarks from images you own or have permission to edit. Try Local Repair on simple backgrounds and AI Erase on more detailed ones.',
      },
      {
        question: 'How can I get a more natural result?',
        answer: 'Extend your selection slightly beyond the object while leaving enough surrounding detail for reference. For repeating textures or straight lines, try adjusting the surrounding area for AI Erase in Advanced mode.',
      },
      {
        question: 'Can I edit transparent PNGs and illustrations?',
        answer: 'Yes. The tool preserves the image’s original transparency, so you can clean up character artwork, stickers and illustrations. Use a smaller brush around fine outlines, fur and facial features.',
      },
      {
        question: 'Will the exported image keep its original resolution?',
        answer: 'Yes. The exported image retains its original pixel dimensions. PNG works well for transparency and sharp lines. JPEG and WebP offer adjustable quality for smaller files. WebP is available when your browser can encode it. JPEG fills transparent areas with the background color you choose.',
      },
      {
        question: 'Are my images uploaded to a server?',
        answer: 'No. Image processing, selection editing, AI inference and export all take place in your browser.',
      },
    ],
  },
  zh: {
    title: '图片物体消除 - 在线 AI 消除笔，去除路人、文字和杂物 | Tool4Furry',
    h1: copy.zh.title,
    description: '免费在线 AI 图片物体消除工具，涂抹即可去除照片中的路人、杂物、文字和水印，支持局部修复、原图对比及原始分辨率导出。图片在浏览器本地处理，无需上传。',
    intro: '清除风景照片中的路人和电线，移除截图上的文字，或修整插画和透明贴纸中的局部瑕疵。使用画笔选中需要处理的区域，AI 会根据周围的颜色、纹理和结构补全画面。对于纯色背景上的污点和细小划痕，也可以直接使用无需下载模型的局部修复。',
    headings: {
      steps: '如何消除图片中的物体？',
      limitations: '使用提示',
      faq: '常见问题',
    },
    steps: [
      '**选择图片。** 拖入或打开一张浏览器可解码的 PNG、JPEG、WebP 或 AVIF 静态图片。',
      '**涂抹选区。** 使用画笔覆盖需要消除的物体，尽量包含相关的阴影和反光。鼠标左键绘制，右键擦除多余选区。',
      '**执行修复。** 选择 AI 消除或局部修复。按住对比按钮查看原图，不满意时可以撤销并重新调整选区。',
      '**下载图片。** 默认导出 PNG，高级模式支持调整 AI 消除的参考范围、输出格式和图片质量。',
    ],
    limitations: [
      'AI 消除根据周围图像推测缺失内容。较大的选区、复杂五官和精细线稿可能产生不自然的细节，尝试分多次修复通常更容易控制结果。',
      '首次使用 AI 消除需要下载模型及运行资源。局部修复无需下载 AI 模型。',
      '修复时会保留图片的原始透明度。修复靠近透明轮廓的区域时，颜色和描边可能发生变化。',
    ],
    faq: [
      {
        question: 'AI 消除和局部修复有什么区别？',
        answer: 'AI 消除会根据周围的图像内容补全选区，适合移除物体、路人和复杂背景上的杂物。局部修复通过邻近像素填补选区，适合纯色背景、污点和细小划痕，处理速度通常更快。',
      },
      {
        question: '如何去除照片中的路人或杂物？',
        answer: '使用画笔完整覆盖目标及其阴影，再执行 AI 消除。如果结果中仍有残留，可以缩小笔刷继续修复，或撤销后重新调整选区。',
      },
      {
        question: '可以去除图片中的文字和水印吗？',
        answer: '可以处理自己拥有或获得编辑授权的图片中的文字、日期、一时添加的标记和水印。简单背景可以先尝试局部修复，复杂背景建议使用 AI 消除。',
      },
      {
        question: '如何获得更自然的修复效果？',
        answer: '让选区略微覆盖目标边缘，同时保留足够的周围画面作为参考。遇到复杂纹理或规则线条时，可以在高级模式中调整 AI 消除的参考范围，比较不同设置下的结果。',
      },
      {
        question: '支持透明 PNG 和插画吗？',
        answer: '支持。工具会保留图片原有的透明度，适合清理角色立绘、透明贴纸和插画中的局部瑕疵。涉及精细描边、毛发和五官时，建议使用较小的笔刷分次处理。',
      },
      {
        question: '导出图片会降低分辨率吗？',
        answer: '工具保留原始图片尺寸。PNG 适合需要透明背景或清晰线条的图片，JPEG 和 WebP 可以通过调整质量减小文件体积。浏览器支持 WebP 编码时才提供该格式。导出 JPEG 时，透明区域会填充所选的背景色。',
      },
      {
        question: '我的图片会上传到服务器吗？',
        answer: '不会。图片读取、选区编辑、AI 推理和图片导出均在你的浏览器中完成。',
      },
    ],
  },
  'zh-Hant': {
    title: '圖片物件移除 - 用 AI 消除照片中的路人、雜物和文字 | Tool4Furry',
    h1: copy['zh-Hant'].title,
    description: '免費線上移除照片中的路人、雜物、文字與浮水印。用筆刷塗選範圍，讓 AI 補上背景。圖片在瀏覽器中處理，無須上傳。',
    intro: '清除風景照中的路人和電線、移除螢幕截圖上的文字，或修整插畫和透明貼圖上的小瑕疵。用筆刷塗選範圍後，AI 會參考周圍的顏色、紋理和形狀補上畫面。若是平滑背景上的污點或細微刮痕，也可以直接用局部修補，無須下載模型。',
    headings: {
      steps: '如何移除圖片中的物件？',
      limitations: '使用秘訣與限制',
      faq: '常見問題',
    },
    steps: [
      '**選擇圖片。** 拖入或開啟瀏覽器能讀取的 PNG、JPEG、WebP 或 AVIF 靜態圖片。',
      '**塗選物件。** 盡量覆蓋整個物件，包含陰影和反光。按住滑鼠左鍵拖曳可塗選，按住右鍵拖曳可擦掉多選的部分。',
      '**修補圖片。** 選擇「AI 移除」或「局部修補」。按住比較按鈕可查看原圖，也可以復原後調整選取範圍。',
      '**下載圖片。** 預設匯出 PNG。切換到進階模式可調整 AI 移除的參考範圍、圖片格式和品質。',
    ],
    limitations: [
      'AI 會推測選取範圍內的內容。大範圍、五官或細緻線稿可能出現不自然的細節，建議分小區域處理。',
      '第一次使用 AI 移除會下載模型及執行所需的檔案。局部修補不需要 AI 模型。',
      '修補會保留原本的透明度，但透明邊緣附近的顏色和輪廓可能會改變。',
    ],
    faq: [
      {
        question: 'AI 移除和局部修補有什麼不同？',
        answer: 'AI 移除會參考周圍畫面填補選取範圍，適合移除複雜背景中的路人或雜物。局部修補使用鄰近像素，處理平滑背景上的污點和細微刮痕通常更快。',
      },
      {
        question: '如何消除照片中的路人或雜物？',
        answer: '用筆刷塗滿物件和陰影，再執行 AI 移除。若有殘留，請縮小筆刷再修補，或復原後重新塗選。',
      },
      {
        question: '可以移除圖片上的文字或浮水印嗎？',
        answer: '可以移除自己擁有或獲准編輯的圖片上的文字、日期、臨時標記和浮水印。背景單純時可先試局部修補，背景複雜時建議用 AI 移除。',
      },
      {
        question: '如何讓修補效果更自然？',
        answer: '選取範圍稍微超出物件邊緣，並保留足夠的周圍細節供參考。遇到重複紋理或直線，可在進階模式調整 AI 移除的參考範圍。',
      },
      {
        question: '支援透明 PNG 和插畫嗎？',
        answer: '支援。修補時會保留原本的透明度，適合角色立繪、貼圖和插畫。處理細線、毛髮和五官時，建議用小筆刷分次修補。',
      },
      {
        question: '匯出後會降低解析度嗎？',
        answer: '會保留原圖的像素尺寸。透明背景或清晰線條適合用 PNG。JPEG 和 WebP 可調整品質來縮小檔案。瀏覽器支援 WebP 編碼時才會顯示此選項，JPEG 則會用選定的背景色填滿透明區域。',
      },
      {
        question: '圖片會上傳到伺服器嗎？',
        answer: '不會。圖片讀取、選取範圍編輯、AI 運算和匯出都在瀏覽器中完成。',
      },
    ],
  },
  ja: {
    title: 'AI 消しゴム - 写真から不要な物や人、文字を消す | Tool4Furry',
    h1: copy.ja.title,
    description: '写真に写り込んだ人や物、文字、透かしを無料で消去。ブラシでなぞると AI が背景を補います。ブラウザー内で処理するため、画像のアップロードは不要です。',
    intro: '旅行の写真に写った通行人や電線を消したり、スクリーンショットの文字やイラスト、透過ステッカーの気になる部分を修正したりできます。ブラシでなぞると、AI が周囲の色や質感、形をもとに背景を補います。滑らかな背景の小さな汚れや傷には、モデルのダウンロードが不要な部分補修も使えます。',
    headings: {
      steps: '画像から不要な物を消す方法',
      limitations: '使い方のヒントと制限',
      faq: 'よくある質問',
    },
    steps: [
      '**画像を選ぶ。** ブラウザーで読み込める PNG、JPEG、WebP、AVIF の静止画をドロップするか、端末から開きます。',
      '**消したい物をなぞる。** 影や映り込みまで覆います。マウスの左ボタンでドラッグして選択し、余分な部分は右ボタンでドラッグして選択から外します。',
      '**画像を補修する。** 「AI 消去」か「部分補修」を選びます。比較ボタンを長押しすると元画像を確認できます。元に戻して範囲を調整することもできます。',
      '**画像を保存する。** 初期設定は PNG です。詳細モードでは AI 消去の参照範囲や出力形式、画質を変更できます。',
    ],
    limitations: [
      'AI は選択範囲の内容を推測します。広い範囲や顔のパーツ、細かい線画は不自然になる場合があります。少しずつ補修してみてください。',
      'AI 消去の初回使用時にモデルと実行用ファイルをダウンロードします。部分補修に AI モデルは不要です。',
      '補修中も元の透明度は保たれます。透明部分との境界では色や輪郭が変わることがあります。',
    ],
    faq: [
      {
        question: 'AI 消去と部分補修の違いは？',
        answer: 'AI 消去は周囲の画像をもとに背景を補うため、複雑な背景に写った人や物の除去に向いています。部分補修は近くの画素を使い、滑らかな面の汚れや小さな傷なら通常はこちらの方が速く処理できます。',
      },
      {
        question: '写真から通行人や余計な物を消すには？',
        answer: '影も含めて対象全体をブラシで塗り、AI 消去を実行します。消し残しは小さなブラシで補修するか、元に戻して選択し直してください。',
      },
      {
        question: '文字や透かしを消せますか？',
        answer: 'ご自身が所有する画像や編集の許可を得た画像から、文字、日付、一時的な目印、透かしを消せます。単純な背景には部分補修、複雑な背景には AI 消去がおすすめです。',
      },
      {
        question: '自然に仕上げるコツは？',
        answer: '周囲の情報を十分残しつつ、対象の輪郭より少し外側まで選択してください。繰り返し模様や直線がある場合は、詳細モードで AI 消去の参照範囲を変えて比べてみてください。',
      },
      {
        question: '透過 PNG やイラストにも使えますか？',
        answer: 'はい。透明度を保ったままキャラクターの立ち絵やステッカー、イラストを修正できます。細い輪郭や毛並み、顔のパーツは小さなブラシで少しずつ補修してください。',
      },
      {
        question: '書き出すと解像度は変わりますか？',
        answer: '元画像のピクセル寸法を保ちます。透明部分やくっきりした線には PNG が適しています。JPEG と WebP は画質を調整して容量を抑えられます。WebP はブラウザーがエンコードに対応している場合に使えます。JPEG では透明部分が選んだ背景色で塗りつぶされます。',
      },
      {
        question: '画像はサーバーに送信されますか？',
        answer: 'いいえ。画像の読み込み、範囲選択、AI 処理、書き出しはすべてブラウザー内で行われます。',
      },
    ],
  },
  ko: {
    title: 'AI 지우개 - 사진에서 불필요한 개체와 사람 지우기 | Tool4Furry',
    h1: copy.ko.title,
    description: '사진 속 행인, 물건, 글자, 워터마크를 무료로 지우세요. 브러시로 칠하면 AI가 배경을 채웁니다. 이미지 업로드 없이 브라우저에서 처리합니다.',
    intro: '여행 사진 속 행인이나 전선을 지우고, 스크린샷의 글자를 없애거나 일러스트와 투명 스티커의 작은 흠을 다듬어 보세요. 브러시로 영역을 칠하면 AI가 주변의 색과 질감, 형태를 참고해 채워 줍니다. 매끄러운 배경의 얼룩이나 흠집에는 모델 다운로드가 필요 없는 부분 복원도 좋습니다.',
    headings: {
      steps: '이미지에서 개체를 지우는 방법',
      limitations: '사용 팁과 제한 사항',
      faq: '자주 묻는 질문',
    },
    steps: [
      '**이미지를 선택하세요.** 브라우저가 읽을 수 있는 PNG, JPEG, WebP 또는 AVIF 정적 이미지를 끌어다 놓거나 기기에서 여세요.',
      '**대상을 칠하세요.** 그림자와 반사된 부분까지 덮으세요. 마우스 왼쪽 버튼으로 드래그해 선택하고 오른쪽 버튼으로 드래그해 불필요한 선택을 지우세요.',
      '**이미지를 복원하세요.** AI 지우기 또는 부분 복원을 선택하세요. 비교 버튼을 길게 눌러 원본을 확인하거나 실행을 취소하고 영역을 조정할 수 있습니다.',
      '**결과를 다운로드하세요.** 기본 형식은 PNG입니다. 고급 모드에서 AI 지우기의 참조 범위, 출력 형식, 화질을 조정할 수 있습니다.',
    ],
    limitations: [
      'AI는 선택한 영역의 내용을 추정합니다. 넓은 영역이나 얼굴의 세부 특징, 섬세한 선화는 어색해질 수 있으니 작은 영역으로 나눠 작업해 보세요.',
      'AI 지우기를 처음 사용하면 모델과 실행 파일을 다운로드합니다. 부분 복원에는 AI 모델이 필요 없습니다.',
      '복원 시 원래 투명도는 유지되지만 투명한 경계 근처의 색과 윤곽은 달라질 수 있습니다.',
    ],
    faq: [
      {
        question: 'AI 지우기와 부분 복원은 어떻게 다른가요?',
        answer: 'AI 지우기는 주변 이미지를 참고해 영역을 채우므로 복잡한 배경에서 물건이나 행인을 지울 때 유용합니다. 부분 복원은 인접 픽셀을 사용해 매끄러운 배경의 작은 얼룩이나 흠집을 대체로 더 빠르게 지웁니다.',
      },
      {
        question: '사진에서 행인이나 불필요한 물건을 어떻게 지우나요?',
        answer: '그림자까지 모두 칠한 뒤 AI 지우기를 실행하세요. 남은 부분은 작은 브러시로 다시 복원하거나 실행을 취소하고 선택 영역을 다듬으세요.',
      },
      {
        question: '글자와 워터마크도 지울 수 있나요?',
        answer: '직접 소유하거나 편집 허가를 받은 이미지의 글자, 날짜, 임시 표시, 워터마크를 지울 수 있습니다. 단순한 배경에는 부분 복원을, 복잡한 배경에는 AI 지우기를 사용해 보세요.',
      },
      {
        question: '더 자연스럽게 복원하려면 어떻게 하나요?',
        answer: '주변에 참고할 부분을 충분히 남기면서 대상의 가장자리보다 조금 넓게 선택하세요. 반복 무늬나 직선이 있다면 고급 모드에서 AI 지우기의 참조 범위를 조정해 보세요.',
      },
      {
        question: '투명 PNG와 일러스트도 편집할 수 있나요?',
        answer: '네. 기존 투명도를 유지하므로 캐릭터 그림, 스티커, 일러스트를 다듬을 수 있습니다. 가는 윤곽선, 털, 이목구비는 작은 브러시로 조금씩 작업하세요.',
      },
      {
        question: '내보내면 해상도가 낮아지나요?',
        answer: '원본의 픽셀 크기를 유지합니다. 투명 배경과 선명한 선에는 PNG가 좋습니다. JPEG와 WebP는 품질을 조절해 파일 크기를 줄일 수 있습니다. WebP는 브라우저에서 인코딩을 지원할 때만 표시되며 JPEG는 투명 영역을 선택한 배경색으로 채웁니다.',
      },
      {
        question: '이미지가 서버로 전송되나요?',
        answer: '아니요. 이미지 읽기, 선택 영역 편집, AI 처리, 내보내기 모두 브라우저에서 이루어집니다.',
      },
    ],
  },
  es: {
    title: 'Borrador con IA - Elimina objetos de tus fotos en línea | Tool4Furry',
    h1: copy.es.title,
    description: 'Quita personas, objetos, texto y marcas de agua de tus fotos gratis. Pinta sobre la zona y deja que la IA la repare en tu navegador, sin subir la imagen.',
    intro: 'Borra personas y cables de una foto de viaje, limpia el texto de una captura o retoca ilustraciones y pegatinas transparentes. Pinta sobre la zona y la IA la rellenará según los colores, las texturas y las formas de alrededor. Para pequeños arañazos y manchas sobre fondos lisos, el retoque puntual funciona sin descargar ningún modelo.',
    headings: {
      steps: 'Cómo eliminar objetos de una imagen',
      limitations: 'Consejos y limitaciones',
      faq: 'Preguntas frecuentes',
    },
    steps: [
      '**Elige una imagen.** Arrastra al editor una imagen estática PNG, JPEG, WebP o AVIF que admita tu navegador, o ábrela desde tu dispositivo.',
      '**Pinta sobre el objeto.** Incluye las sombras y los reflejos. Arrastra con el botón izquierdo para seleccionar y con el derecho para borrar parte de la selección.',
      '**Retoca la imagen.** Elige Borrar con IA o Retoque puntual. Mantén pulsado el botón de comparación para ver el original o deshaz el cambio y ajusta la selección.',
      '**Descarga el resultado.** El formato predeterminado es PNG. En el modo Avanzado puedes ajustar el área de referencia de la IA, el formato y la calidad.',
    ],
    limitations: [
      'La IA estima qué debería aparecer en la zona seleccionada. Las áreas grandes, los rasgos faciales y los trazos finos pueden quedar poco naturales. Prueba con zonas pequeñas.',
      'La primera vez que uses Borrar con IA se descargarán el modelo y los archivos necesarios para ejecutarlo. El retoque puntual no necesita el modelo.',
      'Se conserva la transparencia original durante el retoque. Los colores y contornos cerca de los bordes transparentes pueden cambiar.',
    ],
    faq: [
      {
        question: '¿Qué diferencia hay entre Borrar con IA y Retoque puntual?',
        answer: 'La IA reconstruye el área a partir del entorno y resulta útil para quitar personas y objetos de fondos detallados. El retoque puntual usa píxeles vecinos y suele ser más rápido para manchas y arañazos en superficies lisas.',
      },
      {
        question: '¿Cómo quito personas u objetos de una foto?',
        answer: 'Cubre el objeto entero y su sombra con el pincel y usa Borrar con IA. Si quedan restos, repasa con un pincel más pequeño o deshaz el cambio y ajusta la selección.',
      },
      {
        question: '¿Puedo quitar texto y marcas de agua?',
        answer: 'Sí, puedes borrar texto, fechas, etiquetas temporales y marcas de agua de imágenes que te pertenezcan o que tengas permiso para editar. Prueba el retoque puntual en fondos simples y la IA en fondos complejos.',
      },
      {
        question: '¿Cómo consigo un resultado más natural?',
        answer: 'Cubre un poco más que el borde del objeto y deja suficientes detalles alrededor como referencia. Si hay patrones repetidos o líneas rectas, ajusta el área de referencia de la IA en el modo Avanzado.',
      },
      {
        question: '¿Puedo editar ilustraciones y PNG transparentes?',
        answer: 'Sí. Se conserva la transparencia de personajes, pegatinas e ilustraciones. Usa un pincel pequeño y trabaja por partes en los contornos finos, el pelo y las facciones.',
      },
      {
        question: '¿Se mantiene la resolución al exportar?',
        answer: 'Sí, se conservan las dimensiones en píxeles. Usa PNG para transparencias y líneas nítidas. En JPEG y WebP puedes ajustar la calidad para reducir el tamaño del archivo. WebP requiere un navegador que pueda codificarlo. JPEG rellena las transparencias con el color de fondo elegido.',
      },
      {
        question: '¿Se suben mis imágenes a un servidor?',
        answer: 'No. La lectura de la imagen, la edición de la selección, el procesamiento con IA y la exportación se realizan en tu navegador.',
      },
    ],
  },
  'pt-BR': {
    title: 'Borracha com IA - Remova objetos indesejados das fotos | Tool4Furry',
    h1: copy['pt-BR'].title,
    description: 'Remova pessoas, objetos, textos e marcas d’água de fotos grátis. Pinte a área para a IA preencher o fundo no navegador, sem enviar a imagem.',
    intro: 'Apague pessoas e fios de fotos de viagem, tire textos de capturas de tela ou corrija detalhes em ilustrações e figurinhas transparentes. Pinte a área e a IA usará as cores, texturas e formas ao redor para preenchê-la. Em fundos lisos, o retoque pontual remove pequenas manchas e riscos sem baixar um modelo.',
    headings: {
      steps: 'Como remover objetos de uma imagem',
      limitations: 'Dicas e limitações',
      faq: 'Perguntas frequentes',
    },
    steps: [
      '**Escolha a imagem.** Arraste para o editor uma imagem estática PNG, JPEG, WebP ou AVIF compatível com o navegador ou abra um arquivo do dispositivo.',
      '**Pinte sobre o objeto.** Cubra também as sombras e os reflexos. Arraste com o botão esquerdo do mouse para selecionar e com o direito para apagar parte da seleção.',
      '**Retoque a imagem.** Escolha Apagar com IA ou Retoque pontual. Mantenha o botão de comparação pressionado para ver o original ou desfaça a edição e ajuste a seleção.',
      '**Baixe o resultado.** O formato padrão é PNG. No modo Avançado, ajuste a área de referência da IA, o formato e a qualidade da imagem.',
    ],
    limitations: [
      'A IA estima o conteúdo da seleção. Áreas grandes, traços do rosto e desenhos com linhas finas podem ficar artificiais. Tente trabalhar em partes menores.',
      'Ao usar Apagar com IA pela primeira vez, o navegador baixa o modelo e os arquivos necessários para executá-lo. O retoque pontual dispensa o modelo.',
      'O retoque preserva a transparência original. Cores e contornos perto das bordas transparentes podem mudar.',
    ],
    faq: [
      {
        question: 'Qual é a diferença entre Apagar com IA e Retoque pontual?',
        answer: 'A IA usa o entorno para preencher a seleção e funciona bem para remover pessoas e objetos de fundos detalhados. O retoque pontual usa pixels vizinhos e costuma ser mais rápido em manchas e riscos sobre fundos lisos.',
      },
      {
        question: 'Como tirar pessoas ou objetos de uma foto?',
        answer: 'Cubra o objeto inteiro e a sombra com o pincel e use Apagar com IA. Se sobrarem vestígios, passe um pincel menor ou desfaça a edição e refine a seleção.',
      },
      {
        question: 'Posso remover textos e marcas d’água?',
        answer: 'Sim. Você pode apagar textos, datas, rótulos temporários e marcas d’água de imagens suas ou que tenha autorização para editar. Use o retoque pontual em fundos simples e a IA nos mais complexos.',
      },
      {
        question: 'Como deixar o resultado mais natural?',
        answer: 'Selecione um pouco além das bordas do objeto e deixe detalhes ao redor como referência. Para padrões repetidos ou linhas retas, experimente ajustar a área de referência da IA no modo Avançado.',
      },
      {
        question: 'Posso editar PNGs transparentes e ilustrações?',
        answer: 'Sim. A transparência é preservada ao retocar personagens, figurinhas e ilustrações. Use um pincel pequeno e trabalhe aos poucos nos contornos finos, pelos e traços do rosto.',
      },
      {
        question: 'A imagem exportada mantém a resolução original?',
        answer: 'Sim, as dimensões em pixels são mantidas. PNG é indicado para transparências e linhas nítidas. Ajuste a qualidade de JPEG e WebP para reduzir o arquivo. WebP só aparece se o navegador puder codificá-lo. JPEG preenche as áreas transparentes com a cor de fundo escolhida.',
      },
      {
        question: 'Minhas imagens são enviadas a um servidor?',
        answer: 'Não. A leitura da imagem, a edição da seleção, o processamento com IA e a exportação ocorrem no seu navegador.',
      },
    ],
  },
  de: {
    title: 'KI-Radierer - Störende Objekte aus Fotos entfernen | Tool4Furry',
    h1: copy.de.title,
    description: 'Entferne Personen, Gegenstände, Text und Wasserzeichen kostenlos aus Fotos. Übermale die Stelle und lass die KI den Hintergrund im Browser ergänzen. Kein Upload nötig.',
    intro: 'Entferne Passanten und Stromleitungen aus Urlaubsfotos, lösche Text aus Screenshots oder bessere kleine Fehler in Zeichnungen und transparenten Stickern aus. Die KI füllt die markierte Fläche anhand der Farben, Strukturen und Formen in der Umgebung. Für kleine Flecken und Kratzer auf glatten Flächen funktioniert die Punktretusche ohne Modelldownload.',
    headings: {
      steps: 'So entfernst du Objekte aus einem Bild',
      limitations: 'Tipps und Grenzen',
      faq: 'Häufige Fragen',
    },
    steps: [
      '**Bild auswählen.** Ziehe ein unbewegtes Bild im Format PNG, JPEG, WebP oder AVIF in den Editor oder öffne es auf deinem Gerät. Dein Browser muss das Format lesen können.',
      '**Objekt übermalen.** Markiere auch Schatten und Spiegelungen. Ziehe mit der linken Maustaste, um auszuwählen, und mit der rechten, um Teile der Auswahl zu entfernen.',
      '**Bild bearbeiten.** Wähle KI-Radierer oder Punktretusche. Halte die Vergleichstaste gedrückt, um das Original zu sehen. Du kannst die Änderung rückgängig machen und die Auswahl anpassen.',
      '**Ergebnis herunterladen.** Standardmäßig erhältst du ein PNG. Unter „Erweitert“ kannst du den Referenzbereich des KI-Radierers, das Ausgabeformat und die Qualität ändern.',
    ],
    limitations: [
      'Die KI schätzt, was in die Auswahl passt. Große Flächen, Gesichtszüge und feine Linien können unnatürlich wirken. Bearbeite sie am besten in kleinen Abschnitten.',
      'Beim ersten Einsatz lädt der KI-Radierer das Modell und die nötigen Programmdateien herunter. Die Punktretusche benötigt kein KI-Modell.',
      'Die Transparenz bleibt bei der Retusche erhalten. Farben und Konturen an transparenten Rändern können sich ändern.',
    ],
    faq: [
      {
        question: 'Was unterscheidet den KI-Radierer von der Punktretusche?',
        answer: 'Der KI-Radierer ergänzt den Hintergrund anhand der Umgebung und eignet sich für Personen und Objekte vor detailreichen Motiven. Die Punktretusche nutzt benachbarte Pixel und ist bei kleinen Flecken und Kratzern auf glatten Flächen meist schneller.',
      },
      {
        question: 'Wie entferne ich Passanten oder Gegenstände aus Fotos?',
        answer: 'Übermale das gesamte Objekt samt Schatten und nutze den KI-Radierer. Bessere Reste mit einem kleineren Pinsel aus oder mache den Schritt rückgängig und passe die Auswahl an.',
      },
      {
        question: 'Kann ich Text und Wasserzeichen entfernen?',
        answer: 'Ja, bei eigenen Bildern oder mit Erlaubnis zur Bearbeitung kannst du Text, Datumsangaben, vorübergehende Markierungen und Wasserzeichen entfernen. Probiere bei einfachen Hintergründen die Punktretusche, bei komplexen den KI-Radierer.',
      },
      {
        question: 'Wie wirkt das Ergebnis natürlicher?',
        answer: 'Male etwas über die Kante hinaus und lass genug Umgebung als Vorlage stehen. Bei regelmäßigen Mustern oder geraden Linien kannst du unter „Erweitert“ den Referenzbereich des KI-Radierers anpassen.',
      },
      {
        question: 'Kann ich transparente PNGs und Illustrationen bearbeiten?',
        answer: 'Ja. Die Transparenz von Figuren, Stickern und Illustrationen bleibt erhalten. Bearbeite feine Konturen, Fell und Gesichtszüge in kleinen Schritten mit einem schmalen Pinsel.',
      },
      {
        question: 'Bleibt die Auflösung beim Export erhalten?',
        answer: 'Ja, die Pixelmaße bleiben gleich. PNG eignet sich für Transparenz und scharfe Linien. Bei JPEG und WebP kannst du über die Qualität die Dateigröße verringern. WebP setzt einen passenden Encoder im Browser voraus. JPEG füllt transparente Stellen mit der gewählten Hintergrundfarbe.',
      },
      {
        question: 'Werden meine Bilder auf einen Server hochgeladen?',
        answer: 'Nein. Einlesen, Bearbeiten der Auswahl, KI-Verarbeitung und Export laufen in deinem Browser.',
      },
    ],
  },
  fr: {
    title: 'Gomme IA - Effacer les objets indésirables d’une photo | Tool4Furry',
    h1: copy.fr.title,
    description: 'Retirez gratuitement passants, objets, texte et filigranes de vos photos. Passez le pinceau sur la zone et laissez l’IA la retoucher dans le navigateur, sans envoi.',
    intro: 'Effacez les passants et les fils électriques d’une photo de voyage, retirez du texte sur une capture d’écran ou corrigez les petits défauts d’une illustration ou d’un autocollant transparent. L’IA s’appuie sur les couleurs, les textures et les formes voisines pour combler la zone peinte. Sur un fond uni, la retouche ciblée corrige les petites taches et rayures sans télécharger de modèle.',
    headings: {
      steps: 'Comment effacer un objet sur une image',
      limitations: 'Conseils et limites',
      faq: 'Questions fréquentes',
    },
    steps: [
      '**Choisissez une image.** Déposez une image fixe PNG, JPEG, WebP ou AVIF dans l’éditeur ou ouvrez-la depuis votre appareil. Le navigateur doit pouvoir la lire.',
      '**Recouvrez l’objet.** Incluez les ombres et les reflets. Faites glisser la souris avec le bouton gauche pour sélectionner et le droit pour gommer une partie de la sélection.',
      '**Retouchez l’image.** Choisissez Gomme IA ou Retouche ciblée. Maintenez le bouton de comparaison enfoncé pour voir l’original ou annulez la retouche pour ajuster la sélection.',
      '**Téléchargez le résultat.** Le format par défaut est le PNG. Le mode Avancé permet de régler la zone de référence de la gomme IA, le format et la qualité.',
    ],
    limitations: [
      'L’IA estime le contenu de la zone sélectionnée. Sur les grandes surfaces, les traits du visage et les dessins au trait fin, le résultat peut manquer de naturel. Procédez par petites touches.',
      'À la première utilisation, la gomme IA télécharge un modèle et les fichiers nécessaires à son exécution. La retouche ciblée n’en a pas besoin.',
      'La retouche préserve la transparence d’origine. Les couleurs et les contours proches des bords transparents peuvent changer.',
    ],
    faq: [
      {
        question: 'Quelle différence entre la gomme IA et la retouche ciblée ?',
        answer: 'La gomme IA reconstitue le fond à partir des alentours, ce qui convient aux personnes et objets devant un décor détaillé. La retouche ciblée utilise les pixels voisins et traite généralement plus vite les taches et petites rayures sur fond uni.',
      },
      {
        question: 'Comment retirer des passants ou des objets d’une photo ?',
        answer: 'Recouvrez tout l’objet et son ombre, puis utilisez la gomme IA. S’il reste des traces, repassez avec un pinceau plus petit ou annulez la retouche et affinez la sélection.',
      },
      {
        question: 'Puis-je effacer du texte et des filigranes ?',
        answer: 'Oui, vous pouvez retirer du texte, des dates, des annotations temporaires et des filigranes sur vos propres images ou celles que vous avez le droit de modifier. Essayez la retouche ciblée sur un fond simple et la gomme IA sur un fond complexe.',
      },
      {
        question: 'Comment obtenir un résultat plus naturel ?',
        answer: 'Débordez légèrement de l’objet tout en laissant des détails autour comme référence. Pour des motifs répétitifs ou des lignes droites, ajustez la zone de référence de la gomme IA en mode Avancé.',
      },
      {
        question: 'Puis-je retoucher des PNG transparents et des illustrations ?',
        answer: 'Oui. La transparence des personnages, autocollants et illustrations est conservée. Travaillez par petites touches avec un pinceau fin sur les contours, les poils et les traits du visage.',
      },
      {
        question: 'L’image exportée garde-t-elle sa résolution ?',
        answer: 'Oui, ses dimensions en pixels restent identiques. Le PNG convient aux transparences et aux lignes nettes. Réglez la qualité du JPEG ou du WebP pour réduire le poids du fichier. Le WebP nécessite un navigateur capable de l’encoder. Le JPEG remplace les zones transparentes par la couleur de fond choisie.',
      },
      {
        question: 'Mes images sont-elles envoyées à un serveur ?',
        answer: 'Non. La lecture de l’image, la modification de la sélection, le traitement par IA et l’exportation se font dans votre navigateur.',
      },
    ],
  },
  ru: {
    title: 'Ластик с ИИ - Удалить лишние объекты с фото онлайн | Tool4Furry',
    h1: copy.ru.title,
    description: 'Бесплатно убирайте с фото людей, предметы, текст и водяные знаки. Закрасьте область, и ИИ восстановит фон прямо в браузере. Загружать фото на сервер не нужно.',
    intro: 'Уберите прохожих и провода с фотографий из отпуска, сотрите надпись на снимке экрана или подправьте иллюстрацию и стикер с прозрачным фоном. ИИ заполнит выделенную кистью область по цветам, текстурам и формам вокруг неё. Для мелких пятен и царапин на ровном фоне есть точечная ретушь без загрузки модели.',
    headings: {
      steps: 'Как убрать объект с изображения',
      limitations: 'Советы и ограничения',
      faq: 'Частые вопросы',
    },
    steps: [
      '**Выберите изображение.** Перетащите в редактор статичное изображение PNG, JPEG, WebP или AVIF либо откройте его на устройстве. Браузер должен поддерживать этот формат.',
      '**Закрасьте объект.** Захватите тени и отражения. Ведите кистью с зажатой левой кнопкой мыши, чтобы выделить область, и с правой, чтобы убрать лишнее выделение.',
      '**Выполните ретушь.** Выберите «Ластик с ИИ» или «Точечная ретушь». Удерживайте кнопку сравнения, чтобы увидеть оригинал. Можно отменить правку и изменить выделение.',
      '**Скачайте результат.** По умолчанию используется PNG. В режиме «Расширенный» можно изменить область образца для ИИ, формат и качество изображения.',
    ],
    limitations: [
      'ИИ предполагает, что могло быть под выделением. Большие области, черты лица и тонкие линии иногда выглядят неестественно. Обрабатывайте их по частям.',
      'При первом запуске ластика с ИИ загрузятся модель и файлы для её работы. Для точечной ретуши модель не нужна.',
      'При ретуши сохраняется исходная прозрачность. Цвета и контуры у прозрачных краёв могут измениться.',
    ],
    faq: [
      {
        question: 'Чем ластик с ИИ отличается от точечной ретуши?',
        answer: 'ИИ воссоздаёт фон по окружающим деталям и подходит для удаления людей и предметов на сложном фоне. Точечная ретушь использует соседние пиксели и обычно быстрее убирает пятна и царапины с ровных поверхностей.',
      },
      {
        question: 'Как убрать с фотографии прохожих или лишние предметы?',
        answer: 'Закрасьте объект целиком вместе с тенью и примените ластик с ИИ. Если остались следы, пройдитесь кистью поменьше или отмените правку и уточните выделение.',
      },
      {
        question: 'Можно ли удалить текст и водяные знаки?',
        answer: 'Да, со своих изображений и тех, которые вам разрешено редактировать, можно убрать текст, даты, временные пометки и водяные знаки. Для простого фона попробуйте точечную ретушь, для сложного — ластик с ИИ.',
      },
      {
        question: 'Как сделать результат естественнее?',
        answer: 'Слегка выйдите за контур объекта, оставив вокруг достаточно деталей для образца. Для повторяющихся узоров и прямых линий подберите область образца для ИИ в режиме «Расширенный».',
      },
      {
        question: 'Можно ли редактировать прозрачные PNG и иллюстрации?',
        answer: 'Да. При обработке рисунков персонажей, стикеров и иллюстраций прозрачность сохраняется. Тонкие контуры, шерсть и черты лица лучше править постепенно маленькой кистью.',
      },
      {
        question: 'Сохранится ли исходное разрешение?',
        answer: 'Да, размеры в пикселях останутся прежними. Для прозрачности и чётких линий подойдёт PNG. Качество JPEG и WebP можно менять, чтобы уменьшить файл. WebP доступен, если браузер умеет его кодировать. В JPEG прозрачные участки заполняются выбранным цветом фона.',
      },
      {
        question: 'Отправляются ли изображения на сервер?',
        answer: 'Нет. Чтение изображения, правка выделения, обработка с помощью ИИ и экспорт выполняются в вашем браузере.',
      },
    ],
  },
  it: {
    title: 'Gomma IA - Rimuovi oggetti indesiderati dalle foto | Tool4Furry',
    h1: copy.it.title,
    description: 'Elimina gratis persone, oggetti, scritte e filigrane dalle foto. Passa il pennello e lascia che l’IA ricostruisca lo sfondo nel browser, senza caricare le immagini.',
    intro: 'Togli passanti e cavi elettrici dalle foto di viaggio, cancella scritte dalle schermate o correggi piccole imperfezioni di illustrazioni e adesivi trasparenti. L’IA riempie la zona che dipingi in base ai colori, alle trame e alle forme circostanti. Per macchie e graffi su sfondi uniformi, il ritocco mirato non richiede il download di un modello.',
    headings: {
      steps: 'Come rimuovere oggetti da un’immagine',
      limitations: 'Consigli e limiti',
      faq: 'Domande frequenti',
    },
    steps: [
      '**Scegli un’immagine.** Trascina nell’editor un’immagine statica PNG, JPEG, WebP o AVIF supportata dal browser oppure aprila dal dispositivo.',
      '**Dipingi sull’oggetto.** Includi ombre e riflessi. Trascina con il tasto sinistro del mouse per selezionare e con il destro per cancellare la selezione in eccesso.',
      '**Ritocca l’immagine.** Scegli Gomma IA o Ritocco mirato. Tieni premuto il pulsante di confronto per vedere l’originale oppure annulla la modifica e regola la selezione.',
      '**Scarica il risultato.** Il formato predefinito è PNG. In modalità Avanzata puoi regolare l’area di riferimento della gomma IA, il formato e la qualità.',
    ],
    limitations: [
      'L’IA stima cosa inserire nell’area selezionata. Zone estese, lineamenti e disegni a tratto fine possono risultare poco naturali. Prova a lavorare su piccole sezioni.',
      'Al primo utilizzo la gomma IA scarica il modello e i file necessari per eseguirlo. Il ritocco mirato non usa un modello di IA.',
      'Il ritocco mantiene la trasparenza originale. I colori e i contorni vicino ai bordi trasparenti possono cambiare.',
    ],
    faq: [
      {
        question: 'Che differenza c’è tra gomma IA e ritocco mirato?',
        answer: 'La gomma IA usa i dettagli circostanti per ricostruire lo sfondo e rimuovere persone e oggetti da scene complesse. Il ritocco mirato usa i pixel vicini e di solito è più rapido per macchie e graffi su superfici uniformi.',
      },
      {
        question: 'Come tolgo i passanti o gli oggetti di troppo da una foto?',
        answer: 'Copri tutto l’oggetto e la sua ombra con il pennello, poi usa la gomma IA. Se restano tracce, ripassa con un pennello più piccolo o annulla e perfeziona la selezione.',
      },
      {
        question: 'Posso rimuovere scritte e filigrane?',
        answer: 'Sì, puoi eliminare testi, date, segni temporanei e filigrane dalle immagini di tua proprietà o che hai il permesso di modificare. Prova il ritocco mirato su sfondi semplici e la gomma IA su quelli complessi.',
      },
      {
        question: 'Come ottengo un risultato più naturale?',
        answer: 'Supera leggermente i bordi dell’oggetto lasciando abbastanza dettagli intorno come riferimento. Per motivi ripetuti o linee rette, prova a variare l’area di riferimento della gomma IA in modalità Avanzata.',
      },
      {
        question: 'Posso modificare PNG trasparenti e illustrazioni?',
        answer: 'Sì. Il ritocco conserva la trasparenza di personaggi, adesivi e illustrazioni. Usa un pennello piccolo e procedi per gradi sui contorni sottili, sul pelo e sui lineamenti.',
      },
      {
        question: 'La risoluzione resta invariata dopo l’esportazione?',
        answer: 'Sì, le dimensioni in pixel restano invariate. PNG è indicato per trasparenze e linee nette. Con JPEG e WebP puoi regolare la qualità per ridurre il peso del file. WebP è disponibile se il browser può codificarlo. JPEG riempie le zone trasparenti con il colore di sfondo scelto.',
      },
      {
        question: 'Le immagini vengono inviate a un server?',
        answer: 'No. La lettura dell’immagine, la modifica della selezione, l’elaborazione con IA e l’esportazione avvengono nel browser.',
      },
    ],
  },
  nl: {
    title: 'AI-gum - Ongewenste objecten uit foto’s verwijderen | Tool4Furry',
    h1: copy.nl.title,
    description: 'Verwijder gratis mensen, voorwerpen, tekst en watermerken uit foto’s. Schilder over de plek en laat AI die in je browser herstellen, zonder je foto te uploaden.',
    intro: 'Haal voorbijgangers en elektriciteitsdraden uit vakantiefoto’s, wis tekst uit schermafbeeldingen of werk kleine foutjes in illustraties en transparante stickers weg. AI vult de beschilderde plek in op basis van de kleuren, structuren en vormen eromheen. Voor vlekjes of krasjes op egale vlakken werkt de retoucheerkwast zonder dat je een model hoeft te downloaden.',
    headings: {
      steps: 'Zo verwijder je objecten uit een afbeelding',
      limitations: 'Tips en beperkingen',
      faq: 'Veelgestelde vragen',
    },
    steps: [
      '**Kies een afbeelding.** Sleep een stilstaande PNG-, JPEG-, WebP- of AVIF-afbeelding die je browser kan lezen naar de editor, of open die op je apparaat.',
      '**Schilder over het object.** Neem schaduwen en weerspiegelingen mee. Sleep met de linkermuisknop om te selecteren en met de rechter om delen van de selectie te wissen.',
      '**Bewerk de afbeelding.** Kies AI-gum of Retoucheerkwast. Houd de vergelijkingsknop ingedrukt voor het origineel of maak de bewerking ongedaan en pas de selectie aan.',
      '**Download het resultaat.** Standaard krijg je een PNG. Onder Geavanceerd kun je het referentiegebied van de AI-gum, het bestandsformaat en de kwaliteit aanpassen.',
    ],
    limitations: [
      'AI schat wat er op de geselecteerde plek hoort. Grote vlakken, gelaatstrekken en fijn lijnwerk kunnen onnatuurlijk ogen. Werk in kleine stappen.',
      'De AI-gum downloadt bij het eerste gebruik een model en de bestanden om het uit te voeren. De retoucheerkwast heeft geen AI-model nodig.',
      'De oorspronkelijke transparantie blijft behouden. Kleuren en contouren langs transparante randen kunnen veranderen.',
    ],
    faq: [
      {
        question: 'Wat is het verschil tussen de AI-gum en de retoucheerkwast?',
        answer: 'De AI-gum vult de selectie aan de hand van de omgeving en werkt goed voor mensen en voorwerpen tegen een drukke achtergrond. De retoucheerkwast gebruikt naburige pixels en is meestal sneller bij vlekjes en krasjes op egale vlakken.',
      },
      {
        question: 'Hoe haal ik voorbijgangers of voorwerpen uit een foto?',
        answer: 'Schilder over het hele object en de schaduw en gebruik de AI-gum. Werk restjes weg met een kleiner penseel of maak de bewerking ongedaan en verfijn de selectie.',
      },
      {
        question: 'Kan ik tekst en watermerken verwijderen?',
        answer: 'Ja, je kunt tekst, datums, tijdelijke labels en watermerken wissen uit eigen afbeeldingen of afbeeldingen die je mag bewerken. Probeer de retoucheerkwast bij eenvoudige achtergronden en de AI-gum bij drukke achtergronden.',
      },
      {
        question: 'Hoe krijg ik een natuurlijker resultaat?',
        answer: 'Schilder net over de rand van het object en laat voldoende details eromheen staan. Pas bij herhalende patronen of rechte lijnen het referentiegebied van de AI-gum aan onder Geavanceerd.',
      },
      {
        question: 'Kan ik transparante PNG’s en illustraties bewerken?',
        answer: 'Ja. De transparantie van personages, stickers en illustraties blijft behouden. Werk bij fijne contouren, vacht en gelaatstrekken in kleine stappen met een klein penseel.',
      },
      {
        question: 'Blijft de oorspronkelijke resolutie behouden?',
        answer: 'Ja, de afmetingen in pixels blijven gelijk. Gebruik PNG voor transparantie en strakke lijnen. Bij JPEG en WebP kun je de kwaliteit aanpassen voor een kleiner bestand. WebP is beschikbaar als de browser dit kan coderen. JPEG vult transparante delen met de gekozen achtergrondkleur.',
      },
      {
        question: 'Worden mijn afbeeldingen naar een server gestuurd?',
        answer: 'Nee. Het inlezen van de afbeelding, het bewerken van de selectie, de AI-bewerking en het exporteren gebeuren in je browser.',
      },
    ],
  },
  pl: {
    title: 'Gumka AI - Usuń niechciane obiekty ze zdjęć online | Tool4Furry',
    h1: copy.pl.title,
    description: 'Bezpłatnie usuń osoby, przedmioty, napisy i znaki wodne ze zdjęć. Zamaluj obszar, a AI uzupełni tło w przeglądarce bez wysyłania zdjęcia na serwer.',
    intro: 'Usuń przechodniów i przewody ze zdjęć z podróży, wymaż tekst ze zrzutu ekranu lub popraw drobne niedoskonałości ilustracji i naklejek z przezroczystym tłem. AI wypełni zamalowany obszar na podstawie kolorów, faktur i kształtów wokół niego. Do plam i rys na gładkim tle użyj retuszu punktowego bez pobierania modelu.',
    headings: {
      steps: 'Jak usunąć obiekty ze zdjęcia',
      limitations: 'Wskazówki i ograniczenia',
      faq: 'Częste pytania',
    },
    steps: [
      '**Wybierz obraz.** Przeciągnij do edytora statyczny obraz PNG, JPEG, WebP lub AVIF obsługiwany przez przeglądarkę albo otwórz go z urządzenia.',
      '**Zamaluj obiekt.** Uwzględnij cienie i odbicia. Przeciągnij z wciśniętym lewym przyciskiem myszy, aby zaznaczyć obszar, lub prawym, aby wymazać część zaznaczenia.',
      '**Wykonaj retusz.** Wybierz narzędzie Gumka AI lub Retusz punktowy. Przytrzymaj przycisk porównania, aby zobaczyć oryginał, albo cofnij zmianę i popraw zaznaczenie.',
      '**Pobierz wynik.** Domyślny format to PNG. W trybie zaawansowanym możesz zmienić obszar odniesienia gumki AI, format i jakość obrazu.',
    ],
    limitations: [
      'AI przewiduje zawartość zaznaczonego obszaru. Duże powierzchnie, rysy twarzy i drobne linie mogą wyglądać nienaturalnie. Spróbuj pracować na mniejszych fragmentach.',
      'Przy pierwszym użyciu gumki AI przeglądarka pobierze model i pliki potrzebne do jego uruchomienia. Retusz punktowy nie wymaga modelu AI.',
      'Retusz zachowuje oryginalną przezroczystość. Kolory i kontury przy przezroczystych krawędziach mogą się zmienić.',
    ],
    faq: [
      {
        question: 'Czym różni się gumka AI od retuszu punktowego?',
        answer: 'Gumka AI odtwarza tło na podstawie otoczenia, co ułatwia usuwanie ludzi i przedmiotów ze złożonego tła. Retusz punktowy korzysta z sąsiednich pikseli i zwykle szybciej usuwa plamki i rysy na gładkich powierzchniach.',
      },
      {
        question: 'Jak usunąć przechodniów lub zbędne przedmioty ze zdjęcia?',
        answer: 'Zamaluj cały obiekt wraz z cieniem i użyj gumki AI. Jeśli zostały ślady, popraw je mniejszym pędzlem lub cofnij zmianę i dopracuj zaznaczenie.',
      },
      {
        question: 'Czy mogę usunąć tekst i znaki wodne?',
        answer: 'Tak. Możesz usuwać napisy, daty, tymczasowe oznaczenia i znaki wodne z własnych obrazów lub takich, na których edycję masz zgodę. Na prostym tle wypróbuj retusz punktowy, a na złożonym gumkę AI.',
      },
      {
        question: 'Jak uzyskać bardziej naturalny efekt?',
        answer: 'Wyjdź nieco poza krawędzie obiektu, pozostawiając wokół dość szczegółów jako wzór. Przy powtarzalnych deseniach i prostych liniach zmień obszar odniesienia gumki AI w trybie zaawansowanym.',
      },
      {
        question: 'Czy mogę edytować przezroczyste pliki PNG i ilustracje?',
        answer: 'Tak. Rysunki postaci, naklejki i ilustracje zachowują przezroczystość. Cienkie kontury, sierść i rysy twarzy poprawiaj stopniowo małym pędzlem.',
      },
      {
        question: 'Czy po eksporcie zdjęcie zachowa rozdzielczość?',
        answer: 'Tak, wymiary w pikselach pozostają bez zmian. PNG sprawdza się przy przezroczystości i ostrych liniach. W JPEG i WebP można zmienić jakość, by zmniejszyć plik. WebP jest dostępny, gdy przeglądarka obsługuje jego kodowanie. JPEG wypełnia przezroczyste miejsca wybranym kolorem tła.',
      },
      {
        question: 'Czy obrazy są wysyłane na serwer?',
        answer: 'Nie. Wczytywanie obrazu, edycja zaznaczenia, przetwarzanie przez AI i eksport odbywają się w przeglądarce.',
      },
    ],
  },
  tr: {
    title: 'Yapay zekâ ile nesne silme - Fotoğraftan istenmeyen nesneleri kaldırın | Tool4Furry',
    h1: copy.tr.title,
    description: 'Fotoğraflardaki insanları, nesneleri, yazıları ve filigranları ücretsiz silin. Alanı boyayın, yapay zekâ görseli yüklemeden tarayıcınızda arka planı tamamlasın.',
    intro: 'Gezi fotoğraflarından yoldan geçenleri ve elektrik tellerini silin, ekran görüntülerindeki yazıları kaldırın veya çizimlerle şeffaf çıkartmalardaki küçük kusurları düzeltin. Yapay zekâ, boyadığınız alanı çevredeki renk, doku ve şekillere göre doldurur. Düz zeminlerdeki küçük leke ve çizikler için model indirmeden nokta rötuşunu kullanabilirsiniz.',
    headings: {
      steps: 'Görselden nesne nasıl silinir?',
      limitations: 'İpuçları ve sınırlamalar',
      faq: 'Sık sorulan sorular',
    },
    steps: [
      '**Görsel seçin.** Tarayıcınızın okuyabildiği hareketsiz bir PNG, JPEG, WebP veya AVIF görselini düzenleyiciye bırakın ya da cihazınızdan açın.',
      '**Nesneyi boyayın.** Gölgeleri ve yansımaları da kaplayın. Seçmek için farenin sol tuşuyla, seçimin bir kısmını silmek için sağ tuşuyla sürükleyin.',
      '**Görseli onarın.** YZ ile sil veya Nokta rötuşu seçeneğini kullanın. Orijinali görmek için karşılaştırma düğmesini basılı tutun ya da işlemi geri alıp seçimi düzeltin.',
      '**Sonucu indirin.** Varsayılan biçim PNG’dir. Gelişmiş modda yapay zekânın referans alanını, çıktı biçimini ve kaliteyi ayarlayabilirsiniz.',
    ],
    limitations: [
      'Yapay zekâ seçili alanda ne olabileceğini tahmin eder. Geniş alanlar, yüz hatları ve ince çizgiler doğal görünmeyebilir. Küçük bölümler hâlinde çalışmayı deneyin.',
      'YZ ile sil özelliği ilk kullanımda modeli ve çalışması için gerekli dosyaları indirir. Nokta rötuşu model gerektirmez.',
      'Onarım sırasında orijinal şeffaflık korunur. Şeffaf kenarların yakınındaki renkler ve konturlar değişebilir.',
    ],
    faq: [
      {
        question: 'YZ ile sil ve nokta rötuşu arasındaki fark nedir?',
        answer: 'Yapay zekâ çevredeki ayrıntılardan yararlanarak alanı doldurur. Karmaşık arka planlardaki insanları ve nesneleri silmek için uygundur. Nokta rötuşu komşu pikselleri kullanır ve düz yüzeylerdeki leke ve çizikleri genellikle daha hızlı giderir.',
      },
      {
        question: 'Fotoğraftan insanları veya fazladan nesneleri nasıl silerim?',
        answer: 'Nesnenin tamamını gölgesiyle birlikte boyayıp YZ ile sil seçeneğini kullanın. İz kalırsa daha küçük bir fırçayla düzeltin veya işlemi geri alıp seçimi değiştirin.',
      },
      {
        question: 'Yazı ve filigranları silebilir miyim?',
        answer: 'Size ait olan veya düzenleme izniniz bulunan görsellerden yazıları, tarihleri, geçici işaretleri ve filigranları silebilirsiniz. Sade arka planlarda nokta rötuşunu, ayrıntılı olanlarda yapay zekâyı deneyin.',
      },
      {
        question: 'Nasıl daha doğal bir sonuç alırım?',
        answer: 'Çevrede yeterince ayrıntı bırakarak nesnenin kenarlarını biraz aşın. Tekrarlayan desenlerde ve düz çizgilerde Gelişmiş modda yapay zekânın referans alanını değiştirmeyi deneyin.',
      },
      {
        question: 'Şeffaf PNG dosyalarını ve çizimleri düzenleyebilir miyim?',
        answer: 'Evet. Karakter çizimlerini, çıkartmaları ve illüstrasyonları düzeltirken şeffaflık korunur. İnce konturlarda, tüylerde ve yüz hatlarında küçük bir fırçayla adım adım çalışın.',
      },
      {
        question: 'Dışa aktarırken çözünürlük korunur mu?',
        answer: 'Evet, piksel boyutları aynı kalır. Şeffaflık ve keskin çizgiler için PNG uygundur. JPEG ve WebP kalitesini ayarlayarak dosyayı küçültebilirsiniz. WebP yalnızca tarayıcınız bu biçimde kodlama yapabiliyorsa sunulur. JPEG şeffaf alanları seçtiğiniz arka plan rengiyle doldurur.',
      },
      {
        question: 'Görsellerim sunucuya yüklenir mi?',
        answer: 'Hayır. Görseli okuma, seçimi düzenleme, yapay zekâ ile işleme ve dışa aktarma işlemlerinin tümü tarayıcınızda yapılır.',
      },
    ],
  },
  id: {
    title: 'Penghapus objek AI - Hilangkan objek yang mengganggu dari foto | Tool4Furry',
    h1: copy.id.title,
    description: 'Hapus orang, benda, tulisan, dan tanda air dari foto secara gratis. Tandai area dengan kuas agar AI memperbaikinya di peramban tanpa mengunggah gambar.',
    intro: 'Hilangkan orang yang lewat dan kabel listrik dari foto perjalanan, hapus teks pada tangkapan layar, atau rapikan detail ilustrasi dan stiker transparan. AI mengisi area yang Anda tandai berdasarkan warna, tekstur, dan bentuk di sekitarnya. Untuk noda dan goresan kecil pada latar polos, gunakan perbaikan area tanpa mengunduh model.',
    headings: {
      steps: 'Cara menghapus objek dari gambar',
      limitations: 'Tips dan batasan',
      faq: 'Pertanyaan umum',
    },
    steps: [
      '**Pilih gambar.** Letakkan gambar statis PNG, JPEG, WebP, atau AVIF yang didukung peramban di editor atau buka dari perangkat Anda.',
      '**Sapukan kuas pada objek.** Sertakan bayangan dan pantulannya. Seret dengan tombol kiri tetikus untuk memilih dan tombol kanan untuk menghapus bagian seleksi yang berlebih.',
      '**Perbaiki gambar.** Pilih Penghapus AI atau Perbaikan area. Tahan tombol perbandingan untuk melihat gambar asli atau urungkan perubahan dan sesuaikan seleksi.',
      '**Unduh hasilnya.** Format bawaan adalah PNG. Dalam mode Lanjutan, Anda dapat mengatur area acuan AI, format keluaran, dan kualitas gambar.',
    ],
    limitations: [
      'AI memperkirakan isi area yang dipilih. Hasil pada area luas, detail wajah, dan gambar bergaris halus bisa terlihat kurang alami. Coba kerjakan sedikit demi sedikit.',
      'Saat pertama digunakan, Penghapus AI mengunduh model dan berkas untuk menjalankannya. Perbaikan area tidak memerlukan model AI.',
      'Transparansi asli dipertahankan selama perbaikan. Warna dan garis tepi di dekat area transparan dapat berubah.',
    ],
    faq: [
      {
        question: 'Apa bedanya Penghapus AI dan Perbaikan area?',
        answer: 'Penghapus AI mengisi seleksi berdasarkan detail di sekitarnya, cocok untuk menghilangkan orang atau benda pada latar rumit. Perbaikan area memakai piksel di dekatnya dan biasanya lebih cepat untuk noda dan goresan kecil pada latar polos.',
      },
      {
        question: 'Bagaimana cara menghapus orang atau benda yang mengganggu dari foto?',
        answer: 'Sapukan kuas pada seluruh objek beserta bayangannya, lalu gunakan Penghapus AI. Jika masih ada bekas, ulangi dengan kuas lebih kecil atau urungkan perubahan dan rapikan seleksi.',
      },
      {
        question: 'Bisakah saya menghapus teks dan tanda air?',
        answer: 'Ya. Anda dapat menghapus teks, tanggal, penanda sementara, dan tanda air dari gambar milik Anda atau yang boleh Anda edit dengan izin pemiliknya. Coba perbaikan area untuk latar sederhana dan Penghapus AI untuk latar rumit.',
      },
      {
        question: 'Bagaimana agar hasilnya terlihat lebih alami?',
        answer: 'Pilih sedikit melewati tepi objek dan sisakan cukup detail di sekelilingnya sebagai acuan. Untuk pola berulang atau garis lurus, coba sesuaikan area acuan AI dalam mode Lanjutan.',
      },
      {
        question: 'Bisakah saya mengedit PNG transparan dan ilustrasi?',
        answer: 'Ya. Transparansi tetap terjaga saat Anda merapikan gambar karakter, stiker, dan ilustrasi. Gunakan kuas kecil secara bertahap untuk garis tepi halus, bulu, dan detail wajah.',
      },
      {
        question: 'Apakah resolusi asli tetap sama setelah diekspor?',
        answer: 'Ya, dimensi piksel tetap sama. PNG cocok untuk transparansi dan garis tajam. Kualitas JPEG dan WebP dapat diatur agar berkas lebih kecil. WebP tersedia jika peramban dapat menyandikan format tersebut. JPEG mengisi area transparan dengan warna latar yang dipilih.',
      },
      {
        question: 'Apakah gambar saya diunggah ke server?',
        answer: 'Tidak. Pembacaan gambar, pengaturan seleksi, pemrosesan AI, dan ekspor berlangsung di peramban Anda.',
      },
    ],
  },
} satisfies Record<keyof typeof copy, ToolPageContent>;
