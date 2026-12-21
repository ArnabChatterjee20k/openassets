import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Magnifier',
  description: 'A crayon magnifying glass with a tiny rising bar chart in the lens, for keyword research, audits and "look closer" moments.',
  tags: ['search', 'keyword', 'audit', 'magnifier', 'doodle'],
};

export const schema = stickerSchema({ fill: '#3FA7A0', accent: '#D4FF3A', ink: '#1F4A3A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  coral: { fill: '#FF8A6B', accent: '#FFD36B', ink: '#6B2416' },
  lime: { fill: '#D4FF3A', accent: '#3FA7A0', ink: '#2F4A12' },
};

export default function Magnifier(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Magnifier">
      {/* Handle first, then the rim and lens over its end. */}
      <Doodle shape={sk.poly([[150, 146], [168, 128], [230, 190], [212, 208]])} />
      <Doodle shape={sk.circle(108, 106, 78)} />
      <Doodle shape={sk.circle(108, 106, 58)} fill="#F3FBF2" hatch={false} />
      {/* Rising bars inside the lens. */}
      <Doodle shape={sk.rect(76, 116, 16, 26, 3)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.rect(100, 96, 16, 46, 3)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.rect(124, 74, 16, 68, 3)} fill={p.accent} hatch={false} />
      <Line shape={sk.arc(108, 106, 44, 200, 250)} ink="#FFFFFF" weight={p.weight * 0.8} />
    </Sticker>
  );
}
