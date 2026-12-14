import { videoToAudioDefinition } from '../../tools/video-to-audio/definition';
import type { ToolPageContent } from '../tool-content';

const { copy } = videoToAudioDefinition;

export const videoToAudioContent = {
  en: {
    title: 'Video to Audio – Extract MP3, WAV & Original Audio | Tool4Furry',
    h1: copy.en.title,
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
    h1: copy.zh.title,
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
} satisfies Record<keyof typeof copy, ToolPageContent>;
