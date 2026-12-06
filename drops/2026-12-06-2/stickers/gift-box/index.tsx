import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Gift Box',
  description: 'A chunky crayon present with a gold ribbon and a floppy bow, for "gift a Santa video" posts and checkout pages.',
  tags: ['gift', 'present', 'christmas', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6F87', accent: '#FFB627', ink: '#5A1238' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  plum: { fill: '#9B5DE5', accent: '#FFB627', ink: '#2E0F4A' },
  frost: { fill: '#8ED1E0', accent: '#FF4F6D', ink: '#163A5F' },
};

export default function GiftBox(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Gift box">
      {/* box, then the wider lid */}
      <Doodle shape={sk.rect(52, 116, 152, 106, 10)} />
      <Doodle shape={sk.rect(40, 88, 176, 36, 10)} fill={tint(p.fill, 0.12)} />
      {/* ribbon bands */}
      <Doodle shape={sk.rect(114, 124, 28, 98, 3)} fill={p.accent} />
      <Doodle shape={sk.rect(112, 88, 32, 36, 3)} fill={p.accent} />
      {/* bow: two loops and two tails */}
      <Doodle shape={sk.curve([[124, 86], [100, 40], [62, 34], [56, 66], [84, 84]], true)} fill={p.accent} />
      <Doodle shape={sk.curve([[132, 86], [158, 38], [196, 34], [202, 66], [172, 84]], true)} fill={p.accent} />
      <Doodle shape={sk.circle(128, 86, 12)} fill={tint(p.accent, -0.12)} />
      {/* a sparkle tag */}
      <Doodle shape={sk.sparkle(182, 166, 14, 0.34)} fill={tint(p.fill, 0.75)} hatch={false} />
      <Line shape={sk.curve([[64, 140], [64, 196]])} ink={tint(p.fill, 0.5)} weight={p.weight * 0.9} />
    </Sticker>
  );
}
