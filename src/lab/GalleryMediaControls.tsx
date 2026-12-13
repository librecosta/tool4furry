import { useState } from 'react';
import previewImage from '../assets/tool-icons/background-remover-128.png?url&no-inline';
import { ImagePreviewViewport } from '../tools/image/ImagePreviewViewport';
import { MediaRangeTimeline } from '../ui/MediaRangeTimeline';
import { SeekBar } from '../ui/SeekBar';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import s from './GalleryMediaControls.module.scss';

const duration = 8;

export function GalleryCanvasPreview(props: GalleryContext) {
  const zh = props.locale === 'zh';
  const labels = zh ? {
    fit: '适应画布', actual: '实际大小', zoomIn: '放大', zoomOut: '缩小', reset: '重置视图',
    viewport: '图像画布', instructions: '使用滚轮缩放，拖动平移。', loading: '正在加载图像', error: '无法加载图像',
  } : {
    fit: 'Fit to canvas', actual: 'Actual size', zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Reset view',
    viewport: 'Image canvas', instructions: 'Use the wheel to zoom and drag to pan.', loading: 'Loading image', error: 'Could not load image',
  };
  return <GalleryExample {...props} title={zh ? '画布查看工具' : 'Canvas Preview Controls'}
    source={['src/tools/image/CanvasToolButton.tsx', 'src/tools/image/ImagePreviewViewport.tsx', 'src/styles/_image-preview.scss']}
    consumers={[[zh ? 'Telegram 贴纸制作' : 'Telegram Sticker Maker', 'telegram-sticker-maker'],
      [props.t.galleryBackgroundRemover, 'background-remover'], ['EXIF Metadata', 'exif-metadata']]}
    snippet={'<CanvasToolButton icon={PlusIcon} label={labels.zoomIn}\n  shortcut={{ label: "+ / =", aria: "Plus =" }} onClick={zoomIn} />'}>
    <div className={s.canvasDemo}>
      <ImagePreviewViewport src={previewImage} width={128} height={128}
        alt={zh ? '背景移除工具图标' : 'Background Remover tool icon'} labels={labels} onError={() => {}} />
    </div>
  </GalleryExample>;
}

export function GalleryMediaControls(props: GalleryContext) {
  const zh = props.locale === 'zh';
  const [position, setPosition] = useState(2.5);
  const [range, setRange] = useState({ start: 1, end: 5 });
  const consumers = [[zh ? 'Telegram 贴纸制作' : 'Telegram Sticker Maker', 'telegram-sticker-maker']] as const;
  return <>
    <GalleryExample {...props} title={zh ? '播放进度条' : 'Seek Bar'}
      source={['src/ui/SeekBar.tsx', 'src/ui/MediaControls.module.scss']} consumers={consumers}
      snippet={'<SeekBar label="Playback position" duration={8} position={time} onSeek={setTime} />'}>
      <div className={s.seekDemo}>
        <SeekBar label={zh ? '播放位置' : 'Playback position'} duration={duration} position={position} onSeek={setPosition} />
        <span>{position.toFixed(2)} / {duration.toFixed(2)} s</span>
      </div>
    </GalleryExample>
    <GalleryExample {...props} title={zh ? '媒体选区时间轴' : 'Media Range Timeline'}
      source={['src/ui/MediaRangeTimeline.tsx', 'src/ui/MediaControls.module.scss']} consumers={consumers}
      snippet={'<MediaRangeTimeline label="Clip timeline" labels={handleLabels} duration={8}\n  position={time} range={range} onSeek={setTime} onRangeChange={setRange}>\n  {thumbnails}\n</MediaRangeTimeline>'}>
      <MediaRangeTimeline label={zh ? '片段时间轴' : 'Clip timeline'}
        labels={zh ? { head: '播放头', start: '开始', end: '结束', move: '移动选区' }
          : { head: 'Playhead', start: 'Start', end: 'End', move: 'Move selection' }}
        duration={duration} position={position} range={range} onSeek={setPosition} onRangeChange={setRange}>
        <div className={s.sampleFrames} />
      </MediaRangeTimeline>
      <span className={s.demoTime}>{range.start.toFixed(2)} – {range.end.toFixed(2)} s</span>
    </GalleryExample>
  </>;
}
