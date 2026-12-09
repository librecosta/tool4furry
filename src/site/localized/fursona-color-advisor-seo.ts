import type { ToolPageContent } from '../tool-content';
import { fursonaColorAdvisorCopy } from './fursona-color-advisor-copy';

export const fursonaColorAdvisorContent = {
  en: {
    title: 'Fursona Color Advisor – Palette Generator | Tool4Furry',
    h1: fursonaColorAdvisorCopy.en.title,
    description: 'Explore fursona colors with 8 character templates, 80 curated palettes and random color generation. Create, customize and share your own color reference card.',
    intro: 'Find colors for your fursona and see how they work together on a character. Explore fur, markings, eye colors and accents in real time, then create a color reference card for art commissions, fursuit projects or your personal collection.',
    features: [
      '**Eight character templates.** Choose from wolf, dragon, jaguar, tiger, snow leopard, hyena, shark and lion, each with its own silhouette, markings and color regions.',
      '**Live six-color editing.** Select a character region and adjust its color using the color picker, HEX input or screen eyedropper.',
      '**80 curated palettes.** Each species has ten distinct palettes: Classic, Glacier, Twilight, Forest, Pastel, Dark, Neon, Crimson, Royal and Tidal.',
      '**Palette exploration.** Generate variations of the current style or use Random mode to explore new hue and lightness combinations.',
      '**Color locking.** Keep the colors you like while adjusting the remaining regions, with undo and redo support.',
      '**Personalized color cards.** Add a character name, multiline description and custom background to a card combining your character artwork and color information.',
      '**Export and sharing.** Download JPG, PNG or WebP images, copy color values or share a link that restores your palette.',
    ],
    steps: [
      '**Choose a character:** Select a species from the eight available templates.',
      '**Explore palettes:** Try different styles or use Random mode to discover new color combinations.',
      '**Adjust colors:** Select a character region or color swatch to edit it. Lock the colors you want to keep while exploring the others.',
      '**Customize your card:** Add a character name and description, then choose a background.',
      '**Download or share:** Download your color reference card, copy the color values or share a link to the editable palette.',
    ],
    limitations: [
      'Each built-in template has six independently editable color slots, with species-specific color roles.',
      'HEX color input is supported. Screen color picking depends on browser support.',
      'Color reference cards are exported at 1600 × 1000 pixels in JPG, PNG or WebP format.',
      'Only built-in character templates are supported. Automatic recoloring of uploaded character artwork is not available.',
      'Color cards are intended as color references rather than complete character reference sheets with multiple views and detailed anatomy.',
    ],
    faq: [
      {
        question: 'What can I do with the Fursona Color Advisor?',
        answer: 'Choose a character template, edit its six color regions and see how the colors look together on the full character. You can then create a color reference card from your finished palette.',
      },
      {
        question: 'Which furry species are available?',
        answer: 'The tool includes eight species: wolf, dragon, jaguar, tiger, snow leopard, hyena, shark and lion. Each has its own character design, markings and color roles, including dragon wings, shark fins and lion manes.',
      },
      {
        question: 'How do I choose colors for my fursona?',
        answer: 'Start with the Classic palette or another style. Choose a primary color, then refine the secondary colors, markings and eyes. Lock the colors you like and generate new combinations for the remaining regions, or enter your own color values.',
      },
      {
        question: 'What is the difference between regenerating a style and using Random mode?',
        answer: 'Within a fixed style, regeneration preserves the primary color and locked colors while creating variations of the selected palette. Random mode explores a wider range of color relationships and lightness combinations, including changes to the primary color when it is unlocked.',
      },
      {
        question: 'How do I keep colors I have already chosen?',
        answer: 'Use the lock button next to a color. Locked colors cannot be changed by manual editing, style changes or random generation until they are unlocked. Selecting a different species loads its Classic palette.',
      },
      {
        question: 'Can I upload and recolor my own fursona artwork?',
        answer: 'Not at the moment. The tool uses built-in, recolorable vector character templates. You can manually enter colors from your existing character design or use the screen eyedropper in supported browsers.',
      },
      {
        question: 'Can I use the color card for art commissions or fursuit projects?',
        answer: 'Yes. The card can serve as a color reference for artists and fursuit makers, with character artwork, color roles and exact HEX values. Character construction details and physical material colors should still be confirmed with the artist or maker.',
      },
      {
        question: 'How can I save a palette and continue editing it later?',
        answer: 'Create a share link to preserve the selected template, six colors, lock states, character information and card background. Open the link to restore your palette without entering the colors again.',
      },
    ],
  },
  zh: {
    title: '兽设配色助手 - 在线兽设配色与配色卡制作 | Tool4Furry',
    h1: fursonaColorAdvisorCopy.zh.title,
    description: '在八种兽人角色模板上实时调整六色配色，体验 80 套预设与随机配色。自定义角色信息和背景，生成可下载、分享的兽设配色卡。',
    intro: '为你的兽设寻找合适的颜色。从主色、花纹到眼睛和点缀色，在角色立绘上实时观察配色效果，探索不同的颜色组合，并制作可用于约稿、兽装制作或个人收藏的配色参考卡。',
    features: [
      '**八种角色模板。** 提供狼、龙、美洲豹、虎、雪豹、鬣狗、鲨鱼和狮子，每种角色拥有独立的造型、花纹及颜色分区。',
      '**实时六色编辑。** 点击角色部位定位对应颜色，通过颜色选择器、HEX 输入或屏幕吸色调整颜色。',
      '**80 套预设配色。** 每个物种拥有经典、冰川、暮色、森林、柔和、暗色、霓虹、赤夜、王冠和潮汐十种独立配色。',
      '**配色探索。** 在当前风格内生成配色变体，或使用随机模式探索新的色相与明暗组合。',
      '**颜色锁定。** 保留已经确定的颜色，继续调整其他区域。支持撤销与重做。',
      '**个性化配色卡。** 添加角色名称、多行描述及自定义背景，将完整立绘与颜色信息生成一张配色卡。',
      '**导出与分享。** 下载 JPG、PNG 或 WebP 图片，复制配色信息，或通过分享链接恢复当前配色方案。',
    ],
    steps: [
      '**选择角色：** 从八种兽人模板中选择适合你的物种。',
      '**选择配色：** 尝试不同风格，或使用随机模式寻找新的配色灵感。',
      '**调整颜色：** 点击角色部位或对应色块进行编辑，锁定满意的颜色，继续探索其他区域。',
      '**制作配色卡：** 填写角色名称和描述，选择喜欢的卡片背景。',
      '**下载或分享：** 选择图片格式下载配色卡，也可以复制色值或分享可继续编辑的配色方案。',
    ],
    limitations: [
      '每个内置角色模板提供六个独立颜色槽位，颜色用途因物种而异。',
      '支持 HEX 色值输入，屏幕吸色功能取决于浏览器是否支持相应接口。',
      '配色卡以 1600 × 1000 像素导出，支持 JPG、PNG 和 WebP 格式。',
      '当前仅支持内置角色模板，不支持上传自定义兽设立绘进行自动换色。',
      '配色结果用于颜色设计参考，不替代包含多视图、体型及结构细节的完整兽设设定图。',
    ],
    faq: [
      {
        question: '兽设配色助手可以做什么？',
        answer: '你可以选择一个兽人角色模板，实时修改角色的六个颜色区域，观察不同配色在完整立绘上的效果，并将最终方案制作成配色参考卡。',
      },
      {
        question: '支持哪些兽人角色？',
        answer: '目前提供狼、龙、美洲豹、虎、雪豹、鬣狗、鲨鱼和狮子八种角色。每个角色都拥有独立的造型、花纹及颜色用途，例如龙的翼膜、鲨鱼的鳍和狮子的鬃毛。',
      },
      {
        question: '如何为兽设选择合适的颜色？',
        answer: '可以从经典配色或其他风格开始，先确定主色，再调整次色、花纹、眼睛等区域。锁定满意的颜色后，使用重新生成探索其他搭配，也可以直接手动输入喜欢的色值。',
      },
      {
        question: '重新生成和随机配色有什么区别？',
        answer: '在固定风格下，重新生成会保留主色及已锁定颜色，并基于当前风格生成配色变体。随机模式则探索更广泛的色彩关系和明暗组合，未锁定的主色也会参与生成。',
      },
      {
        question: '如何保留已经确定的颜色？',
        answer: '点击颜色旁边的锁定按钮即可。锁定后的颜色不会被手动编辑、风格切换或随机生成修改，解锁后可以继续调整。切换物种时会加载新角色的经典配色。',
      },
      {
        question: '可以上传自己的兽设图片进行换色吗？',
        answer: '目前不支持。工具使用内置的可换色矢量角色模板，你可以参考自己的兽设颜色进行手动编辑，或使用浏览器支持的屏幕吸色功能获取颜色。',
      },
      {
        question: '配色卡可以用于约稿或兽装制作吗？',
        answer: '可以将配色卡作为颜色参考提供给画师或兽装制作方。卡片包含角色立绘、颜色用途及准确的 HEX 色值。具体角色结构及实际材料颜色仍需与创作者或制作方确认。',
      },
      {
        question: '如何保存并继续编辑配色方案？',
        answer: '使用分享链接功能保存当前模板、六个色值、颜色锁定状态、角色信息及配色卡背景。打开链接即可恢复配色方案，无需重新输入颜色。',
      },
    ],
  },
  'zh-Hant': {
    title: '獸設配色助手 - 線上獸設配色與配色卡製作 | Tool4Furry',
    h1: fursonaColorAdvisorCopy['zh-Hant'].title,
    description: '在八種獸人角色範本上即時調整六色配色，體驗 80 套預設與隨機配色。自訂角色資訊和背景，產生可下載、分享的獸設配色卡。',
    intro: '為你的獸設找出適合的顏色。從主色、花紋到眼睛和點綴色，在角色立繪上即時觀察配色效果，探索不同色彩組合，並製作可用於委託創作、獸裝製作或個人收藏的配色參考卡。',
    features: [
      '**八種角色範本。** 提供狼、龍、美洲豹、虎、雪豹、鬣狗、鯊魚和獅子，每種角色都有獨立的造型、花紋及顏色區域。',
      '**即時六色編輯。** 點選角色部位找到對應顏色，再用色彩選擇器、HEX 輸入或畫面取色調整。',
      '**80 套預設配色。** 每個物種擁有經典、冰川、暮色、森林、柔和、暗色、霓虹、赤夜、王冠和潮汐十種獨立配色。',
      '**配色探索。** 在目前風格內產生配色變體，或以隨機模式探索新的色相與明暗組合。',
      '**顏色鎖定。** 保留已選定的顏色，繼續調整其他區域。支援復原與重做。',
      '**個人化配色卡。** 加入角色名稱、多行描述和自訂背景，將完整立繪與顏色資訊製成一張配色卡。',
      '**匯出與分享。** 下載 JPG、PNG 或 WebP 圖片、複製配色資訊，或透過分享連結還原目前的配色方案。',
    ],
    steps: [
      '**選擇角色：** 從八種獸人範本中選擇適合你的物種。',
      '**選擇配色：** 試試不同風格，或使用隨機模式尋找新的配色靈感。',
      '**調整顏色：** 點選角色部位或對應色塊進行編輯，鎖定滿意的顏色後繼續探索其他區域。',
      '**製作配色卡：** 填寫角色名稱和描述，再選擇喜歡的卡片背景。',
      '**下載或分享：** 選擇圖片格式下載配色卡，也可複製色碼或分享可繼續編輯的配色方案。',
    ],
    limitations: [
      '每個內建角色範本有六個獨立的顏色欄位，顏色用途依物種而異。',
      '支援輸入 HEX 色碼，能否從畫面取色取決於瀏覽器是否支援相關功能。',
      '配色卡以 1600 × 1000 像素匯出，支援 JPG、PNG 和 WebP。',
      '目前僅支援內建角色範本，無法上傳自訂獸設立繪自動換色。',
      '配色卡用於顏色設計參考，不能取代包含多視角、體型及結構細節的完整角色設定圖。',
    ],
    faq: [
      {
        question: '獸設配色助手可以做什麼？',
        answer: '你可以選擇獸人角色範本，即時修改角色的六個顏色區域，在完整立繪上觀察不同配色，並將最終方案製成配色參考卡。',
      },
      {
        question: '支援哪些獸人角色？',
        answer: '目前提供狼、龍、美洲豹、虎、雪豹、鬣狗、鯊魚和獅子八種角色。每個角色都有獨立的造型、花紋和顏色用途，例如龍的翼膜、鯊魚的鰭和獅子的鬃毛。',
      },
      {
        question: '如何為獸設選擇合適的顏色？',
        answer: '可以從經典配色或其他風格開始，先選定主色，再調整次色、花紋和眼睛等區域。鎖定喜歡的顏色後可用重新生成探索其他搭配，也能直接手動輸入色碼。',
      },
      {
        question: '重新生成和隨機配色有什麼差別？',
        answer: '在固定風格下，重新生成會保留主色及已鎖定的顏色，根據目前風格產生配色變體。隨機模式會探索更多色彩關係與明暗組合，未鎖定的主色也會參與生成。',
      },
      {
        question: '如何保留已選定的顏色？',
        answer: '點選顏色旁的鎖定按鈕即可。鎖定後，手動編輯、風格切換及隨機生成都不會改動該顏色，解鎖後即可繼續調整。換物種時會載入新角色的經典配色。',
      },
      {
        question: '可以上傳自己的獸設圖片換色嗎？',
        answer: '目前不支援。工具使用內建的可換色向量角色範本。你可以手動輸入既有獸設的色碼，或用支援的瀏覽器從畫面取色。',
      },
      {
        question: '配色卡可以用於委託創作或獸裝製作嗎？',
        answer: '可以將配色卡作為色彩參考交給繪師或獸裝製作者。卡片包含角色立繪、顏色用途和精確的 HEX 色碼。角色結構及實際材料顏色仍需和創作者或製作者確認。',
      },
      {
        question: '如何儲存配色方案並在之後繼續編輯？',
        answer: '建立分享連結，即可保留目前範本、六個色碼、顏色鎖定狀態、角色資訊和卡片背景。開啟連結就能還原配色，無需重新輸入。',
      },
    ],
  },
  ja: {
    title: 'ファーソナ配色アドバイザー – パレットジェネレーター | Tool4Furry',
    h1: fursonaColorAdvisorCopy.ja.title,
    description: '8 種類のキャラクターテンプレート、80 種類のプリセット、ランダム生成でファーソナの配色を試せます。配色カードを作成し、カスタマイズして共有できます。',
    intro: 'ファーソナに合う色を見つけ、組み合わせをキャラクター上で確認しましょう。毛や模様、目、差し色をリアルタイムで試し、イラスト依頼や着ぐるみ制作、個人のコレクションに使える配色カードを作れます。',
    features: [
      '**8 種類のキャラクターテンプレート。** オオカミ、ドラゴン、ジャガー、トラ、ユキヒョウ、ハイエナ、サメ、ライオンから選べます。それぞれ輪郭、模様、色の領域が異なります。',
      '**リアルタイムで 6 色を編集。** キャラクターの部位を選び、カラーピッカー、HEX 入力、画面のスポイトで色を調整できます。',
      '**80 種類のプリセット。** 種族ごとにクラシック、氷河、黄昏、森林、パステル、ダーク、ネオン、深紅、ロイヤル、潮汐の 10 種類を用意しています。',
      '**配色を試す。** 現在のスタイルから別の組み合わせを生成したり、ランダムモードで新しい色相と明るさの組み合わせを試したりできます。',
      '**色のロック。** 気に入った色を固定して、残りの領域を調整できます。元に戻す操作とやり直しにも対応しています。',
      '**自分だけの配色カード。** キャラクター名、複数行の説明、好きな背景色を追加し、立ち絵と配色情報を 1 枚のカードにまとめられます。',
      '**出力と共有。** JPG、PNG、WebP でのダウンロード、色の値のコピー、配色を復元できるリンクの共有に対応しています。',
    ],
    steps: [
      '**キャラクターを選ぶ：** 8 種類のテンプレートから種族を選びます。',
      '**配色を試す：** さまざまなスタイルを選ぶか、ランダムモードで新しい組み合わせを探します。',
      '**色を調整する：** キャラクターの部位か色見本を選んで編集します。気に入った色をロックして残りの色を試します。',
      '**カードをカスタマイズする：** キャラクター名と説明を入力し、背景を選びます。',
      '**ダウンロードまたは共有：** 配色カードのダウンロード、色の値のコピー、編集できる配色のリンクの共有ができます。',
    ],
    limitations: [
      '各内蔵テンプレートには個別に編集できる 6 つの色枠があり、色の用途は種族ごとに異なります。',
      'HEX 値を入力できます。画面から色を取得できるかどうかはブラウザーによって異なります。',
      '配色カードは 1600 × 1000 ピクセルで、JPG、PNG、WebP のいずれかの形式で出力できます。',
      '使えるのは内蔵テンプレートのみです。アップロードしたキャラクターのイラストを自動で塗り替える機能はありません。',
      '配色カードは色の参考資料です。複数の角度や体の構造を詳しく示したキャラクター設定画の代わりにはなりません。',
    ],
    faq: [
      {
        question: 'ファーソナ配色アドバイザーでは何ができますか？',
        answer: 'キャラクターテンプレートを選び、6 つの色領域を編集して、全身の立ち絵で色の組み合わせを確認できます。決まった配色は配色カードにできます。',
      },
      {
        question: 'どの種族を選べますか？',
        answer: 'オオカミ、ドラゴン、ジャガー、トラ、ユキヒョウ、ハイエナ、サメ、ライオンの 8 種類です。デザインや模様、色の用途はそれぞれ異なり、たとえばドラゴンには翼、サメにはヒレ、ライオンにはたてがみがあります。',
      },
      {
        question: 'ファーソナの色はどう選べばよいですか？',
        answer: 'クラシックまたは別のスタイルから始めましょう。基本色を選んでから、副色、模様、目などを調整します。好きな色をロックして残りの色を再生成することも、値を直接入力することもできます。',
      },
      {
        question: 'スタイルの再生成とランダムモードの違いは何ですか？',
        answer: '固定スタイルの再生成では、基本色とロックした色を保ち、選んだパレットのバリエーションを作ります。ランダムモードでは色の関係や明るさの組み合わせがより幅広く、ロックしていなければ基本色も変わります。',
      },
      {
        question: '決めた色を維持するにはどうすればよいですか？',
        answer: '色の横にあるロックボタンを使います。解除するまで、手動編集、スタイルの変更、ランダム生成でその色が変わることはありません。種族を変えると、新しい種族のクラシック配色が読み込まれます。',
      },
      {
        question: '自分のファーソナのイラストをアップロードして色を変えられますか？',
        answer: '現在は対応していません。配色を変更できる内蔵のベクターテンプレートを使います。既存のキャラクターの色は手入力するか、対応ブラウザーのスポイトで取得できます。',
      },
      {
        question: '配色カードはイラスト依頼や着ぐるみ制作に使えますか？',
        answer: 'はい。立ち絵、各色の用途、正確な HEX 値を、イラストレーターや着ぐるみ制作者に色の参考資料として渡せます。キャラクターの構造や実際の素材の色は、依頼先と確認してください。',
      },
      {
        question: '配色を保存して後から編集するにはどうすればよいですか？',
        answer: '共有リンクを作ると、選択したテンプレート、6 色、ロック状態、キャラクター情報、カードの背景が保存されます。リンクを開けば、色を入力し直さずに配色を復元できます。',
      },
    ],
  },
  ko: {
    title: '퍼소나 배색 도우미 – 팔레트 생성기 | Tool4Furry',
    h1: fursonaColorAdvisorCopy.ko.title,
    description: '8가지 캐릭터 템플릿, 80가지 프리셋과 무작위 색상 생성으로 퍼소나 배색을 탐색하세요. 배색 참고 카드를 만들고 꾸며서 공유할 수 있습니다.',
    intro: '퍼소나에 어울리는 색을 찾아 캐릭터에서 조화를 확인하세요. 털색, 무늬, 눈 색과 포인트 색을 실시간으로 살펴보고, 그림 커미션이나 퍼슈트 제작, 개인 소장에 쓸 배색 참고 카드를 만드세요.',
    features: [
      '**여덟 가지 캐릭터 템플릿.** 늑대, 드래곤, 재규어, 호랑이, 눈표범, 하이에나, 상어, 사자 중 고를 수 있습니다. 캐릭터마다 실루엣, 무늬와 색상 영역이 다릅니다.',
      '**실시간 여섯 색상 편집.** 캐릭터 부위를 선택한 뒤 색상 선택기, HEX 입력 또는 화면 스포이트로 색을 조정하세요.',
      '**80가지 프리셋.** 종마다 클래식, 빙하, 황혼, 숲, 파스텔, 다크, 네온, 진홍, 로열, 물결의 열 가지 팔레트가 있습니다.',
      '**배색 탐색.** 현재 스타일의 변형을 생성하거나 무작위 모드로 새로운 색조와 밝기 조합을 찾아보세요.',
      '**색상 잠금.** 마음에 드는 색은 고정하고 나머지 영역을 조정하세요. 실행 취소와 다시 실행도 지원합니다.',
      '**나만의 배색 카드.** 캐릭터 이름, 여러 줄 설명, 사용자 지정 배경을 더해 캐릭터 전신 그림과 색상 정보를 한 카드에 담을 수 있습니다.',
      '**내보내기와 공유.** JPG, PNG 또는 WebP 이미지로 다운로드하거나, 색상 값을 복사하거나, 팔레트를 복원하는 링크를 공유하세요.',
    ],
    steps: [
      '**캐릭터 선택:** 여덟 가지 템플릿에서 원하는 종을 선택하세요.',
      '**팔레트 탐색:** 여러 스타일을 시도하거나 무작위 모드에서 새로운 색 조합을 찾아보세요.',
      '**색상 조정:** 캐릭터 부위나 색상 견본을 선택해 편집하세요. 마음에 드는 색을 잠그고 다른 색을 살펴보세요.',
      '**카드 꾸미기:** 캐릭터 이름과 설명을 입력하고 배경을 선택하세요.',
      '**다운로드 또는 공유:** 배색 참고 카드를 다운로드하거나, 색상 값을 복사하거나, 편집할 수 있는 팔레트 링크를 공유하세요.',
    ],
    limitations: [
      '내장 템플릿마다 개별 편집이 가능한 색상 슬롯이 6개 있으며, 색의 용도는 종에 따라 다릅니다.',
      'HEX 색상 값을 입력할 수 있습니다. 화면 색상 추출은 브라우저 지원 여부에 따라 달라집니다.',
      '배색 참고 카드는 1600 × 1000픽셀 크기로 JPG, PNG 또는 WebP 형식으로 내보낼 수 있습니다.',
      '내장 캐릭터 템플릿만 지원하며, 업로드한 캐릭터 그림의 색을 자동으로 바꾸는 기능은 제공하지 않습니다.',
      '배색 카드는 색상 참고 자료이며, 여러 시점과 세부적인 신체 구조를 담은 완전한 캐릭터 설정표를 대신할 수 없습니다.',
    ],
    faq: [
      {
        question: '퍼소나 배색 도우미로 무엇을 할 수 있나요?',
        answer: '캐릭터 템플릿을 골라 여섯 색상 영역을 편집하고, 전신 그림에서 색이 어떻게 어울리는지 볼 수 있습니다. 완성된 팔레트로 배색 참고 카드를 만들 수 있습니다.',
      },
      {
        question: '어떤 퍼리 종을 사용할 수 있나요?',
        answer: '늑대, 드래곤, 재규어, 호랑이, 눈표범, 하이에나, 상어, 사자까지 여덟 종을 제공합니다. 종마다 디자인, 무늬와 색상 용도가 다르며, 드래곤의 날개, 상어의 지느러미, 사자의 갈기 등이 그 예입니다.',
      },
      {
        question: '퍼소나에 어울리는 색은 어떻게 고르나요?',
        answer: '클래식 팔레트나 다른 스타일에서 시작하세요. 기본색을 고른 뒤 보조색, 무늬와 눈 색을 다듬으세요. 마음에 드는 색을 잠그고 나머지 영역의 새 조합을 만들거나 원하는 색상 값을 직접 입력할 수 있습니다.',
      },
      {
        question: '스타일 다시 생성과 무작위 모드는 어떻게 다른가요?',
        answer: '고정 스타일의 다시 생성은 기본색과 잠근 색을 유지하며 선택한 팔레트의 변형을 만듭니다. 무작위 모드는 더 다양한 색상 관계와 밝기 조합을 탐색하며, 잠기지 않은 기본색도 바꿉니다.',
      },
      {
        question: '이미 고른 색을 유지하려면 어떻게 하나요?',
        answer: '색상 옆 잠금 버튼을 사용하세요. 잠금을 해제하기 전에는 직접 편집, 스타일 변경이나 무작위 생성으로 색이 바뀌지 않습니다. 종을 바꾸면 해당 종의 클래식 팔레트가 열립니다.',
      },
      {
        question: '내 퍼소나 그림을 업로드해 색을 바꿀 수 있나요?',
        answer: '현재는 지원하지 않습니다. 색을 바꿀 수 있는 내장 벡터 캐릭터 템플릿을 사용합니다. 기존 캐릭터 디자인의 색을 직접 입력하거나 지원되는 브라우저에서 화면 스포이트로 색을 가져올 수 있습니다.',
      },
      {
        question: '배색 카드를 그림 커미션이나 퍼슈트 제작에 써도 되나요?',
        answer: '네. 캐릭터 그림, 색의 용도, 정확한 HEX 값이 담긴 카드를 작업자와 퍼슈트 제작자에게 색상 참고 자료로 전달할 수 있습니다. 캐릭터의 구조와 실제 소재의 색은 작업자나 제작자에게 확인하세요.',
      },
      {
        question: '팔레트를 저장했다가 나중에 편집하려면 어떻게 하나요?',
        answer: '공유 링크를 만들면 선택한 템플릿, 여섯 색상, 잠금 상태, 캐릭터 정보와 카드 배경이 보존됩니다. 링크를 열면 색을 다시 입력할 필요 없이 팔레트를 복원할 수 있습니다.',
      },
    ],
  },
  es: {
    title: 'Asesor de color para fursonas – Generador de paletas | Tool4Furry',
    h1: fursonaColorAdvisorCopy.es.title,
    description: 'Explora colores para tu fursona con 8 plantillas, 80 paletas seleccionadas y generación aleatoria. Crea, personaliza y comparte tu ficha de colores.',
    intro: 'Encuentra colores para tu fursona y mira cómo quedan juntos en un personaje. Explora el pelaje, las marcas, los ojos y los acentos en tiempo real y crea una ficha de colores para encargos de ilustración, proyectos de fursuit o tu colección personal.',
    features: [
      '**Ocho plantillas de personajes.** Elige entre lobo, dragón, jaguar, tigre, leopardo de las nieves, hiena, tiburón y león, cada uno con su silueta, marcas y zonas de color.',
      '**Edición en directo de seis colores.** Selecciona una zona del personaje y ajusta su color con el selector, un valor HEX o el cuentagotas de pantalla.',
      '**80 paletas seleccionadas.** Cada especie tiene diez paletas distintas: Clásico, Glaciar, Crepúsculo, Bosque, Pastel, Oscuro, Neón, Carmesí, Real y Marea.',
      '**Exploración de paletas.** Genera variantes del estilo actual o descubre nuevas combinaciones de tono y luminosidad en el modo Aleatorio.',
      '**Bloqueo de colores.** Conserva los colores que te gustan mientras ajustas las demás zonas. Puedes deshacer y rehacer los cambios.',
      '**Fichas de colores personalizadas.** Añade el nombre del personaje, una descripción de varias líneas y un fondo personalizado a una ficha que reúne la ilustración y los datos de color.',
      '**Exportación y uso compartido.** Descarga imágenes JPG, PNG o WebP, copia los valores de color o comparte un enlace que restaure la paleta.',
    ],
    steps: [
      '**Elige un personaje:** Selecciona una especie de entre las ocho plantillas disponibles.',
      '**Explora las paletas:** Prueba varios estilos o usa el modo Aleatorio para descubrir nuevas combinaciones.',
      '**Ajusta los colores:** Selecciona una zona del personaje o una muestra para editarla. Bloquea los colores que quieras conservar mientras pruebas los demás.',
      '**Personaliza tu ficha:** Añade el nombre y la descripción del personaje y elige un fondo.',
      '**Descarga o comparte:** Descarga tu ficha de colores, copia los valores o comparte un enlace a la paleta editable.',
    ],
    limitations: [
      'Cada plantilla incluida tiene seis zonas de color que se pueden editar por separado. La función de cada color depende de la especie.',
      'Puedes introducir valores HEX. El cuentagotas de pantalla depende de la compatibilidad del navegador.',
      'Las fichas de colores se exportan a 1600 × 1000 píxeles en JPG, PNG o WebP.',
      'Solo se admiten las plantillas incluidas. No se pueden cambiar automáticamente los colores de ilustraciones de personajes subidas.',
      'Las fichas sirven como referencia de color y no sustituyen una ficha completa del personaje con varias vistas y detalles anatómicos.',
    ],
    faq: [
      {
        question: '¿Qué puedo hacer con el Asesor de color para fursonas?',
        answer: 'Elige una plantilla, edita sus seis zonas de color y ve cómo quedan los colores en el personaje de cuerpo entero. Después puedes crear una ficha de colores con la paleta final.',
      },
      {
        question: '¿Qué especies furry hay disponibles?',
        answer: 'Hay ocho especies: lobo, dragón, jaguar, tigre, leopardo de las nieves, hiena, tiburón y león. Cada una tiene su diseño, sus marcas y sus zonas de color, como las alas del dragón, las aletas del tiburón y la melena del león.',
      },
      {
        question: '¿Cómo elijo los colores de mi fursona?',
        answer: 'Empieza con la paleta Clásico u otro estilo. Elige un color principal y ajusta los colores secundarios, las marcas y los ojos. Bloquea los colores que te gusten y genera combinaciones para las zonas restantes, o introduce tus propios valores.',
      },
      {
        question: '¿Qué diferencia hay entre regenerar un estilo y usar el modo Aleatorio?',
        answer: 'Regenerar un estilo fijo conserva el color principal y los colores bloqueados al crear variantes de la paleta. El modo Aleatorio explora más relaciones de color y combinaciones de luminosidad, y puede cambiar el color principal si está desbloqueado.',
      },
      {
        question: '¿Cómo conservo los colores que ya elegí?',
        answer: 'Usa el botón de bloqueo junto al color. Hasta que lo desbloquees, no cambiará al editarlo, cambiar de estilo o generar colores al azar. Al cambiar de especie se carga su paleta Clásico.',
      },
      {
        question: '¿Puedo subir una ilustración de mi fursona y cambiarle los colores?',
        answer: 'Por ahora no. La herramienta usa plantillas vectoriales integradas cuyos colores puedes editar. Introduce a mano los colores de tu diseño o usa el cuentagotas de pantalla en un navegador compatible.',
      },
      {
        question: '¿Puedo usar la ficha de colores para encargos de ilustración o proyectos de fursuit?',
        answer: 'Sí. Puede servir de referencia para ilustradores y creadores de fursuits e incluye la ilustración, el uso de cada color y los valores HEX exactos. Acuerda con el artista o creador los detalles de construcción del personaje y los colores de los materiales físicos.',
      },
      {
        question: '¿Cómo guardo una paleta para seguir editándola más adelante?',
        answer: 'Crea un enlace para guardar la plantilla, los seis colores, qué colores están bloqueados, la información del personaje y el fondo. Abre el enlace para restaurar la paleta sin introducir los colores de nuevo.',
      },
    ],
  },
  'pt-BR': {
    title: 'Consultor de cores para fursonas – Gerador de paletas | Tool4Furry',
    h1: fursonaColorAdvisorCopy['pt-BR'].title,
    description: 'Explore cores para sua fursona com 8 modelos de personagens, 80 paletas selecionadas e geração aleatória. Crie, personalize e compartilhe seu cartão de cores.',
    intro: 'Encontre cores para sua fursona e veja como combinam no personagem. Experimente cores de pelagem, marcas, olhos e detalhes em tempo real para criar um cartão de referência para encomendas de arte, projetos de fursuit ou sua coleção pessoal.',
    features: [
      '**Oito modelos de personagens.** Escolha entre lobo, dragão, onça-pintada, tigre, leopardo-das-neves, hiena, tubarão e leão, cada um com silhueta, marcas e áreas de cor próprias.',
      '**Edição de seis cores em tempo real.** Selecione uma área do personagem e ajuste a cor com o seletor, digitando um valor HEX ou usando o conta-gotas da tela.',
      '**80 paletas selecionadas.** Cada espécie tem dez paletas distintas: Clássico, Glaciar, Crepúsculo, Floresta, Pastel, Escuro, Neon, Carmesim, Real e Maré.',
      '**Exploração de paletas.** Gere variações do estilo atual ou explore novas combinações de matiz e luminosidade no modo Aleatório.',
      '**Bloqueio de cores.** Mantenha as cores que você gostou enquanto ajusta as demais áreas, com opções de desfazer e refazer.',
      '**Cartões de cores personalizados.** Adicione nome, descrição com várias linhas e fundo personalizado a um cartão que reúne a arte do personagem e as informações de cor.',
      '**Exportação e compartilhamento.** Baixe imagens JPG, PNG ou WebP, copie os valores das cores ou compartilhe um link que restaura sua paleta.',
    ],
    steps: [
      '**Escolha um personagem:** Selecione uma espécie entre os oito modelos disponíveis.',
      '**Explore as paletas:** Experimente estilos diferentes ou use o modo Aleatório para descobrir novas combinações.',
      '**Ajuste as cores:** Selecione uma área do personagem ou uma amostra para editá-la. Bloqueie as cores que quiser manter e explore as demais.',
      '**Personalize seu cartão:** Adicione nome e descrição do personagem e escolha um fundo.',
      '**Baixe ou compartilhe:** Baixe seu cartão de referência, copie os valores das cores ou compartilhe um link para a paleta editável.',
    ],
    limitations: [
      'Cada modelo incluso tem seis campos de cor editáveis separadamente, com funções específicas para cada espécie.',
      'É possível inserir valores HEX. A captura de cores da tela depende do suporte do navegador.',
      'Os cartões de cores são exportados em 1600 × 1000 pixels no formato JPG, PNG ou WebP.',
      'A ferramenta só aceita os modelos inclusos. Não é possível recolorir automaticamente uma arte de personagem enviada.',
      'Os cartões são referências de cor e não substituem fichas completas do personagem com várias vistas e detalhes de anatomia.',
    ],
    faq: [
      {
        question: 'O que posso fazer com o Consultor de cores para fursonas?',
        answer: 'Escolha um modelo, edite suas seis áreas de cor e veja como os tons combinam no personagem de corpo inteiro. Depois, crie um cartão de referência com a paleta final.',
      },
      {
        question: 'Quais espécies furry estão disponíveis?',
        answer: 'A ferramenta inclui oito espécies: lobo, dragão, onça-pintada, tigre, leopardo-das-neves, hiena, tubarão e leão. Cada uma tem design, marcas e funções de cor próprias, como as asas do dragão, as nadadeiras do tubarão e a juba do leão.',
      },
      {
        question: 'Como escolher as cores da minha fursona?',
        answer: 'Comece pela paleta Clássico ou por outro estilo. Escolha a cor principal e refine as cores secundárias, as marcas e os olhos. Bloqueie as cores que gostou e gere combinações para as demais áreas, ou insira seus próprios valores de cor.',
      },
      {
        question: 'Qual é a diferença entre gerar um estilo novamente e usar o modo Aleatório?',
        answer: 'Ao gerar novamente em um estilo fixo, a cor principal e as cores bloqueadas são mantidas enquanto surgem variações da paleta. O modo Aleatório explora mais relações entre cores e combinações de luminosidade, podendo mudar a cor principal se estiver desbloqueada.',
      },
      {
        question: 'Como manter as cores que já escolhi?',
        answer: 'Use o botão de bloqueio ao lado da cor. Até ser desbloqueada, a cor não muda por edição manual, troca de estilo ou geração aleatória. Ao selecionar outra espécie, a paleta Clássico dela é carregada.',
      },
      {
        question: 'Posso enviar minha própria arte de fursona e mudar suas cores?',
        answer: 'Por enquanto, não. A ferramenta usa modelos vetoriais com cores editáveis. Você pode digitar as cores do seu personagem ou usar o conta-gotas da tela em navegadores compatíveis.',
      },
      {
        question: 'Posso usar o cartão de cores em encomendas de arte ou projetos de fursuit?',
        answer: 'Sim. O cartão serve de referência para artistas e criadores de fursuit, com arte do personagem, funções das cores e valores HEX exatos. Confirme os detalhes de construção do personagem e as cores dos materiais físicos com quem vai produzir o trabalho.',
      },
      {
        question: 'Como salvar uma paleta para continuar editando depois?',
        answer: 'Crie um link para preservar o modelo, as seis cores, os bloqueios, as informações do personagem e o fundo. Abra o link para restaurar a paleta sem redigitar as cores.',
      },
    ],
  },
  de: {
    title: 'Fursona-Farbberater – Palettengenerator | Tool4Furry',
    h1: fursonaColorAdvisorCopy.de.title,
    description: 'Finde Farben für deine Fursona mit 8 Charaktervorlagen, 80 ausgewählten Paletten und dem Zufallsmodus. Erstelle, gestalte und teile deine eigene Farbkarte.',
    intro: 'Finde passende Farben für deine Fursona und sieh, wie sie am Charakter zusammenwirken. Probiere Fell, Zeichnung, Augenfarben und Akzente in Echtzeit aus und erstelle eine Farbkarte für Zeichenaufträge, Fursuit-Projekte oder deine Sammlung.',
    features: [
      '**Acht Charaktervorlagen.** Wähle zwischen Wolf, Drache, Jaguar, Tiger, Schneeleopard, Hyäne, Hai und Löwe. Jede Vorlage hat eine eigene Silhouette, Zeichnung und Farbaufteilung.',
      '**Sechs Farben in Echtzeit bearbeiten.** Wähle einen Bereich am Charakter und ändere seine Farbe per Farbwähler, HEX-Eingabe oder Bildschirmpipette.',
      '**80 ausgewählte Paletten.** Jede Spezies hat zehn eigene Paletten: Klassisch, Gletscher, Dämmerung, Wald, Pastell, Dunkel, Neon, Karmesin, Königlich und Gezeiten.',
      '**Paletten ausprobieren.** Erzeuge Varianten des aktuellen Stils oder entdecke im Zufallsmodus neue Kombinationen aus Farbton und Helligkeit.',
      '**Farben sperren.** Behalte die Farben, die dir gefallen, und passe die übrigen Bereiche an. Änderungen lassen sich rückgängig machen und wiederholen.',
      '**Individuelle Farbkarten.** Ergänze einen Charakternamen, eine mehrzeilige Beschreibung und einen eigenen Hintergrund auf einer Karte mit Charakterbild und Farbangaben.',
      '**Exportieren und teilen.** Lade Bilder als JPG, PNG oder WebP herunter, kopiere Farbwerte oder teile einen Link, der deine Palette wiederherstellt.',
    ],
    steps: [
      '**Charakter wählen:** Wähle eine Spezies aus den acht verfügbaren Vorlagen.',
      '**Paletten erkunden:** Probiere verschiedene Stile aus oder finde im Zufallsmodus neue Farbkombinationen.',
      '**Farben anpassen:** Wähle einen Charakterbereich oder ein Farbfeld zum Bearbeiten. Sperre Farben, die du behalten möchtest, während du die anderen ausprobierst.',
      '**Farbkarte gestalten:** Gib den Namen und die Beschreibung des Charakters ein und wähle einen Hintergrund.',
      '**Herunterladen oder teilen:** Lade die Farbkarte herunter, kopiere die Farbwerte oder teile einen Link zur bearbeitbaren Palette.',
    ],
    limitations: [
      'Jede enthaltene Vorlage hat sechs einzeln bearbeitbare Farbfelder, deren Funktion von der Spezies abhängt.',
      'HEX-Farbwerte lassen sich direkt eingeben. Die Bildschirmpipette hängt von der Browserunterstützung ab.',
      'Farbkarten werden mit 1600 × 1000 Pixeln als JPG, PNG oder WebP exportiert.',
      'Es stehen nur die enthaltenen Charaktervorlagen zur Verfügung. Hochgeladene Charakterbilder lassen sich nicht automatisch umfärben.',
      'Die Karten dienen als Farbreferenz und ersetzen kein vollständiges Charakterreferenzblatt mit mehreren Ansichten und anatomischen Details.',
    ],
    faq: [
      {
        question: 'Was kann ich mit dem Fursona-Farbberater machen?',
        answer: 'Wähle eine Charaktervorlage, passe ihre sechs Farbbereiche an und prüfe das Zusammenspiel am ganzen Charakter. Aus der fertigen Palette kannst du anschließend eine Farbkarte erstellen.',
      },
      {
        question: 'Welche Furry-Spezies gibt es?',
        answer: 'Zur Auswahl stehen Wolf, Drache, Jaguar, Tiger, Schneeleopard, Hyäne, Hai und Löwe. Jede Spezies hat ein eigenes Design, eine eigene Zeichnung und eigene Farbbereiche, etwa Drachenflügel, Haiflossen und Löwenmähne.',
      },
      {
        question: 'Wie wähle ich Farben für meine Fursona?',
        answer: 'Starte mit der klassischen Palette oder einem anderen Stil. Wähle eine Grundfarbe und verfeinere dann Nebenfarben, Zeichnung und Augen. Sperre deine Favoriten und erzeuge neue Kombinationen für die übrigen Bereiche oder gib eigene Farbwerte ein.',
      },
      {
        question: 'Was ist der Unterschied zwischen Varianten eines Stils und dem Zufallsmodus?',
        answer: 'Bei einem festen Stil bleiben Grundfarbe und gesperrte Farben erhalten, während Varianten der gewählten Palette entstehen. Der Zufallsmodus erkundet mehr Farbbeziehungen und Helligkeitskombinationen, auch mit einer neuen Grundfarbe, sofern sie nicht gesperrt ist.',
      },
      {
        question: 'Wie behalte ich bereits gewählte Farben?',
        answer: 'Sperre sie über die Schaltfläche neben der jeweiligen Farbe. Bis zum Entsperren bleibt die Farbe beim Bearbeiten, Stilwechsel und zufälligen Generieren erhalten. Beim Wechsel der Spezies wird ihre klassische Palette geladen.',
      },
      {
        question: 'Kann ich ein eigenes Fursona-Bild hochladen und umfärben?',
        answer: 'Derzeit nicht. Das Tool verwendet integrierte Vektorvorlagen, deren Farben du ändern kannst. Gib die Farben deiner Vorlage von Hand ein oder verwende in unterstützten Browsern die Bildschirmpipette.',
      },
      {
        question: 'Kann ich die Farbkarte für Zeichenaufträge oder Fursuit-Projekte verwenden?',
        answer: 'Ja. Sie dient als Farbreferenz für Zeichnende und Fursuit-Herstellende und enthält das Charakterbild, die Farbfunktionen und exakte HEX-Werte. Kläre Details zum Charakteraufbau und zu den tatsächlichen Materialfarben mit der Person, die den Auftrag umsetzt.',
      },
      {
        question: 'Wie speichere ich eine Palette, um sie später weiterzubearbeiten?',
        answer: 'Erstelle einen Freigabelink, in dem Vorlage, sechs Farben, Sperren, Charakterinformationen und Kartenhintergrund gespeichert sind. Über den Link stellst du die Palette wieder her, ohne die Farben erneut einzugeben.',
      },
    ],
  },
  fr: {
    title: 'Assistant de couleurs pour fursona – Générateur de palettes | Tool4Furry',
    h1: fursonaColorAdvisorCopy.fr.title,
    description: 'Explorez les couleurs de votre fursona avec 8 modèles, 80 palettes sélectionnées et la génération aléatoire. Créez, personnalisez et partagez votre fiche de couleurs.',
    intro: 'Trouvez des couleurs pour votre fursona et voyez comment elles s’accordent sur le personnage. Essayez en temps réel des couleurs de pelage, de motifs, d’yeux et d’accent, puis créez une fiche de référence pour vos commandes d’illustration, vos projets de fursuit ou votre collection.',
    features: [
      '**Huit modèles de personnages.** Choisissez parmi le loup, le dragon, le jaguar, le tigre, le léopard des neiges, la hyène, le requin et le lion. Chacun a sa silhouette, ses motifs et ses zones de couleur.',
      '**Six couleurs modifiables en direct.** Sélectionnez une zone du personnage et ajustez sa couleur avec le sélecteur, une valeur HEX ou la pipette d’écran.',
      '**80 palettes sélectionnées.** Chaque espèce dispose de dix palettes distinctes : Classique, Glacier, Crépuscule, Forêt, Pastel, Sombre, Néon, Cramoisi, Royal et Marée.',
      '**Exploration de palettes.** Générez des variantes du style actif ou découvrez de nouvelles combinaisons de teinte et de luminosité en mode Aléatoire.',
      '**Verrouillage des couleurs.** Gardez les couleurs qui vous plaisent pendant que vous ajustez les autres zones. Vous pouvez annuler et rétablir les modifications.',
      '**Fiches de couleurs personnalisées.** Ajoutez le nom du personnage, une description sur plusieurs lignes et un fond personnalisé à une fiche réunissant l’illustration et les informations de couleur.',
      '**Exportation et partage.** Téléchargez des images JPG, PNG ou WebP, copiez les valeurs de couleur ou partagez un lien qui restaure votre palette.',
    ],
    steps: [
      '**Choisir un personnage :** Sélectionnez une espèce parmi les huit modèles disponibles.',
      '**Explorer les palettes :** Essayez différents styles ou utilisez le mode Aléatoire pour découvrir de nouvelles associations.',
      '**Ajuster les couleurs :** Sélectionnez une zone du personnage ou un échantillon pour le modifier. Verrouillez les couleurs à conserver pendant que vous explorez les autres.',
      '**Personnaliser la fiche :** Ajoutez un nom et une description, puis choisissez un fond.',
      '**Télécharger ou partager :** Téléchargez la fiche de couleurs, copiez les valeurs ou partagez un lien vers la palette modifiable.',
    ],
    limitations: [
      'Chaque modèle intégré dispose de six zones de couleur modifiables séparément, dont le rôle varie selon l’espèce.',
      'La saisie des valeurs HEX est prise en charge. La pipette d’écran dépend de la compatibilité du navigateur.',
      'Les fiches de couleurs sont exportées en 1600 × 1000 pixels, en JPG, PNG ou WebP.',
      'Seuls les modèles intégrés sont pris en charge. La recoloration automatique d’illustrations importées n’est pas disponible.',
      'Les fiches servent de références de couleurs et ne remplacent pas une fiche de personnage complète avec plusieurs vues et des détails anatomiques.',
    ],
    faq: [
      {
        question: 'Que permet l’Assistant de couleurs pour fursona ?',
        answer: 'Choisissez un modèle, modifiez ses six zones de couleur et vérifiez le résultat sur le personnage en pied. Vous pouvez ensuite créer une fiche de référence à partir de la palette finale.',
      },
      {
        question: 'Quelles espèces furry sont disponibles ?',
        answer: 'L’outil propose huit espèces : loup, dragon, jaguar, tigre, léopard des neiges, hyène, requin et lion. Chaque personnage a sa forme, ses motifs et ses zones de couleur, comme les ailes du dragon, les nageoires du requin ou la crinière du lion.',
      },
      {
        question: 'Comment choisir les couleurs de mon fursona ?',
        answer: 'Commencez par la palette Classique ou un autre style. Choisissez une couleur principale puis affinez les couleurs secondaires, les motifs et les yeux. Verrouillez vos couleurs préférées et générez de nouvelles associations pour les zones restantes ou saisissez vos propres valeurs.',
      },
      {
        question: 'Quelle est la différence entre régénérer un style et utiliser le mode Aléatoire ?',
        answer: 'La régénération dans un style fixe conserve la couleur principale et les couleurs verrouillées tout en créant des variantes. Le mode Aléatoire explore davantage de rapports entre les couleurs et de combinaisons de luminosité, et peut modifier la couleur principale si elle est déverrouillée.',
      },
      {
        question: 'Comment conserver les couleurs que j’ai déjà choisies ?',
        answer: 'Utilisez le bouton de verrouillage à côté de la couleur. Elle restera inchangée lors d’une modification manuelle, d’un changement de style ou d’une génération aléatoire tant qu’elle est verrouillée. Changer d’espèce charge sa palette Classique.',
      },
      {
        question: 'Puis-je importer l’illustration de mon fursona pour la recolorer ?',
        answer: 'Pas pour le moment. L’outil utilise des modèles vectoriels intégrés aux couleurs modifiables. Saisissez les couleurs de votre personnage à la main ou prélevez-les avec la pipette d’écran dans un navigateur compatible.',
      },
      {
        question: 'Puis-je utiliser la fiche de couleurs pour une commande d’illustration ou un projet de fursuit ?',
        answer: 'Oui. Elle peut servir de référence aux artistes et aux fabricants de fursuits, avec l’illustration, le rôle des couleurs et les valeurs HEX exactes. Confirmez les détails de construction et les couleurs des matériaux physiques avec la personne qui réalise le projet.',
      },
      {
        question: 'Comment enregistrer une palette pour la modifier plus tard ?',
        answer: 'Créez un lien de partage pour conserver le modèle choisi, les six couleurs, leur verrouillage, les informations du personnage et le fond de la fiche. Ouvrez ce lien pour retrouver la palette sans saisir de nouveau les couleurs.',
      },
    ],
  },
  ru: {
    title: 'Цветовой помощник для фурсоны — генератор палитр | Tool4Furry',
    h1: fursonaColorAdvisorCopy.ru.title,
    description: 'Подбирайте цвета для фурсоны с помощью 8 шаблонов, 80 готовых палитр и случайной генерации. Создавайте, настраивайте и делитесь картой цветов.',
    intro: 'Подберите цвета для фурсоны и посмотрите, как они сочетаются на персонаже. Меняйте цвета шерсти, узоров, глаз и акцентов в реальном времени, а затем создайте карту цветов для заказа рисунка, проекта фурсьюта или личной коллекции.',
    features: [
      '**Восемь шаблонов персонажей.** Доступны волк, дракон, ягуар, тигр, снежный барс, гиена, акула и лев. У каждого свой силуэт, узоры и цветовые области.',
      '**Шесть цветов в реальном времени.** Выберите область персонажа и настройте её цвет в палитре, введите код HEX или воспользуйтесь экранной пипеткой.',
      '**80 готовых палитр.** У каждого вида десять палитр: «Классика», «Ледник», «Сумерки», «Лес», «Пастель», «Тёмная», «Неон», «Багрянец», «Королевская» и «Прилив».',
      '**Поиск сочетаний.** Создавайте вариации текущего стиля или исследуйте новые сочетания оттенков и светлоты в случайном режиме.',
      '**Закрепление цветов.** Сохраняйте понравившиеся цвета, пока настраиваете остальные области. Изменения можно отменять и повторять.',
      '**Индивидуальные карты цветов.** Добавьте имя, многострочное описание и свой фон к карте с изображением персонажа и сведениями о цветах.',
      '**Экспорт и обмен.** Скачайте изображение в JPG, PNG или WebP, скопируйте коды цветов или поделитесь ссылкой, которая восстанавливает палитру.',
    ],
    steps: [
      '**Выберите персонажа:** Выберите вид из восьми доступных шаблонов.',
      '**Попробуйте палитры:** Сравните разные стили или найдите новые сочетания в случайном режиме.',
      '**Настройте цвета:** Выберите область персонажа или образец цвета. Закрепите цвета, которые хотите оставить, и настройте остальные.',
      '**Оформите карту:** Добавьте имя и описание персонажа, затем выберите фон.',
      '**Скачайте или поделитесь:** Скачайте карту цветов, скопируйте коды или поделитесь ссылкой на редактируемую палитру.',
    ],
    limitations: [
      'У каждого встроенного шаблона шесть независимо редактируемых цветовых областей. Их назначение зависит от вида.',
      'Поддерживается ввод кодов HEX. Возможность взять цвет с экрана зависит от браузера.',
      'Карты цветов экспортируются в размере 1600 × 1000 пикселей в формате JPG, PNG или WebP.',
      'Доступны только встроенные шаблоны. Автоматически перекрашивать загруженные рисунки персонажей нельзя.',
      'Карта служит справочником по цветам и не заменяет полный референс персонажа с разными ракурсами и деталями анатомии.',
    ],
    faq: [
      {
        question: 'Что можно делать в Цветовом помощнике для фурсоны?',
        answer: 'Выберите шаблон, изменяйте шесть цветовых областей и смотрите, как цвета сочетаются на персонаже в полный рост. Из готовой палитры можно сделать карту цветов.',
      },
      {
        question: 'Какие фурри-виды доступны?',
        answer: 'Доступны восемь видов: волк, дракон, ягуар, тигр, снежный барс, гиена, акула и лев. У каждого свой дизайн, рисунок и назначение цветов, например крылья дракона, плавники акулы или грива льва.',
      },
      {
        question: 'Как подобрать цвета для фурсоны?',
        answer: 'Начните с классической палитры или другого стиля. Выберите основной цвет, затем уточните дополнительные цвета, узоры и цвет глаз. Закрепите понравившиеся цвета и создайте сочетания для остальных областей или введите свои значения.',
      },
      {
        question: 'Чем создание нового варианта стиля отличается от случайного режима?',
        answer: 'В фиксированном стиле основной и закреплённые цвета сохраняются, а остальные варьируются на основе выбранной палитры. Случайный режим использует более широкий диапазон цветовых сочетаний и светлоты, а незакреплённый основной цвет тоже может меняться.',
      },
      {
        question: 'Как сохранить уже выбранные цвета?',
        answer: 'Нажмите значок закрепления рядом с цветом. До снятия закрепления цвет не изменится при ручном редактировании, смене стиля или случайной генерации. При выборе другого вида загрузится его классическая палитра.',
      },
      {
        question: 'Можно ли загрузить и перекрасить рисунок своей фурсоны?',
        answer: 'Пока нет. Инструмент использует встроенные векторные шаблоны с настраиваемыми цветами. Можно вручную ввести цвета своего персонажа или взять их с экрана пипеткой в поддерживаемом браузере.',
      },
      {
        question: 'Можно ли использовать карту цветов для заказа рисунка или фурсьюта?',
        answer: 'Да. Карта с изображением персонажа, назначением цветов и точными кодами HEX может служить цветовым референсом для художника или мастера фурсьютов. Детали строения персонажа и реальные цвета материалов нужно согласовать с исполнителем.',
      },
      {
        question: 'Как сохранить палитру и продолжить редактирование позже?',
        answer: 'Создайте ссылку, чтобы сохранить шаблон, шесть цветов, их закрепление, сведения о персонаже и фон карты. Откройте ссылку, чтобы восстановить палитру без повторного ввода цветов.',
      },
    ],
  },
  it: {
    title: 'Assistente colori per fursona – Generatore di palette | Tool4Furry',
    h1: fursonaColorAdvisorCopy.it.title,
    description: 'Esplora i colori della tua fursona con 8 modelli, 80 palette selezionate e la generazione casuale. Crea, personalizza e condividi la tua scheda colori.',
    intro: 'Trova i colori per la tua fursona e scopri come si combinano sul personaggio. Prova in tempo reale colori di pelliccia, marcature, occhi e accenti, poi crea una scheda di riferimento per commissioni artistiche, progetti di fursuit o la tua collezione.',
    features: [
      '**Otto modelli di personaggi.** Scegli tra lupo, drago, giaguaro, tigre, leopardo delle nevi, iena, squalo e leone, ognuno con silhouette, marcature e aree di colore proprie.',
      '**Sei colori modificabili in tempo reale.** Seleziona una parte del personaggio e regolane il colore con il selettore, un valore HEX o il contagocce dello schermo.',
      '**80 palette selezionate.** Ogni specie ha dieci palette distinte: Classico, Ghiacciaio, Crepuscolo, Foresta, Pastello, Scuro, Neon, Cremisi, Regale e Marea.',
      '**Esplorazione delle palette.** Genera varianti dello stile attuale o esplora nuovi abbinamenti di tonalità e luminosità con la modalità Casuale.',
      '**Blocco dei colori.** Conserva i colori che ti piacciono mentre modifichi le altre aree. Puoi annullare e ripetere le modifiche.',
      '**Schede colori personalizzate.** Aggiungi nome, descrizione su più righe e sfondo personalizzato a una scheda che unisce l’illustrazione e le informazioni sui colori.',
      '**Esportazione e condivisione.** Scarica immagini JPG, PNG o WebP, copia i valori dei colori oppure condividi un link per ripristinare la palette.',
    ],
    steps: [
      '**Scegli un personaggio:** Seleziona una specie tra gli otto modelli disponibili.',
      '**Esplora le palette:** Prova stili diversi o usa la modalità Casuale per trovare nuove combinazioni.',
      '**Regola i colori:** Seleziona una parte del personaggio o un campione di colore da modificare. Blocca i colori da mantenere mentre esplori gli altri.',
      '**Personalizza la scheda:** Aggiungi nome e descrizione del personaggio, poi scegli uno sfondo.',
      '**Scarica o condividi:** Scarica la scheda colori, copia i valori o condividi un link alla palette modificabile.',
    ],
    limitations: [
      'Ogni modello integrato ha sei aree di colore modificabili singolarmente, con ruoli specifici per la specie.',
      'Puoi inserire valori HEX. Il prelievo dei colori dallo schermo dipende dal supporto del browser.',
      'Le schede colori sono esportate a 1600 × 1000 pixel in formato JPG, PNG o WebP.',
      'Sono supportati solo i modelli integrati. Non puoi ricolorare automaticamente le illustrazioni di personaggi caricate.',
      'Le schede servono come riferimento per i colori e non sostituiscono una scheda completa del personaggio con più viste e dettagli anatomici.',
    ],
    faq: [
      {
        question: 'Cosa posso fare con l’Assistente colori per fursona?',
        answer: 'Scegli un modello, modifica le sue sei aree di colore e guarda come si combinano sul personaggio intero. Poi crea una scheda colori con la palette finale.',
      },
      {
        question: 'Quali specie furry sono disponibili?',
        answer: 'Ci sono otto specie: lupo, drago, giaguaro, tigre, leopardo delle nevi, iena, squalo e leone. Ognuna ha design, marcature e ruoli dei colori propri, come le ali del drago, le pinne dello squalo o la criniera del leone.',
      },
      {
        question: 'Come scelgo i colori della mia fursona?',
        answer: 'Parti dalla palette Classico o da un altro stile. Scegli il colore principale, poi rifinisci i colori secondari, le marcature e gli occhi. Blocca i colori che ti piacciono e genera nuovi abbinamenti per le aree rimanenti, oppure inserisci i tuoi valori.',
      },
      {
        question: 'Che differenza c’è tra rigenerare uno stile e usare la modalità Casuale?',
        answer: 'Rigenerare uno stile fisso mantiene il colore principale e quelli bloccati, creando varianti della palette selezionata. La modalità Casuale esplora più relazioni cromatiche e livelli di luminosità e può cambiare il colore principale se è sbloccato.',
      },
      {
        question: 'Come faccio a mantenere i colori che ho già scelto?',
        answer: 'Usa il pulsante di blocco accanto al colore. Finché è bloccato, il colore non cambia con modifiche manuali, cambi di stile o generazione casuale. Cambiando specie viene caricata la sua palette Classico.',
      },
      {
        question: 'Posso caricare e ricolorare un’illustrazione della mia fursona?',
        answer: 'Al momento no. Lo strumento usa modelli vettoriali integrati con colori modificabili. Puoi inserire a mano i colori del tuo personaggio o prelevarli con il contagocce dello schermo nei browser compatibili.',
      },
      {
        question: 'Posso usare la scheda colori per commissioni artistiche o progetti di fursuit?',
        answer: 'Sì. Artisti e creatori di fursuit possono usarla come riferimento, grazie all’illustrazione, al ruolo dei colori e ai valori HEX esatti. Verifica con chi realizzerà il progetto i dettagli costruttivi e i colori dei materiali reali.',
      },
      {
        question: 'Come salvo una palette per continuare a modificarla più avanti?',
        answer: 'Crea un link di condivisione per conservare il modello scelto, i sei colori, i blocchi, i dati del personaggio e lo sfondo della scheda. Apri il link per ripristinare la palette senza reinserire i colori.',
      },
    ],
  },
  nl: {
    title: 'Fursona-kleuradvies – Paletgenerator | Tool4Furry',
    h1: fursonaColorAdvisorCopy.nl.title,
    description: 'Ontdek kleuren voor je fursona met 8 personagesjablonen, 80 samengestelde paletten en willekeurige kleurgeneratie. Maak, personaliseer en deel je eigen kleurenkaart.',
    intro: 'Vind kleuren voor je fursona en zie hoe ze op een personage bij elkaar passen. Probeer vachtkleuren, patronen, oogkleuren en accenten in realtime en maak een kleurenkaart voor tekenopdrachten, fursuitprojecten of je eigen verzameling.',
    features: [
      '**Acht personagesjablonen.** Kies uit een wolf, draak, jaguar, tijger, sneeuwluipaard, hyena, haai en leeuw. Elk heeft een eigen silhouet, patronen en kleurvlakken.',
      '**Zes kleuren in realtime bewerken.** Selecteer een gebied van het personage en pas de kleur aan met de kleurkiezer, een HEX-waarde of het schermpipet.',
      '**80 samengestelde paletten.** Elke soort heeft tien eigen paletten: Klassiek, Gletsjer, Schemering, Bos, Pastel, Donker, Neon, Karmozijn, Koninklijk en Getij.',
      '**Paletten verkennen.** Genereer varianten van de huidige stijl of verken nieuwe combinaties van tint en lichtheid in de willekeurige modus.',
      '**Kleuren vergrendelen.** Behoud de kleuren die je mooi vindt terwijl je de overige vlakken bewerkt. Je kunt wijzigingen ongedaan maken en opnieuw uitvoeren.',
      '**Persoonlijke kleurenkaarten.** Voeg een personagenaam, beschrijving van meerdere regels en eigen achtergrond toe aan een kaart met de illustratie en kleurinformatie.',
      '**Exporteren en delen.** Download JPG-, PNG- of WebP-afbeeldingen, kopieer kleurwaarden of deel een link waarmee je het palet herstelt.',
    ],
    steps: [
      '**Kies een personage:** Kies een soort uit de acht beschikbare sjablonen.',
      '**Verken paletten:** Probeer verschillende stijlen of ontdek nieuwe combinaties in de willekeurige modus.',
      '**Pas kleuren aan:** Bewerk een gebied van het personage of een kleurstaal. Vergrendel de kleuren die je wilt houden terwijl je de overige kleuren verkent.',
      '**Personaliseer je kaart:** Voeg een personagenaam en beschrijving toe en kies een achtergrond.',
      '**Download of deel:** Download je kleurenkaart, kopieer de kleurwaarden of deel een link naar het bewerkbare palet.',
    ],
    limitations: [
      'Elk ingebouwd sjabloon heeft zes afzonderlijk bewerkbare kleurvelden. De functie van elk veld verschilt per soort.',
      'Je kunt HEX-kleurwaarden invoeren. De beschikbaarheid van het schermpipet hangt af van je browser.',
      'Kleurenkaarten worden geëxporteerd met 1600 × 1000 pixels in JPG, PNG of WebP.',
      'Alleen ingebouwde personagesjablonen worden ondersteund. Geüploade personageafbeeldingen kunnen niet automatisch worden ingekleurd.',
      'Kleurenkaarten dienen als kleurreferentie en vervangen geen compleet personageblad met meerdere aanzichten en anatomische details.',
    ],
    faq: [
      {
        question: 'Wat kan ik doen met Fursona-kleuradvies?',
        answer: 'Kies een personagesjabloon, bewerk de zes kleurvlakken en bekijk de combinatie op het volledige personage. Maak vervolgens van je uiteindelijke palet een kleurenkaart.',
      },
      {
        question: 'Welke furrysoorten zijn beschikbaar?',
        answer: 'Er zijn acht soorten: wolf, draak, jaguar, tijger, sneeuwluipaard, hyena, haai en leeuw. Elk heeft een eigen ontwerp, patronen en kleurindeling, zoals drakenvleugels, haaienvinnen en leeuwenmanen.',
      },
      {
        question: 'Hoe kies ik kleuren voor mijn fursona?',
        answer: 'Begin met Klassiek of een andere stijl. Kies een hoofdkleur en werk dan de secundaire kleuren, patronen en ogen bij. Vergrendel je favoriete kleuren en genereer combinaties voor de overige vlakken, of voer zelf kleurwaarden in.',
      },
      {
        question: 'Wat is het verschil tussen een stijl opnieuw genereren en de willekeurige modus?',
        answer: 'Binnen een vaste stijl blijven de hoofdkleur en vergrendelde kleuren behouden terwijl je varianten van het palet genereert. De willekeurige modus verkent meer kleurrelaties en lichtheidscombinaties en kan de hoofdkleur wijzigen als die ontgrendeld is.',
      },
      {
        question: 'Hoe behoud ik kleuren die ik al heb gekozen?',
        answer: 'Gebruik de knop naast de kleur om die te vergrendelen. Zolang de kleur vergrendeld is, verandert hij niet door handmatig bewerken, een stijlwissel of willekeurig genereren. Kies je een andere soort, dan wordt het klassieke palet van die soort geladen.',
      },
      {
        question: 'Kan ik mijn eigen fursona-illustratie uploaden en opnieuw inkleuren?',
        answer: 'Op dit moment niet. De tool gebruikt ingebouwde, inkleurbare vectorsjablonen. Voer de kleuren van je eigen personage handmatig in of gebruik het schermpipet in een ondersteunde browser.',
      },
      {
        question: 'Kan ik de kleurenkaart gebruiken voor tekenopdrachten of fursuitprojecten?',
        answer: 'Ja. De kaart kan als kleurreferentie dienen voor kunstenaars en fursuitmakers en bevat het personage, de kleurfuncties en exacte HEX-waarden. Stem de constructiedetails en werkelijke materiaalkleuren af met de kunstenaar of maker.',
      },
      {
        question: 'Hoe sla ik een palet op om het later verder te bewerken?',
        answer: 'Maak een deellink die het sjabloon, de zes kleuren, de vergrendelingen, de personagegegevens en de kaartachtergrond bewaart. Open de link om het palet te herstellen zonder de kleurwaarden opnieuw in te voeren.',
      },
    ],
  },
  pl: {
    title: 'Asystent kolorów fursony – Generator palet | Tool4Furry',
    h1: fursonaColorAdvisorCopy.pl.title,
    description: 'Dobieraj kolory fursony na 8 szablonach postaci. Wypróbuj 80 dobranych palet i tryb losowy. Stwórz, dostosuj i udostępnij własną kartę kolorów.',
    intro: 'Znajdź kolory dla swojej fursony i sprawdź, jak komponują się na postaci. Wypróbuj na żywo kolory futra, wzorów, oczu i akcentów, a potem stwórz kartę kolorów do zamówień ilustracji, projektów fursuitów lub własnej kolekcji.',
    features: [
      '**Osiem szablonów postaci.** Wybierz wilka, smoka, jaguara, tygrysa, panterę śnieżną, hienę, rekina lub lwa. Każdy ma własną sylwetkę, wzory i obszary kolorów.',
      '**Edycja sześciu kolorów na żywo.** Wybierz obszar postaci i zmień jego kolor za pomocą selektora, kodu HEX lub pipety ekranowej.',
      '**80 dobranych palet.** Każdy gatunek ma dziesięć palet: Klasyczny, Lodowiec, Zmierzch, Las, Pastelowy, Ciemny, Neon, Karmazyn, Królewski i Pływ.',
      '**Odkrywanie palet.** Twórz warianty aktualnego stylu lub odkrywaj nowe zestawienia odcieni i jasności w trybie losowym.',
      '**Blokowanie kolorów.** Zachowaj ulubione kolory podczas edycji pozostałych obszarów. Możesz cofać i ponawiać zmiany.',
      '**Spersonalizowane karty kolorów.** Dodaj imię postaci, wielowierszowy opis i własne tło do karty łączącej ilustrację z informacjami o kolorach.',
      '**Eksport i udostępnianie.** Pobierz obraz JPG, PNG lub WebP, skopiuj wartości kolorów albo udostępnij link przywracający paletę.',
    ],
    steps: [
      '**Wybierz postać:** Wybierz gatunek spośród ośmiu dostępnych szablonów.',
      '**Wypróbuj palety:** Wypróbuj różne style lub użyj trybu losowego, aby odkryć nowe zestawienia kolorów.',
      '**Dostosuj kolory:** Wybierz obszar postaci lub próbkę koloru do edycji. Zablokuj kolory, które chcesz zachować, i wypróbuj inne.',
      '**Dostosuj kartę:** Dodaj imię i opis postaci, a następnie wybierz tło.',
      '**Pobierz lub udostępnij:** Pobierz kartę kolorów, skopiuj wartości kolorów lub udostępnij link do edytowalnej palety.',
    ],
    limitations: [
      'Każdy wbudowany szablon ma sześć niezależnie edytowalnych pól kolorów, których role zależą od gatunku.',
      'Możesz wpisywać wartości HEX. Działanie pipety ekranowej zależy od obsługi w przeglądarce.',
      'Karty kolorów są eksportowane w rozmiarze 1600 × 1000 pikseli w formacie JPG, PNG lub WebP.',
      'Dostępne są wyłącznie wbudowane szablony postaci. Automatyczna zmiana kolorów przesłanych ilustracji nie jest obsługiwana.',
      'Karty służą jako wzorniki kolorów i nie zastępują pełnych kart postaci zawierających kilka ujęć i detale anatomii.',
    ],
    faq: [
      {
        question: 'Co mogę zrobić w Asystencie kolorów fursony?',
        answer: 'Wybierz szablon, zmieniaj sześć obszarów kolorów i sprawdzaj, jak do siebie pasują na całej sylwetce. Z gotowej palety możesz utworzyć kartę kolorów.',
      },
      {
        question: 'Jakie gatunki furry są dostępne?',
        answer: 'Dostępnych jest osiem gatunków: wilk, smok, jaguar, tygrys, pantera śnieżna, hiena, rekin i lew. Każdy ma odrębny wygląd, wzory i role kolorów, jak skrzydła smoka, płetwy rekina czy grzywa lwa.',
      },
      {
        question: 'Jak dobrać kolory dla mojej fursony?',
        answer: 'Zacznij od palety Klasyczny lub innego stylu. Dobierz kolor główny, a potem dopracuj barwy dodatkowe, wzory i oczy. Zablokuj ulubione kolory i wygeneruj nowe zestawienia dla pozostałych obszarów lub wpisz własne wartości.',
      },
      {
        question: 'Czym się różni ponowne generowanie stylu od trybu losowego?',
        answer: 'W stałym stylu ponowne generowanie zachowuje kolor główny i zablokowane kolory, tworząc warianty wybranej palety. Tryb losowy korzysta z szerszego zakresu relacji barwnych i zestawień jasności, może też zmienić kolor główny, jeśli nie jest zablokowany.',
      },
      {
        question: 'Jak zachować wybrane wcześniej kolory?',
        answer: 'Użyj przycisku blokady obok koloru. Do odblokowania kolor pozostaje bez zmian przy ręcznej edycji, zmianie stylu i losowaniu. Wybór innego gatunku ładuje jego klasyczną paletę.',
      },
      {
        question: 'Czy mogę przesłać ilustrację mojej fursony i zmienić jej kolory?',
        answer: 'Obecnie nie. Narzędzie korzysta z wbudowanych szablonów wektorowych o edytowalnych kolorach. Możesz wpisać kolory własnej postaci ręcznie lub pobrać je pipetą ekranową w obsługiwanej przeglądarce.',
      },
      {
        question: 'Czy mogę użyć karty kolorów przy zamówieniu ilustracji lub fursuitu?',
        answer: 'Tak. Karta może służyć artystom i twórcom fursuitów jako odniesienie z ilustracją, rolami kolorów i dokładnymi kodami HEX. Szczegóły budowy postaci i rzeczywiste kolory materiałów ustal z wykonawcą.',
      },
      {
        question: 'Jak zapisać paletę i wrócić do jej edycji później?',
        answer: 'Utwórz link, który zachowa szablon, sześć kolorów, stan blokad, informacje o postaci i tło karty. Otwórz link, aby wczytać paletę bez ponownego wpisywania kolorów.',
      },
    ],
  },
  tr: {
    title: 'Fursona Renk Danışmanı – Palet Oluşturucu | Tool4Furry',
    h1: fursonaColorAdvisorCopy.tr.title,
    description: '8 karakter şablonu, özenle hazırlanmış 80 palet ve rastgele renk üretimiyle fursonanıza renk seçin. Kendi renk kartınızı oluşturun, özelleştirin ve paylaşın.',
    intro: 'Fursonanıza uygun renkleri bulun ve karakter üzerinde nasıl uyum sağladıklarını görün. Kürk, desen, göz ve vurgu renklerini anında deneyin. Çizim siparişleri, fursuit projeleri ya da kişisel koleksiyonunuz için bir renk kartı hazırlayın.',
    features: [
      '**Sekiz karakter şablonu.** Kurt, ejderha, jaguar, kaplan, kar leoparı, sırtlan, köpekbalığı ve aslandan birini seçin. Her birinin kendine özgü silueti, desenleri ve renk alanları vardır.',
      '**Altı rengi anında düzenleme.** Bir karakter bölgesini seçin ve renk seçici, HEX girişi ya da ekran damlalığıyla rengini ayarlayın.',
      '**Özenle hazırlanmış 80 palet.** Her türün on ayrı paleti vardır: Klasik, Buzul, Alacakaranlık, Orman, Pastel, Koyu, Neon, Kızıl, Kraliyet ve Gelgit.',
      '**Palet keşfi.** Mevcut stilin farklı sürümlerini oluşturun veya Rastgele modunda yeni ton ve açıklık eşleşmeleri keşfedin.',
      '**Renk kilitleme.** Beğendiğiniz renkleri koruyup kalan alanları düzenleyin. Değişiklikleri geri alabilir ve yineleyebilirsiniz.',
      '**Kişiselleştirilmiş renk kartları.** Karakter çizimi ile renk bilgilerini bir araya getiren karta ad, çok satırlı açıklama ve özel arka plan ekleyin.',
      '**Dışa aktarma ve paylaşma.** JPG, PNG veya WebP indirin, renk değerlerini kopyalayın ya da paleti geri yükleyen bir bağlantı paylaşın.',
    ],
    steps: [
      '**Karakter seçin:** Sekiz şablondan bir tür seçin.',
      '**Paletleri keşfedin:** Farklı stiller deneyin veya Rastgele modunda yeni renk eşleşmeleri bulun.',
      '**Renkleri ayarlayın:** Düzenlemek için karakterde bir bölgeyi ya da bir renk örneğini seçin. Diğer renkleri denerken korumak istediklerinizi kilitleyin.',
      '**Kartı özelleştirin:** Karakterin adını ve açıklamasını ekleyin, ardından bir arka plan seçin.',
      '**İndirin veya paylaşın:** Renk kartını indirin, renk değerlerini kopyalayın ya da düzenlenebilir paletin bağlantısını paylaşın.',
    ],
    limitations: [
      'Her yerleşik şablonda ayrı ayrı düzenlenebilen altı renk alanı vardır. Renklerin görevi türe göre değişir.',
      'HEX renk değerleri girilebilir. Ekrandan renk alma özelliği tarayıcı desteğine bağlıdır.',
      'Renk kartları 1600 × 1000 piksel boyutunda JPG, PNG veya WebP olarak dışa aktarılır.',
      'Yalnızca yerleşik karakter şablonları desteklenir. Yüklenen karakter çizimleri otomatik olarak yeniden renklendirilemez.',
      'Renk kartları referans içindir ve birden çok görünüm ile ayrıntılı anatomi içeren eksiksiz bir karakter paftasının yerini tutmaz.',
    ],
    faq: [
      {
        question: 'Fursona Renk Danışmanı ile neler yapabilirim?',
        answer: 'Bir karakter şablonu seçin, altı renk alanını düzenleyin ve renklerin tam boy çizimde nasıl bir araya geldiğini görün. Tamamladığınız paletten bir renk kartı oluşturabilirsiniz.',
      },
      {
        question: 'Hangi furry türleri kullanılabilir?',
        answer: 'Sekiz tür vardır: kurt, ejderha, jaguar, kaplan, kar leoparı, sırtlan, köpekbalığı ve aslan. Ejderhanın kanatları, köpekbalığının yüzgeçleri ve aslanın yelesi gibi her türe özgü tasarım, desen ve renk görevleri vardır.',
      },
      {
        question: 'Fursonam için nasıl renk seçerim?',
        answer: 'Klasik paletle ya da başka bir stille başlayın. Bir ana renk seçin, sonra ikincil renkleri, desenleri ve gözleri ayarlayın. Beğendiğiniz renkleri kilitleyin ve kalan alanlar için yeni eşleşmeler oluşturun veya kendi renk değerlerinizi girin.',
      },
      {
        question: 'Bir stili yeniden oluşturmakla Rastgele modunu kullanmak arasındaki fark nedir?',
        answer: 'Sabit stilde yeniden oluşturma, seçilen paletin çeşitlerini üretirken ana rengi ve kilitli renkleri korur. Rastgele modu daha geniş renk ve açıklık ilişkileri dener, ana renk kilitli değilse o da değişebilir.',
      },
      {
        question: 'Seçtiğim renkleri nasıl korurum?',
        answer: 'Rengin yanındaki kilit düğmesini kullanın. Kilidi açana kadar elle düzenleme, stil değiştirme ve rastgele oluşturma bu rengi değiştirmez. Başka bir tür seçtiğinizde o türün Klasik paleti yüklenir.',
      },
      {
        question: 'Kendi fursona çizimimi yükleyip yeniden renklendirebilir miyim?',
        answer: 'Şu anda hayır. Araç, renkleri değiştirilebilen yerleşik vektör şablonları kullanır. Mevcut karakterinizin renk değerlerini elle girebilir veya desteklenen tarayıcılarda ekran damlalığıyla renk alabilirsiniz.',
      },
      {
        question: 'Renk kartını çizim siparişlerinde veya fursuit projelerinde kullanabilir miyim?',
        answer: 'Evet. Karakter çizimi, her rengin görevi ve tam HEX değerleriyle kart, sanatçılar ve fursuit yapımcıları için renk referansı olabilir. Karakterin yapısal ayrıntılarını ve gerçek malzemelerin renklerini sanatçıya veya yapımcıya danışın.',
      },
      {
        question: 'Bir paleti kaydedip daha sonra düzenlemeye nasıl devam ederim?',
        answer: 'Paylaşım bağlantısı oluşturarak şablonu, altı rengi, kilit durumlarını, karakter bilgilerini ve kart arka planını saklayın. Renkleri yeniden girmeden paleti geri yüklemek için bağlantıyı açın.',
      },
    ],
  },
  id: {
    title: 'Asisten Warna Fursona – Pembuat Palet | Tool4Furry',
    h1: fursonaColorAdvisorCopy.id.title,
    description: 'Jelajahi warna fursona dengan 8 templat karakter, 80 palet pilihan, dan pembuatan warna acak. Buat, sesuaikan, dan bagikan kartu referensi warna Anda.',
    intro: 'Temukan warna untuk fursona Anda dan lihat perpaduannya pada karakter. Coba warna bulu, corak, mata, dan aksen secara langsung, lalu buat kartu referensi warna untuk komisi ilustrasi, proyek fursuit, atau koleksi pribadi.',
    features: [
      '**Delapan templat karakter.** Pilih serigala, naga, jaguar, harimau, macan tutul salju, hiena, hiu, atau singa. Masing-masing punya siluet, corak, dan area warna tersendiri.',
      '**Edit enam warna secara langsung.** Pilih area karakter dan sesuaikan warnanya dengan pemilih warna, masukan HEX, atau pipet layar.',
      '**80 palet pilihan.** Setiap spesies memiliki sepuluh palet: Klasik, Gletser, Senja, Hutan, Pastel, Gelap, Neon, Merah saga, Kerajaan, dan Pasang.',
      '**Eksplorasi palet.** Buat variasi gaya saat ini atau gunakan mode Acak untuk mencoba kombinasi rona dan tingkat terang yang baru.',
      '**Penguncian warna.** Pertahankan warna yang disukai sambil menyesuaikan area lainnya. Anda dapat mengurungkan dan mengulangi perubahan.',
      '**Kartu warna personal.** Tambahkan nama, deskripsi beberapa baris, dan latar khusus pada kartu yang menggabungkan ilustrasi karakter dengan informasi warna.',
      '**Ekspor dan berbagi.** Unduh JPG, PNG, atau WebP, salin nilai warna, atau bagikan tautan untuk memulihkan palet.',
    ],
    steps: [
      '**Pilih karakter:** Pilih spesies dari delapan templat yang tersedia.',
      '**Jelajahi palet:** Coba berbagai gaya atau gunakan mode Acak untuk menemukan kombinasi warna baru.',
      '**Sesuaikan warna:** Pilih bagian karakter atau contoh warna untuk diedit. Kunci warna yang ingin dipertahankan sambil mencoba warna lain.',
      '**Sesuaikan kartu:** Tambahkan nama dan deskripsi karakter, lalu pilih latar.',
      '**Unduh atau bagikan:** Unduh kartu referensi warna, salin nilai warna, atau bagikan tautan ke palet yang dapat diedit.',
    ],
    limitations: [
      'Setiap templat bawaan memiliki enam slot warna yang dapat diedit secara terpisah. Fungsi tiap warna bergantung pada spesies.',
      'Nilai warna HEX dapat dimasukkan. Pengambilan warna dari layar bergantung pada dukungan peramban.',
      'Kartu referensi warna diekspor pada resolusi 1600 × 1000 piksel dalam format JPG, PNG, atau WebP.',
      'Hanya templat karakter bawaan yang didukung. Ilustrasi yang diunggah tidak dapat diwarnai ulang secara otomatis.',
      'Kartu ini berfungsi sebagai referensi warna dan tidak menggantikan lembar karakter lengkap dengan berbagai sudut pandang dan detail anatomi.',
    ],
    faq: [
      {
        question: 'Apa yang bisa saya lakukan dengan Asisten Warna Fursona?',
        answer: 'Pilih templat karakter, edit enam area warnanya, dan lihat perpaduan warna pada ilustrasi karakter utuh. Setelah selesai, buat kartu referensi warna dari palet tersebut.',
      },
      {
        question: 'Spesies furry apa saja yang tersedia?',
        answer: 'Tersedia delapan spesies: serigala, naga, jaguar, harimau, macan tutul salju, hiena, hiu, dan singa. Masing-masing memiliki desain, corak, dan peran warna tersendiri, misalnya sayap naga, sirip hiu, dan surai singa.',
      },
      {
        question: 'Bagaimana memilih warna untuk fursona saya?',
        answer: 'Mulai dari palet Klasik atau gaya lain. Pilih warna utama, lalu sesuaikan warna sekunder, corak, dan mata. Kunci warna favorit dan buat kombinasi baru untuk bagian lainnya, atau masukkan nilai warna sendiri.',
      },
      {
        question: 'Apa perbedaan membuat ulang gaya dan menggunakan mode Acak?',
        answer: 'Membuat ulang gaya tetap mempertahankan warna utama dan warna terkunci sambil menghasilkan variasi palet yang dipilih. Mode Acak menjelajahi lebih banyak hubungan warna dan kombinasi tingkat terang, termasuk mengubah warna utama jika tidak terkunci.',
      },
      {
        question: 'Bagaimana mempertahankan warna yang sudah saya pilih?',
        answer: 'Gunakan tombol kunci di samping warna. Warna yang terkunci tidak berubah saat diedit secara manual, saat gaya diganti, atau saat warna dibuat secara acak. Memilih spesies lain akan memuat palet Klasik spesies tersebut.',
      },
      {
        question: 'Bisakah saya mengunggah dan mewarnai ulang ilustrasi fursona sendiri?',
        answer: 'Saat ini belum bisa. Alat ini menggunakan templat karakter vektor bawaan yang warnanya dapat diubah. Anda dapat memasukkan nilai warna dari desain sendiri atau memakai pipet layar di peramban yang mendukungnya.',
      },
      {
        question: 'Bisakah kartu warna digunakan untuk komisi ilustrasi atau proyek fursuit?',
        answer: 'Bisa. Kartu berisi ilustrasi karakter, peran setiap warna, dan nilai HEX yang tepat sebagai referensi bagi ilustrator atau pembuat fursuit. Konfirmasikan detail struktur karakter dan warna bahan fisik dengan pihak yang mengerjakannya.',
      },
      {
        question: 'Bagaimana menyimpan palet untuk dilanjutkan nanti?',
        answer: 'Buat tautan berbagi untuk menyimpan templat, enam warna, status kunci, informasi karakter, dan latar kartu. Buka tautan untuk memulihkan palet tanpa memasukkan kembali warnanya.',
      },
    ],
  },
} satisfies Record<keyof typeof fursonaColorAdvisorCopy, ToolPageContent>;
