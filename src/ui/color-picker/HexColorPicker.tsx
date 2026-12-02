import { HexColorPicker as ColorfulHexPicker } from 'react-colorful';
import './color-picker.css';

export function HexColorPicker({ color, onChange, label, lang }: {
  color: string;
  onChange: (color: string) => void;
  label?: string;
  lang?: string;
}) {
  return (
    <div data-palette-color-picker role={label ? 'group' : undefined} aria-label={label}>
      <ColorfulHexPicker color={color} onChange={onChange} lang={lang} />
    </div>
  );
}
