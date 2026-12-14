import type { ToolPageContent } from '../tool-content';
import { videoToAudioCopy } from './video-to-audio-copy';

export const videoToAudioContent = {
  en: {
    title: 'Video to Audio – Extract MP3, WAV & Original Audio | Tool4Furry',
    h1: videoToAudioCopy.en.title,
    description: 'Extract audio from MP4, MOV, MKV and WebM videos. Preserve original audio tracks or convert to MP3, WAV, FLAC, M4A and OGG. Trim and batch export locally.',
    intro: 'Extract the sound you need from a video. Keep the original audio track or convert it to a format like MP3 or WAV. Choose a track, select a clip or download several files at once. Everything runs locally in your browser.',
    steps: [
      '**Add videos.** Choose one or more video files from your device or drag them into the workspace.',
      '**Set the output.** Choose Original or the audio format you want. Switch to Advanced mode to adjust the encoding settings.',
      '**Choose the audio.** Switch tracks or preview the audio. If you chose a conversion format, you can also select a clip.',
      '**Extract and download.** Start extraction, then save a single audio file or download multiple results together as a ZIP file.',
    ],
    limitations: [
      'The tool reads common video containers including MP4, MOV, MKV and WebM. The audio tracks and codecs you can use depend on your browser and the file itself.',
      'Original copies compatible audio without re-encoding it. To extract a clip or change the sample rate or channel count, choose a conversion format.',
      'Each video can be up to 2 GiB. What you can process depends on your device, browser and output format. Supported browsers can save large audio files directly to disk.',
    ],
    features: [
      '**Original audio extraction.** Copy the original audio track from a video without re-encoding it.',
      '**Audio conversion.** Export MP3, WAV, FLAC, M4A or OGG files for everyday listening, editing or use in other projects.',
      '**Track selection.** Choose the language, dub or other audio track you want from a video with multiple tracks.',
      '**Clip selection and preview.** Select a time range on the waveform and listen to it before exporting the clip.',
      '**Batch processing.** Add multiple videos at once. Each file is processed separately, and you can download each result on its own.',
      '**Local processing.** Extract, convert and export audio in your browser without uploading your videos.',
    ],
    faq: [
      {
        question: 'How do I convert an MP4 video to MP3?',
        answer: 'Add your MP4 video, choose MP3 as the output format, then select Extract audio and download the file. Quick mode offers quality presets. In Advanced mode, you can adjust the bitrate, sample rate and channel count.',
      },
      {
        question: 'How do I extract audio from a video without losing quality?',
        answer: 'Choose Original. If the audio codec is compatible with the output container, the tool copies the encoded audio directly. This avoids any additional quality loss from re-encoding. The output container, metadata and timestamps may differ from the source.',
      },
      {
        question: 'Should I choose MP3, WAV or FLAC?',
        answer: 'MP3 files are small and widely supported, which makes them convenient for listening and sharing. WAV works well for editing and further processing. FLAC uses lossless compression to store audio for future use. If you just want to keep the audio already in the video, try Original first.',
      },
      {
        question: 'Can I extract just part of the audio?',
        answer: 'Yes. Choose a conversion format, then open Preview & trim in Quick or Advanced mode. Select the time range you want and export the clip. Original only extracts the full track.',
      },
      {
        question: 'Can I choose a specific audio track from a video?',
        answer: 'Yes. If the video has multiple readable tracks, you can choose the language, dub or other track you want. You can preview it if your browser can decode it.',
      },
      {
        question: 'Why can I extract audio even when the video won’t play?',
        answer: 'The video and audio tracks can use different codecs. Even if your browser cannot decode the picture, you can still extract sound if the tool can read and process the selected audio track.',
      },
      {
        question: 'Can I extract audio from several videos at once?',
        answer: 'Yes. Add several videos, choose an output format and start extraction. You can download the audio files individually or, if their combined size allows, together in a ZIP file.',
      },
      {
        question: 'Are my videos uploaded to a server?',
        answer: 'No. Your browser reads the video, extracts and previews the audio, converts it and exports the files locally. Your videos stay on your device.',
      },
    ],
  },
  zh: {
    title: '视频提取音频 - 在线视频转 MP3、WAV | Tool4Furry',
    h1: videoToAudioCopy.zh.title,
    description: '免费从 MP4、MOV、MKV、WebM 等视频中提取音频，支持保留原始音轨、转换 MP3、WAV、FLAC、M4A 和 OGG，以及片段提取和批量下载。无需上传文件。',
    intro: '从视频中提取你需要的声音。保留原始音轨，或转换为 MP3、WAV 等常用音频格式，支持片段提取、多音轨选择和批量下载。所有处理均在浏览器本地完成。',
    headings: { steps: '使用方法', limitations: '支持范围与说明' },
    steps: [
      '**添加视频：** 选择或拖入一个或多个本地视频文件。',
      '**设置输出：** 选择原始音轨或所需的音频格式。使用高级模式可以进一步调整编码参数。',
      '**选择音频：** 根据需要切换音轨、试听声音，或在转换模式下指定提取片段。',
      '**提取并下载：** 开始处理，保存单个音频文件，或将多个结果打包下载。',
    ],
    limitations: [
      '支持 MP4、MOV、MKV、WebM 等常见视频容器。具体可处理的音轨和编码格式取决于浏览器及媒体文件本身。',
      '原始音轨模式保留兼容的音频编码数据，不重新编码。指定片段、调整采样率或声道时，需要使用转换模式。',
      '支持最大 2 GiB 的单个视频文件。实际处理能力受设备、浏览器及输出格式影响，较大的音频文件可在支持的浏览器中直接保存。',
    ],
    features: [
      '**原始音轨提取。** 无需重新编码，快速保留视频中的原始音频。',
      '**多格式转换。** 支持 MP3、WAV、FLAC、M4A 和 OGG，适用于日常播放、音频剪辑及素材制作。',
      '**多音轨选择。** 从包含不同语言、配音或其他声音轨道的视频中选择需要的音频。',
      '**片段提取与试听。** 通过音频波形选择需要的时间范围，试听后导出指定片段。',
      '**批量处理。** 一次添加多个视频，独立处理并下载各个音频结果。',
      '**本地处理。** 无需上传视频，音频提取、转换及导出均在浏览器中完成。',
    ],
    faq: [
      {
        question: '如何将 MP4 视频转换为 MP3？',
        answer: '添加 MP4 视频，将输出格式选择为 MP3，然后开始提取并下载音频。快速模式提供常用音质预设，高级模式还可以调整码率、采样率和声道等参数。',
      },
      {
        question: '如何从视频中无损提取音频？',
        answer: '选择原始音轨模式。如果源音频编码与目标封装格式兼容，工具会直接复制音频数据，无需重新编码，也不会引入额外的编码损失。输出文件的封装格式、元数据及时间信息可能与原文件不同。',
      },
      {
        question: '应该选择 MP3、WAV 还是 FLAC？',
        answer: 'MP3 文件较小、兼容性好，适合日常播放和分享；WAV 适合音频编辑及后续处理；FLAC 使用无损压缩，适合保存音频素材。如果只想保留视频中已有的音频，优先选择原始音轨模式。',
      },
      {
        question: '可以只提取视频中的一段音频吗？',
        answer: '可以。选择转换格式后，在快速或高级模式下打开“试听与选段”，选择需要的时间范围并导出指定片段。原始音轨模式仅支持完整音轨提取。',
      },
      {
        question: '可以从包含多条音轨的视频中提取指定音轨吗？',
        answer: '可以。如果视频包含多个可读取的音轨，你可以选择需要的语言、配音或其他声音轨道，并在浏览器支持解码时进行试听。',
      },
      {
        question: '为什么视频无法播放，但仍然可以提取音频？',
        answer: '视频画面和音频轨道使用的编码可能不同。只要工具能够读取并处理所需的音频轨道，即使浏览器无法解码视频画面，仍有可能成功提取音频。',
      },
      {
        question: '可以批量提取多个视频的音频吗？',
        answer: '可以。一次添加多个视频，设置输出格式后批量处理。完成的音频可以单独下载，也可以在文件大小允许时打包为 ZIP。',
      },
      {
        question: '我的视频文件会上传到服务器吗？',
        answer: '不会。视频读取、音轨提取、试听、转换和音频导出均在当前浏览器中完成，无需将原始视频上传到服务器。',
      },
    ],
  },
  'zh-Hant': {
    title: '影片擷取音訊 – 線上將影片轉為 MP3、WAV | Tool4Furry',
    h1: videoToAudioCopy['zh-Hant'].title,
    description: '免費從 MP4、MOV、MKV、WebM 影片擷取音訊。保留原始音軌或轉為 MP3、WAV、FLAC、M4A 和 OGG，支援擷取片段及批次下載，無須上傳影片。',
    intro: '從影片中擷取你需要的聲音。保留原始音軌，或轉為 MP3、WAV 等常用音訊格式。你可以切換音軌、擷取片段及批次下載，所有處理都在瀏覽器本機完成。',
    steps: [
      '**新增影片。** 選擇一個或多個本機影片檔，或將檔案拖放到工作區。',
      '**設定輸出。** 選擇原始音軌或所需的音訊格式。進階模式還能調整編碼設定。',
      '**選擇音訊。** 視需要切換音軌、試聽聲音，或在轉換時指定片段。',
      '**擷取並下載。** 開始處理後，儲存單一音訊檔，或將多個結果打包下載。',
    ],
    limitations: [
      '支援 MP4、MOV、MKV、WebM 等常見影片容器。實際可處理的音軌及編碼格式取決於瀏覽器和影片本身。',
      '原始音軌模式直接複製相容的音訊資料，無須重新編碼。如要擷取片段、調整取樣率或聲道，請選擇轉換格式。',
      '每個影片檔最大 2 GiB。實際處理能力受裝置、瀏覽器和輸出格式影響。支援直接儲存的瀏覽器可將大型音訊檔直接寫入磁碟。',
    ],
    features: [
      '**擷取原始音軌。** 直接保留影片中的原始音訊，無須重新編碼。',
      '**多種轉換格式。** 匯出 MP3、WAV、FLAC、M4A 或 OGG，供日常播放、音訊剪輯及素材製作使用。',
      '**選擇音軌。** 從多音軌影片中選擇需要的語言、配音或其他聲音。',
      '**選取片段與試聽。** 在波形上選取時間範圍，試聽後再匯出片段。',
      '**批次處理。** 一次加入多部影片，各自處理並下載結果。',
      '**本機處理。** 擷取、轉換及匯出都在瀏覽器中完成，無須上傳影片。',
    ],
    faq: [
      {
        question: '如何將 MP4 影片轉成 MP3？',
        answer: '新增 MP4 影片，選擇 MP3 作為輸出格式，再按「擷取音訊」並下載。快速模式提供常用音質預設，進階模式可調整位元率、取樣率和聲道。',
      },
      {
        question: '如何從影片中無損擷取音訊？',
        answer: '選擇「原始音軌」。只要音訊編碼與輸出容器相容，工具就會直接複製音訊，不會因重新編碼而損失音質。輸出檔的容器、詮釋資料及時間戳記可能與原檔不同。',
      },
      {
        question: '該選 MP3、WAV 還是 FLAC？',
        answer: 'MP3 體積小、相容性好，適合播放與分享。WAV 適合剪輯和後續處理。FLAC 採用無損壓縮，適合保存素材。若只想保留影片中已有的音訊，請優先選擇原始音軌。',
      },
      {
        question: '可以只擷取一小段音訊嗎？',
        answer: '可以。選擇轉換格式後，在快速或進階模式開啟「試聽與選段」，選取時間範圍再匯出。原始音軌模式只能擷取完整音軌。',
      },
      {
        question: '可以從多音軌影片擷取指定音軌嗎？',
        answer: '可以。若有多條可讀取的音軌，你可以選擇所需的語言、配音或其他音軌。瀏覽器支援解碼時還能試聽。',
      },
      {
        question: '為什麼影片無法播放，卻能擷取音訊？',
        answer: '影像與聲音可能採用不同的編碼。只要工具能讀取並處理選定的音軌，即使瀏覽器無法解碼畫面，仍可能擷取音訊。',
      },
      {
        question: '可以批次擷取多部影片的音訊嗎？',
        answer: '可以。一次新增多部影片，設定輸出格式後批次處理。完成的音訊可分別下載，檔案大小允許時也能打包成 ZIP。',
      },
      {
        question: '影片會上傳到伺服器嗎？',
        answer: '不會。讀取影片、擷取音軌、試聽、轉換與匯出都在目前的瀏覽器中完成，影片會留在你的裝置上。',
      },
    ],
  },
  ja: {
    title: '動画から音声を抽出 – MP3・WAV に変換 | Tool4Furry',
    h1: videoToAudioCopy.ja.title,
    description: 'MP4、MOV、MKV、WebM の音声を無料で抽出。元の音声のまま保存するほか、MP3、WAV、FLAC、M4A、OGG への変換、区間指定、一括ダウンロードにも対応。アップロードは不要です。',
    intro: '動画から必要な音だけを取り出せます。元の音声をそのまま残したり、MP3 や WAV に変換したりできます。トラックの切り替え、区間の指定、一括ダウンロードもすべてブラウザー内で行えます。',
    steps: [
      '**動画を追加。** 端末から動画を 1 つ以上選ぶか、作業欄にドラッグします。',
      '**出力形式を設定。** 「元の音声」または希望の形式を選びます。詳細モードではエンコードの設定も変更できます。',
      '**音声を選択。** トラックを切り替えて試聴します。変換する場合は取り出す区間も指定できます。',
      '**抽出してダウンロード。** 処理を開始し、音声ファイルを個別に保存するか、まとめてダウンロードします。',
    ],
    limitations: [
      'MP4、MOV、MKV、WebM などの動画に対応しています。処理できる音声トラックやコーデックはブラウザーとファイルによって異なります。',
      '「元の音声」は互換性のある音声データを再エンコードせずにコピーします。区間、サンプリング周波数、チャンネル数を変えるには変換先の形式を選んでください。',
      '動画 1 本につき最大 2 GiB です。処理できる容量は端末、ブラウザー、出力形式にも左右されます。対応ブラウザーでは大きな音声ファイルをディスクに直接保存できます。',
    ],
    features: [
      '**元の音声を抽出。** 再エンコードせずに動画内の音声を取り出せます。',
      '**形式を変換。** 再生や編集、素材作りに使える MP3、WAV、FLAC、M4A、OGG で書き出せます。',
      '**トラックを選択。** 複数の言語や吹き替えなどから目的の音声を選べます。',
      '**区間指定と試聴。** 波形で範囲を選び、音を確認してから書き出せます。',
      '**一括処理。** 動画をまとめて追加し、それぞれ処理して個別にダウンロードできます。',
      '**端末内で処理。** 抽出、変換、書き出しはブラウザー内で完結し、動画のアップロードは不要です。',
    ],
    faq: [
      {
        question: 'MP4 を MP3 に変換するには？',
        answer: 'MP4 動画を追加し、出力形式を MP3 にして「音声を抽出」を押し、ダウンロードします。かんたんモードでは音質を選べます。詳細モードではビットレート、サンプリング周波数、チャンネル数も調整できます。',
      },
      {
        question: '音質を落とさずに音声を取り出すには？',
        answer: '「元の音声」を選びます。コーデックと出力コンテナに互換性があれば、音声を直接コピーするため再エンコードによる劣化はありません。コンテナ、メタデータ、タイムスタンプは元のファイルと異なる場合があります。',
      },
      {
        question: 'MP3、WAV、FLAC のどれを選べばいいですか？',
        answer: '小さくて対応機器の多い MP3 は再生や共有に、WAV は編集や加工に、可逆圧縮の FLAC は素材の保存に適しています。動画の音声をそのまま残すなら、まず「元の音声」を試してください。',
      },
      {
        question: '一部の音声だけを取り出せますか？',
        answer: 'はい。変換形式を選んで、かんたんモードまたは詳細モードの「試聴と範囲選択」で区間を指定し、書き出します。「元の音声」ではトラック全体を抽出します。',
      },
      {
        question: '複数の音声トラックから 1 つを選べますか？',
        answer: 'はい。読み取れるトラックが複数あれば、言語や吹き替えなどから選択できます。ブラウザーがデコードに対応していれば試聴もできます。',
      },
      {
        question: '動画を再生できないのに音声を取り出せるのはなぜですか？',
        answer: '映像と音声でコーデックが異なる場合があります。映像をデコードできなくても、選んだ音声トラックを読み取って処理できれば抽出できることがあります。',
      },
      {
        question: '複数の動画からまとめて抽出できますか？',
        answer: 'はい。動画をまとめて追加して出力形式を選び、処理を開始します。個別にダウンロードできるほか、容量が許せば ZIP にまとめられます。',
      },
      {
        question: '動画はサーバーにアップロードされますか？',
        answer: 'いいえ。動画の読み込みから音声の抽出、試聴、変換、書き出しまで、すべてお使いのブラウザー内で行います。',
      },
    ],
  },
  ko: {
    title: '동영상에서 오디오 추출 – MP3, WAV로 변환 | Tool4Furry',
    h1: videoToAudioCopy.ko.title,
    description: 'MP4, MOV, MKV, WebM에서 무료로 오디오를 추출하세요. 원본 트랙을 저장하거나 MP3, WAV, FLAC, M4A, OGG로 변환할 수 있습니다. 업로드 없이 구간 선택과 일괄 다운로드가 가능합니다.',
    intro: '동영상에서 필요한 소리를 추출하세요. 원본 오디오 트랙을 그대로 저장하거나 MP3, WAV 등으로 변환할 수 있습니다. 트랙 선택부터 구간 추출, 일괄 다운로드까지 모두 브라우저에서 처리합니다.',
    steps: [
      '**동영상 추가.** 기기에서 동영상을 하나 이상 선택하거나 작업 영역으로 끌어다 놓으세요.',
      '**출력 설정.** 원본 트랙이나 원하는 오디오 형식을 선택하세요. 고급 모드에서는 인코딩 설정도 조정할 수 있습니다.',
      '**오디오 선택.** 트랙을 바꾸거나 소리를 미리 들어 보세요. 변환할 때는 추출할 구간도 지정할 수 있습니다.',
      '**추출 및 다운로드.** 처리를 시작하고 오디오 파일을 하나씩 저장하거나 여러 결과를 묶어서 다운로드하세요.',
    ],
    limitations: [
      'MP4, MOV, MKV, WebM 등 일반적인 동영상 컨테이너를 지원합니다. 처리할 수 있는 트랙과 코덱은 브라우저와 파일에 따라 달라집니다.',
      '원본 트랙 모드는 호환되는 오디오 데이터를 다시 인코딩하지 않고 복사합니다. 구간을 지정하거나 샘플 레이트 또는 채널 수를 바꾸려면 변환 형식을 선택하세요.',
      '동영상 한 개당 최대 2 GiB까지 지원합니다. 실제 처리 용량은 기기, 브라우저, 출력 형식에 따라 다릅니다. 지원하는 브라우저에서는 큰 오디오 파일을 디스크에 직접 저장할 수 있습니다.',
    ],
    features: [
      '**원본 오디오 추출.** 다시 인코딩하지 않고 동영상의 소리를 그대로 추출합니다.',
      '**여러 형식으로 변환.** 감상, 편집, 창작에 쓸 오디오를 MP3, WAV, FLAC, M4A, OGG로 내보냅니다.',
      '**트랙 선택.** 여러 언어나 더빙 트랙이 있는 동영상에서 원하는 소리를 고릅니다.',
      '**구간 선택과 미리 듣기.** 파형에서 범위를 선택하고 들어 본 뒤 해당 구간을 내보냅니다.',
      '**일괄 처리.** 동영상을 한 번에 여러 개 추가하고 파일별로 처리한 결과를 따로 다운로드할 수 있습니다.',
      '**기기에서 처리.** 업로드 없이 브라우저에서 오디오를 추출하고 변환하고 내보냅니다.',
    ],
    faq: [
      {
        question: 'MP4 동영상을 MP3로 변환하려면 어떻게 하나요?',
        answer: 'MP4를 추가하고 출력 형식으로 MP3를 선택한 뒤 오디오 추출을 눌러 다운로드하세요. 빠른 설정에서는 음질 프리셋을 선택하고 고급 모드에서는 비트 전송률, 샘플 레이트, 채널 수를 조정할 수 있습니다.',
      },
      {
        question: '음질 손실 없이 오디오를 추출할 수 있나요?',
        answer: '원본 트랙을 선택하세요. 코덱이 출력 컨테이너와 호환되면 오디오 데이터를 그대로 복사하므로 재인코딩으로 인한 추가 손실이 없습니다. 컨테이너, 메타데이터, 타임스탬프는 원본과 다를 수 있습니다.',
      },
      {
        question: 'MP3, WAV, FLAC 중 무엇을 선택할까요?',
        answer: '재생과 공유에는 크기가 작고 호환성이 좋은 MP3, 편집과 후속 작업에는 WAV, 소리 자료 보관에는 무손실 압축을 사용하는 FLAC이 적합합니다. 기존 오디오만 필요하면 원본 트랙을 먼저 선택하세요.',
      },
      {
        question: '동영상의 일부 구간만 추출할 수 있나요?',
        answer: '네. 변환 형식을 정한 다음 빠른 설정 또는 고급 모드에서 ‘미리 듣기 및 구간 선택’을 열고 원하는 범위를 지정해 내보내세요. 원본 트랙 모드에서는 전체 트랙만 추출됩니다.',
      },
      {
        question: '여러 오디오 트랙 중 하나만 추출할 수 있나요?',
        answer: '네. 읽을 수 있는 트랙이 여러 개라면 원하는 언어나 더빙 등을 선택할 수 있습니다. 브라우저가 디코딩을 지원하면 미리 들을 수도 있습니다.',
      },
      {
        question: '동영상이 재생되지 않는데 오디오는 왜 추출되나요?',
        answer: '영상과 소리에 서로 다른 코덱을 쓸 수 있습니다. 브라우저가 화면을 디코딩하지 못해도 선택한 오디오 트랙을 읽고 처리할 수 있다면 추출이 가능합니다.',
      },
      {
        question: '여러 동영상에서 한 번에 오디오를 추출할 수 있나요?',
        answer: '네. 여러 동영상을 추가하고 출력 형식을 선택해 일괄 처리하세요. 결과는 개별 다운로드하거나 크기가 허용되면 ZIP으로 묶어 받을 수 있습니다.',
      },
      {
        question: '동영상이 서버로 업로드되나요?',
        answer: '아니요. 동영상 읽기, 오디오 추출, 미리 듣기, 변환, 내보내기 모두 현재 브라우저에서 처리합니다. 원본 동영상은 기기에 남습니다.',
      },
    ],
  },
  es: {
    title: 'Extraer audio de vídeo – De MP4 a MP3 o WAV | Tool4Furry',
    h1: videoToAudioCopy.es.title,
    description: 'Extrae audio de MP4, MOV, MKV y WebM sin subir archivos. Conserva la pista original o convierte a MP3, WAV, FLAC, M4A u OGG. Recorta y descarga por lotes.',
    intro: 'Extrae el sonido que necesitas de un vídeo. Conserva la pista original o conviértela a MP3, WAV u otro formato. Puedes elegir la pista, recortar un fragmento y descargar varios archivos a la vez. Todo se procesa en tu navegador.',
    steps: [
      '**Añade vídeos.** Selecciona uno o varios archivos de tu dispositivo o arrástralos al área de trabajo.',
      '**Configura la salida.** Elige Original o el formato de audio que necesites. El modo Avanzado permite ajustar la codificación.',
      '**Elige el audio.** Cambia de pista, escucha el sonido o selecciona un fragmento si vas a convertir el audio.',
      '**Extrae y descarga.** Inicia la extracción y guarda cada archivo por separado o descarga varios en un ZIP.',
    ],
    limitations: [
      'Se admiten contenedores habituales como MP4, MOV, MKV y WebM. Las pistas y los códecs disponibles dependen del navegador y del archivo.',
      'Original copia los datos de audio compatibles sin recodificarlos. Para recortar o cambiar la frecuencia de muestreo o el número de canales, elige un formato de conversión.',
      'Cada vídeo puede ocupar hasta 2 GiB. La capacidad real depende del dispositivo, del navegador y del formato de salida. Los navegadores compatibles permiten guardar archivos de audio grandes directamente en el disco.',
    ],
    features: [
      '**Pista original.** Extrae el audio del vídeo sin volver a codificarlo.',
      '**Varios formatos.** Exporta a MP3, WAV, FLAC, M4A u OGG para escuchar, editar o preparar material para otros proyectos.',
      '**Selección de pista.** Elige el idioma, el doblaje u otra pista de un vídeo con varias pistas de audio.',
      '**Escucha y recorte.** Selecciona un intervalo en la forma de onda y escúchalo antes de exportarlo.',
      '**Procesamiento por lotes.** Añade varios vídeos a la vez y procesa y descarga cada resultado por separado.',
      '**Procesamiento local.** La extracción, la conversión y la exportación se realizan en el navegador sin subir los vídeos.',
    ],
    faq: [
      {
        question: '¿Cómo convierto un vídeo MP4 a MP3?',
        answer: 'Añade el MP4, elige MP3 como formato de salida, pulsa «Extraer audio» y descarga el archivo. El modo Rápido ofrece ajustes de calidad predefinidos. En Avanzado puedes cambiar la tasa de bits, la frecuencia de muestreo y los canales.',
      },
      {
        question: '¿Cómo extraigo el audio sin perder calidad?',
        answer: 'Elige Original. Si el códec es compatible con el contenedor de salida, se copian los datos directamente y se evita la pérdida adicional de calidad que supone recodificar. El contenedor, los metadatos y las marcas de tiempo pueden cambiar.',
      },
      {
        question: '¿Qué formato me conviene, MP3, WAV o FLAC?',
        answer: 'MP3 ocupa poco y es muy compatible, ideal para escuchar y compartir. WAV es práctico para editar y procesar el sonido. FLAC comprime sin pérdidas para archivar el audio. Si solo quieres guardar el sonido que ya tiene el vídeo, prueba primero Original.',
      },
      {
        question: '¿Puedo extraer solo un fragmento?',
        answer: 'Sí. Elige un formato de conversión y abre «Escuchar y recortar» en el modo Rápido o Avanzado. Selecciona el intervalo y expórtalo. Original solo extrae la pista completa.',
      },
      {
        question: '¿Puedo elegir una pista de audio concreta?',
        answer: 'Sí. Si hay varias pistas legibles, puedes elegir el idioma, el doblaje u otra pista y escucharla si el navegador puede decodificarla.',
      },
      {
        question: '¿Por qué puedo extraer el audio si el vídeo no se reproduce?',
        answer: 'La imagen y el sonido pueden usar códecs distintos. Aunque el navegador no pueda decodificar la imagen, la extracción puede funcionar si la herramienta puede leer y procesar la pista de audio.',
      },
      {
        question: '¿Puedo extraer el audio de varios vídeos a la vez?',
        answer: 'Sí. Añade los vídeos, elige el formato y empieza la extracción por lotes. Descarga cada archivo por separado o en un ZIP si el tamaño total lo permite.',
      },
      {
        question: '¿Se suben mis vídeos a un servidor?',
        answer: 'No. La lectura del vídeo, la extracción, la escucha, la conversión y la exportación se realizan en tu navegador. Los vídeos permanecen en tu dispositivo.',
      },
    ],
  },
  'pt-BR': {
    title: 'Extrair áudio de vídeo – Converter MP4 em MP3 ou WAV | Tool4Furry',
    h1: videoToAudioCopy['pt-BR'].title,
    description: 'Extraia áudio de MP4, MOV, MKV e WebM. Mantenha a faixa original ou converta para MP3, WAV, FLAC, M4A ou OGG. Recorte e baixe em lote sem enviar arquivos.',
    intro: 'Extraia o som que você quer de um vídeo. Mantenha a faixa original ou converta para MP3, WAV e outros formatos. Escolha entre várias faixas, recorte um trecho e baixe vários arquivos de uma vez. Tudo é feito no seu navegador.',
    steps: [
      '**Adicione vídeos.** Selecione um ou mais arquivos do dispositivo ou arraste-os para a área de trabalho.',
      '**Configure a saída.** Escolha Original ou o formato de áudio desejado. No modo Avançado, você também pode ajustar a codificação.',
      '**Escolha o áudio.** Troque de faixa, ouça o som ou selecione um trecho ao converter.',
      '**Extraia e baixe.** Inicie o processamento e salve um arquivo de áudio ou baixe vários juntos em um ZIP.',
    ],
    limitations: [
      'Há suporte para contêineres comuns como MP4, MOV, MKV e WebM. As faixas e os codecs disponíveis dependem do navegador e do arquivo.',
      'O modo Original copia o áudio compatível sem recodificar. Para recortar ou mudar a taxa de amostragem ou o número de canais, escolha um formato de conversão.',
      'Cada vídeo pode ter até 2 GiB. A capacidade de processamento depende do dispositivo, do navegador e do formato de saída. Navegadores compatíveis permitem salvar arquivos grandes diretamente no disco.',
    ],
    features: [
      '**Faixa original.** Extraia o áudio do vídeo sem codificá-lo de novo.',
      '**Vários formatos.** Exporte em MP3, WAV, FLAC, M4A ou OGG para ouvir, editar ou usar em outros projetos.',
      '**Seleção de faixa.** Escolha o idioma, a dublagem ou outra faixa de um vídeo com vários áudios.',
      '**Recorte e prévia.** Marque o intervalo na forma de onda e ouça o trecho antes de exportar.',
      '**Processamento em lote.** Adicione vários vídeos de uma vez. Cada arquivo é processado separadamente e pode ser baixado sozinho.',
      '**Processamento local.** Extraia, converta e exporte no navegador sem enviar os vídeos.',
    ],
    faq: [
      {
        question: 'Como converter um vídeo MP4 em MP3?',
        answer: 'Adicione o MP4, escolha MP3 como formato de saída, clique em Extrair áudio e baixe o arquivo. O modo Rápido oferece opções de qualidade predefinidas. No Avançado, ajuste o bitrate, a taxa de amostragem e os canais.',
      },
      {
        question: 'Como extrair o áudio sem perder qualidade?',
        answer: 'Escolha Original. Se o codec for compatível com o contêiner de saída, os dados de áudio serão copiados diretamente, sem perda adicional por recodificação. O contêiner, os metadados e as marcações de tempo podem mudar.',
      },
      {
        question: 'Devo escolher MP3, WAV ou FLAC?',
        answer: 'MP3 gera arquivos pequenos e compatíveis com muitos aparelhos, bons para ouvir e compartilhar. WAV é indicado para edição e processamento. FLAC usa compressão sem perdas para arquivar áudio. Para manter o som que já está no vídeo, tente Original primeiro.',
      },
      {
        question: 'Posso extrair só um trecho do áudio?',
        answer: 'Sim. Escolha um formato de conversão e abra Ouvir e recortar no modo Rápido ou Avançado. Selecione o intervalo e exporte o trecho. O modo Original só extrai a faixa inteira.',
      },
      {
        question: 'Posso extrair uma faixa específica de um vídeo com várias faixas?',
        answer: 'Sim. Quando há mais de uma faixa legível, escolha o idioma, a dublagem ou outro áudio de sua preferência. Você pode ouvir a faixa se o navegador conseguir decodificá-la.',
      },
      {
        question: 'Por que consigo extrair o áudio de um vídeo que não reproduz?',
        answer: 'A imagem e o som podem usar codecs diferentes. Mesmo que o navegador não decodifique a imagem, a extração pode funcionar se a ferramenta conseguir ler e processar a faixa de áudio.',
      },
      {
        question: 'Posso extrair o áudio de vários vídeos ao mesmo tempo?',
        answer: 'Sim. Adicione os vídeos, escolha o formato e inicie o processamento em lote. Baixe os resultados separadamente ou juntos em um ZIP se o tamanho permitir.',
      },
      {
        question: 'Meus vídeos são enviados a um servidor?',
        answer: 'Não. A leitura, a extração, a prévia, a conversão e a exportação acontecem no navegador. Os vídeos ficam no seu dispositivo.',
      },
    ],
  },
  de: {
    title: 'Audio aus Video extrahieren – MP4 in MP3 oder WAV umwandeln | Tool4Furry',
    h1: videoToAudioCopy.de.title,
    description: 'Ton aus MP4, MOV, MKV und WebM extrahieren. Originalspur behalten oder in MP3, WAV, FLAC, M4A oder OGG umwandeln. Lokal schneiden und gesammelt herunterladen.',
    intro: 'Hol dir den Ton, den du brauchst. Behalte die Originalspur oder wandle sie in MP3, WAV oder ein anderes Audioformat um. Du kannst die Spur wechseln, einen Ausschnitt wählen und mehrere Dateien zusammen herunterladen. Alles läuft lokal im Browser.',
    steps: [
      '**Videos hinzufügen.** Wähle eine oder mehrere Dateien auf deinem Gerät aus oder ziehe sie in den Arbeitsbereich.',
      '**Ausgabe festlegen.** Wähle Original oder das gewünschte Audioformat. Unter „Erweitert“ kannst du die Kodierung anpassen.',
      '**Ton auswählen.** Wechsle die Tonspur, höre hinein oder markiere beim Umwandeln einen Ausschnitt.',
      '**Extrahieren und herunterladen.** Starte die Verarbeitung und speichere eine Audiodatei oder lade mehrere zusammen als ZIP herunter.',
    ],
    limitations: [
      'Gängige Videocontainer wie MP4, MOV, MKV und WebM werden unterstützt. Welche Tonspuren und Codecs sich verarbeiten lassen, hängt von deinem Browser und der Datei ab.',
      '„Original“ kopiert kompatible Audiodaten ohne Neukodierung. Für Ausschnitte oder Änderungen an Abtastrate und Kanalzahl wählst du ein Zielformat zur Umwandlung.',
      'Pro Video sind bis zu 2 GiB möglich. Die tatsächliche Kapazität hängt von Gerät, Browser und Ausgabeformat ab. In unterstützten Browsern kannst du große Audiodateien direkt auf dem Laufwerk speichern.',
    ],
    features: [
      '**Originalton extrahieren.** Übernimm die Tonspur ohne erneute Kodierung.',
      '**Formate umwandeln.** Exportiere MP3, WAV, FLAC, M4A oder OGG zum Anhören, Bearbeiten oder für andere Projekte.',
      '**Tonspuren auswählen.** Wähle bei mehreren Spuren die gewünschte Sprache, Synchronfassung oder eine andere Tonspur.',
      '**Zuschneiden und anhören.** Markiere den Bereich in der Wellenform und höre ihn vor dem Export an.',
      '**Stapelverarbeitung.** Füge mehrere Videos auf einmal hinzu. Jede Datei wird separat verarbeitet und lässt sich einzeln herunterladen.',
      '**Lokale Verarbeitung.** Extraktion, Umwandlung und Export laufen ohne Video-Upload im Browser.',
    ],
    faq: [
      {
        question: 'Wie wandle ich ein MP4-Video in MP3 um?',
        answer: 'Füge das MP4-Video hinzu, wähle MP3, klicke auf „Audio extrahieren“ und lade die Datei herunter. „Schnell“ bietet Qualitätsvorgaben. Unter „Erweitert“ kannst du Bitrate, Abtastrate und Kanäle einstellen.',
      },
      {
        question: 'Wie extrahiere ich den Ton ohne Qualitätsverlust?',
        answer: 'Wähle „Original“. Passt der Audiocodec zum Zielcontainer, werden die kodierten Daten direkt kopiert. Es entsteht kein zusätzlicher Verlust durch Neukodierung. Container, Metadaten und Zeitstempel können vom Original abweichen.',
      },
      {
        question: 'Soll ich MP3, WAV oder FLAC wählen?',
        answer: 'MP3 ist klein und weit verbreitet, also praktisch zum Anhören und Teilen. WAV eignet sich zum Schneiden und Weiterverarbeiten. FLAC komprimiert verlustfrei und eignet sich zum Archivieren. Wenn du nur den vorhandenen Ton behalten möchtest, versuche zuerst „Original“.',
      },
      {
        question: 'Kann ich nur einen Ausschnitt extrahieren?',
        answer: 'Ja. Wähle ein Zielformat und öffne unter „Schnell“ oder „Erweitert“ die Funktion „Anhören und zuschneiden“. Markiere den Bereich und exportiere ihn. „Original“ übernimmt immer die ganze Tonspur.',
      },
      {
        question: 'Kann ich aus mehreren Tonspuren eine bestimmte auswählen?',
        answer: 'Ja. Bei mehreren lesbaren Spuren kannst du die Sprache, die Synchronfassung oder eine andere Tonspur wählen. Unterstützt der Browser die Dekodierung, kannst du sie vorab anhören.',
      },
      {
        question: 'Warum lässt sich der Ton extrahieren, obwohl das Video nicht abspielbar ist?',
        answer: 'Bild und Ton können unterschiedliche Codecs verwenden. Auch wenn der Browser das Bild nicht dekodieren kann, lässt sich der Ton oft extrahieren, sofern das Werkzeug die gewählte Spur lesen und verarbeiten kann.',
      },
      {
        question: 'Kann ich den Ton mehrerer Videos auf einmal extrahieren?',
        answer: 'Ja. Füge die Videos zusammen hinzu, wähle das Ausgabeformat und starte die Stapelverarbeitung. Lade die Ergebnisse einzeln oder bei passender Gesamtgröße als ZIP herunter.',
      },
      {
        question: 'Werden meine Videos auf einen Server hochgeladen?',
        answer: 'Nein. Der Browser liest die Videos und erledigt auch Extraktion, Wiedergabe, Umwandlung und Export lokal. Die Videos bleiben auf deinem Gerät.',
      },
    ],
  },
  fr: {
    title: 'Extraire l’audio d’une vidéo – MP4 en MP3 ou WAV | Tool4Furry',
    h1: videoToAudioCopy.fr.title,
    description: 'Extrayez le son de fichiers MP4, MOV, MKV et WebM. Gardez la piste d’origine ou convertissez en MP3, WAV, FLAC, M4A ou OGG. Découpe et export par lots en local.',
    intro: 'Récupérez le son qui vous intéresse dans une vidéo. Gardez la piste d’origine ou convertissez-la en MP3, WAV ou dans un autre format courant. Vous pouvez changer de piste, découper un extrait et télécharger plusieurs fichiers ensemble. Tout se passe dans votre navigateur.',
    steps: [
      '**Ajoutez des vidéos.** Sélectionnez un ou plusieurs fichiers sur votre appareil ou déposez-les dans l’espace de travail.',
      '**Réglez la sortie.** Choisissez Original ou le format souhaité. Le mode Avancé permet de régler l’encodage.',
      '**Choisissez l’audio.** Changez de piste, écoutez le son ou sélectionnez un extrait lors de la conversion.',
      '**Extrayez et téléchargez.** Lancez le traitement puis enregistrez un fichier ou téléchargez plusieurs résultats dans une archive ZIP.',
    ],
    limitations: [
      'Les conteneurs courants comme MP4, MOV, MKV et WebM sont pris en charge. Les pistes et codecs utilisables dépendent du navigateur et du fichier.',
      'Le mode Original copie les données audio compatibles sans réencodage. Pour découper un extrait, modifier la fréquence d’échantillonnage ou le nombre de canaux, choisissez un format de conversion.',
      'Chaque vidéo peut peser jusqu’à 2 GiB. La capacité de traitement dépend de l’appareil, du navigateur et du format de sortie. Les navigateurs compatibles peuvent enregistrer les fichiers volumineux directement sur le disque.',
    ],
    features: [
      '**Piste d’origine.** Récupérez le son de la vidéo sans le réencoder.',
      '**Conversion audio.** Exportez en MP3, WAV, FLAC, M4A ou OGG pour l’écoute, le montage ou la préparation de vos projets.',
      '**Choix de la piste.** Sélectionnez la langue, le doublage ou toute autre piste d’une vidéo multipiste.',
      '**Écoute et découpe.** Délimitez une plage sur la forme d’onde et écoutez l’extrait avant de l’exporter.',
      '**Traitement par lots.** Ajoutez plusieurs vidéos en une fois. Chaque fichier est traité séparément et peut être téléchargé seul.',
      '**Traitement local.** L’extraction, la conversion et l’export ont lieu dans le navigateur sans envoyer vos vidéos.',
    ],
    faq: [
      {
        question: 'Comment convertir une vidéo MP4 en MP3 ?',
        answer: 'Ajoutez le MP4, choisissez MP3 en sortie, cliquez sur « Extraire l’audio » puis téléchargez le fichier. Le mode Rapide propose des préréglages de qualité. Le mode Avancé permet de régler le débit, la fréquence d’échantillonnage et les canaux.',
      },
      {
        question: 'Comment extraire le son sans perte de qualité ?',
        answer: 'Choisissez Original. Si le codec audio est compatible avec le conteneur de sortie, les données sont copiées directement, sans perte supplémentaire liée au réencodage. Le conteneur, les métadonnées et les horodatages peuvent différer de la source.',
      },
      {
        question: 'Que choisir entre MP3, WAV et FLAC ?',
        answer: 'Le MP3 est léger et largement compatible, pratique pour écouter et partager. Le WAV convient au montage et aux traitements ultérieurs. Le FLAC compresse sans perte pour l’archivage. Pour garder le son tel quel, essayez d’abord Original.',
      },
      {
        question: 'Puis-je extraire seulement une partie du son ?',
        answer: 'Oui. Choisissez un format de conversion et ouvrez « Écouter et découper » en mode Rapide ou Avancé. Sélectionnez la plage et exportez l’extrait. Le mode Original extrait uniquement la piste entière.',
      },
      {
        question: 'Puis-je choisir une piste audio parmi plusieurs ?',
        answer: 'Oui. Si plusieurs pistes sont lisibles, sélectionnez la langue, le doublage ou la piste souhaitée. Vous pouvez l’écouter si votre navigateur sait la décoder.',
      },
      {
        question: 'Pourquoi puis-je extraire le son alors que la vidéo ne se lit pas ?',
        answer: 'L’image et le son peuvent utiliser des codecs différents. Même si le navigateur ne décode pas l’image, l’extraction reste possible si l’outil peut lire et traiter la piste audio choisie.',
      },
      {
        question: 'Puis-je extraire le son de plusieurs vidéos à la fois ?',
        answer: 'Oui. Ajoutez les vidéos, choisissez le format et lancez le traitement par lots. Téléchargez les fichiers séparément ou, si leur taille le permet, dans une archive ZIP.',
      },
      {
        question: 'Mes vidéos sont-elles envoyées à un serveur ?',
        answer: 'Non. La lecture des fichiers, l’extraction, l’écoute, la conversion et l’export ont lieu dans votre navigateur. Les vidéos restent sur votre appareil.',
      },
    ],
  },
  ru: {
    title: 'Извлечь звук из видео – конвертировать MP4 в MP3 и WAV | Tool4Furry',
    h1: videoToAudioCopy.ru.title,
    description: 'Извлекайте звук из MP4, MOV, MKV и WebM. Сохраните оригинал или преобразуйте в MP3, WAV, FLAC, M4A или OGG. Обрезка и пакетная выгрузка в браузере.',
    intro: 'Извлеките нужный звук из видео. Сохраните исходную дорожку или преобразуйте её в MP3, WAV или другой популярный формат. Можно выбрать дорожку, вырезать фрагмент и скачать несколько файлов сразу. Вся обработка идёт в браузере.',
    steps: [
      '**Добавьте видео.** Выберите один или несколько файлов на устройстве или перетащите их в рабочую область.',
      '**Настройте вывод.** Выберите «Оригинал» или нужный формат аудио. В расширенном режиме доступны параметры кодирования.',
      '**Выберите звук.** Смените дорожку, прослушайте её или при конвертации укажите нужный фрагмент.',
      '**Извлеките и скачайте.** Запустите обработку и сохраните файлы по одному или скачайте несколько сразу в ZIP.',
    ],
    limitations: [
      'Поддерживаются распространённые контейнеры MP4, MOV, MKV, WebM и другие. Доступные дорожки и кодеки зависят от браузера и самого файла.',
      'В режиме «Оригинал» совместимые аудиоданные копируются без перекодирования. Для обрезки, изменения частоты дискретизации или числа каналов выберите формат конвертации.',
      'Размер каждого видео — до 2 ГиБ. Возможности обработки зависят от устройства, браузера и выходного формата. В поддерживаемых браузерах большие аудиофайлы можно сохранять прямо на диск.',
    ],
    features: [
      '**Исходная дорожка.** Извлекайте звук без повторного кодирования.',
      '**Конвертация.** Экспортируйте в MP3, WAV, FLAC, M4A или OGG для прослушивания, монтажа и подготовки материалов.',
      '**Выбор дорожки.** Если дорожек несколько, выберите язык, озвучку или другой нужный звук.',
      '**Обрезка и прослушивание.** Выделите участок на графике звуковой волны и прослушайте его перед экспортом.',
      '**Пакетная обработка.** Добавьте несколько видео сразу. Каждый файл обрабатывается отдельно, результаты можно скачать по одному.',
      '**Локальная работа.** Извлечение, конвертация и экспорт выполняются в браузере без загрузки видео на сервер.',
    ],
    faq: [
      {
        question: 'Как преобразовать видео MP4 в MP3?',
        answer: 'Добавьте MP4, выберите MP3, нажмите «Извлечь звук» и скачайте файл. В быстром режиме есть готовые варианты качества. В расширенном можно настроить битрейт, частоту дискретизации и число каналов.',
      },
      {
        question: 'Как извлечь звук без потери качества?',
        answer: 'Выберите «Оригинал». Если аудиокодек совместим с выходным контейнером, данные копируются напрямую, без дополнительных потерь при перекодировании. Контейнер, метаданные и временные метки могут отличаться от исходных.',
      },
      {
        question: 'Что выбрать — MP3, WAV или FLAC?',
        answer: 'Компактный MP3 поддерживается многими устройствами и удобен для прослушивания и обмена. WAV подходит для монтажа и обработки. FLAC сжимает без потерь и удобен для хранения материалов. Если нужен звук как в видео, сначала попробуйте «Оригинал».',
      },
      {
        question: 'Можно ли извлечь только часть звука?',
        answer: 'Да. Выберите формат конвертации, откройте «Прослушать и обрезать» в быстром или расширенном режиме, выделите интервал и экспортируйте его. «Оригинал» извлекает только дорожку целиком.',
      },
      {
        question: 'Как извлечь одну из нескольких аудиодорожек?',
        answer: 'Если доступно несколько дорожек, выберите нужный язык, озвучку или другую дорожку. Её можно прослушать, если браузер поддерживает декодирование.',
      },
      {
        question: 'Почему звук извлекается, хотя видео не воспроизводится?',
        answer: 'Для изображения и звука могут использоваться разные кодеки. Даже если браузер не декодирует изображение, извлечь звук можно, когда инструмент способен прочитать и обработать выбранную дорожку.',
      },
      {
        question: 'Можно извлечь звук сразу из нескольких видео?',
        answer: 'Да. Добавьте видео, выберите формат и запустите пакетную обработку. Готовые файлы можно скачать отдельно или в ZIP, если позволяет общий размер.',
      },
      {
        question: 'Отправляются ли мои видео на сервер?',
        answer: 'Нет. Чтение видео, извлечение звука, прослушивание, конвертация и экспорт выполняются в вашем браузере. Файлы остаются на устройстве.',
      },
    ],
  },
  it: {
    title: 'Estrarre audio da video – Da MP4 a MP3 e WAV | Tool4Furry',
    h1: videoToAudioCopy.it.title,
    description: 'Estrai audio da MP4, MOV, MKV e WebM. Mantieni la traccia originale o converti in MP3, WAV, FLAC, M4A e OGG. Ritaglia ed esporta più file senza caricarli online.',
    intro: 'Estrai il suono che ti serve da un video. Conserva la traccia originale o convertila in MP3, WAV o altri formati comuni. Puoi cambiare traccia, ritagliare un segmento e scaricare più file insieme. Tutto avviene nel browser.',
    steps: [
      '**Aggiungi i video.** Scegli uno o più file dal dispositivo oppure trascinali nell’area di lavoro.',
      '**Imposta l’uscita.** Seleziona Originale o il formato audio desiderato. In modalità Avanzata puoi regolare anche la codifica.',
      '**Scegli l’audio.** Cambia traccia, ascoltala o seleziona un segmento durante la conversione.',
      '**Estrai e scarica.** Avvia l’elaborazione e salva un singolo file o scarica più risultati in uno ZIP.',
    ],
    limitations: [
      'Sono supportati i contenitori più comuni, tra cui MP4, MOV, MKV e WebM. Le tracce e i codec disponibili dipendono dal browser e dal file.',
      'La modalità Originale copia l’audio compatibile senza ricodificarlo. Per ritagliare o cambiare frequenza di campionamento o numero di canali, scegli un formato di conversione.',
      'Ogni video può pesare fino a 2 GiB. La capacità effettiva dipende dal dispositivo, dal browser e dal formato di uscita. I browser compatibili permettono di salvare file audio grandi direttamente su disco.',
    ],
    features: [
      '**Traccia originale.** Estrai l’audio del video senza ricodificarlo.',
      '**Conversione audio.** Esporta in MP3, WAV, FLAC, M4A o OGG per l’ascolto, il montaggio o altri progetti.',
      '**Scelta della traccia.** Nei video con più tracce puoi scegliere la lingua, il doppiaggio o un’altra traccia audio.',
      '**Ritaglio e ascolto.** Seleziona un intervallo sulla forma d’onda e ascoltalo prima di esportarlo.',
      '**Elaborazione in serie.** Aggiungi più video insieme. Ogni file viene elaborato separatamente e puoi scaricarlo singolarmente.',
      '**Elaborazione locale.** Estrai, converti ed esporta l’audio nel browser senza caricare i video su un server.',
    ],
    faq: [
      {
        question: 'Come converto un video MP4 in MP3?',
        answer: 'Aggiungi il video MP4, scegli MP3, premi Estrai audio e scarica il file. La modalità Rapida offre profili di qualità predefiniti. In modalità Avanzata puoi regolare bitrate, frequenza di campionamento e canali.',
      },
      {
        question: 'Come estraggo l’audio senza perdere qualità?',
        answer: 'Scegli Originale. Se il codec è compatibile con il contenitore di uscita, i dati audio vengono copiati direttamente, evitando ulteriori perdite dovute alla ricodifica. Contenitore, metadati e riferimenti temporali possono differire dall’originale.',
      },
      {
        question: 'Meglio MP3, WAV o FLAC?',
        answer: 'MP3 occupa poco spazio ed è ampiamente supportato, ideale per ascolto e condivisione. WAV è adatto al montaggio e alla successiva elaborazione. FLAC comprime senza perdite per l’archiviazione. Per conservare l’audio già presente nel video, prova prima Originale.',
      },
      {
        question: 'Posso estrarre solo una parte dell’audio?',
        answer: 'Sì. Scegli un formato di conversione e apri Ascolta e ritaglia in modalità Rapida o Avanzata. Seleziona l’intervallo ed esportalo. Originale estrae solo la traccia intera.',
      },
      {
        question: 'Posso estrarre una traccia specifica da un video con più tracce?',
        answer: 'Sì. Se ci sono più tracce leggibili puoi scegliere la lingua, il doppiaggio o un’altra traccia. Puoi ascoltarla se il browser riesce a decodificarla.',
      },
      {
        question: 'Perché riesco a estrarre il suono anche se il video non si riproduce?',
        answer: 'Immagini e suono possono usare codec diversi. Anche se il browser non decodifica le immagini, l’estrazione può riuscire se lo strumento legge ed elabora la traccia scelta.',
      },
      {
        question: 'Posso estrarre l’audio da più video insieme?',
        answer: 'Sì. Aggiungi i video, scegli il formato e avvia l’elaborazione. Scarica i risultati singolarmente o, se le dimensioni lo consentono, in un archivio ZIP.',
      },
      {
        question: 'I miei video vengono caricati su un server?',
        answer: 'No. Lettura, estrazione, ascolto, conversione ed esportazione avvengono nel browser. I video restano sul dispositivo.',
      },
    ],
  },
  nl: {
    title: 'Audio uit video halen – MP4 omzetten naar MP3 of WAV | Tool4Furry',
    h1: videoToAudioCopy.nl.title,
    description: 'Haal audio uit MP4, MOV, MKV en WebM. Bewaar het originele spoor of zet het om naar MP3, WAV, FLAC, M4A of OGG. Knip en download lokaal, ook in batches.',
    intro: 'Haal het geluid dat je nodig hebt uit een video. Bewaar het oorspronkelijke audiospoor of zet het om naar MP3, WAV of een ander gangbaar formaat. Kies een spoor, knip een fragment uit en download meerdere bestanden tegelijk. Alles gebeurt in je browser.',
    steps: [
      '**Voeg video’s toe.** Kies een of meer bestanden op je apparaat of sleep ze naar het werkgebied.',
      '**Stel de uitvoer in.** Kies Origineel of het gewenste audioformaat. Onder Geavanceerd kun je de codering aanpassen.',
      '**Kies de audio.** Wissel van spoor, luister naar de audio of selecteer bij het omzetten een fragment.',
      '**Extraheer en download.** Start de verwerking en sla één bestand op of download meerdere resultaten in een ZIP-bestand.',
    ],
    limitations: [
      'Gangbare containers zoals MP4, MOV, MKV en WebM worden ondersteund. Welke audiosporen en codecs je kunt gebruiken, hangt af van de browser en het bestand.',
      'Origineel kopieert compatibele audio zonder die opnieuw te coderen. Kies een conversieformaat om te knippen of de samplefrequentie of het aantal kanalen te wijzigen.',
      'Elke video mag maximaal 2 GiB groot zijn. Wat je kunt verwerken hangt af van je apparaat, browser en uitvoerformaat. In geschikte browsers kun je grote audiobestanden direct op schijf opslaan.',
    ],
    features: [
      '**Originele audio.** Haal het audiospoor uit de video zonder opnieuw te coderen.',
      '**Audio omzetten.** Exporteer naar MP3, WAV, FLAC, M4A of OGG om te luisteren, te bewerken of in een project te gebruiken.',
      '**Spoor kiezen.** Kies bij meerdere sporen de gewenste taal, nasynchronisatie of een ander audiospoor.',
      '**Knippen en beluisteren.** Selecteer een fragment in de golfvorm en luister ernaar voordat je het exporteert.',
      '**Meerdere bestanden.** Voeg meerdere video’s tegelijk toe. Elk bestand wordt apart verwerkt en is afzonderlijk te downloaden.',
      '**Lokale verwerking.** Audio extraheren, omzetten en exporteren gebeurt in je browser zonder dat je video’s hoeft te uploaden.',
    ],
    faq: [
      {
        question: 'Hoe zet ik een MP4-video om naar MP3?',
        answer: 'Voeg het MP4-bestand toe, kies MP3, klik op Audio extraheren en download het bestand. Snel biedt vaste kwaliteitsprofielen. Onder Geavanceerd kun je de bitrate, samplefrequentie en het aantal kanalen aanpassen.',
      },
      {
        question: 'Hoe haal ik audio uit een video zonder kwaliteitsverlies?',
        answer: 'Kies Origineel. Als de codec bij de uitvoercontainer past, wordt de gecodeerde audio direct gekopieerd. Zo vermijd je extra kwaliteitsverlies door hercodering. De container, metadata en tijdstempels kunnen afwijken van het origineel.',
      },
      {
        question: 'Kies ik MP3, WAV of FLAC?',
        answer: 'MP3 is klein en werkt op veel apparaten, handig om te luisteren en te delen. WAV is geschikt voor montage en verdere bewerking. FLAC gebruikt verliesvrije compressie om audio te bewaren. Wil je het bestaande geluid behouden, probeer dan eerst Origineel.',
      },
      {
        question: 'Kan ik een deel van het geluid uit een video halen?',
        answer: 'Ja. Kies een conversieformaat en open Beluisteren en bijsnijden onder Snel of Geavanceerd. Selecteer het fragment en exporteer het. Met Origineel krijg je altijd het hele spoor.',
      },
      {
        question: 'Kan ik één audiospoor uit meerdere sporen kiezen?',
        answer: 'Ja. Als er meerdere leesbare sporen zijn, kun je een taal, nasynchronisatie of ander spoor kiezen. Je kunt het beluisteren als je browser het kan decoderen.',
      },
      {
        question: 'Waarom kan ik geluid uit een video halen die niet afspeelt?',
        answer: 'Beeld en geluid kunnen verschillende codecs gebruiken. Ook als de browser het beeld niet kan decoderen, kan de extractie lukken als het gekozen audiospoor leesbaar en verwerkbaar is.',
      },
      {
        question: 'Kan ik audio uit meerdere video’s tegelijk halen?',
        answer: 'Ja. Voeg de video’s samen toe, kies het uitvoerformaat en start de verwerking. Download de resultaten afzonderlijk of, als de totale grootte het toelaat, in één ZIP-bestand.',
      },
      {
        question: 'Worden mijn video’s naar een server geüpload?',
        answer: 'Nee. Het lezen van de video, extraheren, beluisteren, omzetten en exporteren gebeurt lokaal in je browser. Je video’s blijven op je apparaat.',
      },
    ],
  },
  pl: {
    title: 'Wyodrębnij dźwięk z wideo – MP4 na MP3 lub WAV | Tool4Furry',
    h1: videoToAudioCopy.pl.title,
    description: 'Wyodrębnij dźwięk z MP4, MOV, MKV i WebM. Zachowaj oryginał lub konwertuj do MP3, WAV, FLAC, M4A i OGG. Przycinaj i pobieraj wiele plików lokalnie.',
    intro: 'Wyodrębnij z filmu potrzebny dźwięk. Zachowaj oryginalną ścieżkę albo przekonwertuj ją do MP3, WAV lub innego popularnego formatu. Możesz zmienić ścieżkę, wyciąć fragment i pobrać kilka plików naraz. Wszystko odbywa się w przeglądarce.',
    steps: [
      '**Dodaj filmy.** Wybierz jeden lub więcej plików z urządzenia albo przeciągnij je do obszaru roboczego.',
      '**Ustaw format.** Wybierz Oryginał lub docelowy format audio. W trybie zaawansowanym możesz dostosować kodowanie.',
      '**Wybierz dźwięk.** Zmień ścieżkę, odsłuchaj ją lub wskaż fragment do konwersji.',
      '**Wyodrębnij i pobierz.** Rozpocznij przetwarzanie i zapisz jeden plik albo pobierz kilka w archiwum ZIP.',
    ],
    limitations: [
      'Narzędzie obsługuje popularne kontenery, m.in. MP4, MOV, MKV i WebM. Dostępne ścieżki i kodeki zależą od przeglądarki i pliku.',
      'Tryb Oryginał kopiuje zgodne dane audio bez ponownego kodowania. Aby wyciąć fragment, zmienić częstotliwość próbkowania lub liczbę kanałów, wybierz format konwersji.',
      'Jeden film może mieć do 2 GiB. Możliwości przetwarzania zależą od urządzenia, przeglądarki i formatu wyjściowego. W obsługiwanych przeglądarkach duże pliki można zapisywać bezpośrednio na dysku.',
    ],
    features: [
      '**Oryginalna ścieżka.** Zachowaj dźwięk z filmu bez ponownego kodowania.',
      '**Konwersja audio.** Eksportuj do MP3, WAV, FLAC, M4A lub OGG, aby słuchać, montować lub przygotować materiały do projektu.',
      '**Wybór ścieżki.** W filmie z kilkoma ścieżkami wybierz język, dubbing lub inne nagranie.',
      '**Przycinanie i odsłuch.** Zaznacz fragment na wykresie fali i odsłuchaj go przed eksportem.',
      '**Przetwarzanie wsadowe.** Dodaj kilka filmów naraz. Każdy plik jest przetwarzany osobno i można go pobrać oddzielnie.',
      '**Praca lokalna.** Wyodrębnianie, konwersja i eksport odbywają się w przeglądarce bez wysyłania filmów.',
    ],
    faq: [
      {
        question: 'Jak przekonwertować film MP4 na MP3?',
        answer: 'Dodaj MP4, wybierz format MP3, kliknij „Wyodrębnij dźwięk” i pobierz plik. Tryb szybki oferuje gotowe ustawienia jakości. W trybie zaawansowanym możesz zmienić przepływność, częstotliwość próbkowania i liczbę kanałów.',
      },
      {
        question: 'Jak wyodrębnić dźwięk bez utraty jakości?',
        answer: 'Wybierz Oryginał. Jeśli kodek jest zgodny z kontenerem wyjściowym, dane są kopiowane bezpośrednio, bez dodatkowej utraty jakości przy ponownym kodowaniu. Kontener, metadane i znaczniki czasu mogą różnić się od oryginału.',
      },
      {
        question: 'Co wybrać — MP3, WAV czy FLAC?',
        answer: 'MP3 zajmuje mało miejsca i działa na wielu urządzeniach, więc dobrze nadaje się do słuchania i udostępniania. WAV sprawdzi się przy montażu i obróbce. FLAC kompresuje bezstratnie i ułatwia archiwizację. Aby zachować dźwięk z filmu, zacznij od opcji Oryginał.',
      },
      {
        question: 'Czy mogę wyodrębnić tylko fragment dźwięku?',
        answer: 'Tak. Wybierz format konwersji i otwórz „Odsłuchaj i przytnij” w trybie szybkim lub zaawansowanym. Zaznacz zakres i wyeksportuj fragment. Tryb Oryginał zapisuje tylko całe ścieżki.',
      },
      {
        question: 'Czy mogę wybrać jedną z kilku ścieżek dźwiękowych?',
        answer: 'Tak. Jeśli można odczytać kilka ścieżek, wybierz język, dubbing lub inne nagranie. Jeśli przeglądarka obsługuje jego dekodowanie, możesz go odsłuchać.',
      },
      {
        question: 'Dlaczego mogę wyodrębnić dźwięk, choć film się nie odtwarza?',
        answer: 'Obraz i dźwięk mogą korzystać z różnych kodeków. Nawet gdy przeglądarka nie dekoduje obrazu, można wyodrębnić dźwięk, jeśli narzędzie odczyta i przetworzy wybraną ścieżkę.',
      },
      {
        question: 'Czy mogę wyodrębnić dźwięk z kilku filmów naraz?',
        answer: 'Tak. Dodaj filmy, ustaw format i rozpocznij przetwarzanie. Gotowe pliki pobierzesz osobno lub razem w ZIP, jeśli pozwala na to ich łączny rozmiar.',
      },
      {
        question: 'Czy moje filmy są wysyłane na serwer?',
        answer: 'Nie. Odczyt filmu, wyodrębnianie, odsłuch, konwersja i eksport odbywają się w przeglądarce. Pliki pozostają na urządzeniu.',
      },
    ],
  },
  tr: {
    title: 'Videodan ses çıkarma – MP4’ü MP3 veya WAV’a dönüştürün | Tool4Furry',
    h1: videoToAudioCopy.tr.title,
    description: 'MP4, MOV, MKV ve WebM’den ses çıkarın. Orijinali koruyun veya MP3, WAV, FLAC, M4A ya da OGG’ye dönüştürün. Tarayıcıda kırpın ve toplu indirin.',
    intro: 'Videodan istediğiniz sesi alın. Orijinal ses parçasını koruyun veya MP3, WAV gibi yaygın bir biçime dönüştürün. Parçalar arasında geçiş yapabilir, bir bölümü kesip alabilir ve birden çok dosyayı birlikte indirebilirsiniz. Tüm işlemler tarayıcınızda gerçekleşir.',
    steps: [
      '**Video ekleyin.** Cihazınızdan bir veya daha fazla video seçin ya da çalışma alanına sürükleyin.',
      '**Çıkışı ayarlayın.** Orijinal seçeneğini veya istediğiniz ses biçimini seçin. Gelişmiş modda kodlama ayarlarını değiştirebilirsiniz.',
      '**Sesi seçin.** Parçayı değiştirin, dinleyin veya dönüştürme sırasında istediğiniz bölümü seçin.',
      '**Sesi çıkarın ve indirin.** İşlemi başlatıp tek bir dosyayı kaydedin veya birkaç sonucu ZIP olarak indirin.',
    ],
    limitations: [
      'MP4, MOV, MKV ve WebM gibi yaygın video kapsayıcıları desteklenir. İşlenebilen ses parçaları ve kodekler tarayıcınıza ve dosyaya bağlıdır.',
      'Orijinal modu uyumlu ses verilerini yeniden kodlamadan kopyalar. Bir bölümü almak, örnekleme hızını veya kanal sayısını değiştirmek için dönüştürme biçimi seçin.',
      'Her video en fazla 2 GiB olabilir. İşleme kapasitesi cihaza, tarayıcıya ve çıkış biçimine bağlıdır. Destekleyen tarayıcılarda büyük ses dosyalarını doğrudan diske kaydedebilirsiniz.',
    ],
    features: [
      '**Orijinal ses.** Videodaki sesi yeniden kodlamadan çıkarın.',
      '**Biçim dönüştürme.** Dinleme, düzenleme ve projeleriniz için MP3, WAV, FLAC, M4A veya OGG olarak dışa aktarın.',
      '**Parça seçimi.** Birden çok ses parçası içeren videolarda dili, dublajı veya başka bir parçayı seçin.',
      '**Kırpma ve dinleme.** Dalga biçiminde bir aralık seçin ve dışa aktarmadan önce dinleyin.',
      '**Toplu işleme.** Aynı anda birden çok video ekleyin. Her dosya ayrı işlenir ve tek tek indirilebilir.',
      '**Yerel işleme.** Videoları yüklemeden tarayıcınızda sesi çıkarın, dönüştürün ve dışa aktarın.',
    ],
    faq: [
      {
        question: 'MP4 videoyu MP3’e nasıl dönüştürürüm?',
        answer: 'MP4 dosyasını ekleyin, MP3’ü seçin, Sesi çıkar düğmesine basın ve dosyayı indirin. Hızlı mod hazır kalite ayarları sunar. Gelişmiş modda bit hızını, örnekleme hızını ve kanal sayısını değiştirebilirsiniz.',
      },
      {
        question: 'Videodan kalite kaybı olmadan nasıl ses çıkarırım?',
        answer: 'Orijinal seçeneğini kullanın. Ses kodeki çıkış kapsayıcısıyla uyumluysa veriler doğrudan kopyalanır ve yeniden kodlamadan kaynaklanan ek kayıp olmaz. Kapsayıcı, üst veriler ve zaman damgaları farklı olabilir.',
      },
      {
        question: 'MP3, WAV veya FLAC biçimlerinden hangisini seçmeliyim?',
        answer: 'MP3 az yer kaplar ve birçok cihazda çalışır, bu yüzden dinlemek ve paylaşmak için uygundur. WAV düzenleme ve sonraki işlemler için idealdir. FLAC kayıpsız sıkıştırmayla arşivlemeye uygundur. Yalnızca mevcut sesi saklamak için önce Orijinal seçeneğini deneyin.',
      },
      {
        question: 'Sesin yalnızca bir bölümünü çıkarabilir miyim?',
        answer: 'Evet. Bir dönüştürme biçimi seçip Hızlı veya Gelişmiş modda Dinle ve kırp seçeneğini açın. Aralığı seçin ve dışa aktarın. Orijinal modu yalnızca parçanın tamamını çıkarır.',
      },
      {
        question: 'Birden çok ses parçasından birini seçebilir miyim?',
        answer: 'Evet. Okunabilen birden fazla parça varsa istediğiniz dili, dublajı veya başka bir parçayı seçebilirsiniz. Tarayıcınız kodunu çözebiliyorsa parçayı dinleyebilirsiniz.',
      },
      {
        question: 'Video oynatılamadığı hâlde sesi neden çıkarabiliyorum?',
        answer: 'Görüntü ve ses farklı kodekler kullanabilir. Tarayıcı görüntünün kodunu çözemese de araç seçilen ses parçasını okuyup işleyebiliyorsa ses çıkarılabilir.',
      },
      {
        question: 'Birden çok videodan aynı anda ses çıkarabilir miyim?',
        answer: 'Evet. Videoları birlikte ekleyin, çıkış biçimini seçin ve işlemi başlatın. Sonuçları ayrı ayrı veya toplam boyut uygunsa ZIP olarak indirebilirsiniz.',
      },
      {
        question: 'Videolarım sunucuya yükleniyor mu?',
        answer: 'Hayır. Videoyu okuma, sesi çıkarma, dinleme, dönüştürme ve dışa aktarma işlemleri tarayıcınızda yapılır. Videolar cihazınızda kalır.',
      },
    ],
  },
  id: {
    title: 'Ekstrak audio dari video – Ubah MP4 ke MP3 atau WAV | Tool4Furry',
    h1: videoToAudioCopy.id.title,
    description: 'Ekstrak audio dari MP4, MOV, MKV, dan WebM. Simpan trek asli atau ubah ke MP3, WAV, FLAC, M4A, dan OGG. Potong dan unduh sekaligus tanpa mengunggah video.',
    intro: 'Ambil suara yang Anda butuhkan dari video. Simpan trek aslinya atau ubah ke format umum seperti MP3 dan WAV. Anda bisa memilih trek, mengambil cuplikan, dan mengunduh beberapa berkas sekaligus. Semua proses berlangsung di peramban Anda.',
    steps: [
      '**Tambahkan video.** Pilih satu atau beberapa berkas dari perangkat atau seret ke area kerja.',
      '**Atur keluaran.** Pilih Asli atau format audio yang diinginkan. Mode Lanjutan memungkinkan Anda menyesuaikan pengaturan pengodean.',
      '**Pilih audio.** Ganti trek, dengarkan audionya, atau pilih cuplikan saat mengonversi.',
      '**Ekstrak dan unduh.** Mulai pemrosesan, lalu simpan satu berkas audio atau unduh beberapa hasil sekaligus dalam ZIP.',
    ],
    limitations: [
      'Kontainer video umum seperti MP4, MOV, MKV, dan WebM didukung. Trek dan kodek yang dapat diproses bergantung pada peramban dan berkas Anda.',
      'Mode Asli menyalin data audio yang kompatibel tanpa pengodean ulang. Untuk memotong cuplikan atau mengubah laju sampel dan jumlah kanal, pilih format konversi.',
      'Ukuran tiap video maksimal 2 GiB. Kemampuan pemrosesan bergantung pada perangkat, peramban, dan format keluaran. Di peramban yang mendukungnya, berkas audio besar dapat disimpan langsung ke perangkat.',
    ],
    features: [
      '**Trek asli.** Ambil audio dari video tanpa mengodekannya ulang.',
      '**Konversi format.** Ekspor ke MP3, WAV, FLAC, M4A, atau OGG untuk didengarkan, disunting, atau dipakai dalam proyek lain.',
      '**Pilihan trek.** Pilih bahasa, sulih suara, atau trek lain dari video dengan beberapa trek audio.',
      '**Potong dan dengarkan.** Tandai rentang waktu pada bentuk gelombang dan dengarkan cuplikan sebelum mengekspornya.',
      '**Pemrosesan massal.** Tambahkan beberapa video sekaligus. Setiap berkas diproses terpisah dan dapat diunduh sendiri.',
      '**Pemrosesan lokal.** Ekstraksi, konversi, dan ekspor berlangsung di peramban tanpa mengunggah video.',
    ],
    faq: [
      {
        question: 'Bagaimana cara mengubah video MP4 menjadi MP3?',
        answer: 'Tambahkan MP4, pilih MP3 sebagai format keluaran, klik Ekstrak audio, lalu unduh hasilnya. Mode Cepat menawarkan pilihan kualitas siap pakai. Di mode Lanjutan, Anda dapat mengatur bitrate, laju sampel, dan jumlah kanal.',
      },
      {
        question: 'Bagaimana cara mengambil audio tanpa mengurangi kualitas?',
        answer: 'Pilih Asli. Jika kodek audio kompatibel dengan kontainer keluaran, data audio disalin langsung tanpa penurunan kualitas tambahan akibat pengodean ulang. Kontainer, metadata, dan penanda waktu dapat berbeda dari sumbernya.',
      },
      {
        question: 'Sebaiknya pilih MP3, WAV, atau FLAC?',
        answer: 'MP3 berukuran kecil dan didukung banyak perangkat sehingga cocok untuk didengarkan dan dibagikan. WAV cocok untuk penyuntingan dan pengolahan lanjutan. FLAC memakai kompresi tanpa kehilangan kualitas untuk arsip audio. Jika hanya ingin menyimpan audio yang sudah ada, coba Asli terlebih dahulu.',
      },
      {
        question: 'Bisakah saya mengambil sebagian audio saja?',
        answer: 'Bisa. Pilih format konversi dan buka Dengarkan dan potong dalam mode Cepat atau Lanjutan. Pilih rentang waktu dan ekspor cuplikan. Mode Asli hanya mengekstrak seluruh trek.',
      },
      {
        question: 'Bisakah saya memilih satu trek dari video dengan beberapa trek audio?',
        answer: 'Bisa. Jika ada beberapa trek yang terbaca, pilih bahasa, sulih suara, atau trek yang Anda perlukan. Anda bisa mendengarkannya jika peramban mendukung dekode trek itu.',
      },
      {
        question: 'Mengapa audionya bisa diambil meskipun video tidak bisa diputar?',
        answer: 'Gambar dan suara dapat memakai kodek yang berbeda. Meski peramban tidak dapat mendekode gambar, audio masih bisa diekstrak jika alat dapat membaca dan memproses trek yang dipilih.',
      },
      {
        question: 'Bisakah saya mengambil audio dari beberapa video sekaligus?',
        answer: 'Bisa. Tambahkan video sekaligus, pilih format keluaran, lalu mulai proses. Hasilnya dapat diunduh satu per satu atau sebagai ZIP jika ukuran totalnya memungkinkan.',
      },
      {
        question: 'Apakah video saya diunggah ke server?',
        answer: 'Tidak. Pembacaan video, ekstraksi, pemutaran, konversi, dan ekspor audio dilakukan di peramban Anda. Video tetap berada di perangkat Anda.',
      },
    ],
  },
} satisfies Record<keyof typeof videoToAudioCopy, ToolPageContent>;
