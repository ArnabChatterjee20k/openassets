import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Briefcase',
  description: 'A chunky crayon briefcase with a lemon clasp, for "open roles" headers, job posts and offer-day stories.',
  tags: ['briefcase', 'jobs', 'work', 'hiring', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8A1F', accent: '#FFE07A', ink: '#6B2C00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  leaf: { fill: '#3FC060', accent: '#FFE9A8', ink: '#14451F' },
  grapefruit: { fill: '#FF6F9C', accent: '#FFF1C9', ink: '#6E1433' },
};

export default function Briefcase(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Briefcase">
      {/* handle first, so the body draws over its feet */}
      <Doodle shape={sk.rect(96, 52, 64, 44, 16)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.rect(110, 66, 36, 30, 8)} fill="#FFF8E1" outline={false} hatch={false} />
      <Doodle shape={sk.rect(34, 86, 188, 134, 22)} />
      {/* lid seam */}
      <Line shape={sk.curve([[36, 140], [84, 150], [128, 154], [172, 150], [220, 140]])} />
      {/* clasp */}
      <Doodle shape={sk.rect(110, 136, 36, 30, 8)} fill={p.accent} />
      {/* a shine on the top-left */}
      <Line shape={sk.curve([[56, 112], [74, 104]])} ink={tint(p.fill, 0.55)} weight={p.weight * 1.2} />
    </Sticker>
  );
}
