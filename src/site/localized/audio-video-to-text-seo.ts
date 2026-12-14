import type { ToolPageContent } from '../tool-content';
import { audioVideoToTextDefinition } from '../../tools/audio-video-to-text/definition';

const { copy } = audioVideoToTextDefinition;

export const audioVideoToTextContent = {
  en: {
    title: 'Audio & Video to Text – Free AI Transcription & Subtitles | Tool4Furry',
    h1: copy.en.title,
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
    h1: copy.zh.title,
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
} satisfies Record<keyof typeof copy, ToolPageContent>;
