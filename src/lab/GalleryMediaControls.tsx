import { useState } from 'react';
import { MediaRangeTimeline } from '../ui/MediaRangeTimeline';
import { SeekBar } from '../ui/SeekBar';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import s from './GalleryMediaControls.module.scss';

const duration = 8;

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
