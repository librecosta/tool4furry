import type { Locale } from '../../i18n/locale';
import type { ToolPageContent } from '../tool-content';
import { localizedToolCopy } from './tool-copy';

const copy = localizedToolCopy['background-remover'];

export const backgroundRemoverSeo = {
  "zh-Hant": {
    title: "免費線上圖片去背 - AI 去背與透明背景 | Tool4Furry",
    h1: copy["zh-Hant"].title,
    description: "免費使用 AI 在瀏覽器本機去背，無須上傳圖片。支援快速與精細去背、手動修邊、背景替換、裁切，以及 PNG、WebP 或 JPEG 匯出。",
    intro: "移除圖片背景、修整遮罩、替換背景並匯出。適用於照片、獸設插畫、頭像與貼圖，全程在瀏覽器本機處理。",
    features: [
      "**本機 AI 去背。** 可選快速或精細去背。",
      "**手動修邊。** 使用筆刷擦除或復原細節，也能調整遮罩。",
      "**魔法編輯。** 在相連區域或整張圖片中，擦除或復原相近的顏色。",
      "**前後比較。** 拖曳分隔線比對原圖與結果。",
      "**替換背景。** 保留透明背景、使用純色、模糊原圖，或選用本機圖片和精選素材。",
      "**彈性匯出。** 支援裁切、旋轉、翻轉、等比例縮放，並可匯出 PNG、WebP 或 JPEG。",
    ],
    steps: [
      "**匯入圖片。** 選取或拖入檔案，也可從剪貼簿貼上。",
      "**移除背景。** 選擇快速或精細去背，然後開始處理。",
      "**修整結果。** 使用筆刷、魔法工具或遮罩調整，再和原圖比較。",
      "**調整並匯出。** 設定背景與裁切範圍，再選擇格式、可用的畫質選項和縮放比例。",
    ],
    limitations: [
      "支援瀏覽器能解碼的靜態圖片。",
      "首次自動去背需要載入模型及推論執行環境。",
      "可使用 WebGPU 或由 CPU 執行的 WASM，實際可用性依瀏覽器及裝置而定。",
      "精細去背需要較多記憶體和運算資源。",
      "自動分割結果可能需要手動修邊。",
      "PNG 和 WebP 可保留透明度，JPEG 則要求結果完全不透明。",
      "每次處理一張圖片，暫不支援批次處理或動畫去背。",
    ],
    faq: [
      {
        question: "圖片會上傳到伺服器嗎？",
        answer: "不會。圖片讀取、AI 去背、編輯和匯出都在目前的瀏覽器中完成。自動去背會載入模型及推論資源，使用者的圖片會留在本機。",
      },
      {
        question: "快速去背和精細去背有什麼差別？",
        answer: "快速去背使用較輕量的模型。精細去背的模型較大，通常更適合複雜主體、毛髮和細節豐富的插畫，也需要較多記憶體與運算資源。",
      },
      {
        question: "為什麼第一次去背要等比較久？",
        answer: "首次使用需要準備模型和推論執行環境。只要已初始化的工作階段仍然有效，就能用相同的模型與執行後端繼續處理。",
      },
      {
        question: "不支援 WebGPU 還能使用嗎？",
        answer: "可嘗試透過 WASM 用 CPU 執行去背。實際處理能力取決於瀏覽器、裝置效能和記憶體。",
      },
      {
        question: "可以處理獸設插畫和獸裝照片嗎？",
        answer: "可以。適用於角色插畫、獸裝照片、頭像與貼圖。毛髮、描邊、細線和誤刪的裝飾都可用復原筆刷或魔法工具修整。",
      },
      {
        question: "魔法擦除跟一般擦除有什麼不同？",
        answer: "一般擦除會依照筆刷軌跡修改遮罩。魔法擦除按原圖顏色尋找相連區域或全圖中的相近顏色。魔法復原的作用相反，兩種魔法操作都可復原。",
      },
      {
        question: "如何儲存透明背景的圖片？",
        answer: "將輸出背景設為透明，匯出 PNG 或保留透明度的 WebP。也可選擇去除透明留白。",
      },
      {
        question: "去背會降低圖片解析度嗎？",
        answer: "預設保留原圖的像素尺寸。主動裁切或縮放會改變輸出尺寸，遮罩精細度、邊緣處理與失真壓縮也可能影響畫質。",
      },
    ],
  },
  "ja": {
    title: "無料のAI背景削除 – 画像の背景を透過 | Tool4Furry",
    h1: copy["ja"].title,
    description: "無料の AI 背景削除で画像の背景を端末内で除去。輪郭の手直し、背景の差し替え、切り抜き、PNG・WebP・JPEG の書き出しができ、画像のアップロードは不要です。",
    intro: "背景を削除した画像のマスクを整え、背景を差し替えて書き出せます。写真、ケモノキャラクターのイラスト、アバター、ステッカーに。処理はすべてブラウザー内で行います。",
    features: [
      "**ローカル AI。** クイックと高精度の背景除去を選べます。",
      "**輪郭の手直し。** ブラシで消去・復元し、マスクを調整できます。",
      "**マジック編集。** 隣接する範囲や画像全体から似た色を消去・復元できます。",
      "**前後の比較。** 分割線をドラッグして元画像と結果を見比べられます。",
      "**背景の差し替え。** 透過、単色、元画像のぼかし、手元の画像やおすすめ素材から選べます。",
      "**書き出し。** 切り抜き、回転、反転、比率を保った拡大・縮小を行い、PNG、WebP、JPEG で保存できます。",
    ],
    steps: [
      "**画像を取り込む。** ファイルを選択、ドロップ、またはクリップボードから貼り付けます。",
      "**背景を除去する。** クイックか高精度を選んで実行します。",
      "**切り抜きを整える。** ブラシやマジックツールで手直しし、マスクを調整して元画像と比べます。",
      "**仕上げて書き出す。** 背景や切り抜き範囲を設定し、形式、対応する画質設定、拡大・縮小率を選びます。",
    ],
    limitations: [
      "ブラウザーで読み込める静止画像に対応します。",
      "初回の自動除去ではモデルと推論ランタイムを読み込みます。",
      "WebGPU または CPU 上で動作する WASM を利用できます。対応状況はブラウザーと端末によって異なります。",
      "高精度モードはより多くのメモリと処理能力を必要とします。",
      "自動処理の結果は手直しが必要な場合があります。",
      "PNG と WebP は透明部分を保持できます。JPEG で保存するには画像全体が不透明である必要があります。",
      "処理は一度に一枚です。一括処理やアニメーションの背景除去には対応していません。",
    ],
    faq: [
      {
        question: "画像はサーバーにアップロードされますか？",
        answer: "いいえ。画像の読み込み、AI 背景除去、編集、書き出しはすべてブラウザー内で行います。自動除去に必要なモデルやランタイムは読み込みますが、画像は送信しません。",
      },
      {
        question: "クイックと高精度の違いは何ですか？",
        answer: "クイックは軽量モデルを使用します。高精度はより大きなモデルで、複雑な被写体、毛並み、細かなイラストに適する一方、多くのメモリと処理能力を使います。",
      },
      {
        question: "初回の背景除去に時間がかかるのはなぜですか？",
        answer: "初回はモデルと推論ランタイムを準備します。初期化済みのセッションが有効な間は、同じモデルと実行方式で再利用できます。",
      },
      {
        question: "WebGPU が使えなくても処理できますか？",
        answer: "WASM を選ぶと CPU で処理を試せます。実行できる範囲はブラウザー、端末の性能、メモリによって異なります。",
      },
      {
        question: "ケモノのイラストや着ぐるみ写真にも使えますか？",
        answer: "はい。キャラクターイラスト、着ぐるみ写真、アバター、ステッカーなどに使えます。毛並みや細い線、消えた装飾は復元ブラシやマジックツールで整えられます。",
      },
      {
        question: "マジック消去と通常の消去はどう違いますか？",
        answer: "通常の消去はブラシでなぞった部分のマスクを変更します。マジック消去は元画像の色をもとに、隣接範囲や画像全体の似た色を探します。マジック復元は逆の操作で、どちらも取り消せます。",
      },
      {
        question: "透明な背景のまま保存するには？",
        answer: "出力背景を透明にし、透明部分を保持できる PNG または WebP で書き出します。透明な余白の削除も選べます。",
      },
      {
        question: "背景を除去すると解像度は下がりますか？",
        answer: "切り抜きや拡大・縮小をしなければ、元のピクセル寸法を保ちます。マスクの精度、輪郭処理、非可逆圧縮によって画質は変わることがあります。",
      },
    ],
  },
  "ko": {
    title: "무료 AI 배경 제거 – 이미지 배경 지우기 | Tool4Furry",
    h1: copy["ko"].title,
    description: "이미지를 업로드하지 않고 브라우저에서 무료로 AI 배경 제거를 하세요. 가장자리를 보정하고 배경을 교체하거나 잘라 PNG, WebP, JPEG로 내보낼 수 있습니다.",
    intro: "배경을 제거하고 마스크를 다듬은 뒤 배경을 교체하거나 이미지를 내보낼 수 있습니다. 사진, 퍼리 캐릭터 일러스트, 아바타, 스티커에 활용할 수 있으며 모든 처리는 브라우저 안에서 이뤄집니다.",
    features: [
      "**기기 내 AI.** 빠른 제거 또는 정밀 제거를 선택하세요.",
      "**가장자리 보정.** 브러시로 지우거나 복원하고 마스크를 조정하세요.",
      "**마법 편집.** 인접 영역이나 전체 이미지에서 비슷한 색상을 지우거나 복원하세요.",
      "**전후 비교.** 구분선을 끌어 원본과 결과를 비교하세요.",
      "**배경 교체.** 투명 배경, 단색, 흐린 원본, 로컬 이미지 또는 추천 소재를 사용할 수 있습니다.",
      "**다양한 내보내기.** 자르기, 회전, 반전, 비율 유지 크기 조정을 거쳐 PNG, WebP, JPEG로 저장하세요.",
    ],
    steps: [
      "**이미지 가져오기.** 파일을 선택하거나 끌어 놓거나 클립보드에서 붙여넣으세요.",
      "**배경 제거.** 빠른 제거 또는 정밀 제거를 선택해 실행하세요.",
      "**결과 다듬기.** 브러시와 마법 도구로 손보고 마스크를 조정한 뒤 원본과 비교하세요.",
      "**마무리 및 내보내기.** 배경과 자르기 영역을 정하고 형식, 지원되는 품질 옵션, 크기 비율을 선택하세요.",
    ],
    limitations: [
      "브라우저에서 디코딩할 수 있는 정지 이미지를 지원합니다.",
      "처음 자동 제거를 실행할 때 모델과 추론 런타임을 불러옵니다.",
      "WebGPU 또는 CPU에서 실행하는 WASM을 사용할 수 있으며, 지원 여부는 브라우저와 기기에 따라 달라집니다.",
      "정밀 제거에는 메모리와 연산 자원이 더 필요합니다.",
      "자동으로 분리한 결과는 가장자리를 손봐야 할 수 있습니다.",
      "PNG와 WebP는 투명도를 유지할 수 있습니다. JPEG로 저장하려면 결과가 완전히 불투명해야 합니다.",
      "한 번에 한 장만 처리합니다. 일괄 처리와 애니메이션 배경 제거는 지원하지 않습니다.",
    ],
    faq: [
      {
        question: "이미지가 서버에 업로드되나요?",
        answer: "아니요. 이미지 읽기, AI 배경 제거, 편집, 내보내기는 모두 브라우저에서 진행됩니다. 자동 제거에 필요한 모델과 실행 파일만 불러오며 이미지는 전송하지 않습니다.",
      },
      {
        question: "빠른 제거와 정밀 제거는 무엇이 다른가요?",
        answer: "빠른 제거는 더 작은 모델을 사용합니다. 정밀 제거는 더 큰 모델을 사용해 복잡한 피사체, 털, 세부 묘사가 많은 일러스트에 대체로 더 적합하며 메모리와 연산 자원도 더 필요합니다.",
      },
      {
        question: "처음엔 왜 오래 걸리나요?",
        answer: "처음에는 모델과 추론 런타임을 준비해야 합니다. 초기화한 세션이 유지되는 동안에는 같은 모델과 실행 방식으로 재사용할 수 있습니다.",
      },
      {
        question: "WebGPU 없이도 사용할 수 있나요?",
        answer: "WASM을 선택해 CPU로 배경 제거를 시도할 수 있습니다. 처리할 수 있는 범위는 브라우저, 기기 성능, 메모리에 따라 다릅니다.",
      },
      {
        question: "퍼리 캐릭터 일러스트나 퍼슈트 사진에도 쓸 수 있나요?",
        answer: "네. 캐릭터 일러스트, 퍼슈트 사진, 아바타, 스티커에 사용할 수 있습니다. 털, 가는 윤곽선, 지워진 장식은 복원 브러시나 마법 도구로 손볼 수 있습니다.",
      },
      {
        question: "마법 지우개와 일반 지우기는 어떻게 다른가요?",
        answer: "일반 지우기는 브러시가 지나간 부분의 마스크를 수정합니다. 마법 지우개는 원본 색상을 기준으로 인접 영역이나 전체 이미지에서 비슷한 색상을 찾습니다. 마법 복원은 반대로 작동하며 두 마법 편집 모두 실행 취소할 수 있습니다.",
      },
      {
        question: "투명 배경으로 저장하려면 어떻게 하나요?",
        answer: "출력 배경을 투명으로 정하고 투명도를 유지하는 PNG 또는 WebP로 내보내세요. 투명 여백을 잘라낼 수도 있습니다.",
      },
      {
        question: "배경을 지우면 해상도가 낮아지나요?",
        answer: "자르거나 크기 비율을 바꾸지 않으면 원본 픽셀 크기를 유지합니다. 마스크 정밀도, 가장자리 처리, 손실 압축 등은 이미지 품질에 영향을 줄 수 있습니다.",
      },
    ],
  },
  "es": {
    title: "Eliminar fondos de imágenes gratis con IA | Tool4Furry",
    h1: copy["es"].title,
    description: "Elimina fondos gratis con IA local. Retoca los bordes, cambia el fondo, recorta y exporta en PNG, WebP o JPEG sin subir tus imágenes.",
    intro: "Elimina el fondo, ajusta la máscara, sustituye el fondo y exporta la imagen. Ideal para fotos, ilustraciones furry, avatares y pegatinas. Todo se procesa en tu navegador.",
    features: [
      "**IA local.** Elige la eliminación rápida o precisa.",
      "**Retoque de bordes.** Borra o recupera detalles con el pincel y ajusta la máscara.",
      "**Edición mágica.** Borra o restaura colores similares en una zona contigua o en toda la imagen.",
      "**Antes y después.** Arrastra el separador para comparar la imagen original y el resultado.",
      "**Fondos.** Usa transparencia, un color sólido, el original desenfocado, una imagen local o un recurso destacado.",
      "**Exportación flexible.** Recorta, gira, voltea o cambia la escala sin perder las proporciones y guarda en PNG, WebP o JPEG.",
    ],
    steps: [
      "**Importa una imagen.** Selecciona un archivo, arrástralo a la zona de trabajo o pégalo desde el portapapeles.",
      "**Elimina el fondo.** Elige la eliminación rápida o precisa y ejecútala.",
      "**Retoca el recorte.** Utiliza los pinceles, las herramientas mágicas o los ajustes de máscara y compara con la imagen original.",
      "**Finaliza y exporta.** Ajusta el fondo y el encuadre, y elige el formato, la calidad si se puede ajustar y la escala.",
    ],
    limitations: [
      "Admite imágenes estáticas que tu navegador pueda decodificar.",
      "La primera eliminación automática carga el modelo y el entorno de inferencia.",
      "WebGPU y WASM en la CPU dependen del navegador y del dispositivo.",
      "La eliminación precisa necesita más memoria y capacidad de cálculo.",
      "Puede que tengas que retocar los bordes después de la separación automática.",
      "PNG y WebP admiten transparencia. JPEG requiere que el resultado sea completamente opaco.",
      "Procesa una imagen cada vez. No admite procesamiento por lotes ni eliminación de fondos en animaciones.",
    ],
    faq: [
      {
        question: "¿Se suben mis imágenes a un servidor?",
        answer: "No. El navegador abre, procesa, edita y exporta las imágenes en tu dispositivo. La eliminación automática carga los archivos del modelo y el entorno de ejecución sin subir las imágenes.",
      },
      {
        question: "¿En qué se diferencian los modos rápido y preciso?",
        answer: "El modo rápido usa un modelo más ligero. El modo preciso suele ir mejor con sujetos complejos, pelaje e ilustraciones detalladas, pero usa más memoria y capacidad de cálculo.",
      },
      {
        question: "¿Por qué tarda más la primera eliminación del fondo?",
        answer: "El navegador tiene que preparar los archivos del modelo y el entorno de inferencia. Mientras la sesión inicializada siga activa, se puede reutilizar con el mismo modelo y modo de ejecución.",
      },
      {
        question: "¿Puedo usarlo sin WebGPU?",
        answer: "Prueba con WASM para ejecutar la eliminación en la CPU. Lo que puedas procesar dependerá del navegador, el rendimiento del dispositivo y su memoria.",
      },
      {
        question: "¿Sirve para ilustraciones de fursonas y fotos de fursuits?",
        answer: "Sí. Puedes usarlo con ilustraciones de personajes, fotos de fursuits, avatares y pegatinas. Recupera pelaje, líneas finas y adornos con el pincel de restauración o las herramientas mágicas.",
      },
      {
        question: "¿En qué se diferencia el borrado mágico del normal?",
        answer: "El borrado normal cambia la máscara donde pasa el pincel. El borrado mágico busca colores similares de la imagen original en una zona contigua o en toda la imagen. La restauración mágica hace lo contrario. Ambas ediciones mágicas se pueden deshacer.",
      },
      {
        question: "¿Cómo guardo una imagen con fondo transparente?",
        answer: "Elige un fondo de salida transparente y exporta en PNG o WebP con transparencia. También puedes quitar los bordes transparentes.",
      },
      {
        question: "¿Se reduce la resolución al eliminar el fondo?",
        answer: "Las dimensiones originales en píxeles se mantienen salvo que recortes o cambies la escala de exportación. La precisión de la máscara, el tratamiento de los bordes y la compresión con pérdida pueden afectar a la calidad.",
      },
    ],
  },
  "pt-BR": {
    title: "Remover fundo de imagens grátis com IA | Tool4Furry",
    h1: copy["pt-BR"].title,
    description: "Remova o fundo de imagens de graça com IA local. Refine as bordas, troque o fundo, recorte e exporte em PNG, WebP ou JPEG sem enviar suas imagens.",
    intro: "Remova o fundo, ajuste a máscara, troque o fundo e exporte a imagem. Para fotos, ilustrações furry, avatares e figurinhas. O navegador faz todo o processamento no seu dispositivo.",
    features: [
      "**IA local.** Escolha a remoção rápida ou precisa.",
      "**Retoque de bordas.** Apague ou restaure detalhes com o pincel e ajuste a máscara.",
      "**Edição mágica.** Apague ou restaure cores semelhantes em uma área conectada ou na imagem inteira.",
      "**Antes e depois.** Arraste o divisor para comparar a imagem original com o resultado.",
      "**Troca de fundo.** Use transparência, uma cor sólida, a imagem original desfocada, uma imagem local ou uma imagem em destaque.",
      "**Exportação flexível.** Recorte, gire, vire ou redimensione proporcionalmente e salve em PNG, WebP ou JPEG.",
    ],
    steps: [
      "**Importe uma imagem.** Selecione um arquivo, arraste-o até a área de trabalho ou cole uma imagem da área de transferência.",
      "**Remova o fundo.** Escolha a remoção rápida ou precisa e execute o processamento.",
      "**Refine o recorte.** Use pincéis, ferramentas mágicas ou ajustes de máscara e compare com a imagem original.",
      "**Finalize e exporte.** Ajuste o fundo e o recorte. Depois, escolha o formato, a qualidade quando disponível e a escala.",
    ],
    limitations: [
      "Aceita imagens estáticas que o navegador consegue decodificar.",
      "Na primeira remoção automática, o navegador carrega o modelo e o ambiente de inferência.",
      "WebGPU e WASM na CPU estão disponíveis conforme o navegador e o dispositivo.",
      "A remoção precisa exige mais memória e capacidade de processamento.",
      "A separação automática pode exigir retoques manuais.",
      "PNG e WebP podem manter a transparência. JPEG exige um resultado totalmente opaco.",
      "Uma imagem é processada por vez. Não há processamento em lote nem remoção de fundo de animações.",
    ],
    faq: [
      {
        question: "Minhas imagens são enviadas para um servidor?",
        answer: "Não. A abertura, a remoção com IA, a edição e a exportação acontecem no navegador. A remoção automática carrega os arquivos do modelo e do ambiente de execução, sem enviar suas imagens.",
      },
      {
        question: "Qual é a diferença entre a remoção rápida e a precisa?",
        answer: "A rápida usa um modelo mais leve. A precisa usa um modelo maior, geralmente mais adequado para objetos complexos, pelos e ilustrações detalhadas, e precisa de mais memória e capacidade de processamento.",
      },
      {
        question: "Por que a primeira remoção demora mais?",
        answer: "O navegador precisa preparar os arquivos do modelo e o ambiente de inferência. Enquanto a sessão inicializada estiver ativa, é possível reutilizá-la com o mesmo modelo e modo de execução.",
      },
      {
        question: "Posso usar sem WebGPU?",
        answer: "Experimente WASM para processar na CPU. O resultado depende do navegador, do desempenho do dispositivo e da memória disponível.",
      },
      {
        question: "Funciona com ilustrações de fursonas e fotos de fursuits?",
        answer: "Sim. Você pode usar ilustrações de personagens, fotos de fursuits, avatares e figurinhas. Para recuperar pelos, linhas finas e enfeites apagados, use o pincel de restauração ou as ferramentas mágicas.",
      },
      {
        question: "Qual é a diferença entre a borracha mágica e a comum?",
        answer: "A borracha comum altera a máscara onde o pincel passa. A mágica usa as cores do original para encontrar cores semelhantes em uma área conectada ou na imagem inteira. A restauração mágica faz o contrário. As duas ações mágicas podem ser desfeitas.",
      },
      {
        question: "Como salvo uma imagem com fundo transparente?",
        answer: "Defina o fundo de saída como transparente e exporte em PNG ou WebP com transparência. Você também pode remover as bordas transparentes.",
      },
      {
        question: "Remover o fundo reduz a resolução?",
        answer: "As dimensões originais em pixels são mantidas por padrão. Recortar ou mudar a escala altera o tamanho final. A precisão da máscara, o tratamento das bordas e a compressão com perdas podem afetar a qualidade.",
      },
    ],
  },
  "de": {
    title: "Kostenloser KI-Hintergrundentferner – Bilder freistellen | Tool4Furry",
    h1: copy["de"].title,
    description: "Entferne Bildhintergründe kostenlos mit lokaler KI. Bearbeite Kanten, tausche den Hintergrund aus und exportiere als PNG, WebP oder JPEG – ohne Upload.",
    intro: "Stelle Motive frei, verfeinere die Maske, tausche den Hintergrund aus und exportiere dein Bild. Für Fotos, Furry-Illustrationen, Avatare und Sticker. Alles wird lokal im Browser verarbeitet.",
    features: [
      "**Lokale KI.** Wähle zwischen schnellem und präzisem Freistellen.",
      "**Kanten bearbeiten.** Radiere oder stelle Details mit dem Pinsel wieder her und passe die Maske an.",
      "**Magisch bearbeiten.** Entferne oder stelle ähnliche Farben in zusammenhängenden Bereichen oder im ganzen Bild wieder her.",
      "**Vorher und nachher.** Ziehe die Trennlinie, um Original und Ergebnis zu vergleichen.",
      "**Hintergrund tauschen.** Nutze Transparenz, eine Vollfarbe, ein unscharfes Original, ein eigenes Bild oder ein ausgewähltes Motiv.",
      "**Flexibler Export.** Schneide zu, drehe, spiegle oder skaliere proportional und speichere als PNG, WebP oder JPEG.",
    ],
    steps: [
      "**Bild importieren.** Wähle eine Datei, ziehe sie in die Arbeitsfläche oder füge sie aus der Zwischenablage ein.",
      "**Hintergrund entfernen.** Wähle den schnellen oder präzisen Modus und starte ihn.",
      "**Ergebnis verfeinern.** Nutze Pinsel, magische Werkzeuge oder die Maskenanpassung und vergleiche mit dem Original.",
      "**Fertigstellen und exportieren.** Lege Hintergrund und Zuschnitt fest. Wähle dann Format, verfügbare Qualität und Skalierung.",
    ],
    limitations: [
      "Verarbeitet statische Bilder, die dein Browser lesen kann.",
      "Beim ersten automatischen Freistellen werden Modell und Laufzeit geladen.",
      "Je nach Browser und Gerät stehen WebGPU und WASM auf der CPU zur Verfügung.",
      "Der präzise Modus benötigt mehr Speicher und Rechenleistung.",
      "Automatisch getrennte Kanten müssen eventuell nachbearbeitet werden.",
      "PNG und WebP können Transparenz erhalten. JPEG setzt ein vollständig deckendes Ergebnis voraus.",
      "Es wird ein Bild pro Durchlauf verarbeitet. Stapelverarbeitung und das Freistellen von Animationen sind nicht verfügbar.",
    ],
    faq: [
      {
        question: "Werden meine Bilder auf einen Server hochgeladen?",
        answer: "Nein. Der Browser öffnet, verarbeitet, bearbeitet und exportiert die Bilder lokal. Für die KI werden Modell- und Laufzeitdateien geladen, deine Bilder bleiben auf dem Gerät.",
      },
      {
        question: "Wie unterscheiden sich der schnelle und der präzise Modus?",
        answer: "Der schnelle Modus nutzt ein kleineres Modell. Das größere Modell im präzisen Modus eignet sich meist besser für komplexe Motive, Fell und detailreiche Illustrationen, braucht aber mehr Speicher und Rechenleistung.",
      },
      {
        question: "Warum dauert das erste Freistellen länger?",
        answer: "Beim ersten Mal bereitet der Browser Modell und Laufzeit vor. Eine initialisierte Sitzung lässt sich mit demselben Modell und derselben Ausführungsart verwenden, solange sie aktiv bleibt.",
      },
      {
        question: "Kann ich ohne WebGPU arbeiten?",
        answer: "Du kannst WASM ausprobieren, um die Freistellung auf der CPU auszuführen. Was möglich ist, hängt von Browser, Geräteleistung und Speicher ab.",
      },
      {
        question: "Funktioniert das auch bei Fursona-Zeichnungen und Fursuit-Fotos?",
        answer: "Ja. Das Werkzeug eignet sich für Charakterillustrationen, Fursuit-Fotos, Avatare und Sticker. Entfernte Konturen, Fell und kleine Verzierungen kannst du mit dem Pinsel oder den magischen Werkzeugen wiederherstellen.",
      },
      {
        question: "Was unterscheidet magisches Radieren vom normalen Radieren?",
        answer: "Der Radierer bearbeitet die Maske entlang des Pinselstrichs. Magisches Radieren sucht anhand der Originalfarben ähnliche Pixel in einem zusammenhängenden Bereich oder im ganzen Bild. Magisches Wiederherstellen kehrt die Wirkung um. Beide magischen Aktionen lassen sich rückgängig machen.",
      },
      {
        question: "Wie speichere ich ein Bild mit transparentem Hintergrund?",
        answer: "Wähle einen transparenten Ausgabehintergrund und speichere als PNG oder WebP mit Transparenz. Falls gewünscht, schneide transparente Ränder weg.",
      },
      {
        question: "Verringert Freistellen die Auflösung?",
        answer: "Die ursprünglichen Pixelmaße bleiben standardmäßig erhalten. Zuschnitt oder Skalierung ändern die Ausgabegröße. Maskengenauigkeit, Kantenbearbeitung und verlustbehaftete Kompression können die Bildqualität beeinflussen.",
      },
    ],
  },
  "fr": {
    title: "Détourage IA gratuit – Supprimer l’arrière-plan d’une image | Tool4Furry",
    h1: copy["fr"].title,
    description: "Supprimez gratuitement le fond d’une image avec une IA locale. Affinez les contours, changez le fond, recadrez et exportez en PNG, WebP ou JPEG sans envoyer vos images.",
    intro: "Détourez vos images, affinez le masque, changez l’arrière-plan et exportez le résultat. Pour les photos, illustrations furry, avatars et autocollants. Tout est traité localement dans le navigateur.",
    features: [
      "**IA locale.** Choisissez le détourage rapide ou précis.",
      "**Retouche des contours.** Effacez ou restaurez des détails au pinceau et ajustez le masque.",
      "**Retouche magique.** Effacez ou restaurez les couleurs similaires dans une zone contiguë ou dans toute l’image.",
      "**Avant/après.** Faites glisser le séparateur pour comparer l’original et le résultat.",
      "**Changement de fond.** Conservez la transparence ou utilisez un fond uni, l’original flouté, une image locale ou un visuel sélectionné.",
      "**Export flexible.** Recadrez, faites pivoter, retournez ou redimensionnez proportionnellement avant d’enregistrer en PNG, WebP ou JPEG.",
    ],
    steps: [
      "**Importer une image.** Sélectionnez ou déposez un fichier, ou collez une image depuis le presse-papiers.",
      "**Supprimer le fond.** Choisissez le détourage rapide ou précis, puis lancez-le.",
      "**Affiner le résultat.** Retouchez au pinceau ou avec les outils magiques, ajustez le masque et comparez avec l’original.",
      "**Finaliser et exporter.** Réglez le fond et le cadrage, puis choisissez le format, la qualité si elle est réglable et l’échelle.",
    ],
    limitations: [
      "Les images fixes que votre navigateur sait décoder sont prises en charge.",
      "Le premier détourage automatique charge le modèle et l’environnement d’inférence.",
      "WebGPU et WASM sur le processeur sont disponibles selon votre navigateur et votre appareil.",
      "Le mode précis demande plus de mémoire et de puissance de calcul.",
      "Le détourage automatique peut demander des retouches manuelles.",
      "PNG et WebP peuvent conserver la transparence. Le JPEG exige un résultat entièrement opaque.",
      "Une seule image à la fois. Le traitement par lot et le détourage d’animations ne sont pas pris en charge.",
    ],
    faq: [
      {
        question: "Mes images sont-elles envoyées à un serveur ?",
        answer: "Non. L’ouverture, le détourage IA, la retouche et l’export s’effectuent dans votre navigateur. Le détourage automatique charge les fichiers du modèle et de l’environnement d’exécution, sans envoyer vos images.",
      },
      {
        question: "Quelle différence entre les modes rapide et précis ?",
        answer: "Le mode rapide utilise un modèle léger. Le mode précis utilise un modèle plus volumineux, généralement mieux adapté aux sujets complexes, à la fourrure et aux illustrations détaillées. Il requiert plus de mémoire et de calcul.",
      },
      {
        question: "Pourquoi le premier détourage est-il plus long ?",
        answer: "Le navigateur prépare d’abord le modèle et l’environnement d’inférence. Tant que la session initialisée reste active, elle peut être réutilisée avec le même modèle et le même mode d’exécution.",
      },
      {
        question: "Puis-je utiliser l’outil sans WebGPU ?",
        answer: "Essayez WASM pour lancer le détourage sur le processeur. Les possibilités dépendent du navigateur, des performances de l’appareil et de sa mémoire.",
      },
      {
        question: "L’outil fonctionne-t-il avec les illustrations de fursonas et les photos de fursuits ?",
        answer: "Oui. Il convient aux illustrations de personnages, aux photos de fursuits, aux avatars et aux autocollants. Récupérez les poils, les traits fins et les ornements effacés avec le pinceau de restauration ou les outils magiques.",
      },
      {
        question: "Quelle différence entre la gomme magique et la gomme classique ?",
        answer: "La gomme classique modifie le masque sous le pinceau. La gomme magique repère les couleurs similaires d’après l’original, dans une zone contiguë ou dans toute l’image. La restauration magique inverse l’effet. Les deux retouches magiques sont annulables.",
      },
      {
        question: "Comment conserver un fond transparent ?",
        answer: "Choisissez un fond de sortie transparent et exportez en PNG ou en WebP avec transparence. Vous pouvez aussi rogner les bords transparents.",
      },
      {
        question: "Le détourage réduit-il la résolution ?",
        answer: "Les dimensions en pixels sont conservées par défaut, sauf si vous recadrez ou changez l’échelle. La précision du masque, le traitement des contours et la compression avec perte peuvent toutefois modifier la qualité.",
      },
    ],
  },
  "ru": {
    title: "Бесплатное удаление фона с ИИ – убрать фон изображения | Tool4Furry",
    h1: copy["ru"].title,
    description: "Удаляйте фон бесплатно с помощью локального ИИ. Обрабатывайте края, заменяйте фон, кадрируйте и сохраняйте PNG, WebP или JPEG без отправки изображений на сервер.",
    intro: "Удалите фон, доработайте маску, замените фон и сохраните изображение. Подходит для фотографий, фурри-иллюстраций, аватаров и стикеров. Вся обработка выполняется в браузере.",
    features: [
      "**Локальный ИИ.** Выберите быстрое или точное удаление фона.",
      "**Обработка краёв.** Стирайте и восстанавливайте детали кистью, настраивайте маску.",
      "**Волшебные инструменты.** Стирайте или восстанавливайте похожие цвета в смежной области или на всём изображении.",
      "**До и после.** Перетаскивайте разделитель, чтобы сравнивать оригинал и результат.",
      "**Замена фона.** Используйте прозрачность, однотонный цвет, размытый оригинал, свой файл или изображение из подборки.",
      "**Гибкий экспорт.** Кадрируйте, поворачивайте, отражайте и масштабируйте с сохранением пропорций. Сохраняйте в PNG, WebP или JPEG.",
    ],
    steps: [
      "**Импортируйте изображение.** Выберите файл, перетащите его или вставьте изображение из буфера обмена.",
      "**Удалите фон.** Выберите быстрый или точный режим и запустите обработку.",
      "**Уточните результат.** Доработайте края кистями и волшебными инструментами, настройте маску и сравните с оригиналом.",
      "**Завершите работу и экспортируйте.** Настройте фон и кадрирование, выберите формат, доступный параметр качества и масштаб.",
    ],
    limitations: [
      "Поддерживаются статичные изображения, которые браузер может декодировать.",
      "При первом автоматическом удалении фона загружаются модель и среда выполнения.",
      "Доступность WebGPU и WASM на процессоре зависит от браузера и устройства.",
      "Точный режим требует больше памяти и вычислительных ресурсов.",
      "Результат автоматического выделения может потребовать ручной доработки.",
      "PNG и WebP могут сохранять прозрачность. Для JPEG результат должен быть полностью непрозрачным.",
      "За один раз обрабатывается одно изображение. Пакетная обработка и удаление фона из анимаций не поддерживаются.",
    ],
    faq: [
      {
        question: "Мои изображения отправляются на сервер?",
        answer: "Нет. Изображения открываются, обрабатываются, редактируются и экспортируются прямо в браузере. Для автоматического удаления фона загружаются ресурсы модели и среды выполнения, а сами изображения остаются на устройстве.",
      },
      {
        question: "Чем различаются быстрый и точный режимы?",
        answer: "В быстром режиме используется более лёгкая модель. В точном режиме модель крупнее и обычно лучше подходит для сложных объектов, шерсти и детальных иллюстраций, но требует больше памяти и вычислений.",
      },
      {
        question: "Почему первая обработка занимает больше времени?",
        answer: "Браузеру нужно подготовить модель и среду выполнения. Инициализированную сессию можно использовать снова с той же моделью и тем же режимом выполнения, пока сессия активна.",
      },
      {
        question: "Можно ли работать без WebGPU?",
        answer: "Попробуйте WASM для обработки на центральном процессоре. Возможности зависят от браузера, производительности устройства и объёма памяти.",
      },
      {
        question: "Работает ли инструмент с рисунками фурсон и фото фурсьютов?",
        answer: "Да. Подходят иллюстрации персонажей, фотографии фурсьютов, аватары и стикеры. Шерсть, тонкие контуры и случайно удалённые украшения можно восстановить кистью или волшебными инструментами.",
      },
      {
        question: "Чем волшебный ластик отличается от обычного?",
        answer: "Обычный ластик правит маску по следу кисти. Волшебный ластик ищет похожие цвета оригинала в смежной области или на всём изображении. Волшебное восстановление действует наоборот. Обе волшебные операции можно отменить.",
      },
      {
        question: "Как сохранить изображение с прозрачным фоном?",
        answer: "Выберите прозрачный фон для вывода и сохраните PNG или WebP с прозрачностью. При желании обрежьте прозрачные поля.",
      },
      {
        question: "Снизится ли разрешение при удалении фона?",
        answer: "По умолчанию сохраняются исходные размеры в пикселях. Кадрирование или масштабирование меняют размеры, а точность маски, обработка краёв и сжатие с потерями могут повлиять на качество.",
      },
    ],
  },
  "it": {
    title: "Rimozione sfondo gratuita con IA – Elimina lo sfondo delle immagini | Tool4Furry",
    h1: copy["it"].title,
    description: "Rimuovi gratis lo sfondo con l’IA sul dispositivo. Rifinisci i bordi, sostituisci lo sfondo, ritaglia ed esporta in PNG, WebP o JPEG senza caricare le immagini.",
    intro: "Rimuovi lo sfondo, rifinisci la maschera, cambia lo sfondo ed esporta le immagini. Per foto, illustrazioni furry, avatar e adesivi. L’elaborazione avviene interamente nel browser.",
    features: [
      "**IA locale.** Scegli la rimozione rapida o precisa.",
      "**Ritocco dei contorni.** Cancella o ripristina i dettagli con il pennello e regola la maschera.",
      "**Modifica magica.** Cancella o ripristina colori simili in un’area contigua o in tutta l’immagine.",
      "**Prima e dopo.** Trascina il divisore per confrontare originale e risultato.",
      "**Sfondi.** Usa trasparenza, tinta unita, originale sfocato, immagine locale o immagine in evidenza.",
      "**Esportazione flessibile.** Ritaglia, ruota, rifletti o ridimensiona mantenendo le proporzioni. Salva in PNG, WebP o JPEG.",
    ],
    steps: [
      "**Importa un’immagine.** Scegli un file, trascinalo nell’area di lavoro o incollalo dagli appunti.",
      "**Rimuovi lo sfondo.** Seleziona e avvia la rimozione rapida o precisa.",
      "**Rifinisci il risultato.** Usa pennelli, strumenti magici o regolazioni della maschera e confronta con l’originale.",
      "**Completa ed esporta.** Imposta sfondo e ritaglio, poi scegli il formato, la qualità quando disponibile e la scala.",
    ],
    limitations: [
      "Accetta le immagini statiche che il browser sa decodificare.",
      "Al primo utilizzo automatico il browser deve caricare il modello e il runtime d’inferenza.",
      "WebGPU e WASM sulla CPU sono disponibili a seconda del browser e del dispositivo.",
      "La rimozione precisa richiede più memoria e risorse di calcolo.",
      "Lo scontorno automatico può richiedere un ritocco manuale.",
      "PNG e WebP possono conservare la trasparenza. JPEG richiede un risultato completamente opaco.",
      "Elabora una sola immagine alla volta. Non supporta l’elaborazione in blocco né la rimozione dello sfondo dalle animazioni.",
    ],
    faq: [
      {
        question: "Le mie immagini vengono caricate su un server?",
        answer: "No. Apertura, rimozione con IA, modifica ed esportazione avvengono nel browser. La rimozione automatica carica i file del modello e del runtime senza inviare le immagini.",
      },
      {
        question: "Che differenza c’è tra rimozione rapida e precisa?",
        answer: "La modalità rapida usa un modello leggero. Quella precisa usa un modello più grande, in genere più adatto a soggetti complessi, pelo e illustrazioni ricche di dettagli, ma richiede più memoria e calcolo.",
      },
      {
        question: "Perché la prima rimozione è più lenta?",
        answer: "Il browser prepara il modello e il runtime d’inferenza. Una sessione inizializzata può essere riutilizzata con lo stesso modello e la stessa modalità di esecuzione finché rimane attiva.",
      },
      {
        question: "Posso usarlo senza WebGPU?",
        answer: "Prova WASM per eseguire la rimozione sulla CPU. Le possibilità dipendono dal browser, dalle prestazioni del dispositivo e dalla memoria.",
      },
      {
        question: "Funziona con le illustrazioni di fursona e le foto di fursuit?",
        answer: "Sì. È adatto a illustrazioni di personaggi, foto di fursuit, avatar e adesivi. Puoi recuperare pelo, contorni sottili e ornamenti cancellati con il pennello di ripristino o gli strumenti magici.",
      },
      {
        question: "In che cosa la gomma magica differisce da quella normale?",
        answer: "La gomma normale modifica la maschera al passaggio del pennello. Quella magica cerca colori simili nell’originale, in un’area contigua o nell’intera immagine. Il ripristino magico ha l’effetto opposto. Entrambe le operazioni magiche sono annullabili.",
      },
      {
        question: "Come salvo un’immagine con sfondo trasparente?",
        answer: "Imposta uno sfondo di uscita trasparente ed esporta in PNG o WebP con trasparenza. Puoi anche eliminare i bordi trasparenti.",
      },
      {
        question: "La rimozione riduce la risoluzione?",
        answer: "Per impostazione predefinita si conservano le dimensioni originali in pixel, salvo ritaglio o ridimensionamento. Precisione della maschera, trattamento dei bordi e compressione con perdita possono incidere sulla qualità.",
      },
    ],
  },
  "nl": {
    title: "Gratis AI-achtergrondverwijderaar – Achtergrond van afbeeldingen verwijderen | Tool4Furry",
    h1: copy["nl"].title,
    description: "Verwijder achtergronden gratis met lokale AI. Werk randen bij, vervang de achtergrond, snijd bij en exporteer als PNG, WebP of JPEG zonder je afbeeldingen te uploaden.",
    intro: "Verwijder achtergronden, verfijn het masker, vervang de achtergrond en exporteer je afbeeldingen. Voor foto’s, furry-illustraties, avatars en stickers. Alle verwerking gebeurt lokaal in je browser.",
    features: [
      "**Lokale AI.** Kies snel of nauwkeurig verwijderen.",
      "**Randen bijwerken.** Wis of herstel details met een penseel en pas het masker aan.",
      "**Magische bewerking.** Wis of herstel vergelijkbare kleuren in een aangrenzend gebied of de hele afbeelding.",
      "**Voor en na.** Sleep de scheidslijn om het origineel en resultaat te vergelijken.",
      "**Achtergrond vervangen.** Kies transparantie, een effen kleur, het vervaagde origineel, een eigen afbeelding of een uitgelichte afbeelding.",
      "**Flexibel exporteren.** Snijd bij, draai, spiegel of schaal met behoud van verhoudingen en sla op als PNG, WebP of JPEG.",
    ],
    steps: [
      "**Importeer een afbeelding.** Kies of sleep een bestand, of plak een afbeelding van het klembord.",
      "**Verwijder de achtergrond.** Kies snel of nauwkeurig verwijderen en start de bewerking.",
      "**Werk het resultaat bij.** Gebruik penselen, magische gereedschappen en maskeraanpassingen en vergelijk met het origineel.",
      "**Maak af en exporteer.** Stel achtergrond en uitsnede in en kies de indeling, kwaliteit als die instelbaar is en schaal.",
    ],
    limitations: [
      "Ondersteunt stilstaande afbeeldingen die je browser kan openen.",
      "Bij de eerste automatische verwijdering worden het model en de uitvoeringsbestanden geladen.",
      "WebGPU en WASM op de CPU zijn beschikbaar afhankelijk van de browser en het apparaat.",
      "Nauwkeurig verwijderen kost meer geheugen en rekenkracht.",
      "Na automatische verwijdering kan handmatig bijwerken nodig zijn.",
      "PNG en WebP kunnen transparantie behouden. JPEG vereist een volledig dekkend resultaat.",
      "Verwerkt één afbeelding tegelijk. Batchverwerking en achtergrondverwijdering bij animaties worden niet ondersteund.",
    ],
    faq: [
      {
        question: "Worden mijn afbeeldingen geüpload naar een server?",
        answer: "Nee. De browser opent, verwerkt, bewerkt en exporteert je afbeeldingen lokaal. Bij automatisch verwijderen laadt de browser model- en uitvoeringsbestanden zonder afbeeldingen te uploaden.",
      },
      {
        question: "Wat is het verschil tussen snel en nauwkeurig verwijderen?",
        answer: "De snelle modus gebruikt een kleiner model. De nauwkeurige modus gebruikt een groter model, dat vaak beter werkt bij complexe onderwerpen, vacht en gedetailleerde illustraties. Die modus vraagt meer geheugen en rekenkracht.",
      },
      {
        question: "Waarom duurt het de eerste keer langer?",
        answer: "De browser bereidt eerst het model en de uitvoeringsomgeving voor. Zolang de geïnitialiseerde sessie actief blijft, kun je die met hetzelfde model en dezelfde uitvoeringsmodus hergebruiken.",
      },
      {
        question: "Kan ik het zonder WebGPU gebruiken?",
        answer: "Probeer WASM om de verwerking op de CPU uit te voeren. Wat je kunt verwerken, hangt af van de browser, het apparaat en het geheugen.",
      },
      {
        question: "Werkt dit met fursona-illustraties en fursuitfoto’s?",
        answer: "Ja. Het werkt met personage-illustraties, fursuitfoto’s, avatars en stickers. Herstel verwijderde contouren, vacht en details met het herstelpenseel of de magische gereedschappen.",
      },
      {
        question: "Wat is het verschil tussen magisch wissen en gewoon wissen?",
        answer: "Gewoon wissen verandert het masker waar je met het penseel strijkt. Magisch wissen zoekt aan de hand van het origineel naar vergelijkbare kleuren in een aangrenzend gebied of de hele afbeelding. Magisch herstellen werkt omgekeerd. Beide magische bewerkingen kun je ongedaan maken.",
      },
      {
        question: "Hoe sla ik een afbeelding met een transparante achtergrond op?",
        answer: "Kies een transparante uitvoerachtergrond en exporteer als PNG of WebP met transparantie. Je kunt ook transparante randen wegsnijden.",
      },
      {
        question: "Wordt de resolutie lager na het verwijderen van de achtergrond?",
        answer: "De oorspronkelijke pixelafmetingen blijven behouden, tenzij je bijsnijdt of schaalt. Maskernauwkeurigheid, randbewerking en compressie met verlies kunnen de beeldkwaliteit wel beïnvloeden.",
      },
    ],
  },
  "pl": {
    title: "Darmowe usuwanie tła z obrazów za pomocą AI | Tool4Furry",
    h1: copy["pl"].title,
    description: "Usuń tło za darmo dzięki lokalnej AI. Popraw krawędzie, zmień tło, wykadruj i wyeksportuj jako PNG, WebP lub JPEG bez wysyłania obrazów na serwer.",
    intro: "Usuń tło, dopracuj maskę, wybierz nowe tło i wyeksportuj obraz. Przydatne do zdjęć, ilustracji furry, awatarów i naklejek. Cała obróbka odbywa się lokalnie w przeglądarce.",
    features: [
      "**Lokalna AI.** Wybierz szybkie lub dokładne usuwanie tła.",
      "**Korekta krawędzi.** Wymazuj lub przywracaj szczegóły pędzlem i dostosuj maskę.",
      "**Magiczna edycja.** Wymazuj lub przywracaj podobne kolory w obszarze ciągłym lub na całym obrazie.",
      "**Przed i po.** Przesuwaj linię podziału, aby porównać oryginał z wynikiem.",
      "**Zmiana tła.** Zachowaj przezroczystość, użyj jednolitego koloru, rozmyj oryginał albo wybierz obraz lokalny lub z polecanych.",
      "**Elastyczny eksport.** Kadruj, obracaj, odbijaj i skaluj proporcjonalnie. Zapisuj jako PNG, WebP lub JPEG.",
    ],
    steps: [
      "**Zaimportuj obraz.** Wybierz lub przeciągnij plik albo wklej obraz ze schowka.",
      "**Usuń tło.** Wybierz tryb szybki lub dokładny i rozpocznij przetwarzanie.",
      "**Dopracuj wycięcie.** Użyj pędzli, narzędzi magicznych lub korekty maski i porównaj efekt z oryginałem.",
      "**Dokończ i eksportuj.** Ustaw tło i kadr, a następnie wybierz format, dostępną jakość oraz skalę.",
    ],
    limitations: [
      "Obsługiwane są obrazy statyczne, które przeglądarka potrafi zdekodować.",
      "Przy pierwszym automatycznym usuwaniu tła wczytywany jest model i środowisko wnioskowania.",
      "Dostępność WebGPU i WASM działającego na procesorze zależy od przeglądarki i urządzenia.",
      "Tryb dokładny wymaga więcej pamięci i mocy obliczeniowej.",
      "Automatyczne wycięcie może wymagać ręcznej korekty.",
      "PNG i WebP mogą zachować przezroczystość. JPEG wymaga w pełni nieprzezroczystego wyniku.",
      "Narzędzie przetwarza jeden obraz naraz. Nie obsługuje przetwarzania wsadowego ani usuwania tła z animacji.",
    ],
    faq: [
      {
        question: "Czy moje obrazy są wysyłane na serwer?",
        answer: "Nie. Otwieranie plików, usuwanie tła przez AI, edycja i eksport odbywają się w przeglądarce. Automatyczne usuwanie pobiera pliki modelu i środowiska wykonawczego, ale obrazy pozostają na urządzeniu.",
      },
      {
        question: "Czym różni się tryb szybki od dokładnego?",
        answer: "Tryb szybki korzysta z lżejszego modelu. Większy model trybu dokładnego zwykle lepiej radzi sobie ze złożonymi obiektami, futrem i szczegółowymi ilustracjami, ale potrzebuje więcej pamięci i mocy obliczeniowej.",
      },
      {
        question: "Dlaczego pierwsze usuwanie tła trwa dłużej?",
        answer: "Przeglądarka musi przygotować model i środowisko wnioskowania. Zainicjalizowaną sesję można wykorzystać ponownie z tym samym modelem i trybem uruchamiania, dopóki jest aktywna.",
      },
      {
        question: "Czy mogę użyć narzędzia bez WebGPU?",
        answer: "Spróbuj użyć WASM, by wykonać operację na procesorze. Możliwości zależą od przeglądarki, wydajności urządzenia i pamięci.",
      },
      {
        question: "Czy narzędzie nadaje się do rysunków furson i zdjęć fursuitów?",
        answer: "Tak. Możesz używać ilustracji postaci, zdjęć fursuitów, awatarów i naklejek. Futro, cienkie kontury i przypadkowo usunięte ozdoby można przywrócić pędzlem lub magicznymi narzędziami.",
      },
      {
        question: "Czym magiczna gumka różni się od zwykłej?",
        answer: "Zwykła gumka zmienia maskę w miejscu pociągnięcia pędzlem. Magiczna gumka szuka podobnych kolorów oryginału w obszarze ciągłym lub na całym obrazie. Magiczne przywracanie działa odwrotnie. Obie magiczne operacje można cofnąć.",
      },
      {
        question: "Jak zapisać obraz z przezroczystym tłem?",
        answer: "Ustaw przezroczyste tło wyjściowe i wybierz PNG lub WebP z przezroczystością. Możesz też przyciąć przezroczyste brzegi.",
      },
      {
        question: "Czy po usunięciu tła spada rozdzielczość?",
        answer: "Domyślnie zachowywane są oryginalne wymiary w pikselach. Kadrowanie lub skalowanie zmienia rozmiar pliku wynikowego, a dokładność maski, korekta krawędzi i kompresja stratna mogą wpłynąć na jakość.",
      },
    ],
  },
  "tr": {
    title: "Ücretsiz yapay zekâ ile görsel arka planı kaldırma | Tool4Furry",
    h1: copy["tr"].title,
    description: "Cihazınızda çalışan yapay zekâyla arka planı ücretsiz kaldırın. Görsellerinizi yüklemeden kenarları düzeltin, arka planı değiştirin, kırpın ve PNG, WebP ya da JPEG olarak dışa aktarın.",
    intro: "Görsellerin arka planını kaldırın, maskeyi düzeltin, arka planı değiştirin ve sonucu dışa aktarın. Fotoğraf, furry çizimi, avatar ve çıkartmalar için uygundur. Tüm işlemler tarayıcınızda yapılır.",
    features: [
      "**Yerel yapay zekâ.** Hızlı veya hassas arka plan kaldırmayı seçin.",
      "**Kenar düzeltme.** Fırçayla ayrıntıları silin veya geri getirin, maskeyi ayarlayın.",
      "**Sihirli düzenleme.** Bitişik bir alandaki veya görselin tamamındaki benzer renkleri silin ya da geri yükleyin.",
      "**Önce ve sonra.** Özgün görselle sonucu karşılaştırmak için ayırıcıyı sürükleyin.",
      "**Arka planı değiştirme.** Şeffaflık, düz renk, bulanık özgün görsel, yerel dosya veya öne çıkan bir görsel kullanın.",
      "**Esnek dışa aktarma.** Kırpın, döndürün, çevirin veya oranı koruyarak ölçekleyin. PNG, WebP veya JPEG olarak kaydedin.",
    ],
    steps: [
      "**Görseli içe aktarın.** Bir dosya seçin, alana sürükleyip bırakın veya panodaki görseli yapıştırın.",
      "**Arka planı kaldırın.** Hızlı ya da hassas modu seçip işlemi başlatın.",
      "**Sonucu düzeltin.** Fırçaları, sihirli araçları ve maske ayarlarını kullanın, sonucu özgün görselle karşılaştırın.",
      "**Tamamlayın ve dışa aktarın.** Arka planı ve kırpmayı ayarlayın, ardından biçimi, varsa kalite ayarını ve ölçeği seçin.",
    ],
    limitations: [
      "Tarayıcınızın çözebildiği durağan görseller desteklenir.",
      "İlk otomatik kaldırmada model ve çıkarım çalışma ortamı yüklenir.",
      "WebGPU ve CPU üzerinde WASM desteği tarayıcıya ve cihaza bağlıdır.",
      "Hassas mod daha fazla bellek ve işlem gücü ister.",
      "Otomatik ayırma sonrasında kenarların elle düzeltilmesi gerekebilir.",
      "PNG ve WebP şeffaflığı koruyabilir. JPEG tamamen opak bir sonuç gerektirir.",
      "Bir seferde tek görsel işlenir. Toplu işleme ve animasyonlarda arka plan kaldırma desteklenmez.",
    ],
    faq: [
      {
        question: "Görsellerim sunucuya yükleniyor mu?",
        answer: "Hayır. Açma, yapay zekâyla arka planı kaldırma, düzenleme ve dışa aktarma tarayıcıda yapılır. Otomatik işlem model ve çalışma ortamı dosyalarını yükler, görselleriniz cihazda kalır.",
      },
      {
        question: "Hızlı ve hassas modların farkı nedir?",
        answer: "Hızlı mod daha hafif bir model kullanır. Hassas modun daha büyük modeli genellikle karmaşık konular, kürk ve ayrıntılı çizimler için daha uygundur, ancak daha fazla bellek ve işlem gücü gerektirir.",
      },
      {
        question: "İlk arka plan kaldırma neden daha uzun sürüyor?",
        answer: "Tarayıcı önce model ve çıkarım kaynaklarını hazırlar. Başlatılan oturum etkin kaldığı sürece aynı model ve çalıştırma moduyla yeniden kullanılabilir.",
      },
      {
        question: "WebGPU olmadan kullanabilir miyim?",
        answer: "CPU üzerinde çalıştırmak için WASM’ı deneyin. İşlenebilecek görseller tarayıcıya, cihaz performansına ve belleğe bağlıdır.",
      },
      {
        question: "Fursona çizimleri ve fursuit fotoğraflarında kullanılabilir mi?",
        answer: "Evet. Karakter çizimleri, fursuit fotoğrafları, avatarlar ve çıkartmalar için uygundur. Kürkü, ince çizgileri ve yanlışlıkla silinen süsleri geri yükleme fırçası veya sihirli araçlarla düzeltebilirsiniz.",
      },
      {
        question: "Sihirli silgi normal silgiden nasıl farklıdır?",
        answer: "Normal silgi maskeyi fırçanın geçtiği noktada değiştirir. Sihirli silgi özgün görseldeki renklere göre bitişik bölgede veya tüm görselde benzer renkleri bulur. Sihirli geri yükleme bunun tersidir. İkisi de geri alınabilir.",
      },
      {
        question: "Şeffaf arka planlı bir görseli nasıl kaydederim?",
        answer: "Çıktı arka planını şeffaf seçin ve şeffaflığı destekleyen PNG veya WebP olarak dışa aktarın. İsterseniz şeffaf kenarları kırpabilirsiniz.",
      },
      {
        question: "Arka plan kaldırma görselin çözünürlüğünü düşürür mü?",
        answer: "Kırpma veya ölçekleme yapmadığınız sürece piksel boyutları korunur. Maske hassasiyeti, kenar işleme ve kayıplı sıkıştırma görsel kalitesini etkileyebilir.",
      },
    ],
  },
  "id": {
    title: "Hapus Latar Belakang Gambar Gratis dengan AI | Tool4Furry",
    h1: copy["id"].title,
    description: "Hapus latar gambar secara gratis dengan AI lokal. Rapikan tepi, ganti latar, pangkas, dan ekspor PNG, WebP, atau JPEG tanpa mengunggah gambar.",
    intro: "Hapus latar, perbaiki masker, ganti latar belakang, lalu ekspor gambar. Cocok untuk foto, ilustrasi furry, avatar, dan stiker. Semua pemrosesan berlangsung di browser Anda.",
    features: [
      "**AI lokal.** Pilih mode cepat atau presisi.",
      "**Perapian tepi.** Hapus atau pulihkan detail dengan kuas dan sesuaikan masker.",
      "**Edit ajaib.** Hapus atau pulihkan warna serupa di area tersambung atau seluruh gambar.",
      "**Sebelum dan sesudah.** Geser pembatas untuk membandingkan gambar asli dan hasilnya.",
      "**Ganti latar.** Gunakan latar transparan, warna solid, gambar asli yang diburamkan, gambar lokal, atau gambar pilihan.",
      "**Ekspor fleksibel.** Pangkas, putar, balik, atau ubah skala secara proporsional, lalu simpan sebagai PNG, WebP, atau JPEG.",
    ],
    steps: [
      "**Impor gambar.** Pilih atau seret file, atau tempel gambar dari papan klip.",
      "**Hapus latar belakang.** Pilih mode cepat atau presisi, lalu mulai memproses.",
      "**Rapikan hasil potongan.** Gunakan kuas, alat ajaib, atau penyesuaian masker. Bandingkan dengan gambar asli.",
      "**Selesaikan dan ekspor.** Atur latar dan area pangkas, lalu pilih format, kualitas jika tersedia, dan skala.",
    ],
    limitations: [
      "Mendukung gambar statis yang dapat didekodekan oleh browser Anda.",
      "Penghapusan otomatis pertama memuat model dan lingkungan inferensi.",
      "WebGPU dan WASM yang berjalan di CPU tersedia sesuai dukungan browser dan perangkat.",
      "Mode presisi menggunakan lebih banyak memori dan daya pemrosesan.",
      "Pemisahan otomatis mungkin perlu dirapikan secara manual.",
      "PNG dan WebP dapat mempertahankan transparansi. JPEG memerlukan hasil yang sepenuhnya tidak transparan.",
      "Hanya satu gambar diproses setiap kali. Pemrosesan banyak gambar sekaligus dan penghapusan latar pada animasi tidak didukung.",
    ],
    faq: [
      {
        question: "Apakah gambar saya diunggah ke server?",
        answer: "Tidak. Membuka, menghapus latar dengan AI, menyunting, dan mengekspor gambar dilakukan di browser. Penghapusan otomatis memuat file model dan lingkungan eksekusi tanpa mengunggah gambar Anda.",
      },
      {
        question: "Apa perbedaan mode cepat dan presisi?",
        answer: "Mode cepat memakai model lebih kecil. Mode presisi memakai model lebih besar yang biasanya lebih cocok untuk subjek rumit, bulu, dan ilustrasi mendetail, tetapi memerlukan lebih banyak memori dan daya pemrosesan.",
      },
      {
        question: "Mengapa penghapusan pertama memerlukan waktu lebih lama?",
        answer: "Browser perlu menyiapkan file model dan lingkungan inferensi. Selama sesi yang sudah dijalankan tetap aktif, sesi itu bisa dipakai lagi dengan model dan mode pemrosesan yang sama.",
      },
      {
        question: "Bisakah alat digunakan tanpa WebGPU?",
        answer: "Coba WASM untuk menjalankan penghapusan di CPU. Kemampuannya bergantung pada browser, kinerja perangkat, dan memori.",
      },
      {
        question: "Apakah alat ini bisa digunakan untuk ilustrasi fursona dan foto fursuit?",
        answer: "Bisa. Gunakan untuk ilustrasi karakter, foto fursuit, avatar, atau stiker. Bulu, garis tipis, dan hiasan yang terhapus dapat dipulihkan memakai kuas pemulih atau alat ajaib.",
      },
      {
        question: "Apa bedanya penghapus ajaib dan penghapus biasa?",
        answer: "Penghapus biasa mengubah masker di bagian yang dilewati kuas. Penghapus ajaib mencari warna serupa berdasarkan gambar asli di area tersambung atau seluruh gambar. Pemulihan ajaib melakukan kebalikannya. Kedua operasi ajaib dapat diurungkan.",
      },
      {
        question: "Bagaimana cara menyimpan gambar dengan latar transparan?",
        answer: "Atur latar keluaran ke transparan, kemudian ekspor sebagai PNG atau WebP dengan transparansi. Anda juga bisa memangkas tepi transparan.",
      },
      {
        question: "Apakah menghapus latar menurunkan resolusi?",
        answer: "Ukuran piksel asli dipertahankan kecuali jika Anda memangkas atau mengubah skala. Ketepatan masker, pengolahan tepi, dan kompresi lossy masih dapat memengaruhi kualitas gambar.",
      },
    ],
  },
} satisfies Record<Exclude<Locale, 'en' | 'zh'>, ToolPageContent>;
