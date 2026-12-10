import type { BadgePhysical, BadgeTemplate } from './badge-document';

export type Rect = Readonly<{ x: number; y: number; width: number; height: number }>;
export type FaceSize = Pick<BadgePhysical, 'width' | 'height' | 'orientation' | 'hole'>;

type Content = { image: boolean; identity: boolean; details: boolean; qrSize?: number };
type TemplateLayout = {
  image?: Rect;
  info?: Rect;
  details?: Rect;
  qrBox?: Rect;
  align: 'left' | 'center';
};

function split(area: Rect, axis: 'x' | 'y', fraction: number, gap: number): [Rect, Rect] {
  const dimension = axis === 'x' ? 'width' : 'height';
  const length = (area[dimension] - gap) * fraction;
  return [{ ...area, [dimension]: length },
    { ...area, [axis]: area[axis] + length + gap, [dimension]: area[dimension] - length - gap }];
}

function square(area: Rect, scale = 1): Rect {
  const size = Math.min(area.width, area.height) * scale;
  return { x: area.x + (area.width - size) / 2, y: area.y + (area.height - size) / 2, width: size, height: size };
}

export function templateLayout(physical: FaceSize, template: BadgeTemplate, content: Content, area?: Rect): TemplateLayout {
  const { width, height, hole, orientation } = physical;
  const edge = Math.min(width, height);
  const margin = Math.min(7, Math.max(4.2, edge * 0.065));
  const top = Math.max(margin, hole.topInset + hole.radius + margin * 0.55);
  const safe = area ?? { x: margin, y: top, width: width - 2 * margin, height: height - top - margin };
  const gap = Math.min(4, edge * 0.043, safe.width * 0.09, safe.height * 0.09);
  const wide = orientation === 'landscape';
  const { image, identity, details, qrSize } = content;
  const text = identity || details;

  function withQr(area: Rect, occupied: boolean, prominent = false) {
    if (!qrSize) return { copy: area };
    if (!occupied) return { qrBox: square(area, 0.9) };
    const horizontal = area.width >= area.height;
    const long = horizontal ? area.width : area.height;
    const short = horizontal ? area.height : area.width;
    const ratio = (prominent ? 0.54 : 0.43) + qrSize / 1300;
    const qrSpan = Math.min(short, (long - gap) * ratio);
    const [copy, code] = split(area, horizontal ? 'x' : 'y', 1 - qrSpan / (long - gap), gap);
    return { copy, qrBox: square(code) };
  }

  function splitText(area?: Rect) {
    if (!area || !text) return {};
    if (!identity) return { details: area };
    if (!details) return { info: area };
    const [info, notes] = split(area, 'y', 0.43, gap * 0.6);
    return { info, details: notes };
  }

  if (image && !text && !qrSize) return { image: safe, align: 'center' };

  if (template === 'portrait' || template === 'showcase') {
    const poster = template === 'showcase';
    let imageArea: Rect | undefined;
    let textArea = safe;
    if (image) {
      if (poster && wide) [textArea, imageArea] = split(safe, 'x', 0.42, gap);
      else [imageArea, textArea] = split(safe, wide ? 'x' : 'y', poster ? 0.69 : 0.58, gap);
    }
    const { copy, qrBox } = withQr(textArea, text);
    return { image: imageArea, info: text ? copy : undefined, qrBox, align: poster ? 'left' : 'center' };
  }

  if (template === 'profile') {
    if (image && !wide && identity && (details || qrSize)) {
      const [header, body] = split(safe, 'y', 0.43, gap);
      const [avatar, info] = split(header, 'x', 0.38, gap);
      const { copy, qrBox } = withQr(body, details);
      return { image: square(avatar), info, details: details ? copy : undefined, qrBox, align: 'left' };
    }
    const [avatar, body] = image ? split(safe, wide ? 'x' : 'y', 0.30, gap) : [undefined, safe];
    const { copy, qrBox } = withQr(body, text);
    return { image: avatar && square(avatar), ...splitText(copy), qrBox, align: 'left' };
  }

  // Contact reserves room for the code before laying out the other fields.
  if (!wide && image && identity && (details || qrSize)) {
    const [header, body] = split(safe, 'y', 0.40, gap);
    const [info, avatar] = split(header, 'x', 0.70, gap);
    const { copy, qrBox } = withQr(body, details, true);
    return { image: square(avatar), info, details: details ? copy : undefined, qrBox, align: 'left' };
  }
  const { copy, qrBox } = withQr(safe, image || text, true);
  if (!copy) return { qrBox, align: 'left' };
  if (!image) return { ...splitText(copy), qrBox, align: 'left' };
  const [body, avatar] = split(copy, 'x', 0.72, gap);
  return { image: square(avatar, 0.9), ...splitText(body), qrBox, align: 'left' };
}
