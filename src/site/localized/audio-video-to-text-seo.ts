import type { ToolPageContent } from '../tool-content';
import { audioVideoToTextCopy } from './audio-video-to-text-copy';

export const audioVideoToTextContent = {
  en: {
    title: 'Audio & Video to Text – Free AI Transcription & Subtitles | Tool4Furry',
    h1: audioVideoToTextCopy.en.title,
    description: 'Transcribe audio and video to text with local AI. Convert MP3, WAV and MP4 to editable transcripts, review timestamps, and export TXT, SRT or VTT. No file uploads.',
    intro: 'Turn an interview, meeting recording or video tutorial into a transcript. Listen back to the original audio, correct the text and adjust the timing before saving your notes or subtitles.',
    headings: { steps: 'How to use', limitations: 'Support and limitations' },
    steps: [
      '**Add a file.** Choose an audio or video file from your device or drag it into the workspace.',
      '**Choose the spoken language.** Leave automatic detection on or select a language. If the file has several audio tracks, choose the one you want to transcribe.',
      '**Start transcription.** Select Transcribe. The browser loads the model and displays the transcript as it recognizes speech.',
      '**Review and save.** Listen back in Quick mode, then copy the transcript or download a TXT file. Switch to Advanced to edit segments and export SRT or VTT subtitles.',
    ],
    limitations: [
      'Common formats include MP3, WAV, FLAC, M4A, MP4, MOV, MKV and WebM. Compatibility depends on the audio codec in the file and what your browser can decode.',
      'The first transcription automatically loads about 59 MiB of model and runtime files. Your browser reuses cached files when available. No manual download or installation is needed.',
      'Your device and browser affect processing speed and how long a recording you can transcribe. Accuracy varies with the language and clarity of the speech. Review the text and subtitle timing before sharing.',
    ],
    features: [
      '**Audio and video transcription.** Transcribe a recording or choose a soundtrack from a video without extracting the audio first.',
      '**Multilingual recognition.** Detect the main spoken language automatically or select it yourself.',
      '**Original audio playback.** Listen to the selected track or click a timestamp in Advanced mode to replay a passage.',
      '**Transcript editing.** In Advanced mode, correct words, adjust start and end times, split a segment or merge adjacent segments.',
      '**Text and subtitles.** Save the full text as TXT or export timed subtitles as SRT or VTT in Advanced mode.',
      '**Local AI processing.** Whisper Base multilingual runs in your browser using whisper.cpp and WebAssembly. Your recording stays on your device.',
    ],
    faq: [
      {
        question: 'How do I convert an MP3 recording to text?',
        answer: 'Add the MP3, check the spoken language and select Transcribe. In Quick mode, copy the full transcript or download it as TXT. For a quiet recording, try turning on Boost quiet speech in Advanced mode before transcribing. It can help with soft voices but does not remove background noise.',
      },
      {
        question: 'How do I transcribe an MP4 video?',
        answer: 'Open the MP4 directly, choose the audio track if there are several and select Transcribe. The tool recognizes speech from that track, so you can skip converting the video to MP3.',
      },
      {
        question: 'Which languages can I transcribe?',
        answer: 'The Spoken language menu includes English, Chinese, Japanese, Korean, Spanish, French, German and more. Automatic detection identifies the main language. The tool transcribes speech in its original language and does not translate it.',
      },
      {
        question: 'How do I generate SRT or VTT subtitles?',
        answer: 'After transcription, switch to Advanced, check the text and timing, then choose SRT or VTT from Export. You get a separate subtitle file to load in a player or editor. The video itself stays unchanged.',
      },
      {
        question: 'Can I edit the transcript and subtitle timestamps?',
        answer: 'Yes. In Advanced mode, click a timestamp to hear the original passage, then edit the text or adjust its start and end times. Changes to the text also appear in Quick mode and in your downloads.',
      },
      {
        question: 'Why does the model need to load the first time?',
        answer: 'Your browser needs the speech recognition model to process audio on your device. It downloads the files automatically and may need to fetch them again if the browser cache is cleared.',
      },
      {
        question: 'Can I transcribe a long audio or video file?',
        answer: 'Yes. The tool processes audio in sections and shows results as it goes. Longer recordings take more time, and the length you can process depends on your device and browser. If you cancel, you can still review and save the completed sections.',
      },
      {
        question: 'Are my audio or video files uploaded to a server?',
        answer: 'No. Your browser downloads the model files. It reads your recording, recognizes speech and exports the transcript locally, without uploading the media.',
      },
    ],
  },
  zh: {
    title: '音视频转文字 - 免费 AI 语音识别与字幕生成 | Tool4Furry',
    h1: audioVideoToTextCopy.zh.title,
    description: '免费将 MP3、WAV、MP4 等音视频转换为文字，支持多语言 AI 语音识别、原声回听、转录编辑及 TXT、SRT、VTT 导出。无需上传文件，浏览器本地处理。',
    intro: '把采访、会议录音或教程视频中的语音转成文字。你可以对照原声校对文字、调整时间戳，再下载转录稿或字幕文件。',
    headings: { steps: '使用方法', limitations: '支持范围与说明' },
    steps: [
      '**添加文件。** 选择一个本地音频或视频文件，也可以直接拖入工作台。',
      '**选择语音语言。** 保留自动检测或手动指定语言。如果文件有多条音轨，选择要转录的那一条。',
      '**开始转录。** 点击“开始转录”，等待浏览器加载模型。识别出的文字会逐段显示。',
      '**校对并保存。** 在快速模式下回听原声、复制全文或下载 TXT。切换到高级模式可以编辑片段，导出 SRT 或 VTT 字幕。',
    ],
    limitations: [
      '支持 MP3、WAV、FLAC、M4A、MP4、MOV、MKV、WebM 等常见格式。具体能否转录取决于文件中的音频编码和浏览器的解码能力。',
      '首次转录时，浏览器会自动加载约 59 MiB 的模型及运行资源，后续优先复用浏览器缓存，无需手动下载或安装。',
      '处理速度和可转录的文件时长受设备及浏览器影响。识别准确率与语音清晰度、语言等因素有关，建议在分享前校对文字和字幕时间戳。',
    ],
    features: [
      '**音视频转录。** 将录音转成文字，也可以直接转录视频中的指定音轨，无需先提取音频。',
      '**多语言识别。** 自动检测录音中的主要语言，也可以手动指定语音语言。',
      '**原声回听。** 播放选中的音轨，或在高级模式下点击时间戳，回听对应片段。',
      '**文字与时间戳编辑。** 在高级模式下修改文字、调整起止时间、拆分片段或合并相邻片段。',
      '**文字与字幕导出。** 将全文保存为 TXT，或在高级模式下导出带时间戳的 SRT、VTT 字幕。',
      '**本地 AI 处理。** 浏览器通过 whisper.cpp（WebAssembly）运行 Whisper Base 多语言版，音视频文件留在本机。',
    ],
    faq: [
      {
        question: '如何将 MP3 音频转换为文字？',
        answer: '添加 MP3 文件，确认语音语言后点击“开始转录”。在快速模式下可以复制全文或下载 TXT。如果录音里的人声较轻，可以在转录前试试高级模式的“增强低音量语音”。它对部分录音有帮助，但不能消除背景噪声。',
      },
      {
        question: '如何将 MP4 视频转换为文字？',
        answer: '直接添加 MP4 视频。如果有多条音轨，选中需要的音轨，再点击“开始转录”。工具会识别这条音轨中的语音，无需先将视频转成 MP3。',
      },
      {
        question: '支持哪些语言？',
        answer: '“语音语言”菜单提供中文、英语、日语、韩语、西班牙语、法语、德语等选项。自动检测会判断录音中的主要语言。转录保留原语言，不会将内容翻译成其他语言。',
      },
      {
        question: '如何生成 SRT 或 VTT 字幕？',
        answer: '转录后切换到高级模式，核对文字和时间戳，再从“导出”菜单下载 SRT 或 VTT。下载的是独立字幕文件，可以在播放器或剪辑软件中加载，不会把字幕嵌入视频画面。',
      },
      {
        question: '能否修改文字和字幕时间戳？',
        answer: '可以。在高级模式下点击时间戳回听原声，再编辑片段文字和起止时间。修改后的文字会同步显示在快速模式的全文中，下载的文件也会保留修改。',
      },
      {
        question: '为什么首次转录需要加载模型？',
        answer: '浏览器需要语音识别模型才能在本机处理音频。首次转录时会自动下载所需文件。如果清除了浏览器缓存，下次使用时可能需要重新加载。',
      },
      {
        question: '能否转录较长的音频或视频？',
        answer: '可以。工具会分段处理音频并逐步显示结果。录音越长，通常耗时越久。可处理的时长取决于设备和浏览器的可用资源。中途取消后，已完成的部分仍可校对和保存。',
      },
      {
        question: '音视频文件是否会上传到服务器？',
        answer: '不会。浏览器会从网络加载模型文件，音视频读取、语音识别和转录结果导出都在本机完成，无需上传原始文件。',
      },
    ],
  },
  'zh-Hant': {
    title: '音訊與影片轉文字 – 免費 AI 語音辨識與字幕製作 | Tool4Furry',
    h1: audioVideoToTextCopy['zh-Hant'].title,
    description: '在瀏覽器中以 AI 將 MP3、WAV、MP4 等音訊與影片轉為逐字稿。重聽原聲、編輯時間碼，匯出 TXT、SRT 或 VTT，無需上傳檔案。',
    intro: '將訪談、會議錄音或教學影片轉成逐字稿。對照原聲校對文字、調整時間碼，再儲存文稿或字幕。',
    steps: [
      '**加入檔案。** 從裝置選取一個音訊或影片檔，或直接拖入工作區。',
      '**選擇語音語言。** 保留自動偵測或指定語言。若有多條音軌，請選擇要轉錄的一條。',
      '**開始轉錄。** 按下「開始轉錄」，瀏覽器會載入模型，逐段顯示辨識結果。',
      '**校對與儲存。** 在快速模式重聽原聲、複製全文或下載 TXT。切換至進階模式可編輯片段並匯出 SRT 或 VTT。',
    ],
    limitations: [
      '常見格式包括 MP3、WAV、FLAC、M4A、MP4、MOV、MKV 和 WebM。能否處理取決於音訊編碼及瀏覽器的解碼能力。',
      '首次轉錄會自動載入約 59 MiB 的模型與執行檔，之後優先使用瀏覽器快取，無須手動下載或安裝。',
      '處理速度與可轉錄的長度視裝置和瀏覽器而定。語言和語音清晰度會影響準確度，分享前請校對文字與字幕時間。',
    ],
    features: [
      '**音訊與影片轉錄。** 直接轉錄錄音或指定的影片音軌，不必先擷取音訊。',
      '**多語辨識。** 自動偵測主要語言，也能手動指定。',
      '**原聲回放。** 播放所選音軌，或在進階模式點選時間碼重聽片段。',
      '**編輯逐字稿。** 在進階模式修正文字、調整起訖時間、分割或合併相鄰片段。',
      '**匯出文稿與字幕。** 將全文存成 TXT，或在進階模式匯出 SRT、VTT 字幕。',
      '**本機 AI 處理。** 瀏覽器透過 whisper.cpp（WebAssembly）執行 Whisper Base 多語版，檔案留在裝置上。',
    ],
    faq: [
      {
        question: '如何將 MP3 轉成文字？',
        answer: '加入 MP3，確認語言後按「開始轉錄」。快速模式可複製全文或下載 TXT。人聲偏小時，可以先在進階模式開啟「增強低音量語音」，但這無法消除背景噪音。',
      },
      {
        question: '如何將 MP4 影片轉成逐字稿？',
        answer: '直接加入 MP4，若有多條音軌，選好音軌後開始轉錄。工具會辨識該音軌中的語音，無須先轉成 MP3。',
      },
      {
        question: '支援哪些語言？',
        answer: '「語音語言」提供中文、英語、日語、韓語、西班牙語、法語和德語等。自動偵測會判斷主要語言。逐字稿保留原語言，不會翻譯。',
      },
      {
        question: '如何製作 SRT 或 VTT 字幕？',
        answer: '在進階模式校對文字與時間碼，再從「匯出」選擇 SRT 或 VTT。字幕檔可另行載入播放器或剪輯軟體，不會嵌入影片。',
      },
      {
        question: '可以修改文字與字幕時間碼嗎？',
        answer: '可以。在進階模式點選時間碼重聽，再修改文字與起訖時間。快速模式的全文和下載內容會同步更新。',
      },
      {
        question: '為什麼首次轉錄要載入模型？',
        answer: '瀏覽器需要語音辨識模型才能在本機處理錄音。模型會自動下載，清除快取後可能需要重新載入。',
      },
      {
        question: '可以轉錄較長的錄音或影片嗎？',
        answer: '可以。工具會分段處理並顯示結果。較長的檔案耗時較久，也受可用資源限制。取消後仍可校對和儲存已完成的部分。',
      },
      {
        question: '會把音訊或影片上傳到伺服器嗎？',
        answer: '不會。瀏覽器從網路取得模型，檔案讀取、語音辨識及匯出都在本機完成。',
      },
    ],
  },
  ja: {
    title: '音声・動画の文字起こし – 無料の AI 音声認識と字幕作成 | Tool4Furry',
    h1: audioVideoToTextCopy.ja.title,
    description: 'MP3、WAV、MP4 をブラウザー内の AI で文字起こし。音声を聞きながら文章や時刻を編集し、TXT、SRT、VTT で保存できます。アップロードは不要です。',
    intro: 'インタビューや会議の録音、解説動画の音声を文字に起こします。原音を聞き直して表記やタイミングを整え、原稿や字幕として保存できます。',
    steps: [
      '**ファイルを追加。** 端末から音声または動画を 1 つ選ぶか、作業画面にドロップします。',
      '**言語を選択。** 自動検出を使うか、話している言語を指定します。音声トラックが複数あれば、対象を選びます。',
      '**文字起こしを開始。** 「文字起こしを開始」を押します。モデルの読み込み後、認識結果が順に表示されます。',
      '**確認して保存。** かんたんモードで音声を確認し、全文をコピーするか TXT を保存します。詳細モードでは区間を編集し、SRT や VTT に書き出せます。',
    ],
    limitations: [
      'MP3、WAV、FLAC、M4A、MP4、MOV、MKV、WebM などが対象です。音声コーデックとブラウザーのデコード機能によっては読み込めません。',
      '初回はモデルと実行用ファイル（約 59 MiB）を自動で読み込みます。次回からは利用可能なキャッシュを再利用します。手動でのダウンロードやインストールは不要です。',
      '処理速度や扱える長さは端末とブラウザーに、認識精度は言語や声の明瞭さに左右されます。共有前に文章と字幕の時刻をご確認ください。',
    ],
    features: [
      '**録音と動画の文字起こし。** 動画から音声を抽出する手間なく、選んだトラックを直接処理できます。',
      '**多言語認識。** 主な言語を自動で検出するほか、手動でも指定できます。',
      '**原音の再生。** 選択した音声を再生できます。詳細モードで時刻を押すとその区間を聞き直せます。',
      '**原稿の編集。** 詳細モードで文字や開始・終了時刻を直し、区間の分割や隣接区間の結合ができます。',
      '**テキストと字幕。** 全文は TXT、時刻付きの字幕は詳細モードで SRT または VTT として保存できます。',
      '**端末内の AI 処理。** ブラウザーで whisper.cpp（WebAssembly）を使って Whisper Base 多言語版を実行します。録音は端末に残ります。',
    ],
    faq: [
      {
        question: 'MP3 を文字に起こすには？',
        answer: 'MP3 を追加し、言語を確認して文字起こしを開始します。かんたんモードで全文のコピーや TXT の保存ができます。声が小さい場合は開始前に詳細モードの「小さな声を強調」をお試しください。雑音を取り除く機能はありません。',
      },
      {
        question: 'MP4 動画を文字に起こすには？',
        answer: 'MP4 を直接開き、必要に応じて音声トラックを選んで開始します。選んだ音声を認識するので MP3 への変換は不要です。',
      },
      {
        question: 'どの言語に対応していますか？',
        answer: '「音声の言語」では日本語、英語、中国語、韓国語、スペイン語、フランス語、ドイツ語などを選べます。自動検出では主な言語を判定します。翻訳せず、話された言語で書き起こします。',
      },
      {
        question: 'SRT や VTT の字幕を作るには？',
        answer: '詳細モードで文字と時刻を確認し、「書き出し」から形式を選びます。字幕はプレーヤーや編集ソフトで読み込む別ファイルで、動画に焼き込まれません。',
      },
      {
        question: '文章と字幕の時刻は変更できますか？',
        answer: 'はい。詳細モードで時刻を押して原音を聞き、文字や開始・終了時刻を修正できます。修正した文章はかんたんモードと保存内容にも反映されます。',
      },
      {
        question: '初回にモデルを読み込むのはなぜですか？',
        answer: '端末上で音声を認識するためです。ブラウザーが自動で取得し、キャッシュを消した場合は再度取得することがあります。',
      },
      {
        question: '長い録音や動画も処理できますか？',
        answer: 'はい。音声を区切って処理し、順次結果を表示します。長いほど時間がかかり、利用できるリソースにも左右されます。キャンセルしても完了部分は確認・保存できます。',
      },
      {
        question: '音声や動画はサーバーに送られますか？',
        answer: 'いいえ。モデルはネットワークから取得しますが、ファイルの読み込み、音声認識、書き出しはすべて端末内で行います。',
      },
    ],
  },
  ko: {
    title: '오디오 및 동영상 텍스트 변환 – 무료 AI 음성 인식 및 자막 만들기 | Tool4Furry',
    h1: audioVideoToTextCopy.ko.title,
    description: '브라우저에서 AI로 MP3, WAV, MP4 음성을 텍스트로 변환하세요. 파일 업로드 없이 원음을 확인하고 내용과 시간을 수정해 TXT, SRT, VTT로 저장할 수 있습니다.',
    intro: '인터뷰나 회의 녹음, 강의 동영상 속 말을 글로 옮겨 보세요. 원음을 다시 들으며 글과 시간을 다듬고 대본이나 자막으로 저장할 수 있습니다.',
    steps: [
      '**파일 추가.** 기기에서 오디오나 동영상 파일 하나를 선택하거나 작업 영역으로 끌어다 놓으세요.',
      '**언어 선택.** 자동 감지를 사용하거나 음성 언어를 지정하세요. 오디오 트랙이 여러 개라면 원하는 트랙을 고르세요.',
      '**받아쓰기 시작.** ‘받아쓰기 시작’을 누르면 브라우저가 모델을 불러온 뒤 인식한 내용을 차례로 보여 줍니다.',
      '**검토 및 저장.** 빠른 설정에서 원음을 듣고 전체 내용을 복사하거나 TXT로 저장하세요. 고급 모드에서는 구간을 편집하고 SRT나 VTT로 내보낼 수 있습니다.',
    ],
    limitations: [
      'MP3, WAV, FLAC, M4A, MP4, MOV, MKV, WebM 등을 지원합니다. 실제 호환성은 파일의 오디오 코덱과 브라우저의 디코딩 기능에 따라 달라집니다.',
      '처음에는 모델과 실행 파일 약 59 MiB를 자동으로 불러오고 이후에는 가능한 경우 브라우저 캐시를 사용합니다. 직접 다운로드하거나 설치할 필요가 없습니다.',
      '처리 속도와 가능한 녹음 길이는 기기와 브라우저에 따라 다릅니다. 언어와 음성의 선명도에 따라 정확도가 달라지므로 공유하기 전에 글과 자막 시간을 확인하세요.',
    ],
    features: [
      '**녹음 및 동영상 받아쓰기.** 녹음이나 동영상의 특정 트랙을 오디오 추출 없이 바로 받아씁니다.',
      '**다국어 음성 인식.** 주로 쓰인 언어를 자동으로 감지하거나 직접 선택할 수 있습니다.',
      '**원음 다시 듣기.** 선택한 트랙을 재생하거나 고급 모드에서 시간을 눌러 해당 구간을 다시 듣습니다.',
      '**텍스트 편집.** 고급 모드에서 글과 시작·종료 시간을 고치고 구간을 나누거나 이웃한 구간을 합칩니다.',
      '**텍스트 및 자막 저장.** 전체 내용을 TXT로 저장하거나 고급 모드에서 시간 정보가 있는 SRT, VTT로 내보냅니다.',
      '**기기 내 AI 처리.** 브라우저에서 whisper.cpp(WebAssembly)로 Whisper Base 다국어 모델을 실행합니다. 녹음은 기기에 남습니다.',
    ],
    faq: [
      {
        question: 'MP3를 텍스트로 변환하려면 어떻게 하나요?',
        answer: 'MP3를 추가하고 언어를 확인한 뒤 받아쓰기를 시작하세요. 빠른 설정에서 전체 복사나 TXT 다운로드가 가능합니다. 목소리가 작다면 시작 전에 고급 모드에서 ‘작은 목소리 키우기’를 켜 보세요. 배경 소음을 제거하는 기능은 없습니다.',
      },
      {
        question: 'MP4 동영상의 음성을 글로 옮기려면 어떻게 하나요?',
        answer: 'MP4를 바로 열고 필요한 경우 트랙을 선택한 뒤 시작하세요. 선택한 트랙의 음성을 인식하므로 MP3로 변환할 필요가 없습니다.',
      },
      {
        question: '어떤 언어를 지원하나요?',
        answer: '음성 언어 메뉴에서 한국어, 영어, 중국어, 일본어, 스페인어, 프랑스어, 독일어 등을 선택할 수 있습니다. 자동 감지는 주된 언어를 판별합니다. 번역 없이 원어로 받아씁니다.',
      },
      {
        question: 'SRT 또는 VTT 자막은 어떻게 만드나요?',
        answer: '고급 모드에서 글과 시간을 확인한 뒤 ‘내보내기’에서 형식을 고르세요. 자막은 플레이어나 편집기에서 여는 별도 파일이며 동영상에 삽입되지 않습니다.',
      },
      {
        question: '텍스트와 자막 시간을 수정할 수 있나요?',
        answer: '네. 고급 모드에서 시간을 눌러 원음을 듣고 글과 시작·종료 시간을 수정하세요. 수정한 글은 빠른 설정과 다운로드에도 반영됩니다.',
      },
      {
        question: '처음에 모델을 불러오는 이유는 무엇인가요?',
        answer: '기기에서 음성을 인식하려면 모델이 필요합니다. 브라우저가 자동으로 다운로드하며 캐시를 지우면 다시 받을 수 있습니다.',
      },
      {
        question: '긴 녹음이나 동영상도 가능한가요?',
        answer: '네. 구간별로 처리해 결과를 보여 줍니다. 긴 녹음은 시간이 더 걸리고 사용 가능한 자원의 영향을 받습니다. 취소해도 완료된 부분은 검토하고 저장할 수 있습니다.',
      },
      {
        question: '오디오나 동영상이 서버로 전송되나요?',
        answer: '아니요. 브라우저가 모델을 다운로드하며 파일 읽기, 음성 인식, 내보내기는 모두 기기에서 처리합니다.',
      },
    ],
  },
  es: {
    title: 'Audio y vídeo a texto – Transcripción y subtítulos gratis con IA | Tool4Furry',
    h1: audioVideoToTextCopy.es.title,
    description: 'Transcribe MP3, WAV y MP4 con IA en tu navegador. Corrige el texto y las marcas de tiempo y exporta en TXT, SRT o VTT sin subir tus archivos.',
    intro: 'Pasa a texto una entrevista, la grabación de una reunión o un videotutorial. Escucha el audio original y ajusta el texto y los tiempos antes de guardar la transcripción o los subtítulos.',
    steps: [
      '**Añade un archivo.** Elige un audio o vídeo de tu dispositivo o arrástralo al área de trabajo.',
      '**Elige el idioma.** Deja la detección automática o selecciona el idioma hablado. Si hay varias pistas de audio, elige una.',
      '**Inicia la transcripción.** Pulsa Transcribir. El navegador carga el modelo y muestra el texto a medida que reconoce la voz.',
      '**Revisa y guarda.** En modo Rápido puedes escuchar el audio, copiar el texto o descargar el TXT. Pasa al modo Avanzado para editar segmentos y exportar SRT o VTT.',
    ],
    limitations: [
      'Admite formatos como MP3, WAV, FLAC, M4A, MP4, MOV, MKV y WebM. La compatibilidad depende del códec de audio y de la capacidad del navegador para decodificarlo.',
      'La primera vez se cargan automáticamente unos 59 MiB de archivos del modelo y del motor. Después se reutiliza la caché del navegador si está disponible. No hace falta instalar ni descargar nada a mano.',
      'La velocidad y la duración que se puede procesar dependen del dispositivo y del navegador. El idioma y la claridad de la voz afectan a la precisión. Revisa el texto y los tiempos antes de compartirlos.',
    ],
    features: [
      '**Audio y vídeo.** Transcribe grabaciones o la pista que elijas de un vídeo sin extraer el audio previamente.',
      '**Varios idiomas.** Detecta el idioma principal o indícalo tú.',
      '**Audio original.** Reproduce la pista seleccionada o pulsa una marca de tiempo en modo Avanzado para volver a escuchar un pasaje.',
      '**Edición.** En modo Avanzado puedes corregir el texto, ajustar el inicio y el fin, dividir segmentos o unir segmentos consecutivos.',
      '**Texto y subtítulos.** Guarda el texto completo en TXT o exporta subtítulos con tiempos en SRT o VTT desde el modo Avanzado.',
      '**IA local.** Whisper Base multilingüe se ejecuta en tu navegador con whisper.cpp y WebAssembly. La grabación permanece en tu dispositivo.',
    ],
    faq: [
      {
        question: '¿Cómo convierto un MP3 en texto?',
        answer: 'Añade el MP3, comprueba el idioma y pulsa Transcribir. En modo Rápido puedes copiar el texto o descargar el TXT. Si se oye poco la voz, prueba a activar Realzar voces bajas en modo Avanzado antes de empezar. No elimina el ruido de fondo.',
      },
      {
        question: '¿Cómo transcribo un vídeo MP4?',
        answer: 'Abre el MP4 directamente, elige la pista si hay varias y pulsa Transcribir. Se reconoce la voz de esa pista sin convertir el vídeo a MP3.',
      },
      {
        question: '¿Qué idiomas se admiten?',
        answer: 'Puedes elegir español, inglés, chino, japonés, coreano, francés, alemán y otros idiomas. La detección automática identifica el principal. El texto conserva el idioma hablado, sin traducción.',
      },
      {
        question: '¿Cómo genero subtítulos SRT o VTT?',
        answer: 'En modo Avanzado, revisa el texto y los tiempos y elige SRT o VTT en Exportar. Obtendrás un archivo aparte para tu reproductor o editor. Los subtítulos no se incrustan en el vídeo.',
      },
      {
        question: '¿Puedo modificar el texto y las marcas de tiempo?',
        answer: 'Sí. En modo Avanzado, pulsa una marca para escuchar el pasaje y corrige el texto y las horas de inicio y fin. Los cambios se reflejan en el modo Rápido y en las descargas.',
      },
      {
        question: '¿Por qué se carga un modelo la primera vez?',
        answer: 'El navegador necesita el modelo para reconocer la voz en tu dispositivo. Lo descarga automáticamente y puede volver a hacerlo si borras la caché.',
      },
      {
        question: '¿Puedo transcribir audios o vídeos largos?',
        answer: 'Sí. El audio se procesa por partes y los resultados aparecen de forma progresiva. Una grabación larga lleva más tiempo y depende de los recursos disponibles. Si cancelas, puedes revisar y guardar lo ya transcrito.',
      },
      {
        question: '¿Se suben mis archivos a un servidor?',
        answer: 'No. El navegador descarga el modelo y se encarga de leer los archivos, reconocer la voz y exportar los resultados en tu dispositivo.',
      },
    ],
  },
  'pt-BR': {
    title: 'Áudio e vídeo em texto – Transcrição e legendas grátis com IA | Tool4Furry',
    h1: audioVideoToTextCopy['pt-BR'].title,
    description: 'Transcreva MP3, WAV e MP4 com IA no navegador. Edite o texto e as marcações de tempo e exporte em TXT, SRT ou VTT sem enviar arquivos.',
    intro: 'Transforme entrevistas, reuniões gravadas ou tutoriais em vídeo em texto. Ouça o áudio original e ajuste a transcrição e os tempos antes de salvar o texto ou as legendas.',
    steps: [
      '**Adicione um arquivo.** Escolha um áudio ou vídeo do dispositivo ou arraste o arquivo para a área de trabalho.',
      '**Escolha o idioma.** Use a detecção automática ou indique o idioma da fala. Se houver várias faixas de áudio, escolha a que deseja transcrever.',
      '**Inicie a transcrição.** Clique em Transcrever. O navegador carrega o modelo e exibe o texto à medida que reconhece a fala.',
      '**Revise e salve.** No modo Rápido, ouça o áudio, copie o texto ou baixe o TXT. No modo Avançado, edite os trechos e exporte em SRT ou VTT.',
    ],
    limitations: [
      'Os formatos incluem MP3, WAV, FLAC, M4A, MP4, MOV, MKV e WebM. A compatibilidade depende do codec de áudio e da capacidade do navegador de decodificá-lo.',
      'Na primeira vez, o navegador carrega automaticamente cerca de 59 MiB do modelo e dos arquivos de execução. Depois, usa o cache quando disponível. Não é preciso instalar ou baixar nada manualmente.',
      'A velocidade e a duração que pode ser processada dependem do dispositivo e do navegador. O idioma e a clareza da fala influenciam a precisão. Confira o texto e os tempos das legendas antes de compartilhar.',
    ],
    features: [
      '**Áudio e vídeo.** Transcreva uma gravação ou a faixa de um vídeo sem extrair o áudio antes.',
      '**Vários idiomas.** Detecte o idioma principal automaticamente ou escolha um na lista.',
      '**Áudio original.** Reproduza a faixa selecionada ou clique em uma marcação de tempo no modo Avançado para ouvir o trecho novamente.',
      '**Edição da transcrição.** No modo Avançado, corrija o texto, ajuste o início e o fim, divida trechos ou una trechos vizinhos.',
      '**Texto e legendas.** Salve a transcrição em TXT ou exporte legendas com marcações de tempo em SRT ou VTT no modo Avançado.',
      '**IA local.** O Whisper Base multilíngue roda no navegador com whisper.cpp e WebAssembly. Sua gravação fica no dispositivo.',
    ],
    faq: [
      {
        question: 'Como converter um MP3 em texto?',
        answer: 'Adicione o MP3, confirme o idioma e clique em Transcrever. No modo Rápido, copie o texto ou baixe o TXT. Se a voz estiver baixa, experimente ativar Realçar vozes baixas no modo Avançado antes de começar. Isso não remove o ruído de fundo.',
      },
      {
        question: 'Como transcrever um vídeo MP4?',
        answer: 'Abra o MP4, escolha a faixa de áudio se houver várias e clique em Transcrever. A ferramenta reconhece a fala dessa faixa sem precisar converter o vídeo em MP3.',
      },
      {
        question: 'Quais idiomas são aceitos?',
        answer: 'Você pode escolher português, inglês, chinês, japonês, coreano, espanhol, francês, alemão e outros. A detecção automática identifica o idioma principal. A transcrição preserva o idioma da fala, sem tradução.',
      },
      {
        question: 'Como gerar legendas em SRT ou VTT?',
        answer: 'Confira o texto e os tempos no modo Avançado. Em Exportar, escolha SRT ou VTT. Você recebe um arquivo separado para abrir no reprodutor ou editor, sem gravar as legendas na imagem do vídeo.',
      },
      {
        question: 'Posso editar o texto e as marcações de tempo?',
        answer: 'Sim. No modo Avançado, clique no tempo para ouvir o trecho e edite o texto, o início ou o fim. O texto atualizado também aparece no modo Rápido e nos arquivos baixados.',
      },
      {
        question: 'Por que o modelo é carregado na primeira vez?',
        answer: 'O navegador precisa do modelo para reconhecer a fala no dispositivo. O download é automático e pode se repetir se você limpar o cache.',
      },
      {
        question: 'Posso transcrever gravações ou vídeos longos?',
        answer: 'Sim. O navegador processa o áudio em partes e exibe os resultados aos poucos. Gravações longas levam mais tempo e dependem dos recursos disponíveis. Se cancelar, você ainda pode revisar e salvar os trechos concluídos.',
      },
      {
        question: 'Meus arquivos são enviados a um servidor?',
        answer: 'Não. O navegador baixa o modelo e faz a leitura, o reconhecimento de fala e a exportação no próprio dispositivo.',
      },
    ],
  },
  de: {
    title: 'Audio und Video in Text – Kostenlose KI-Transkription und Untertitel | Tool4Furry',
    h1: audioVideoToTextCopy.de.title,
    description: 'MP3, WAV und MP4 mit lokaler KI im Browser transkribieren. Text und Zeitstempel bearbeiten und als TXT, SRT oder VTT exportieren. Kein Upload nötig.',
    intro: 'Lass Interviews, aufgezeichnete Besprechungen oder Videotutorials transkribieren. Höre den Originalton ab und korrigiere Text und Zeitangaben, bevor du das Transkript oder die Untertitel speicherst.',
    steps: [
      '**Datei hinzufügen.** Wähle eine Audio- oder Videodatei auf deinem Gerät aus oder ziehe sie in den Arbeitsbereich.',
      '**Sprache wählen.** Nutze die automatische Erkennung oder gib die gesprochene Sprache an. Wähle bei mehreren Tonspuren die gewünschte aus.',
      '**Transkription starten.** Klicke auf „Transkribieren“. Der Browser lädt das Modell und zeigt den erkannten Text abschnittsweise an.',
      '**Prüfen und speichern.** Im Modus „Schnell“ kannst du den Ton anhören, den Text kopieren oder als TXT speichern. Unter „Erweitert“ bearbeitest du Abschnitte und exportierst SRT oder VTT.',
    ],
    limitations: [
      'Gängige Formate sind MP3, WAV, FLAC, M4A, MP4, MOV, MKV und WebM. Entscheidend ist, ob dein Browser den Audiocodec der Datei dekodieren kann.',
      'Beim ersten Mal lädt der Browser automatisch rund 59 MiB für Modell und Laufzeitumgebung. Danach nutzt er nach Möglichkeit den Cache. Du musst nichts von Hand herunterladen oder installieren.',
      'Gerät und Browser bestimmen das Tempo und die mögliche Aufnahmelänge. Die Genauigkeit hängt von der Sprache und der Verständlichkeit ab. Prüfe Text und Untertitelzeiten vor der Weitergabe.',
    ],
    features: [
      '**Audio und Video.** Transkribiere eine Aufnahme oder die gewünschte Tonspur eines Videos ohne vorherige Audioextraktion.',
      '**Mehrsprachige Erkennung.** Lass die Hauptsprache automatisch erkennen oder wähle sie selbst.',
      '**Originalton.** Spiele die gewählte Spur ab oder klicke unter „Erweitert“ auf einen Zeitstempel, um die Passage erneut zu hören.',
      '**Bearbeitung.** Korrigiere unter „Erweitert“ Text und Zeiten, teile Abschnitte oder verbinde benachbarte Segmente.',
      '**Text und Untertitel.** Speichere den Text als TXT oder exportiere unter „Erweitert“ Untertitel mit Zeitangaben als SRT oder VTT.',
      '**Lokale KI.** Die mehrsprachige Version von Whisper Base läuft mit whisper.cpp und WebAssembly im Browser. Die Aufnahme bleibt auf deinem Gerät.',
    ],
    faq: [
      {
        question: 'Wie wandle ich MP3 in Text um?',
        answer: 'Füge die MP3-Datei hinzu, prüfe die Sprache und klicke auf „Transkribieren“. Unter „Schnell“ kannst du den Text kopieren oder als TXT speichern. Bei leisen Aufnahmen kann „Leise Stimmen verstärken“ unter „Erweitert“ helfen. Aktiviere die Option vor dem Start. Sie entfernt keine Hintergrundgeräusche.',
      },
      {
        question: 'Wie transkribiere ich ein MP4-Video?',
        answer: 'Öffne die MP4-Datei direkt, wähle bei Bedarf die Tonspur und starte die Transkription. Die Sprache wird aus dieser Spur erkannt. Eine Umwandlung in MP3 entfällt.',
      },
      {
        question: 'Welche Sprachen werden unterstützt?',
        answer: 'Unter „Gesprochene Sprache“ findest du etwa Deutsch, Englisch, Chinesisch, Japanisch, Koreanisch, Spanisch und Französisch. Die Automatik erkennt die Hauptsprache. Der Text bleibt in der Originalsprache und wird nicht übersetzt.',
      },
      {
        question: 'Wie erstelle ich SRT- oder VTT-Untertitel?',
        answer: 'Prüfe unter „Erweitert“ den Text und die Zeiten. Wähle unter „Exportieren“ SRT oder VTT. Du erhältst eine separate Datei für deinen Player oder dein Schnittprogramm. Das Video bleibt unverändert.',
      },
      {
        question: 'Kann ich Text und Zeitstempel ändern?',
        answer: 'Ja. Klicke unter „Erweitert“ auf die Zeit, höre die Stelle ab und ändere Text, Beginn oder Ende. Der korrigierte Text erscheint auch unter „Schnell“ und in den Downloads.',
      },
      {
        question: 'Warum wird beim ersten Mal ein Modell geladen?',
        answer: 'Der Browser benötigt es zur Spracherkennung auf deinem Gerät. Er lädt es automatisch und bei geleertem Cache gegebenenfalls erneut.',
      },
      {
        question: 'Kann ich lange Aufnahmen oder Videos transkribieren?',
        answer: 'Ja. Der Browser verarbeitet den Ton in Abschnitten und zeigt die Ergebnisse laufend an. Längere Aufnahmen erfordern mehr Zeit und ausreichend Ressourcen. Nach einem Abbruch kannst du fertige Abschnitte prüfen und speichern.',
      },
      {
        question: 'Werden meine Dateien auf einen Server hochgeladen?',
        answer: 'Nein. Der Browser lädt die Modelldateien herunter. Das Lesen deiner Aufnahme, die Spracherkennung und der Export erfolgen auf deinem Gerät.',
      },
    ],
  },
  fr: {
    title: 'Audio et vidéo en texte – Transcription et sous-titres gratuits par IA | Tool4Furry',
    h1: audioVideoToTextCopy.fr.title,
    description: 'Transcrivez vos MP3, WAV et MP4 par IA dans votre navigateur. Corrigez le texte et les repères de temps, puis exportez en TXT, SRT ou VTT sans envoyer vos fichiers.',
    intro: 'Transcrivez un entretien, une réunion enregistrée ou un tutoriel vidéo. Réécoutez les passages utiles et ajustez le texte et la synchronisation avant d’enregistrer la transcription ou les sous-titres.',
    steps: [
      '**Ajoutez un fichier.** Choisissez un fichier audio ou vidéo sur votre appareil ou faites-le glisser dans l’espace de travail.',
      '**Choisissez la langue.** Gardez la détection automatique ou indiquez la langue parlée. Si plusieurs pistes sont disponibles, sélectionnez celle à transcrire.',
      '**Lancez la transcription.** Cliquez sur Transcrire. Le navigateur charge le modèle et affiche le texte au fil de la reconnaissance.',
      '**Relisez et enregistrez.** En mode Rapide, écoutez la piste, copiez le texte ou téléchargez le TXT. Passez en mode Avancé pour modifier les segments et exporter en SRT ou VTT.',
    ],
    limitations: [
      'Les formats courants incluent MP3, WAV, FLAC, M4A, MP4, MOV, MKV et WebM. La compatibilité dépend du codec audio et des capacités de décodage du navigateur.',
      'La première transcription charge automatiquement environ 59 Mio de fichiers pour le modèle et le moteur. Le navigateur réutilise ensuite son cache si possible. Aucune installation ni aucun téléchargement manuel à prévoir.',
      'L’appareil et le navigateur déterminent la vitesse et la durée que vous pouvez traiter. La précision varie selon la langue et la clarté des voix. Vérifiez le texte et les repères avant de partager.',
    ],
    features: [
      '**Audio et vidéo.** Transcrivez un enregistrement ou la piste audio d’une vidéo sans extraire le son au préalable.',
      '**Plusieurs langues.** Détectez la langue principale ou sélectionnez-la vous-même.',
      '**Écoute de l’original.** Écoutez la piste choisie ou cliquez sur un repère en mode Avancé pour réécouter un passage.',
      '**Correction du texte.** En mode Avancé, modifiez le texte, le début et la fin, scindez un segment ou fusionnez deux segments consécutifs.',
      '**Texte et sous-titres.** Enregistrez le texte en TXT ou exportez des sous-titres synchronisés en SRT ou VTT en mode Avancé.',
      '**IA locale.** Whisper Base multilingue fonctionne dans le navigateur avec whisper.cpp et WebAssembly. L’enregistrement reste sur votre appareil.',
    ],
    faq: [
      {
        question: 'Comment convertir un MP3 en texte ?',
        answer: 'Ajoutez le MP3, vérifiez la langue et cliquez sur Transcrire. En mode Rapide, copiez le texte ou téléchargez le TXT. Si la voix est faible, essayez d’activer « Amplifier les voix faibles » en mode Avancé avant de commencer. Cette option ne supprime pas le bruit de fond.',
      },
      {
        question: 'Comment transcrire une vidéo MP4 ?',
        answer: 'Ouvrez le MP4, choisissez la piste si nécessaire et lancez la transcription. La reconnaissance porte sur cette piste, sans conversion préalable en MP3.',
      },
      {
        question: 'Quelles langues sont prises en charge ?',
        answer: 'Le menu Langue parlée propose notamment le français, l’anglais, le chinois, le japonais, le coréen, l’espagnol et l’allemand. La détection automatique identifie la langue principale. Le texte conserve la langue d’origine, sans traduction.',
      },
      {
        question: 'Comment créer des sous-titres SRT ou VTT ?',
        answer: 'Vérifiez le texte et les repères en mode Avancé, puis choisissez SRT ou VTT dans Exporter. Le fichier est à ouvrir dans un lecteur ou un logiciel de montage. Les sous-titres ne sont pas incrustés dans la vidéo.',
      },
      {
        question: 'Puis-je modifier le texte et les repères temporels ?',
        answer: 'Oui. En mode Avancé, cliquez sur un repère pour réécouter le passage, puis corrigez le texte, le début ou la fin. Les corrections se retrouvent en mode Rapide et dans les fichiers téléchargés.',
      },
      {
        question: 'Pourquoi charger un modèle la première fois ?',
        answer: 'Le navigateur en a besoin pour reconnaître la parole sur votre appareil. Il le télécharge automatiquement et peut le télécharger à nouveau si le cache est vidé.',
      },
      {
        question: 'Puis-je transcrire un enregistrement ou une vidéo de longue durée ?',
        answer: 'Oui. Le traitement se fait par sections et les résultats s’affichent progressivement. Les longs fichiers demandent du temps et dépendent des ressources disponibles. En cas d’annulation, vous pouvez relire et enregistrer les sections terminées.',
      },
      {
        question: 'Mes fichiers sont-ils envoyés à un serveur ?',
        answer: 'Non. Le navigateur télécharge le modèle. La lecture de vos fichiers, la reconnaissance vocale et l’export se font sur votre appareil.',
      },
    ],
  },
  ru: {
    title: 'Аудио и видео в текст – Бесплатное распознавание речи и субтитры | Tool4Furry',
    h1: audioVideoToTextCopy.ru.title,
    description: 'Преобразуйте MP3, WAV и MP4 в текст с помощью ИИ в браузере. Исправляйте текст и метки времени, сохраняйте TXT, SRT или VTT без отправки файлов на сервер.',
    intro: 'Получите расшифровку интервью, записи встречи или видеоурока. Прослушайте оригинал и уточните текст и время реплик перед сохранением расшифровки или субтитров.',
    steps: [
      '**Добавьте файл.** Выберите аудио или видео на устройстве либо перетащите один файл в рабочую область.',
      '**Выберите язык.** Оставьте автоопределение или укажите язык речи. Если аудиодорожек несколько, выберите нужную.',
      '**Запустите распознавание.** Нажмите «Распознать». Браузер загрузит модель и начнёт выводить текст по мере обработки.',
      '**Проверьте и сохраните.** В быстром режиме прослушайте запись, скопируйте текст или скачайте TXT. В расширенном режиме можно править фрагменты и экспортировать SRT или VTT.',
    ],
    limitations: [
      'Поддерживаются MP3, WAV, FLAC, M4A, MP4, MOV, MKV, WebM и другие форматы. Совместимость зависит от аудиокодека и возможностей браузера.',
      'При первом запуске браузер автоматически загрузит модель и среду выполнения объёмом около 59 МиБ. Затем по возможности используется кеш. Вручную скачивать и устанавливать ничего не нужно.',
      'Скорость и допустимая длина записи зависят от устройства и браузера, а точность — от языка и разборчивости речи. Перед публикацией проверьте текст и время субтитров.',
    ],
    features: [
      '**Аудио и видео.** Распознавайте речь в записях и на выбранной дорожке видео без предварительного извлечения звука.',
      '**Разные языки.** Определяйте основной язык автоматически или выбирайте его вручную.',
      '**Прослушивание оригинала.** Воспроизведите дорожку или нажмите на метку времени в расширенном режиме, чтобы прослушать фрагмент.',
      '**Правка расшифровки.** В расширенном режиме можно менять текст, начало и конец реплик, делить фрагменты и объединять соседние.',
      '**Текст и субтитры.** Скачайте весь текст в TXT или сохраните субтитры с метками времени в SRT или VTT в расширенном режиме.',
      '**Локальный ИИ.** Многоязычная модель Whisper Base работает в браузере через whisper.cpp и WebAssembly. Запись остаётся на устройстве.',
    ],
    faq: [
      {
        question: 'Как преобразовать MP3 в текст?',
        answer: 'Добавьте MP3, проверьте язык и нажмите «Распознать». В быстром режиме скопируйте текст или скачайте TXT. Если голос слышен плохо, до запуска попробуйте включить «Усилить тихую речь» в расширенном режиме. Фоновый шум эта функция не удаляет.',
      },
      {
        question: 'Как получить текст из видео MP4?',
        answer: 'Откройте MP4, при необходимости выберите аудиодорожку и запустите распознавание. Речь берётся с этой дорожки без преобразования видео в MP3.',
      },
      {
        question: 'Какие языки поддерживаются?',
        answer: 'В списке есть русский, английский, китайский, японский, корейский, испанский, французский, немецкий и другие языки. Автоматически определяется основной язык. Текст остаётся на языке записи, без перевода.',
      },
      {
        question: 'Как создать субтитры SRT или VTT?',
        answer: 'В расширенном режиме проверьте текст и метки времени, затем выберите SRT или VTT в меню «Экспорт». Отдельный файл можно открыть в плеере или редакторе. В видеоряд субтитры не встраиваются.',
      },
      {
        question: 'Можно ли менять текст и время субтитров?',
        answer: 'Да. В расширенном режиме нажмите на метку, прослушайте фрагмент и поправьте текст или время начала и конца. Правки текста появятся и в быстром режиме, и в скачанных файлах.',
      },
      {
        question: 'Зачем при первом запуске загружается модель?',
        answer: 'Она нужна браузеру для распознавания речи на вашем устройстве. Загрузка происходит автоматически и может повториться после очистки кеша.',
      },
      {
        question: 'Можно ли распознать длинную запись или видео?',
        answer: 'Да. Звук обрабатывается частями, и текст появляется постепенно. Длинные записи требуют больше времени и зависят от доступных ресурсов. После отмены готовую часть можно проверить и сохранить.',
      },
      {
        question: 'Отправляются ли мои файлы на сервер?',
        answer: 'Нет. Браузер скачивает модель, а чтение записи, распознавание и экспорт выполняет на вашем устройстве.',
      },
    ],
  },
  it: {
    title: 'Da audio e video a testo – Trascrizione e sottotitoli gratis con IA | Tool4Furry',
    h1: audioVideoToTextCopy.it.title,
    description: 'Trascrivi MP3, WAV e MP4 con l’IA nel browser. Correggi il testo e i riferimenti temporali ed esporta in TXT, SRT o VTT senza caricare file su un server.',
    intro: 'Trascrivi un’intervista, la registrazione di una riunione o un video tutorial. Riascolta l’originale e regola testo e tempi prima di salvare la trascrizione o i sottotitoli.',
    steps: [
      '**Aggiungi un file.** Scegli un audio o un video dal dispositivo o trascinalo nell’area di lavoro.',
      '**Scegli la lingua.** Lascia attivo il rilevamento automatico o indica la lingua parlata. Se ci sono più tracce audio, seleziona quella da trascrivere.',
      '**Avvia la trascrizione.** Premi Trascrivi. Il browser carica il modello e mostra il testo man mano che riconosce le parole.',
      '**Controlla e salva.** In modalità Rapida, riascolta, copia il testo o scarica il TXT. Passa alla modalità Avanzata per modificare i segmenti ed esportare in SRT o VTT.',
    ],
    limitations: [
      'I formati comuni includono MP3, WAV, FLAC, M4A, MP4, MOV, MKV e WebM. La compatibilità dipende dal codec audio e dalle capacità di decodifica del browser.',
      'La prima volta il browser carica automaticamente circa 59 MiB per il modello e il motore di esecuzione. Poi riutilizza la cache quando disponibile. Non occorrono download manuali o installazioni.',
      'Velocità e durata gestibile dipendono dal dispositivo e dal browser. La precisione varia con la lingua e la chiarezza della voce. Controlla il testo e i tempi dei sottotitoli prima di condividerli.',
    ],
    features: [
      '**Audio e video.** Trascrivi una registrazione o la traccia audio di un video senza estrarla prima.',
      '**Più lingue.** Rileva la lingua principale in automatico o sceglila tu.',
      '**Audio originale.** Ascolta la traccia o premi un riferimento temporale in modalità Avanzata per riascoltare un passaggio.',
      '**Modifica del testo.** In modalità Avanzata puoi correggere le parole e i tempi di inizio e fine, dividere un segmento o unirne due consecutivi.',
      '**Testo e sottotitoli.** Salva tutto il testo in TXT oppure esporta sottotitoli sincronizzati in SRT o VTT in modalità Avanzata.',
      '**IA locale.** Whisper Base multilingue funziona nel browser con whisper.cpp e WebAssembly. La registrazione resta sul dispositivo.',
    ],
    faq: [
      {
        question: 'Come converto un MP3 in testo?',
        answer: 'Aggiungi l’MP3, controlla la lingua e premi Trascrivi. In modalità Rapida puoi copiare il testo o scaricare il TXT. Se il volume è basso, prova ad attivare «Amplifica le voci deboli» in modalità Avanzata prima di iniziare. Non elimina il rumore di fondo.',
      },
      {
        question: 'Come trascrivo un video MP4?',
        answer: 'Apri direttamente l’MP4, scegli la traccia se ce ne sono diverse e avvia la trascrizione. La voce viene riconosciuta dalla traccia scelta senza convertire il video in MP3.',
      },
      {
        question: 'Quali lingue sono supportate?',
        answer: 'Puoi scegliere italiano, inglese, cinese, giapponese, coreano, spagnolo, francese, tedesco e altre lingue. Il rilevamento automatico individua la lingua principale. La trascrizione conserva la lingua parlata, senza traduzione.',
      },
      {
        question: 'Come creo sottotitoli SRT o VTT?',
        answer: 'In modalità Avanzata verifica il testo e i tempi, poi scegli SRT o VTT dal menu Esporta. Ottieni un file separato per il lettore o l’editor. I sottotitoli non vengono impressi nel video.',
      },
      {
        question: 'Posso modificare testo e tempi dei sottotitoli?',
        answer: 'Sì. In modalità Avanzata premi un riferimento temporale per riascoltare il passaggio e regola testo, inizio e fine. Le correzioni al testo si riflettono anche nella modalità Rapida e nei file scaricati.',
      },
      {
        question: 'Perché la prima volta si carica un modello?',
        answer: 'Il browser ne ha bisogno per riconoscere la voce sul dispositivo. Lo scarica automaticamente e potrebbe scaricarlo di nuovo se svuoti la cache.',
      },
      {
        question: 'Posso trascrivere audio o video lunghi?',
        answer: 'Sì. L’audio viene elaborato a sezioni e il testo appare progressivamente. Le registrazioni lunghe richiedono più tempo e risorse. Se annulli, puoi comunque controllare e salvare le parti completate.',
      },
      {
        question: 'I miei file vengono inviati a un server?',
        answer: 'No. Il browser scarica il modello ed esegue la lettura del file, il riconoscimento vocale e l’esportazione sul tuo dispositivo.',
      },
    ],
  },
  nl: {
    title: 'Audio en video naar tekst – Gratis AI-transcriptie en ondertitels | Tool4Furry',
    h1: audioVideoToTextCopy.nl.title,
    description: 'Zet MP3, WAV en MP4 met lokale AI om in tekst. Bewerk de tekst en tijdcodes in je browser en exporteer als TXT, SRT of VTT zonder bestanden te uploaden.',
    intro: 'Schrijf een interview, opgenomen vergadering of instructievideo uit. Luister passages terug en verbeter de tekst en timing voordat je de transcriptie of ondertitels opslaat.',
    steps: [
      '**Voeg een bestand toe.** Kies een audio- of videobestand op je apparaat of sleep het naar het werkgebied.',
      '**Kies de taal.** Laat de gesproken taal automatisch herkennen of stel deze zelf in. Kies het juiste audiospoor als er meerdere zijn.',
      '**Start de transcriptie.** Klik op Transcriberen. De browser laadt het model en toont de tekst terwijl de spraak wordt herkend.',
      '**Controleer en bewaar.** In de modus Snel kun je terugluisteren en de tekst kopiëren of als TXT downloaden. Kies Geavanceerd om segmenten te bewerken en SRT of VTT te exporteren.',
    ],
    limitations: [
      'Gangbare formaten zijn MP3, WAV, FLAC, M4A, MP4, MOV, MKV en WebM. Of je bestand werkt, hangt af van de audiocodec en de ondersteuning in je browser.',
      'De eerste keer laadt de browser automatisch ongeveer 59 MiB aan model- en programmabestanden. Daarna gebruikt hij waar mogelijk de cache. Zelf downloaden of installeren is niet nodig.',
      'Je apparaat en browser bepalen de snelheid en de haalbare opnameduur. De nauwkeurigheid hangt af van de taal en verstaanbaarheid. Controleer tekst en timing voordat je ze deelt.',
    ],
    features: [
      '**Audio en video.** Transcribeer een opname of het gekozen audiospoor van een video zonder eerst de audio apart op te slaan.',
      '**Meerdere talen.** Laat de hoofdtaal automatisch herkennen of kies zelf een taal.',
      '**Origineel terugluisteren.** Speel het gekozen spoor af of klik in Geavanceerd op een tijdcode om een passage te beluisteren.',
      '**Transcriptie bewerken.** Pas in Geavanceerd tekst en begin- en eindtijden aan, splits segmenten of voeg opeenvolgende segmenten samen.',
      '**Tekst en ondertitels.** Bewaar het geheel als TXT of exporteer in Geavanceerd ondertitels met tijdcodes als SRT of VTT.',
      '**Lokale AI.** De meertalige versie van Whisper Base draait met whisper.cpp en WebAssembly in je browser. De opname blijft op je apparaat.',
    ],
    faq: [
      {
        question: 'Hoe zet ik een MP3 om in tekst?',
        answer: 'Voeg de MP3 toe, controleer de taal en klik op Transcriberen. In Snel kun je de tekst kopiëren of als TXT opslaan. Bij zacht gesproken tekst kun je vooraf in Geavanceerd ‘Zachte stemmen versterken’ inschakelen. Dit verwijdert geen achtergrondgeluid.',
      },
      {
        question: 'Hoe transcribeer ik een MP4-video?',
        answer: 'Open de MP4, kies zo nodig een audiospoor en klik op Transcriberen. De browser herkent de spraak op dat spoor zonder omzetting naar MP3.',
      },
      {
        question: 'Welke talen kan ik transcriberen?',
        answer: 'Je kunt onder meer Nederlands, Engels, Chinees, Japans, Koreaans, Spaans, Frans en Duits kiezen. Automatische herkenning bepaalt de hoofdtaal. De tekst blijft in de gesproken taal en wordt niet vertaald.',
      },
      {
        question: 'Hoe maak ik SRT- of VTT-ondertitels?',
        answer: 'Controleer in Geavanceerd de tekst en de timing en kies bij Exporteren voor SRT of VTT. Je krijgt een apart bestand voor je speler of editor. De ondertitels worden niet in het beeld gebrand.',
      },
      {
        question: 'Kan ik de tekst en tijdcodes aanpassen?',
        answer: 'Ja. Klik in Geavanceerd op een tijdcode om terug te luisteren en pas de tekst of de begin- en eindtijd aan. Je tekstwijzigingen verschijnen ook in Snel en in je downloads.',
      },
      {
        question: 'Waarom wordt de eerste keer een model geladen?',
        answer: 'Je browser heeft het model nodig om spraak op je apparaat te herkennen. Het wordt automatisch gedownload. Na het wissen van de cache kan dat opnieuw nodig zijn.',
      },
      {
        question: 'Kan ik lange opnamen of video’s transcriberen?',
        answer: 'Ja. De browser verwerkt de audio in delen en toont elk resultaat zodra het klaar is. Lange opnamen kosten meer tijd en vragen voldoende capaciteit. Na annulering kun je de voltooide delen nog controleren en opslaan.',
      },
      {
        question: 'Worden mijn bestanden naar een server gestuurd?',
        answer: 'Nee. Je browser downloadt het model en leest je opname, herkent de spraak en exporteert de tekst op je eigen apparaat.',
      },
    ],
  },
  pl: {
    title: 'Audio i wideo na tekst – Darmowa transkrypcja AI i napisy | Tool4Furry',
    h1: audioVideoToTextCopy.pl.title,
    description: 'Zamień mowę z MP3, WAV i MP4 na tekst dzięki AI w przeglądarce. Popraw tekst i znaczniki czasu, po czym zapisz TXT, SRT lub VTT bez wysyłania plików.',
    intro: 'Przygotuj transkrypcję wywiadu, nagrania ze spotkania lub filmu instruktażowego. Odsłuchaj oryginał i popraw tekst oraz czasy przed zapisaniem transkrypcji lub napisów.',
    steps: [
      '**Dodaj plik.** Wybierz jeden plik audio lub wideo na urządzeniu albo przeciągnij go do obszaru roboczego.',
      '**Wybierz język.** Pozostaw automatyczne wykrywanie lub wskaż język nagrania. Jeśli plik zawiera kilka ścieżek, wybierz właściwą.',
      '**Rozpocznij transkrypcję.** Kliknij „Transkrybuj”. Przeglądarka wczyta model i zacznie wyświetlać rozpoznany tekst.',
      '**Sprawdź i zapisz.** W trybie szybkim odsłuchaj nagranie, skopiuj tekst lub pobierz TXT. Tryb zaawansowany pozwala edytować fragmenty i eksportować SRT lub VTT.',
    ],
    limitations: [
      'Obsługiwane formaty to m.in. MP3, WAV, FLAC, M4A, MP4, MOV, MKV i WebM. Zgodność zależy od kodeka audio i możliwości dekodowania w przeglądarce.',
      'Za pierwszym razem przeglądarka automatycznie pobiera około 59 MiB plików modelu i środowiska wykonawczego. Później korzysta z pamięci podręcznej, jeśli to możliwe. Ręczne pobieranie i instalacja są zbędne.',
      'Szybkość i możliwa długość nagrania zależą od urządzenia i przeglądarki. Na dokładność wpływają język i wyrazistość mowy. Przed udostępnieniem sprawdź tekst i czasy napisów.',
    ],
    features: [
      '**Nagrania i filmy.** Transkrybuj nagranie lub wybraną ścieżkę filmu bez wcześniejszego wyodrębniania dźwięku.',
      '**Wiele języków.** Skorzystaj z wykrywania głównego języka lub wybierz go ręcznie.',
      '**Odsłuch oryginału.** Odtwórz wybraną ścieżkę lub kliknij znacznik czasu w trybie zaawansowanym, by odsłuchać fragment.',
      '**Edycja transkrypcji.** W trybie zaawansowanym poprawiaj tekst, zmieniaj początek i koniec, dziel fragmenty lub łącz sąsiednie.',
      '**Tekst i napisy.** Zapisz cały tekst w TXT lub wyeksportuj napisy ze znacznikami czasu w SRT albo VTT w trybie zaawansowanym.',
      '**Lokalna AI.** Wielojęzyczny Whisper Base działa w przeglądarce dzięki whisper.cpp i WebAssembly. Nagranie pozostaje na urządzeniu.',
    ],
    faq: [
      {
        question: 'Jak zamienić MP3 na tekst?',
        answer: 'Dodaj MP3, sprawdź język i kliknij „Transkrybuj”. W trybie szybkim skopiuj tekst lub pobierz TXT. Przy cichym głosie przed rozpoczęciem wypróbuj opcję „Wzmocnij cichą mowę” w trybie zaawansowanym. Nie usuwa ona szumu tła.',
      },
      {
        question: 'Jak uzyskać tekst z filmu MP4?',
        answer: 'Otwórz MP4, wybierz ścieżkę, jeśli jest ich kilka, i rozpocznij transkrypcję. Narzędzie rozpozna mowę z tej ścieżki bez konwersji do MP3.',
      },
      {
        question: 'Jakie języki są obsługiwane?',
        answer: 'Możesz wybrać m.in. polski, angielski, chiński, japoński, koreański, hiszpański, francuski i niemiecki. Automatyczne wykrywanie ustala język główny. Transkrypcja zachowuje język nagrania bez tłumaczenia.',
      },
      {
        question: 'Jak utworzyć napisy SRT lub VTT?',
        answer: 'W trybie zaawansowanym sprawdź tekst i czasy, a następnie wybierz SRT lub VTT w menu „Eksportuj”. Osobny plik otworzysz w odtwarzaczu lub edytorze. Napisy nie zostaną wtopione w obraz.',
      },
      {
        question: 'Czy mogę poprawić tekst i znaczniki czasu?',
        answer: 'Tak. W trybie zaawansowanym kliknij czas, odsłuchaj fragment i skoryguj tekst oraz początek lub koniec. Zmiany tekstu pojawią się także w trybie szybkim i w pobieranych plikach.',
      },
      {
        question: 'Dlaczego przy pierwszym użyciu ładuje się model?',
        answer: 'Przeglądarka potrzebuje go, by rozpoznawać mowę na urządzeniu. Pobiera go automatycznie i może zrobić to ponownie po wyczyszczeniu pamięci podręcznej.',
      },
      {
        question: 'Czy mogę transkrybować długie nagrania i filmy?',
        answer: 'Tak. Dźwięk jest przetwarzany w częściach, a wyniki pojawiają się stopniowo. Długie nagrania wymagają czasu i dostępnych zasobów. Po anulowaniu możesz sprawdzić i zapisać ukończone części.',
      },
      {
        question: 'Czy moje pliki trafią na serwer?',
        answer: 'Nie. Przeglądarka pobiera model, a odczyt nagrania, rozpoznawanie mowy i eksport odbywają się na urządzeniu.',
      },
    ],
  },
  tr: {
    title: 'Ses ve videoyu metne dönüştürme – Ücretsiz yapay zekâ ile altyazı | Tool4Furry',
    h1: audioVideoToTextCopy.tr.title,
    description: 'MP3, WAV ve MP4 dosyalarını tarayıcıda yapay zekâyla yazıya dökün. Metni ve zamanları düzenleyip TXT, SRT veya VTT olarak indirin. Dosya yüklemeniz gerekmez.',
    intro: 'Röportajları, toplantı kayıtlarını ve eğitim videolarını yazıya dökün. Metni veya altyazıları kaydetmeden önce özgün sesi dinleyip metni ve zamanlamayı düzeltin.',
    steps: [
      '**Dosya ekleyin.** Cihazınızdan bir ses veya video dosyası seçin ya da çalışma alanına sürükleyin.',
      '**Dili seçin.** Otomatik algılamayı açık bırakın veya konuşma dilini seçin. Birden çok ses parçası varsa istediğinizi belirleyin.',
      '**Yazıya dökün.** Yazıya dök düğmesine basın. Tarayıcı modeli yükler ve konuşmayı tanıdıkça metni gösterir.',
      '**Kontrol edip kaydedin.** Hızlı modda sesi dinleyin, metni kopyalayın veya TXT indirin. Bölümleri düzenlemek ve SRT ya da VTT almak için Gelişmiş moda geçin.',
    ],
    limitations: [
      'MP3, WAV, FLAC, M4A, MP4, MOV, MKV ve WebM gibi biçimler desteklenir. Uyumluluk ses kodeğine ve tarayıcının bu sesi çözebilmesine bağlıdır.',
      'İlk kullanımda tarayıcı yaklaşık 59 MiB boyutundaki model ve çalışma dosyalarını otomatik yükler. Sonrasında mümkünse önbelleği kullanır. Elle indirme veya kurulum gerekmez.',
      'Hız ve işlenebilen kayıt süresi cihaza ve tarayıcıya göre değişir. Dil ve konuşmanın netliği doğruluğu etkiler. Paylaşmadan önce metni ve altyazı zamanlarını kontrol edin.',
    ],
    features: [
      '**Ses ve video.** Kaydı veya videoda seçtiğiniz ses parçasını önceden ayıklamadan yazıya dökün.',
      '**Birden çok dil.** En çok konuşulan dili otomatik algılayın veya listeden seçin.',
      '**Özgün sesi dinleme.** Seçili parçayı çalın veya Gelişmiş modda zaman damgasına basıp ilgili bölümü tekrar dinleyin.',
      '**Metin düzenleme.** Gelişmiş modda metni, başlangıcı ve bitişi düzeltin, bölümleri ayırın veya komşu bölümleri birleştirin.',
      '**Metin ve altyazılar.** Tüm metni TXT olarak kaydedin veya Gelişmiş modda zaman kodlu SRT ya da VTT altyazıları alın.',
      '**Cihazda yapay zekâ.** Çok dilli Whisper Base, whisper.cpp ve WebAssembly ile tarayıcınızda çalışır. Kayıt cihazınızda kalır.',
    ],
    faq: [
      {
        question: 'MP3 dosyasını nasıl yazıya dökerim?',
        answer: 'MP3 dosyasını ekleyin, dili kontrol edip Yazıya dök düğmesine basın. Hızlı modda metni kopyalayabilir veya TXT indirebilirsiniz. Ses kısıksa başlamadan önce Gelişmiş modda Kısık sesleri güçlendir seçeneğini deneyin. Bu seçenek arka plan gürültüsünü gidermez.',
      },
      {
        question: 'MP4 videosunu nasıl metne dönüştürürüm?',
        answer: 'MP4 dosyasını doğrudan açın, gerekirse ses parçasını seçip işlemi başlatın. Seçilen parçadaki konuşma tanınır. MP3’e dönüştürmeniz gerekmez.',
      },
      {
        question: 'Hangi diller destekleniyor?',
        answer: 'Türkçe, İngilizce, Çince, Japonca, Korece, İspanyolca, Fransızca, Almanca ve başka diller seçilebilir. Otomatik algılama en çok konuşulan dili belirler. Metin çeviri yapılmadan konuşulan dilde kalır.',
      },
      {
        question: 'SRT veya VTT altyazılarını nasıl oluştururum?',
        answer: 'Gelişmiş modda metni ve zamanları kontrol edin, Dışa aktar menüsünden SRT veya VTT seçin. Oynatıcıda veya düzenleyicide açabileceğiniz ayrı bir dosya alırsınız. Altyazılar görüntüye gömülmez.',
      },
      {
        question: 'Metni ve altyazı zamanlarını değiştirebilir miyim?',
        answer: 'Evet. Gelişmiş modda zaman damgasına basarak bölümü dinleyin, metni ve başlangıç ile bitiş zamanlarını düzenleyin. Değişiklikler Hızlı moddaki metne ve indirdiğiniz dosyalara da yansır.',
      },
      {
        question: 'İlk kullanımda model neden yükleniyor?',
        answer: 'Tarayıcının cihazınızda konuşmayı tanıması için modele ihtiyacı vardır. Model otomatik indirilir. Önbelleği temizlerseniz yeniden indirilmesi gerekebilir.',
      },
      {
        question: 'Uzun kayıtları veya videoları yazıya dökebilir miyim?',
        answer: 'Evet. Ses bölüm bölüm işlenir ve sonuçlar sırayla görünür. Uzun kayıtlar daha fazla zaman ve yeterli kaynak gerektirir. İptal ederseniz tamamlanan bölümleri inceleyip kaydedebilirsiniz.',
      },
      {
        question: 'Dosyalarım sunucuya yükleniyor mu?',
        answer: 'Hayır. Tarayıcı modeli indirir. Dosyanın okunması, konuşmanın tanınması ve dışa aktarma işlemleri cihazınızda gerçekleşir.',
      },
    ],
  },
  id: {
    title: 'Audio dan video ke teks – Transkripsi dan takarir AI gratis | Tool4Furry',
    h1: audioVideoToTextCopy.id.title,
    description: 'Ubah MP3, WAV, dan MP4 menjadi teks dengan AI lokal di peramban. Sunting teks dan penanda waktu, lalu ekspor ke TXT, SRT, atau VTT tanpa mengunggah berkas.',
    intro: 'Buat transkrip wawancara, rekaman rapat, atau video tutorial. Dengarkan kembali ucapan aslinya dan perbaiki teks serta waktunya sebelum menyimpan transkrip atau takarir.',
    steps: [
      '**Tambahkan berkas.** Pilih satu berkas audio atau video dari perangkat atau seret ke ruang kerja.',
      '**Pilih bahasa.** Gunakan deteksi otomatis atau tentukan bahasa yang diucapkan. Jika ada beberapa trek audio, pilih salah satu.',
      '**Mulai transkripsi.** Klik Transkripsikan. Peramban memuat model dan menampilkan teks saat ucapan dikenali.',
      '**Periksa dan simpan.** Dalam mode Cepat, dengarkan rekaman, salin teks, atau unduh TXT. Gunakan mode Lanjutan untuk menyunting segmen dan mengekspor SRT atau VTT.',
    ],
    limitations: [
      'Format umum mencakup MP3, WAV, FLAC, M4A, MP4, MOV, MKV, dan WebM. Kompatibilitas bergantung pada kodek audio dan kemampuan peramban untuk mendekodenya.',
      'Saat pertama digunakan, peramban otomatis memuat sekitar 59 MiB berkas model dan program. Selanjutnya, peramban memakai cache jika tersedia. Tidak perlu mengunduh atau memasang apa pun secara manual.',
      'Kecepatan dan panjang rekaman yang bisa diproses bergantung pada perangkat dan peramban. Bahasa dan kejelasan ucapan memengaruhi akurasi. Periksa teks dan waktu takarir sebelum membagikannya.',
    ],
    features: [
      '**Audio dan video.** Transkripsikan rekaman atau trek pilihan dari video tanpa mengekstrak audio terlebih dahulu.',
      '**Beragam bahasa.** Deteksi bahasa utama secara otomatis atau pilih sendiri.',
      '**Pemutaran audio asli.** Putar trek pilihan atau klik penanda waktu dalam mode Lanjutan untuk mendengarkan kembali bagian tertentu.',
      '**Penyuntingan transkrip.** Dalam mode Lanjutan, perbaiki teks, sesuaikan waktu awal dan akhir, pisahkan segmen, atau gabungkan dua segmen berurutan.',
      '**Teks dan takarir.** Simpan seluruh teks sebagai TXT atau ekspor takarir berpenanda waktu sebagai SRT atau VTT dalam mode Lanjutan.',
      '**AI lokal.** Whisper Base multibahasa berjalan di peramban dengan whisper.cpp dan WebAssembly. Rekaman tetap berada di perangkat Anda.',
    ],
    faq: [
      {
        question: 'Bagaimana cara mengubah MP3 menjadi teks?',
        answer: 'Tambahkan MP3, periksa bahasa, lalu klik Transkripsikan. Dalam mode Cepat, salin teks atau unduh TXT. Untuk rekaman bersuara pelan, coba aktifkan Perkuat suara pelan di mode Lanjutan sebelum memulai. Fitur ini tidak menghilangkan derau latar.',
      },
      {
        question: 'Bagaimana cara mentranskripsikan video MP4?',
        answer: 'Buka MP4 secara langsung, pilih trek jika ada beberapa, lalu mulai transkripsi. Ucapan dikenali dari trek tersebut tanpa mengubah video menjadi MP3.',
      },
      {
        question: 'Bahasa apa saja yang didukung?',
        answer: 'Tersedia bahasa Indonesia, Inggris, Mandarin, Jepang, Korea, Spanyol, Prancis, Jerman, dan lainnya. Deteksi otomatis mengenali bahasa utama. Teks tetap dalam bahasa yang diucapkan tanpa diterjemahkan.',
      },
      {
        question: 'Bagaimana cara membuat takarir SRT atau VTT?',
        answer: 'Di mode Lanjutan, periksa teks dan waktunya, lalu pilih SRT atau VTT dari menu Ekspor. Berkas terpisah ini bisa dibuka di pemutar atau penyunting video. Takarir tidak ditempelkan pada gambar video.',
      },
      {
        question: 'Bisakah saya mengubah teks dan penanda waktu?',
        answer: 'Bisa. Di mode Lanjutan, klik waktu untuk mendengarkan kembali segmen, lalu ubah teks atau waktu awal dan akhir. Perubahan teks juga muncul di mode Cepat dan berkas unduhan.',
      },
      {
        question: 'Mengapa model perlu dimuat saat pertama kali digunakan?',
        answer: 'Peramban membutuhkan model untuk mengenali ucapan di perangkat. Model diunduh otomatis dan mungkin perlu diunduh lagi jika cache dibersihkan.',
      },
      {
        question: 'Bisakah saya mentranskripsikan audio atau video panjang?',
        answer: 'Bisa. Audio diproses per bagian dan hasilnya muncul bertahap. Rekaman panjang membutuhkan lebih banyak waktu dan sumber daya yang memadai. Jika dibatalkan, bagian yang sudah selesai tetap bisa diperiksa dan disimpan.',
      },
      {
        question: 'Apakah berkas saya diunggah ke server?',
        answer: 'Tidak. Peramban mengunduh model, sedangkan pembacaan berkas, pengenalan ucapan, dan ekspor berlangsung di perangkat Anda.',
      },
    ],
  },
} satisfies Record<keyof typeof audioVideoToTextCopy, ToolPageContent>;
