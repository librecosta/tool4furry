import type { ToolPageContent } from '../tool-content';
import { avatarCropperCopy } from './avatar-cropper-copy';

export const avatarCropperContent = {
  en: {
    title: 'Avatar Cropper – Crop & Resize Profile Pictures | Tool4Furry',
    h1: avatarCropperCopy.en.title,
    description: 'Crop square, round or rounded-square profile pictures. Choose common sizes or platform presets, download one image or export a multi-size avatar pack.',
    intro: 'Frame an image once and prepare avatars for different platforms. Crop square, circular or rounded-square images, preview them at different sizes, and download a single image or a multi-size avatar pack.',
    features: [
      '**Three avatar shapes.** Create square, circular and rounded-square avatars using the same framing.',
      '**Flexible framing.** Move, zoom, rotate and flip your image, with Cover and Padding modes.',
      '**Live size previews.** Preview avatars from 24px to 184px to see how they look in chat lists and profile views.',
      '**Platform size presets.** Choose reference dimensions for Discord, Telegram, Steam, GitHub, QQ, WeChat and other platforms.',
      '**Custom styling.** Adjust corner rounding, border width, border color and background color.',
      '**Flexible exports.** Download a single profile picture or package multiple shapes and sizes into a ZIP file.',
    ],
    steps: [
      '**Import an image:** Choose, drop or paste a single image into the workspace.',
      '**Adjust the framing:** Move, zoom or rotate the image to position your subject. Switch to Advanced mode to add padding or customize the background.',
      '**Set up your avatar:** Choose a square, circular or rounded-square shape and an output size. Check the live previews at different sizes.',
      '**Download:** Save the current avatar directly or select multiple shapes and sizes to export an avatar pack.',
    ],
    limitations: [
      'Import PNG, JPEG, WebP and static AVIF images supported by your browser. Export as PNG, WebP or JPEG.',
      'Edit one static image at a time and generate multiple output variants. Animated avatars are not supported.',
      'PNG and WebP support transparency. JPEG fills transparent areas with the background color.',
      'Increasing the output dimensions does not add detail to the original image.',
    ],
    faq: [
      {
        question: 'How do I crop a profile picture online?',
        answer: 'Import an image, then drag, zoom, rotate or flip it to adjust the framing. Choose an avatar shape and output size, then download the result. Advanced mode also offers precise framing, background colors, borders and custom dimensions.',
      },
      {
        question: 'How do I make a circular avatar with a transparent background?',
        answer: 'Choose a circular or rounded-square shape and export as PNG or WebP. Areas outside the selected shape remain transparent. JPEG does not support transparency and requires a solid background.',
      },
      {
        question: 'What is the difference between Cover and Padding?',
        answer: 'Cover keeps the image large enough to fill the avatar frame, making it suitable for ordinary photos. Padding lets you scale down and reposition the image, which is useful for transparent character artwork, logos or avatars with extra background space.',
      },
      {
        question: 'What avatar sizes are supported?',
        answer: 'Quick mode offers common sizes of 64, 128, 256, 512 and 1024 pixels. Advanced mode adds more sizes, custom dimensions and presets for platforms such as Discord, Telegram, Steam, GitHub, X, QQ and WeChat. These presets are practical recommendations, not mandatory platform requirements.',
      },
      {
        question: 'Can I export avatars in multiple sizes at once?',
        answer: 'Yes. Open the avatar pack settings and select the shapes and sizes you need. The tool generates multiple images using the same framing and packages them into a ZIP file. If you select only one shape and one size, the image is downloaded directly.',
      },
      {
        question: 'What image formats are supported?',
        answer: 'Import static PNG, JPEG, WebP or AVIF images and export PNG, WebP or JPEG. Advanced mode provides quality settings for WebP and JPEG.',
      },
      {
        question: 'Are my images uploaded?',
        answer: 'No. Cropping, previews, image encoding and avatar pack generation all take place in your browser. Your original image does not need to be uploaded to a server.',
      },
    ],
  },
  zh: {
    title: '在线头像裁剪 - 圆形、方形与圆角头像 | Tool4Furry',
    h1: avatarCropperCopy.zh.title,
    description: '在线裁剪圆形、方形和圆角头像，支持常用尺寸、社交平台预设、自定义背景和边框。直接下载单张头像，或一次导出多尺寸 ZIP 素材包。',
    intro: '一次调整构图，生成适合不同平台的头像。支持方形、圆形和圆角方形裁剪、实时尺寸预览，以及单张图片和多规格素材包导出。',
    features: [
      '**三种头像形状。** 支持方形、圆形和圆角方形，使用同一构图生成不同形状的头像。',
      '**灵活构图。** 拖动、缩放、旋转及翻转图片，在填满和留白模式之间自由选择。',
      '**实时尺寸预览。** 从 24px 到 184px，观察头像在聊天列表和个人资料等场景中的显示效果。',
      '**平台尺寸预设。** 提供 QQ、微信、Discord、Telegram、Steam、GitHub 等常见平台的参考尺寸。',
      '**个性化样式。** 自定义圆角、边框宽度、边框颜色和背景颜色。',
      '**灵活交付。** 直接下载单张头像，或将多种形状与尺寸的头像打包为 ZIP。',
    ],
    steps: [
      '**导入图片：** 选择、拖入或粘贴一张图片。',
      '**调整构图：** 移动、缩放或旋转图片，使主体处于合适的位置。需要留白或添加背景时，可以切换至高级模式。',
      '**设置头像：** 选择方形、圆形或圆角方形，再设置输出尺寸。通过实时预览观察不同大小的显示效果。',
      '**下载头像：** 直接保存当前头像，或选择多种形状和尺寸，一次导出素材包。',
    ],
    limitations: [
      '支持 PNG、JPEG、WebP 及浏览器能够解码的静态 AVIF 图片，可导出 PNG、WebP 或 JPEG。',
      '每次编辑一张静态图片，可生成多个输出规格，暂不支持动画头像。',
      'PNG 和 WebP 支持透明通道；JPEG 会使用背景颜色填充透明区域。',
      '放大输出尺寸不会增加原始图片的细节。',
    ],
    faq: [
      {
        question: '如何在线裁剪头像？',
        answer: '导入一张图片，通过拖动、缩放、旋转或翻转调整构图，选择头像形状和输出尺寸，即可直接下载。高级模式还支持精确构图、背景颜色、边框和自定义尺寸。',
      },
      {
        question: '如何制作透明背景的圆形头像？',
        answer: '选择圆形或圆角方形，并使用 PNG 或 WebP 格式导出，裁剪范围之外的区域将保持透明。JPEG 不支持透明通道，需要使用实色背景填充。',
      },
      {
        question: '填满和留白模式有什么区别？',
        answer: '填满模式让图片始终覆盖头像裁剪区域，适合普通照片。留白模式允许自由缩小和移动图片，适合透明角色插画、Logo 或需要额外背景空间的头像。',
      },
      {
        question: '支持哪些头像尺寸？',
        answer: '快速模式提供 64、128、256、512 和 1024 像素的常用尺寸。高级模式支持更多尺寸、自定义尺寸，以及 QQ、微信、Discord、Telegram、Steam、GitHub、X 等平台预设。这些预设是实用参考尺寸，并非平台强制要求。',
      },
      {
        question: '可以一次导出多个尺寸的头像吗？',
        answer: '可以。打开素材包导出设置，选择需要的形状和尺寸，即可使用同一构图生成多张头像并打包为 ZIP。如果只选择一种形状和一种尺寸，则直接下载图片。',
      },
      {
        question: '支持哪些图片格式？',
        answer: '支持导入静态 PNG、JPEG、WebP 和 AVIF 图片，导出 PNG、WebP 和 JPEG。高级模式可以调整 WebP 和 JPEG 的编码质量。',
      },
      {
        question: '我的图片会被上传吗？',
        answer: '不会。头像裁剪、预览、编码和素材包生成均在浏览器中完成，无需将原始图片上传至服务器。',
      },
    ],
  },
  'zh-Hant': {
    title: '線上頭像裁剪 - 圓形、方形與圓角頭像 | Tool4Furry',
    h1: avatarCropperCopy['zh-Hant'].title,
    description: '線上裁剪圓形、方形和圓角頭像，支援常用尺寸、社群平台預設、自訂背景和邊框。直接下載單張頭像，或一次匯出多尺寸 ZIP 素材包。',
    intro: '一次調整構圖，製作適合不同平台的頭像。支援方形、圓形和圓角方形裁剪、即時尺寸預覽，以及單張圖片和多規格素材包匯出。',
    features: [
      '**三種頭像形狀。** 支援方形、圓形和圓角方形，使用相同構圖製作不同形狀的頭像。',
      '**彈性構圖。** 拖曳、縮放、旋轉及翻轉圖片，自由選擇填滿或留白模式。',
      '**即時尺寸預覽。** 從 24px 到 184px，查看頭像在聊天列表和個人檔案等位置的顯示效果。',
      '**平台尺寸預設。** 提供 QQ、微信、Discord、Telegram、Steam、GitHub 等常見平台的參考尺寸。',
      '**自訂樣式。** 自訂圓角、邊框寬度、邊框顏色和背景顏色。',
      '**彈性匯出。** 直接下載單張頭像，或將多種形狀與尺寸的頭像打包成 ZIP。',
    ],
    steps: [
      '**匯入圖片：** 選擇、拖入或貼上一張圖片。',
      '**調整構圖：** 移動、縮放或旋轉圖片，讓主體位於合適的位置。需要留白或新增背景時，可切換至進階模式。',
      '**設定頭像：** 選擇方形、圓形或圓角方形，再設定輸出尺寸。用即時預覽查看不同大小的顯示效果。',
      '**下載頭像：** 直接儲存目前的頭像，或選擇多種形狀和尺寸，一次匯出素材包。',
    ],
    limitations: [
      '支援 PNG、JPEG、WebP 以及瀏覽器可解碼的靜態 AVIF 圖片，可匯出 PNG、WebP 或 JPEG。',
      '每次編輯一張靜態圖片，可產生多種輸出規格，暫不支援動畫頭像。',
      'PNG 和 WebP 支援透明色版；JPEG 會用背景顏色填滿透明區域。',
      '放大輸出尺寸不會增加原始圖片的細節。',
    ],
    faq: [
      {
        question: '如何在線上裁剪頭像？',
        answer: '匯入一張圖片，拖曳、縮放、旋轉或翻轉來調整構圖。選擇頭像形狀和輸出尺寸後即可直接下載。進階模式亦可精確調整構圖、自訂背景顏色、邊框和尺寸。',
      },
      {
        question: '如何製作透明背景的圓形頭像？',
        answer: '選擇圓形或圓角方形，並匯出為 PNG 或 WebP。所選形狀之外的區域會維持透明。JPEG 不支援透明，需要以實色背景填滿。',
      },
      {
        question: '填滿和留白模式有什麼差別？',
        answer: '填滿模式讓圖片始終覆蓋頭像裁剪框，適合一般照片。留白模式可自由縮小和移動圖片，適合透明角色插圖、標誌或需要較多背景空間的頭像。',
      },
      {
        question: '支援哪些頭像尺寸？',
        answer: '快速模式提供 64、128、256、512 和 1024 像素。進階模式提供更多尺寸、自訂尺寸及 QQ、微信、Discord、Telegram、Steam、GitHub、X 等平台的預設。這些是實用的參考尺寸，並非平台的強制規定。',
      },
      {
        question: '可以一次匯出多種尺寸的頭像嗎？',
        answer: '可以。開啟頭像素材包設定，選擇需要的形狀和尺寸，即可使用相同構圖產生多張頭像並打包成 ZIP。若只選一種形狀及一種尺寸，則直接下載圖片。',
      },
      {
        question: '支援哪些圖片格式？',
        answer: '可匯入靜態 PNG、JPEG、WebP 和 AVIF 圖片，並匯出 PNG、WebP 或 JPEG。進階模式可調整 WebP 和 JPEG 的編碼品質。',
      },
      {
        question: '我的圖片會被上傳嗎？',
        answer: '不會。裁剪、預覽、圖片編碼及素材包製作都在瀏覽器中完成，無需將原始圖片上傳到伺服器。',
      },
    ],
  },
  ja: {
    title: 'アバター切り抜き – プロフィール画像のトリミング・サイズ変更 | Tool4Furry',
    h1: avatarCropperCopy['ja'].title,
    description: '正方形、円形、角丸のプロフィール画像に切り抜けます。定番サイズやサービス別のサイズを選び、1枚ずつダウンロードするか、複数サイズの画像をまとめて書き出せます。',
    intro: '一度構図を決めるだけで、さまざまなサービス向けのアバターを作れます。正方形、円形、角丸の正方形に切り抜き、各サイズで見え方を確認して、1枚ずつ、またはまとめて書き出せます。',
    features: [
      '**3種類の形。** 同じ構図で正方形、円形、角丸の正方形のアバターを作れます。',
      '**自由な構図調整。** 画像を移動、拡大・縮小、回転、反転できます。枠いっぱいに表示するか、余白を残すかも選べます。',
      '**サイズ別のライブプレビュー。** 24px から 184px まで、チャット一覧やプロフィールでの見え方を確認できます。',
      '**サービス別サイズ。** Discord、Telegram、Steam、GitHub、QQ、WeChat などの参考サイズを選べます。',
      '**見た目のカスタマイズ。** 角の丸み、枠線の太さと色、背景色を調整できます。',
      '**柔軟な書き出し。** プロフィール画像を1枚ダウンロードするか、複数の形とサイズを ZIP にまとめられます。',
    ],
    steps: [
      '**画像を読み込む：** 画像を1枚選ぶか、作業画面にドラッグ＆ドロップまたは貼り付けます。',
      '**構図を調整する：** 画像を移動、拡大・縮小、回転して被写体の位置を整えます。余白を付けたり背景を変えたりするには詳細モードに切り替えます。',
      '**アバターを設定する：** 正方形、円形、角丸の正方形から形を選び、出力サイズを指定します。各サイズでの見え方はプレビューで確認できます。',
      '**ダウンロードする：** 現在のアバターをそのまま保存するか、複数の形とサイズを選んでまとめて書き出します。',
    ],
    limitations: [
      'PNG、JPEG、WebP、およびブラウザーで読み込める静止 AVIF に対応しています。書き出しは PNG、WebP、JPEG に対応しています。',
      '編集できるのは一度に1枚の静止画像です。複数の仕様で書き出せますが、アニメーション付きアバターには対応していません。',
      'PNG と WebP は透過を保持できます。JPEG では透明部分が背景色で塗りつぶされます。',
      '出力サイズを大きくしても、元画像の細部が増えることはありません。',
    ],
    faq: [
      {
        question: 'プロフィール画像をオンラインで切り抜くには？',
        answer: '画像を読み込み、移動、拡大・縮小、回転、反転で構図を調整します。形と出力サイズを選んでダウンロードできます。詳細モードでは、構図の微調整や背景色、枠線、任意のサイズも設定できます。',
      },
      {
        question: '背景が透明な円形のアバターを作るには？',
        answer: '円形または角丸の正方形を選び、PNG か WebP で書き出します。選んだ形の外側は透明になります。JPEG は透過に対応していないため、単色の背景が必要です。',
      },
      {
        question: '「枠いっぱい」と「余白あり」の違いは？',
        answer: '「枠いっぱい」は常に枠全体を画像で覆うため、一般的な写真に適しています。「余白あり」は画像を縮小したり移動したりできるので、背景が透明なキャラクター画像やロゴ、背景に余裕を持たせたいアバターに適しています。',
      },
      {
        question: 'どのサイズに対応していますか？',
        answer: 'クイックモードでは 64、128、256、512、1024 ピクセルを選べます。詳細モードではさらに多くのサイズ、任意の寸法、Discord、Telegram、Steam、GitHub、X、QQ、WeChat などのプリセットを使えます。各サービスの必須条件ではなく、目安となるサイズです。',
      },
      {
        question: '異なるサイズのアバターを一括で書き出せますか？',
        answer: 'はい。アバターパック設定を開き、必要な形とサイズを選びます。同じ構図の画像を複数作成し、ZIP にまとめます。形とサイズを1つずつ選んだ場合は、画像を直接ダウンロードできます。',
      },
      {
        question: 'どの画像形式に対応していますか？',
        answer: '静止 PNG、JPEG、WebP、AVIF を読み込み、PNG、WebP、JPEG で書き出せます。詳細モードでは WebP と JPEG の品質を調整できます。',
      },
      {
        question: '画像はアップロードされますか？',
        answer: 'いいえ。切り抜き、プレビュー、エンコード、パック作成はすべてブラウザー内で行われます。元画像をサーバーへ送る必要はありません。',
      },
    ],
  },
  ko: {
    title: '아바타 자르기 – 프로필 사진 자르기 및 크기 조정 | Tool4Furry',
    h1: avatarCropperCopy['ko'].title,
    description: '프로필 사진을 정사각형, 원형 또는 모서리가 둥근 모양으로 자르세요. 자주 쓰는 크기나 플랫폼별 크기를 골라 한 장을 다운로드하거나 여러 크기의 아바타 팩을 내보낼 수 있습니다.',
    intro: '구도를 한 번 맞춰 여러 플랫폼용 아바타를 만드세요. 정사각형, 원형, 모서리가 둥근 정사각형으로 자르고, 크기별로 미리 본 뒤 한 장이나 여러 크기의 아바타 팩으로 내보낼 수 있습니다.',
    features: [
      '**세 가지 아바타 모양.** 같은 구도로 정사각형, 원형, 모서리가 둥근 정사각형 아바타를 만드세요.',
      '**유연한 구도 편집.** 이미지를 이동, 확대·축소, 회전 및 뒤집을 수 있으며, 채우기와 여백 모드를 선택할 수 있습니다.',
      '**실시간 크기 미리 보기.** 24px부터 184px까지 채팅 목록과 프로필에서 어떻게 보일지 확인하세요.',
      '**플랫폼별 크기 프리셋.** Discord, Telegram, Steam, GitHub, QQ, WeChat 등에서 사용할 참고 크기를 고르세요.',
      '**스타일 설정.** 모서리 둥글기, 테두리 두께와 색상, 배경색을 조정하세요.',
      '**다양한 내보내기 옵션.** 프로필 사진 한 장을 다운로드하거나 여러 모양과 크기를 ZIP으로 묶을 수 있습니다.',
    ],
    steps: [
      '**이미지 가져오기:** 이미지 한 장을 선택하거나 작업 영역에 끌어다 놓거나 붙여넣으세요.',
      '**구도 조정:** 이미지를 이동, 확대·축소 또는 회전하여 피사체의 위치를 맞추세요. 여백을 추가하거나 배경을 바꾸려면 고급 모드로 전환하세요.',
      '**아바타 설정:** 정사각형, 원형, 모서리가 둥근 정사각형 중 하나와 출력 크기를 고르세요. 실시간 미리 보기에서 크기별 결과를 확인하세요.',
      '**다운로드:** 현재 아바타를 바로 저장하거나 여러 모양과 크기를 골라 아바타 팩을 내보내세요.',
    ],
    limitations: [
      'PNG, JPEG, WebP 및 브라우저에서 열 수 있는 정적 AVIF를 가져올 수 있습니다. PNG, WebP 또는 JPEG로 내보낼 수 있습니다.',
      '한 번에 정적 이미지 한 장을 편집해 여러 규격으로 내보낼 수 있습니다. 움직이는 아바타는 지원하지 않습니다.',
      'PNG와 WebP는 투명도를 지원합니다. JPEG는 투명한 영역을 배경색으로 채웁니다.',
      '출력 크기를 키워도 원본 이미지의 디테일이 늘어나지는 않습니다.',
    ],
    faq: [
      {
        question: '온라인에서 프로필 사진을 어떻게 자르나요?',
        answer: '이미지를 가져온 뒤 이동, 확대·축소, 회전 또는 뒤집기로 구도를 조정하세요. 모양과 출력 크기를 선택하고 다운로드하면 됩니다. 고급 모드에서는 정밀 구도 조정, 배경색, 테두리 및 사용자 지정 크기도 설정할 수 있습니다.',
      },
      {
        question: '배경이 투명한 원형 아바타는 어떻게 만드나요?',
        answer: '원형이나 모서리가 둥근 정사각형을 선택하고 PNG 또는 WebP로 내보내세요. 선택한 모양 바깥은 투명하게 유지됩니다. JPEG는 투명도를 지원하지 않아 단색 배경이 필요합니다.',
      },
      {
        question: '채우기와 여백의 차이는 무엇인가요?',
        answer: '채우기는 이미지가 프레임 전체를 덮도록 유지하므로 일반 사진에 적합합니다. 여백에서는 이미지 크기를 줄이고 위치를 바꿀 수 있어 배경이 투명한 캐릭터 그림이나 로고, 또는 배경 공간이 더 필요한 아바타에 좋습니다.',
      },
      {
        question: '어떤 아바타 크기를 지원하나요?',
        answer: '빠른 모드에서는 64, 128, 256, 512, 1024픽셀을 제공합니다. 고급 모드에서는 더 많은 크기와 사용자 지정 크기, Discord, Telegram, Steam, GitHub, X, QQ, WeChat 등의 프리셋을 사용할 수 있습니다. 프리셋은 참고용으로, 각 플랫폼의 필수 규격은 아닙니다.',
      },
      {
        question: '여러 크기의 아바타를 한꺼번에 내보낼 수 있나요?',
        answer: '예. 아바타 팩 설정에서 필요한 모양과 크기를 고르세요. 같은 구도로 여러 이미지를 만들어 ZIP에 담습니다. 모양과 크기를 각각 하나만 선택하면 이미지가 바로 다운로드됩니다.',
      },
      {
        question: '어떤 이미지 형식을 지원하나요?',
        answer: '정적 PNG, JPEG, WebP, AVIF를 가져와 PNG, WebP 또는 JPEG로 내보낼 수 있습니다. 고급 모드에서 WebP와 JPEG의 품질을 조정할 수 있습니다.',
      },
      {
        question: '내 이미지가 업로드되나요?',
        answer: '아니요. 자르기, 미리 보기, 이미지 인코딩과 아바타 팩 생성은 모두 브라우저에서 이루어집니다. 원본 이미지를 서버에 업로드할 필요가 없습니다.',
      },
    ],
  },
  es: {
    title: 'Recortador de avatares – Recorta y redimensiona fotos de perfil | Tool4Furry',
    h1: avatarCropperCopy['es'].title,
    description: 'Recorta fotos de perfil cuadradas, redondas o con esquinas redondeadas. Elige tamaños habituales o específicos de una plataforma y descarga una imagen o un paquete de avatares en varios tamaños.',
    intro: 'Ajusta el encuadre una vez para crear avatares para distintas plataformas. Recorta imágenes cuadradas, circulares o con esquinas redondeadas, previsualízalas en distintos tamaños y descarga una imagen o un paquete en varios tamaños.',
    features: [
      '**Tres formas de avatar.** Crea avatares cuadrados, circulares o con esquinas redondeadas con el mismo encuadre.',
      '**Encuadre flexible.** Mueve, amplía, gira o voltea la imagen. Puedes elegir entre Rellenar y Con margen.',
      '**Vista previa en tiempo real.** Comprueba cómo quedan los avatares de 24px a 184px en listas de chats y perfiles.',
      '**Tamaños por plataforma.** Elige dimensiones de referencia para Discord, Telegram, Steam, GitHub, QQ, WeChat y otras plataformas.',
      '**Estilo personalizado.** Ajusta el redondeo de las esquinas, el grosor y el color del borde, y el color de fondo.',
      '**Exportación flexible.** Descarga una sola foto de perfil o reúne distintas formas y tamaños en un archivo ZIP.',
    ],
    steps: [
      '**Importa una imagen:** Selecciona, arrastra o pega una imagen en el espacio de trabajo.',
      '**Ajusta el encuadre:** Mueve, amplía o gira la imagen para colocar el motivo donde quieras. Pasa al modo avanzado para añadir margen o personalizar el fondo.',
      '**Configura el avatar:** Elige una forma cuadrada, circular o con esquinas redondeadas y un tamaño de salida. Consulta la vista previa en varios tamaños.',
      '**Descarga:** Guarda el avatar actual o selecciona varias formas y tamaños para exportar un paquete.',
    ],
    limitations: [
      'Importa archivos PNG, JPEG, WebP o AVIF estáticos que admita tu navegador. Exporta en PNG, WebP o JPEG.',
      'Edita una imagen estática a la vez y genera varias versiones. No se admiten avatares animados.',
      'PNG y WebP admiten transparencia. JPEG rellena las zonas transparentes con el color de fondo.',
      'Aumentar el tamaño de salida no añade detalle a la imagen original.',
    ],
    faq: [
      {
        question: '¿Cómo recorto una foto de perfil en línea?',
        answer: 'Importa una imagen y arrástrala, amplíala, gírala o voltéala para ajustar el encuadre. Elige la forma y el tamaño de salida y descarga el resultado. El modo avanzado también permite ajustar el encuadre con precisión, el color de fondo, los bordes y las dimensiones personalizadas.',
      },
      {
        question: '¿Cómo hago un avatar circular con fondo transparente?',
        answer: 'Elige una forma circular o cuadrada con esquinas redondeadas y exporta en PNG o WebP. La zona exterior permanece transparente. JPEG no admite transparencia y necesita un fondo de color sólido.',
      },
      {
        question: '¿Qué diferencia hay entre Rellenar y Con margen?',
        answer: 'Rellenar hace que la imagen cubra todo el marco y resulta útil para fotografías. Con margen permite reducir y mover la imagen, lo que resulta útil para personajes ilustrados con fondo transparente, logotipos o avatares que necesitan más espacio de fondo.',
      },
      {
        question: '¿Qué tamaños de avatar se admiten?',
        answer: 'El modo rápido ofrece tamaños de 64, 128, 256, 512 y 1024 píxeles. El modo avanzado añade más tamaños, dimensiones personalizadas y preajustes para Discord, Telegram, Steam, GitHub, X, QQ y WeChat, entre otros. Son recomendaciones prácticas, no requisitos de las plataformas.',
      },
      {
        question: '¿Puedo exportar avatares en varios tamaños a la vez?',
        answer: 'Sí. Abre la configuración del paquete y elige las formas y los tamaños que necesites. La herramienta genera varias imágenes con el mismo encuadre y las agrupa en un ZIP. Si eliges una sola forma y un solo tamaño, la imagen se descarga directamente.',
      },
      {
        question: '¿Qué formatos de imagen se admiten?',
        answer: 'Importa imágenes estáticas PNG, JPEG, WebP o AVIF y exporta en PNG, WebP o JPEG. En el modo avanzado puedes ajustar la calidad de WebP y JPEG.',
      },
      {
        question: '¿Se suben mis imágenes?',
        answer: 'No. El recorte, la vista previa, la codificación y la creación del paquete se realizan en tu navegador. No hace falta enviar la imagen original a un servidor.',
      },
    ],
  },
  'pt-BR': {
    title: 'Recortador de avatares – Recorte e redimensione fotos de perfil | Tool4Furry',
    h1: avatarCropperCopy['pt-BR'].title,
    description: 'Recorte fotos de perfil quadradas, circulares ou com cantos arredondados. Escolha tamanhos comuns ou por plataforma e baixe uma imagem ou exporte um pacote com vários tamanhos.',
    intro: 'Ajuste o enquadramento uma vez e prepare avatares para diferentes plataformas. Recorte em formato quadrado, circular ou quadrado com cantos arredondados, veja o resultado em vários tamanhos e baixe uma imagem ou um pacote.',
    features: [
      '**Três formas de avatar.** Crie avatares quadrados, circulares ou com cantos arredondados usando o mesmo enquadramento.',
      '**Enquadramento flexível.** Mova, amplie, gire ou espelhe sua imagem e escolha entre Preencher e Com margem.',
      '**Prévia em tempo real.** Veja como avatares de 24px a 184px aparecem em listas de conversas e perfis.',
      '**Tamanhos por plataforma.** Escolha dimensões de referência para Discord, Telegram, Steam, GitHub, QQ, WeChat e outras plataformas.',
      '**Estilo personalizado.** Ajuste os cantos arredondados, a largura e a cor da borda e a cor de fundo.',
      '**Exportação flexível.** Baixe uma foto de perfil ou reúna várias formas e tamanhos em um arquivo ZIP.',
    ],
    steps: [
      '**Importe uma imagem:** Selecione, arraste ou cole uma imagem na área de trabalho.',
      '**Ajuste o enquadramento:** Mova, amplie ou gire a imagem para posicionar o assunto. Use o modo avançado para adicionar margem ou personalizar o fundo.',
      '**Configure o avatar:** Escolha uma forma quadrada, circular ou com cantos arredondados e um tamanho de saída. Confira a prévia em diferentes tamanhos.',
      '**Baixe:** Salve o avatar atual ou selecione várias formas e tamanhos para exportar um pacote.',
    ],
    limitations: [
      'Importe imagens estáticas PNG, JPEG, WebP ou AVIF compatíveis com o navegador. Exporte em PNG, WebP ou JPEG.',
      'Edite uma imagem estática por vez e gere várias versões. Avatares animados não são compatíveis.',
      'PNG e WebP permitem transparência. O JPEG preenche as áreas transparentes com a cor de fundo.',
      'Aumentar as dimensões de saída não acrescenta detalhes à imagem original.',
    ],
    faq: [
      {
        question: 'Como recortar uma foto de perfil online?',
        answer: 'Importe uma imagem e arraste, amplie, gire ou espelhe para ajustar o enquadramento. Escolha a forma e o tamanho do avatar e baixe o resultado. No modo avançado, você também pode ajustar o enquadramento com precisão, a cor de fundo, as bordas e as dimensões personalizadas.',
      },
      {
        question: 'Como criar um avatar circular com fundo transparente?',
        answer: 'Escolha uma forma circular ou quadrada com cantos arredondados e exporte em PNG ou WebP. A área fora da forma fica transparente. O JPEG não aceita transparência e exige um fundo de cor sólida.',
      },
      {
        question: 'Qual é a diferença entre Preencher e Com margem?',
        answer: 'Preencher mantém a imagem cobrindo todo o quadro e é indicado para fotos comuns. Com margem permite reduzir e reposicionar a imagem, o que é útil para ilustrações de personagens com fundo transparente, logotipos ou avatares que precisam de mais espaço ao redor.',
      },
      {
        question: 'Quais tamanhos de avatar são compatíveis?',
        answer: 'O modo rápido oferece 64, 128, 256, 512 e 1024 pixels. O modo avançado inclui mais tamanhos, dimensões personalizadas e opções de plataformas como Discord, Telegram, Steam, GitHub, X, QQ e WeChat. São sugestões práticas, não exigências das plataformas.',
      },
      {
        question: 'Posso exportar avatares em vários tamanhos de uma vez?',
        answer: 'Sim. Abra as configurações do pacote e escolha as formas e os tamanhos desejados. A ferramenta gera várias imagens com o mesmo enquadramento e reúne tudo em um ZIP. Se você escolher apenas uma forma e um tamanho, a imagem será baixada diretamente.',
      },
      {
        question: 'Quais formatos de imagem são compatíveis?',
        answer: 'Importe imagens estáticas PNG, JPEG, WebP ou AVIF e exporte em PNG, WebP ou JPEG. No modo avançado, é possível ajustar a qualidade de WebP e JPEG.',
      },
      {
        question: 'Minhas imagens são enviadas para um servidor?',
        answer: 'Não. O recorte, a prévia, a codificação e a geração do pacote acontecem no navegador. A imagem original não precisa ser enviada para um servidor.',
      },
    ],
  },
  de: {
    title: 'Avatar-Zuschnitt – Profilbilder zuschneiden und skalieren | Tool4Furry',
    h1: avatarCropperCopy['de'].title,
    description: 'Schneide quadratische, runde oder abgerundete Profilbilder zu. Wähle gängige Größen oder Plattformvorgaben und lade ein Bild oder ein Paket mit mehreren Größen herunter.',
    intro: 'Lege den Bildausschnitt einmal fest und erstelle Avatare für verschiedene Plattformen. Wähle einen quadratischen, runden oder abgerundeten Zuschnitt, prüfe verschiedene Größen in der Vorschau und exportiere ein Einzelbild oder ein Paket.',
    features: [
      '**Drei Avatarformen.** Erstelle quadratische, runde oder abgerundete Avatare mit demselben Bildausschnitt.',
      '**Flexibler Bildausschnitt.** Verschiebe, zoome, drehe oder spiegle dein Bild. Du kannst den Rahmen ausfüllen oder Freiraum lassen.',
      '**Live-Vorschau in verschiedenen Größen.** Prüfe mit 24px bis 184px, wie Avatare in Chatlisten und Profilen aussehen.',
      '**Plattformgrößen.** Wähle Richtwerte für Discord, Telegram, Steam, GitHub, QQ, WeChat und weitere Plattformen.',
      '**Eigener Stil.** Passe Eckradius, Rahmenbreite, Rahmenfarbe und Hintergrundfarbe an.',
      '**Flexibler Export.** Lade ein einzelnes Profilbild herunter oder packe mehrere Formen und Größen in eine ZIP-Datei.',
    ],
    steps: [
      '**Bild importieren:** Wähle ein Bild aus, ziehe es in den Arbeitsbereich oder füge es dort ein.',
      '**Bildausschnitt anpassen:** Verschiebe, zoome oder drehe das Bild, bis dein Motiv passt. Wechsle in den erweiterten Modus, um Freiraum zu lassen oder den Hintergrund anzupassen.',
      '**Avatar einstellen:** Wähle eine quadratische, runde oder abgerundete Form und eine Ausgabegröße. Prüfe in der Live-Vorschau, wie verschiedene Größen aussehen.',
      '**Herunterladen:** Speichere den aktuellen Avatar direkt oder wähle mehrere Formen und Größen für ein Avatar-Paket.',
    ],
    limitations: [
      'Importiere statische PNG-, JPEG-, WebP- und AVIF-Bilder, die der Browser öffnen kann. Exportiere als PNG, WebP oder JPEG.',
      'Bearbeite jeweils ein statisches Bild und erstelle mehrere Ausgabevarianten. Animierte Avatare werden nicht unterstützt.',
      'PNG und WebP unterstützen Transparenz. JPEG füllt transparente Bereiche mit der Hintergrundfarbe.',
      'Größere Ausgabemaße fügen dem Originalbild keine Details hinzu.',
    ],
    faq: [
      {
        question: 'Wie schneide ich online ein Profilbild zu?',
        answer: 'Importiere ein Bild und verschiebe, zoome, drehe oder spiegle es. Wähle die Form und die Ausgabegröße und lade das Ergebnis herunter. Im erweiterten Modus kannst du auch den Ausschnitt präzise einstellen, die Hintergrundfarbe und den Rahmen anpassen und eigene Abmessungen festlegen.',
      },
      {
        question: 'Wie erstelle ich einen runden Avatar mit transparentem Hintergrund?',
        answer: 'Wähle eine runde oder abgerundet quadratische Form und exportiere als PNG oder WebP. Außerhalb der gewählten Form bleibt das Bild transparent. JPEG unterstützt keine Transparenz und benötigt einen einfarbigen Hintergrund.',
      },
      {
        question: 'Was ist der Unterschied zwischen Ausfüllen und Mit Freiraum?',
        answer: 'Ausfüllen sorgt dafür, dass das Bild den ganzen Avatarrahmen bedeckt, und eignet sich für normale Fotos. Mit Freiraum kannst du das Bild verkleinern und frei positionieren. Das ist praktisch für freigestellte Figuren, Logos und Avatare mit mehr Platz um das Motiv.',
      },
      {
        question: 'Welche Avatargrößen werden unterstützt?',
        answer: 'Der Schnellmodus bietet 64, 128, 256, 512 und 1024 Pixel. Im erweiterten Modus stehen weitere Größen, eigene Abmessungen und Vorgaben für Discord, Telegram, Steam, GitHub, X, QQ und WeChat zur Wahl. Die Vorgaben sind praktische Richtwerte, keine verbindlichen Anforderungen der Plattformen.',
      },
      {
        question: 'Kann ich gleichzeitig Avatare in mehreren Größen exportieren?',
        answer: 'Ja. Öffne die Einstellungen für das Avatar-Paket und wähle die gewünschten Formen und Größen. Das Tool erstellt mehrere Bilder mit demselben Ausschnitt und packt sie in eine ZIP-Datei. Wählst du nur eine Form und eine Größe, wird das Bild direkt heruntergeladen.',
      },
      {
        question: 'Welche Bildformate werden unterstützt?',
        answer: 'Importiere statische PNG-, JPEG-, WebP- oder AVIF-Bilder und exportiere als PNG, WebP oder JPEG. Die Qualität für WebP und JPEG lässt sich im erweiterten Modus einstellen.',
      },
      {
        question: 'Werden meine Bilder hochgeladen?',
        answer: 'Nein. Zuschnitt, Vorschau, Kodierung und Paketerstellung erfolgen vollständig im Browser. Das Originalbild muss nicht auf einen Server hochgeladen werden.',
      },
    ],
  },
  fr: {
    title: 'Recadrage d’avatar – Recadrez et redimensionnez vos photos de profil | Tool4Furry',
    h1: avatarCropperCopy['fr'].title,
    description: 'Recadrez une photo de profil carrée, ronde ou à coins arrondis. Choisissez une taille courante ou adaptée à une plateforme, puis téléchargez une image ou un lot de plusieurs tailles.',
    intro: 'Réglez le cadrage une fois pour créer des avatars adaptés à différentes plateformes. Recadrez en carré, en rond ou en carré à coins arrondis, prévisualisez les tailles et téléchargez une image ou un lot.',
    features: [
      '**Trois formes d’avatar.** Créez des avatars carrés, ronds ou à coins arrondis avec le même cadrage.',
      '**Cadrage flexible.** Déplacez, zoomez, pivotez ou retournez votre image grâce aux modes Remplir et Avec marge.',
      '**Aperçu en direct à différentes tailles.** Vérifiez le rendu de 24px à 184px dans les listes de discussions et sur les profils.',
      '**Tailles par plateforme.** Choisissez des dimensions indicatives pour Discord, Telegram, Steam, GitHub, QQ, WeChat et d’autres plateformes.',
      '**Style personnalisé.** Réglez l’arrondi des coins, l’épaisseur et la couleur de la bordure ainsi que la couleur de fond.',
      '**Export flexible.** Téléchargez une seule photo de profil ou regroupez plusieurs formes et tailles dans un ZIP.',
    ],
    steps: [
      '**Importez une image :** Sélectionnez, déposez ou collez une image dans l’espace de travail.',
      '**Ajustez le cadrage :** Déplacez, zoomez ou pivotez l’image pour placer le sujet. Passez en mode avancé pour ajouter une marge ou personnaliser le fond.',
      '**Configurez l’avatar :** Choisissez une forme carrée, ronde ou à coins arrondis et une taille de sortie. Vérifiez les différentes tailles dans l’aperçu.',
      '**Téléchargez :** Enregistrez directement l’avatar actuel ou sélectionnez plusieurs formes et tailles pour exporter un lot.',
    ],
    limitations: [
      'Importez des images fixes PNG, JPEG, WebP ou AVIF prises en charge par votre navigateur. Exportez en PNG, WebP ou JPEG.',
      'Modifiez une image fixe à la fois et générez plusieurs variantes. Les avatars animés ne sont pas pris en charge.',
      'PNG et WebP gèrent la transparence. JPEG remplit les zones transparentes avec la couleur de fond.',
      'Agrandir les dimensions de sortie n’ajoute aucun détail à l’image d’origine.',
    ],
    faq: [
      {
        question: 'Comment recadrer une photo de profil en ligne ?',
        answer: 'Importez une image, puis déplacez-la, zoomez, pivotez ou retournez-la pour ajuster le cadrage. Choisissez la forme et la taille de sortie, puis téléchargez le résultat. Le mode avancé permet aussi de régler le cadrage avec précision, le fond, les bordures et les dimensions personnalisées.',
      },
      {
        question: 'Comment créer un avatar rond sur fond transparent ?',
        answer: 'Choisissez une forme ronde ou carrée à coins arrondis et exportez en PNG ou WebP. L’extérieur de la forme reste transparent. Le JPEG ne gère pas la transparence et exige un fond uni.',
      },
      {
        question: 'Quelle est la différence entre Remplir et Avec marge ?',
        answer: 'Remplir fait en sorte que l’image couvre toujours tout le cadre, ce qui convient aux photos ordinaires. Avec marge permet de réduire et de repositionner l’image. Ce mode est utile pour les illustrations de personnages sur fond transparent, les logos et les avatars qui nécessitent plus d’espace autour du sujet.',
      },
      {
        question: 'Quelles tailles d’avatar sont prises en charge ?',
        answer: 'Le mode rapide propose 64, 128, 256, 512 et 1024 pixels. Le mode avancé ajoute d’autres tailles, des dimensions personnalisées et des préréglages pour Discord, Telegram, Steam, GitHub, X, QQ et WeChat, entre autres. Ce sont des repères pratiques, pas des exigences des plateformes.',
      },
      {
        question: 'Puis-je exporter des avatars de plusieurs tailles à la fois ?',
        answer: 'Oui. Ouvrez les paramètres du lot et choisissez les formes et tailles souhaitées. L’outil crée plusieurs images avec le même cadrage et les regroupe dans un ZIP. Si vous choisissez une seule forme et une seule taille, l’image est téléchargée directement.',
      },
      {
        question: 'Quels formats d’image sont pris en charge ?',
        answer: 'Importez des images fixes PNG, JPEG, WebP ou AVIF et exportez en PNG, WebP ou JPEG. Le mode avancé permet de régler la qualité du WebP et du JPEG.',
      },
      {
        question: 'Mes images sont-elles envoyées sur un serveur ?',
        answer: 'Non. Le recadrage, l’aperçu, l’encodage et la création du lot se font dans votre navigateur. Votre image d’origine n’a pas besoin d’être envoyée sur un serveur.',
      },
    ],
  },
  ru: {
    title: 'Обрезка аватара — кадрирование и изменение размера фото профиля | Tool4Furry',
    h1: avatarCropperCopy['ru'].title,
    description: 'Обрежьте фото профиля в форме квадрата, круга или квадрата со скруглёнными углами. Выберите обычный размер или размер для платформы, скачайте одно изображение или набор разных размеров.',
    intro: 'Настройте кадрирование один раз и подготовьте аватары для разных платформ. Выберите квадрат, круг или квадрат со скруглёнными углами, оцените результат в разных размерах и скачайте одно изображение или целый набор.',
    features: [
      '**Три формы аватара.** Создавайте квадратные, круглые аватары и аватары со скруглёнными углами с одним кадрированием.',
      '**Гибкое кадрирование.** Перемещайте, масштабируйте, поворачивайте и отражайте изображение. Доступны режимы «Заполнить» и «С полями».',
      '**Предпросмотр в разных размерах.** Посмотрите, как аватар от 24px до 184px будет выглядеть в списке чатов и профиле.',
      '**Готовые размеры для платформ.** Выбирайте ориентировочные размеры для Discord, Telegram, Steam, GitHub, QQ, WeChat и других платформ.',
      '**Настройка оформления.** Меняйте радиус скругления, ширину и цвет рамки, а также цвет фона.',
      '**Гибкий экспорт.** Скачайте одно фото профиля или соберите несколько форм и размеров в ZIP-архив.',
    ],
    steps: [
      '**Импортируйте изображение:** Выберите один файл, перетащите его в рабочую область или вставьте изображение.',
      '**Настройте кадрирование:** Переместите, масштабируйте или поверните изображение, чтобы расположить объект. Для полей и настройки фона перейдите в расширенный режим.',
      '**Настройте аватар:** Выберите квадратную, круглую или скруглённую форму и размер. Проверьте результат в разных размерах в окне предпросмотра.',
      '**Скачайте результат:** Сохраните текущий аватар или выберите несколько форм и размеров для экспорта набора.',
    ],
    limitations: [
      'Импортируйте статичные изображения PNG, JPEG, WebP и AVIF, которые открывает ваш браузер. Экспортируйте в PNG, WebP или JPEG.',
      'Редактируйте по одному статичному изображению и сохраняйте его в нескольких вариантах. Анимированные аватары не поддерживаются.',
      'PNG и WebP поддерживают прозрачность. В JPEG прозрачные области заполняются цветом фона.',
      'Увеличение размера при сохранении не добавляет деталей исходному изображению.',
    ],
    faq: [
      {
        question: 'Как обрезать фото профиля онлайн?',
        answer: 'Импортируйте изображение, затем переместите, масштабируйте, поверните или отразите его. Выберите форму и размер и скачайте результат. В расширенном режиме доступны точное кадрирование, цвет фона, рамка и произвольные размеры.',
      },
      {
        question: 'Как сделать круглый аватар с прозрачным фоном?',
        answer: 'Выберите круглую форму или квадрат со скруглёнными углами и сохраните в PNG или WebP. Область за пределами формы останется прозрачной. JPEG не поддерживает прозрачность: для него нужен сплошной цвет фона.',
      },
      {
        question: 'Чем «Заполнить» отличается от «С полями»?',
        answer: 'В режиме «Заполнить» изображение всегда покрывает всю рамку, что подходит для обычных фотографий. «С полями» позволяет уменьшить и переместить изображение. Это полезно для рисунков персонажей на прозрачном фоне, логотипов и аватаров, которым нужно больше места вокруг объекта.',
      },
      {
        question: 'Какие размеры аватаров поддерживаются?',
        answer: 'В быстром режиме доступны 64, 128, 256, 512 и 1024 пикселя. В расширенном есть дополнительные и произвольные размеры, а также варианты для Discord, Telegram, Steam, GitHub, X, QQ и WeChat. Это ориентиры, а не обязательные требования платформ.',
      },
      {
        question: 'Можно экспортировать аватары разных размеров одновременно?',
        answer: 'Да. Откройте настройки набора и выберите нужные формы и размеры. Инструмент создаст несколько изображений с одинаковым кадрированием и соберёт их в ZIP. Если выбрана только одна форма и один размер, изображение скачается напрямую.',
      },
      {
        question: 'Какие форматы изображений поддерживаются?',
        answer: 'Импорт статичных PNG, JPEG, WebP или AVIF и экспорт в PNG, WebP или JPEG. Качество WebP и JPEG можно настроить в расширенном режиме.',
      },
      {
        question: 'Мои изображения загружаются на сервер?',
        answer: 'Нет. Кадрирование, предпросмотр, кодирование и создание набора происходят в браузере. Отправлять исходное изображение на сервер не требуется.',
      },
    ],
  },
  it: {
    title: 'Ritaglio avatar – Ritaglia e ridimensiona le foto del profilo | Tool4Furry',
    h1: avatarCropperCopy['it'].title,
    description: 'Ritaglia foto del profilo quadrate, circolari o con angoli arrotondati. Scegli una dimensione comune o specifica per una piattaforma, poi scarica un’immagine o esporta un pacchetto con più dimensioni.',
    intro: 'Regola l’inquadratura una sola volta per preparare avatar per piattaforme diverse. Ritaglia in forma quadrata, circolare o quadrata con angoli arrotondati, controlla l’anteprima a varie dimensioni e scarica un’immagine o un pacchetto.',
    features: [
      '**Tre forme per gli avatar.** Crea avatar quadrati, circolari o con angoli arrotondati mantenendo la stessa inquadratura.',
      '**Inquadratura flessibile.** Sposta, ingrandisci, ruota o capovolgi l’immagine. Scegli tra Riempi e Con margine.',
      '**Anteprima in tempo reale.** Da 24px a 184px, controlla come appare l’avatar negli elenchi delle chat e nei profili.',
      '**Dimensioni per piattaforma.** Scegli misure di riferimento per Discord, Telegram, Steam, GitHub, QQ, WeChat e altre piattaforme.',
      '**Stile personalizzato.** Regola l’arrotondamento degli angoli, lo spessore e il colore del bordo e il colore di sfondo.',
      '**Esportazione flessibile.** Scarica una foto del profilo oppure riunisci più forme e dimensioni in un file ZIP.',
    ],
    steps: [
      '**Importa un’immagine:** Scegli, trascina o incolla una sola immagine nell’area di lavoro.',
      '**Regola l’inquadratura:** Sposta, ingrandisci o ruota l’immagine per posizionare il soggetto. Passa alla modalità avanzata per aggiungere margine o personalizzare lo sfondo.',
      '**Imposta l’avatar:** Scegli una forma quadrata, circolare o con angoli arrotondati e una dimensione di uscita. Controlla l’anteprima a dimensioni diverse.',
      '**Scarica:** Salva direttamente l’avatar attuale o seleziona più forme e dimensioni per esportare un pacchetto.',
    ],
    limitations: [
      'Importa immagini statiche PNG, JPEG, WebP e AVIF supportate dal browser. Esporta in PNG, WebP o JPEG.',
      'Modifica un’immagine statica alla volta e genera più varianti. Gli avatar animati non sono supportati.',
      'PNG e WebP supportano la trasparenza. JPEG riempie le aree trasparenti con il colore di sfondo.',
      'Aumentare le dimensioni di uscita non aggiunge dettagli all’immagine originale.',
    ],
    faq: [
      {
        question: 'Come ritaglio una foto del profilo online?',
        answer: 'Importa un’immagine, poi spostala, ingrandiscila, ruotala o capovolgila per regolare l’inquadratura. Scegli la forma e la dimensione di uscita e scarica il risultato. La modalità avanzata offre anche regolazioni precise, colore di sfondo, bordi e dimensioni personalizzate.',
      },
      {
        question: 'Come creo un avatar circolare con uno sfondo trasparente?',
        answer: 'Scegli una forma circolare o quadrata con angoli arrotondati ed esporta in PNG o WebP. L’area esterna alla forma resta trasparente. JPEG non supporta la trasparenza e richiede uno sfondo a tinta unita.',
      },
      {
        question: 'Che differenza c’è tra Riempi e Con margine?',
        answer: 'Riempi mantiene l’immagine estesa fino ai bordi del riquadro, come è utile per le fotografie. Con margine ti permette di ridurre e riposizionare l’immagine. È utile per illustrazioni di personaggi a sfondo trasparente, loghi e avatar che richiedono più spazio intorno al soggetto.',
      },
      {
        question: 'Quali dimensioni di avatar sono supportate?',
        answer: 'La modalità rapida offre 64, 128, 256, 512 e 1024 pixel. Quella avanzata aggiunge altre dimensioni, misure personalizzate e preimpostazioni per Discord, Telegram, Steam, GitHub, X, QQ e WeChat. Sono riferimenti pratici, non requisiti obbligatori delle piattaforme.',
      },
      {
        question: 'Posso esportare avatar in più dimensioni contemporaneamente?',
        answer: 'Sì. Apri le impostazioni del pacchetto e scegli le forme e le dimensioni che ti servono. Lo strumento genera più immagini con la stessa inquadratura e le riunisce in uno ZIP. Se scegli una sola forma e una sola dimensione, l’immagine viene scaricata direttamente.',
      },
      {
        question: 'Quali formati immagine sono supportati?',
        answer: 'Importa PNG, JPEG, WebP o AVIF statici ed esporta in PNG, WebP o JPEG. Puoi regolare la qualità di WebP e JPEG nella modalità avanzata.',
      },
      {
        question: 'Le mie immagini vengono caricate su un server?',
        answer: 'No. Il ritaglio, l’anteprima, la codifica e la creazione del pacchetto avvengono nel browser. L’immagine originale non deve essere inviata a un server.',
      },
    ],
  },
  nl: {
    title: 'Avatar bijsnijden – Profielfoto’s bijsnijden en vergroten of verkleinen | Tool4Furry',
    h1: avatarCropperCopy['nl'].title,
    description: 'Snijd vierkante, ronde of afgeronde profielfoto’s bij. Kies een gangbaar formaat of een formaat per platform en download één afbeelding of een pakket met meerdere formaten.',
    intro: 'Stel het kader één keer in en maak avatars voor verschillende platforms. Snijd vierkant, rond of vierkant met afgeronde hoeken bij, bekijk het resultaat in verschillende formaten en download één afbeelding of een pakket.',
    features: [
      '**Drie avatarvormen.** Maak vierkante, ronde of afgeronde avatars met hetzelfde kader.',
      '**Flexibel kader.** Verplaats, zoom, draai en spiegel je afbeelding. Kies tussen Vullen en Met ruimte.',
      '**Livevoorbeelden op verschillende formaten.** Bekijk hoe avatars van 24px tot 184px eruitzien in chatlijsten en profielen.',
      '**Formaten per platform.** Kies richtmaten voor Discord, Telegram, Steam, GitHub, QQ, WeChat en andere platforms.',
      '**Eigen stijl.** Pas de hoekafronding, de dikte en kleur van de rand en de achtergrondkleur aan.',
      '**Flexibel exporteren.** Download één profielfoto of bundel meerdere vormen en formaten in een ZIP-bestand.',
    ],
    steps: [
      '**Importeer een afbeelding:** Kies, sleep of plak één afbeelding in de werkruimte.',
      '**Pas het kader aan:** Verplaats, zoom of draai de afbeelding om je onderwerp goed te plaatsen. Schakel over naar de geavanceerde modus om ruimte toe te voegen of de achtergrond aan te passen.',
      '**Stel de avatar in:** Kies een vierkante, ronde of afgeronde vorm en een uitvoerformaat. Bekijk de verschillende formaten in het livevoorbeeld.',
      '**Download:** Sla de huidige avatar op of kies meerdere vormen en formaten om een pakket te exporteren.',
    ],
    limitations: [
      'Importeer statische PNG-, JPEG-, WebP- en AVIF-afbeeldingen die je browser ondersteunt. Exporteer als PNG, WebP of JPEG.',
      'Bewerk één statische afbeelding tegelijk en maak meerdere uitvoervarianten. Bewegende avatars worden niet ondersteund.',
      'PNG en WebP ondersteunen transparantie. JPEG vult transparante delen met de achtergrondkleur.',
      'Een groter uitvoerformaat voegt geen details toe aan de oorspronkelijke afbeelding.',
    ],
    faq: [
      {
        question: 'Hoe snijd ik online een profielfoto bij?',
        answer: 'Importeer een afbeelding en versleep, zoom, draai of spiegel die om het kader in te stellen. Kies een vorm en uitvoerformaat en download het resultaat. In de geavanceerde modus kun je ook het kader nauwkeurig instellen, de achtergrondkleur en rand aanpassen en eigen afmetingen kiezen.',
      },
      {
        question: 'Hoe maak ik een ronde avatar met een transparante achtergrond?',
        answer: 'Kies een ronde of afgerond vierkante vorm en exporteer als PNG of WebP. Buiten die vorm blijft de afbeelding transparant. JPEG ondersteunt geen transparantie en vereist een effen achtergrond.',
      },
      {
        question: 'Wat is het verschil tussen Vullen en Met ruimte?',
        answer: 'Vullen zorgt dat de afbeelding het hele kader bedekt, wat handig is voor gewone foto’s. Met ruimte kun je de afbeelding verkleinen en verplaatsen. Dat is handig voor illustraties van personages op een transparante achtergrond, logo’s en avatars met extra ruimte rondom.',
      },
      {
        question: 'Welke avatarformaten worden ondersteund?',
        answer: 'De snelle modus biedt 64, 128, 256, 512 en 1024 pixels. De geavanceerde modus biedt meer formaten, eigen afmetingen en opties voor Discord, Telegram, Steam, GitHub, X, QQ en WeChat. Dit zijn handige richtmaten, geen verplichte platformvereisten.',
      },
      {
        question: 'Kan ik avatars in meerdere formaten tegelijk exporteren?',
        answer: 'Ja. Open de pakketinstellingen en kies de gewenste vormen en formaten. De tool maakt meerdere afbeeldingen met hetzelfde kader en bundelt ze in een ZIP. Kies je één vorm en één formaat, dan wordt de afbeelding direct gedownload.',
      },
      {
        question: 'Welke afbeeldingsformaten worden ondersteund?',
        answer: 'Importeer statische PNG-, JPEG-, WebP- of AVIF-afbeeldingen en exporteer als PNG, WebP of JPEG. In de geavanceerde modus stel je de kwaliteit voor WebP en JPEG in.',
      },
      {
        question: 'Worden mijn afbeeldingen geüpload?',
        answer: 'Nee. Bijsnijden, voorbeelden, coderen en het maken van het pakket gebeuren allemaal in je browser. Je oorspronkelijke afbeelding hoeft niet naar een server te worden geüpload.',
      },
    ],
  },
  pl: {
    title: 'Kadrowanie awatarów – Przycinaj i zmieniaj rozmiar zdjęć profilowych | Tool4Furry',
    h1: avatarCropperCopy['pl'].title,
    description: 'Kadruj zdjęcia profilowe w kwadracie, kole lub z zaokrąglonymi rogami. Wybierz popularny rozmiar lub rozmiar dla platformy, a następnie pobierz obraz albo pakiet w kilku rozmiarach.',
    intro: 'Ustaw kadr raz, aby przygotować awatary na różne platformy. Przytnij obraz w kwadracie, kole lub kwadracie z zaokrąglonymi rogami, sprawdź podgląd w różnych rozmiarach i pobierz jeden obraz lub pakiet.',
    features: [
      '**Trzy kształty awatara.** Użyj jednego kadru, aby utworzyć kwadratowe, okrągłe lub zaokrąglone awatary.',
      '**Elastyczne kadrowanie.** Przesuwaj, skaluj, obracaj i odbijaj obraz. Wybierz tryb Wypełnij lub Z marginesem.',
      '**Podgląd na żywo w różnych rozmiarach.** Sprawdź, jak awatary od 24px do 184px wyglądają na listach czatów i w profilach.',
      '**Rozmiary według platformy.** Wybierz wymiary orientacyjne dla Discorda, Telegrama, Steam, GitHuba, QQ, WeChat i innych platform.',
      '**Własny styl.** Dostosuj zaokrąglenie rogów, grubość i kolor obramowania oraz kolor tła.',
      '**Elastyczny eksport.** Pobierz jedno zdjęcie profilowe lub spakuj kilka kształtów i rozmiarów do pliku ZIP.',
    ],
    steps: [
      '**Zaimportuj obraz:** Wybierz, przeciągnij lub wklej jeden obraz do obszaru roboczego.',
      '**Dostosuj kadr:** Przesuń, przeskaluj lub obróć obraz, aby odpowiednio ustawić obiekt. Użyj trybu zaawansowanego, aby dodać margines lub zmienić tło.',
      '**Ustaw awatar:** Wybierz kształt kwadratowy, okrągły lub zaokrąglony i określ rozmiar wyjściowy. Sprawdź podgląd w różnych rozmiarach.',
      '**Pobierz:** Zapisz bieżący awatar lub wybierz kilka kształtów i rozmiarów, aby wyeksportować pakiet.',
    ],
    limitations: [
      'Importuj statyczne obrazy PNG, JPEG, WebP i AVIF obsługiwane przez przeglądarkę. Eksportuj do PNG, WebP lub JPEG.',
      'Edytuj jeden statyczny obraz naraz i twórz wiele wariantów. Animowane awatary nie są obsługiwane.',
      'PNG i WebP obsługują przezroczystość. W JPEG przezroczyste obszary wypełnia kolor tła.',
      'Zwiększenie rozmiaru wyjściowego nie dodaje szczegółów do oryginalnego obrazu.',
    ],
    faq: [
      {
        question: 'Jak przyciąć zdjęcie profilowe online?',
        answer: 'Zaimportuj obraz i przesuń, przeskaluj, obróć lub odbij go, aby ustawić kadr. Wybierz kształt i rozmiar, a następnie pobierz wynik. W trybie zaawansowanym można też precyzyjnie ustawić kadr, kolor tła, obramowanie i własne wymiary.',
      },
      {
        question: 'Jak utworzyć okrągły awatar z przezroczystym tłem?',
        answer: 'Wybierz koło lub kwadrat z zaokrąglonymi rogami i eksportuj do PNG albo WebP. Poza wybranym kształtem obraz pozostanie przezroczysty. JPEG nie obsługuje przezroczystości i wymaga jednolitego tła.',
      },
      {
        question: 'Czym różni się tryb Wypełnij od trybu Z marginesem?',
        answer: 'Tryb Wypełnij sprawia, że obraz pokrywa całą ramkę, co przydaje się przy zwykłych zdjęciach. Tryb Z marginesem pozwala zmniejszyć i przesunąć obraz. Jest przydatny do ilustracji postaci z przezroczystym tłem, logo i awatarów z dodatkowym miejscem wokół obiektu.',
      },
      {
        question: 'Jakie rozmiary awatarów są obsługiwane?',
        answer: 'W trybie szybkim dostępne są rozmiary 64, 128, 256, 512 i 1024 piksele. Tryb zaawansowany dodaje więcej rozmiarów, własne wymiary i ustawienia dla Discorda, Telegrama, Steam, GitHuba, X, QQ i WeChat. To zalecenia praktyczne, a nie wymogi platform.',
      },
      {
        question: 'Czy mogę wyeksportować awatary w kilku rozmiarach naraz?',
        answer: 'Tak. Otwórz ustawienia pakietu i wybierz potrzebne kształty i rozmiary. Narzędzie tworzy kilka obrazów z tym samym kadrem i pakuje je do ZIP. Jeśli wybierzesz jeden kształt i jeden rozmiar, obraz zostanie pobrany bezpośrednio.',
      },
      {
        question: 'Jakie formaty obrazów są obsługiwane?',
        answer: 'Importuj statyczne obrazy PNG, JPEG, WebP lub AVIF i eksportuj do PNG, WebP albo JPEG. W trybie zaawansowanym możesz ustawić jakość WebP i JPEG.',
      },
      {
        question: 'Czy moje obrazy są przesyłane na serwer?',
        answer: 'Nie. Kadrowanie, podgląd, kodowanie i tworzenie pakietu odbywają się w przeglądarce. Oryginalnego obrazu nie trzeba przesyłać na serwer.',
      },
    ],
  },
  tr: {
    title: 'Avatar Kırpma – Profil Fotoğraflarını Kırpın ve Yeniden Boyutlandırın | Tool4Furry',
    h1: avatarCropperCopy['tr'].title,
    description: 'Profil fotoğraflarını kare, daire veya yuvarlatılmış köşeli kare olarak kırpın. Yaygın boyutları veya platform hazır ayarlarını seçin, tek görsel indirin ya da farklı boyutlarda bir avatar paketi dışa aktarın.',
    intro: 'Kadrajı bir kez ayarlayarak farklı platformlar için avatar hazırlayın. Görseli kare, daire veya yuvarlatılmış köşeli kare olarak kırpın, farklı boyutlarda önizleyin ve tek görsel ya da çok boyutlu bir paket indirin.',
    features: [
      '**Üç avatar şekli.** Aynı kadrajla kare, daire ve yuvarlatılmış köşeli kare avatarlar oluşturun.',
      '**Esnek kadraj.** Görselinizi taşıyın, yakınlaştırın, döndürün veya yansıtın. Doldur ve Boşluk bırak seçenekleri arasında geçiş yapın.',
      '**Canlı boyut önizlemesi.** Avatarların 24px ile 184px arasında sohbet listelerinde ve profillerde nasıl göründüğüne bakın.',
      '**Platforma göre boyutlar.** Discord, Telegram, Steam, GitHub, QQ, WeChat ve diğer platformlar için önerilen boyutları seçin.',
      '**Özel görünüm.** Köşe yuvarlaklığını, kenarlık kalınlığını ve rengini, ayrıca arka plan rengini ayarlayın.',
      '**Esnek dışa aktarma.** Tek profil fotoğrafı indirin veya farklı şekil ve boyutları bir ZIP dosyasında toplayın.',
    ],
    steps: [
      '**Bir görsel içe aktarın:** Çalışma alanına tek bir görsel seçin, sürükleyip bırakın veya yapıştırın.',
      '**Kadrajı ayarlayın:** Konuyu yerleştirmek için görseli taşıyın, yakınlaştırın veya döndürün. Boşluk eklemek veya arka planı özelleştirmek için Gelişmiş moda geçin.',
      '**Avatarı ayarlayın:** Kare, daire veya yuvarlatılmış köşeli kare seçip çıktı boyutunu belirleyin. Farklı boyutları canlı önizlemede kontrol edin.',
      '**İndirin:** Mevcut avatarı doğrudan kaydedin veya paket olarak dışa aktarmak için birden fazla şekil ve boyut seçin.',
    ],
    limitations: [
      'Tarayıcınızın desteklediği durağan PNG, JPEG, WebP ve AVIF görsellerini içe aktarın. PNG, WebP veya JPEG olarak dışa aktarın.',
      'Bir seferde tek bir durağan görsel düzenleyin ve birden fazla çıktı oluşturun. Hareketli avatarlar desteklenmez.',
      'PNG ve WebP saydamlığı destekler. JPEG, saydam alanları arka plan rengiyle doldurur.',
      'Çıktıyı büyütmek, özgün görsele ayrıntı eklemez.',
    ],
    faq: [
      {
        question: 'Çevrimiçi profil fotoğrafı nasıl kırpılır?',
        answer: 'Bir görsel içe aktarın. Kadrajı ayarlamak için görseli sürükleyin, yakınlaştırın, döndürün veya yansıtın. Şekli ve çıktı boyutunu seçip sonucu indirin. Gelişmiş modda kadrajı hassas biçimde ayarlayabilir, arka plan rengini, kenarlığı ve özel boyutları belirleyebilirsiniz.',
      },
      {
        question: 'Saydam arka planlı, daire şeklinde bir avatar nasıl yapılır?',
        answer: 'Daire veya yuvarlatılmış köşeli kare seçin ve PNG ya da WebP olarak dışa aktarın. Seçilen şeklin dışı saydam kalır. JPEG saydamlığı desteklemez ve düz renkli arka plan gerektirir.',
      },
      {
        question: 'Doldur ile Boşluk bırak arasındaki fark nedir?',
        answer: 'Doldur, görseli avatar çerçevesinin tamamını kaplayacak şekilde tutar ve normal fotoğraflar için uygundur. Boşluk bırak, görseli küçültmenizi ve yeniden konumlandırmanızı sağlar. Saydam karakter çizimleri, logolar veya çevresinde daha fazla alan gereken avatarlar için kullanışlıdır.',
      },
      {
        question: 'Hangi avatar boyutları destekleniyor?',
        answer: 'Hızlı modda 64, 128, 256, 512 ve 1024 piksel boyutlar bulunur. Gelişmiş mod daha fazla boyut, özel ölçüler ve Discord, Telegram, Steam, GitHub, X, QQ ve WeChat gibi platformlar için hazır ayarlar sunar. Bunlar kullanım önerisidir, platform zorunluluğu değildir.',
      },
      {
        question: 'Aynı anda birden fazla boyutta avatar dışa aktarabilir miyim?',
        answer: 'Evet. Avatar paketi ayarlarını açıp istediğiniz şekil ve boyutları seçin. Araç aynı kadrajla birden fazla görsel oluşturur ve ZIP dosyasında toplar. Yalnızca bir şekil ve bir boyut seçerseniz görsel doğrudan indirilir.',
      },
      {
        question: 'Hangi görsel biçimleri destekleniyor?',
        answer: 'Durağan PNG, JPEG, WebP veya AVIF görsellerini içe aktarabilir, PNG, WebP veya JPEG olarak dışa aktarabilirsiniz. Gelişmiş modda WebP ve JPEG kalitesini ayarlayabilirsiniz.',
      },
      {
        question: 'Görsellerim sunucuya yükleniyor mu?',
        answer: 'Hayır. Kırpma, önizleme, kodlama ve avatar paketi oluşturma işlemleri tarayıcınızda yapılır. Özgün görselinizin sunucuya yüklenmesi gerekmez.',
      },
    ],
  },
  id: {
    title: 'Pemotong Avatar – Potong dan Ubah Ukuran Foto Profil | Tool4Furry',
    h1: avatarCropperCopy['id'].title,
    description: 'Potong foto profil menjadi persegi, lingkaran, atau persegi bersudut bulat. Pilih ukuran umum atau ukuran menurut platform, lalu unduh satu gambar atau ekspor paket avatar dalam beberapa ukuran.',
    intro: 'Atur komposisi sekali untuk menyiapkan avatar bagi berbagai platform. Potong dalam bentuk persegi, lingkaran, atau persegi bersudut bulat, tinjau berbagai ukuran, lalu unduh satu gambar atau satu paket.',
    features: [
      '**Tiga bentuk avatar.** Buat avatar persegi, lingkaran, dan persegi bersudut bulat dengan komposisi yang sama.',
      '**Komposisi fleksibel.** Geser, perbesar atau perkecil, putar, dan balik gambar, dengan mode Isi atau Beri ruang.',
      '**Pratinjau ukuran langsung.** Lihat tampilan avatar dari 24px hingga 184px di daftar obrolan dan halaman profil.',
      '**Ukuran menurut platform.** Pilih ukuran acuan untuk Discord, Telegram, Steam, GitHub, QQ, WeChat, dan platform lainnya.',
      '**Gaya kustom.** Atur lengkungan sudut, lebar dan warna garis tepi, serta warna latar.',
      '**Ekspor fleksibel.** Unduh satu foto profil atau kemas beberapa bentuk dan ukuran menjadi berkas ZIP.',
    ],
    steps: [
      '**Impor gambar:** Pilih, seret dan lepas, atau tempel satu gambar ke ruang kerja.',
      '**Atur komposisi:** Geser, perbesar atau perkecil, atau putar gambar untuk menempatkan subjek. Beralih ke mode Lanjutan untuk menambah ruang atau menyesuaikan latar.',
      '**Atur avatar:** Pilih persegi, lingkaran, atau persegi bersudut bulat dan tentukan ukuran keluaran. Bandingkan hasil berbagai ukuran lewat pratinjau langsung.',
      '**Unduh:** Simpan avatar saat ini secara langsung, atau pilih beberapa bentuk dan ukuran lalu ekspor satu paket.',
    ],
    limitations: [
      'Impor gambar statis PNG, JPEG, WebP, dan AVIF yang didukung peramban. Ekspor sebagai PNG, WebP, atau JPEG.',
      'Edit satu gambar statis dalam satu waktu dan buat beberapa varian keluaran. Avatar animasi tidak didukung.',
      'PNG dan WebP mendukung transparansi. JPEG mengisi area transparan dengan warna latar.',
      'Memperbesar ukuran keluaran tidak menambahkan detail pada gambar asli.',
    ],
    faq: [
      {
        question: 'Bagaimana cara memotong foto profil secara online?',
        answer: 'Impor gambar, lalu geser, perbesar atau perkecil, putar, atau balik untuk mengatur komposisi. Pilih bentuk dan ukuran keluaran, lalu unduh hasilnya. Mode Lanjutan juga menyediakan pengaturan komposisi yang presisi, warna latar, garis tepi, dan ukuran kustom.',
      },
      {
        question: 'Bagaimana cara membuat avatar bulat dengan latar transparan?',
        answer: 'Pilih lingkaran atau persegi bersudut bulat dan ekspor sebagai PNG atau WebP. Area di luar bentuk tetap transparan. JPEG tidak mendukung transparansi dan memerlukan latar berwarna solid.',
      },
      {
        question: 'Apa bedanya Isi dan Beri ruang?',
        answer: 'Isi membuat gambar selalu menutupi seluruh bingkai avatar sehingga sesuai untuk foto biasa. Beri ruang memungkinkan Anda memperkecil dan menggeser gambar, cocok untuk ilustrasi karakter berlatar transparan, logo, atau avatar yang membutuhkan ruang latar tambahan.',
      },
      {
        question: 'Ukuran avatar apa saja yang didukung?',
        answer: 'Mode Cepat menyediakan 64, 128, 256, 512, dan 1024 piksel. Mode Lanjutan menambahkan ukuran lain, ukuran kustom, dan preset untuk Discord, Telegram, Steam, GitHub, X, QQ, dan WeChat. Ukuran ini hanya sebagai acuan praktis, bukan syarat wajib platform.',
      },
      {
        question: 'Bisakah saya mengekspor beberapa ukuran avatar sekaligus?',
        answer: 'Bisa. Buka pengaturan paket avatar dan pilih bentuk serta ukuran yang diperlukan. Alat ini membuat beberapa gambar dengan komposisi yang sama dan mengemasnya dalam ZIP. Jika hanya memilih satu bentuk dan satu ukuran, gambar akan langsung diunduh.',
      },
      {
        question: 'Format gambar apa saja yang didukung?',
        answer: 'Impor gambar statis PNG, JPEG, WebP, atau AVIF dan ekspor sebagai PNG, WebP, atau JPEG. Mode Lanjutan menyediakan pengaturan kualitas WebP dan JPEG.',
      },
      {
        question: 'Apakah gambar saya diunggah?',
        answer: 'Tidak. Pemotongan, pratinjau, pengodean, dan pembuatan paket avatar dilakukan di peramban. Gambar asli Anda tidak perlu diunggah ke server.',
      },
    ],
  },
} satisfies Record<keyof typeof avatarCropperCopy, ToolPageContent>;
