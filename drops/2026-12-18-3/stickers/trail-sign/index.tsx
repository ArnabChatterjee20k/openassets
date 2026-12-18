import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Trail Sign',
  description: 'A wooden trail signpost with two arrow boards pointing opposite ways: the Waymark idea of one app, one route, as a doodle.',
  tags: ['signpost', 'route', 'direction', 'trail', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C6EE6A', accent: '#FFAE5C', ink: '#33502A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  timber: { fill: '#E9C48F', accent: '#F7E3B5', ink: '#5A3A1E' },
  ultraviolet: { fill: '#C9A3FF', accent: '#FF8CC2', ink: '#3F1A66' },
};

export default function TrailSign(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Trail sign">
      {/* grass tuft and post first so the boards overlap them */}
      <Doodle shape={sk.ellipse(128, 226, 58, 10)} fill="#7FB255" hatch={false} />
      <Doodle shape={sk.rect(116, 40, 24, 188, 8)} fill="#B98454" />
      {/* right-pointing board */}
      <Doodle shape={sk.poly([[52, 62], [192, 62], [224, 88], [192, 114], [52, 114]])} />
      {/* left-pointing board */}
      <Doodle shape={sk.poly([[204, 132], [64, 132], [32, 158], [64, 184], [204, 184]])} fill={p.accent} />
      {/* lettering scribbles */}
      <Line shape={sk.curve([[72, 88], [104, 85], [134, 90], [166, 86]])} weight={p.weight * 0.9} />
      <Line shape={sk.curve([[90, 158], [120, 155], [150, 160], [182, 156]])} weight={p.weight * 0.9} />
    </Sticker>
  );
}
