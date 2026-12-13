import { HexColorPicker as ColorfulHexPicker } from 'react-colorful';
import './color-picker.css';

export function HexColorPicker({ color, onChange, onChangeEnd, label, lang }: {
  color: string;
  onChange: (color: string) => void;
  onChangeEnd?: (color: string) => void;
  label?: string;
  lang?: string;
}) {
  return (
    <div data-palette-color-picker role={label ? 'group' : undefined} aria-label={label}>
      <ColorfulHexPicker color={color} onChange={onChange} onChangeEnd={onChangeEnd} lang={lang} />
    </div>
  );
}
