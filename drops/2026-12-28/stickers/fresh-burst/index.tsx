import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Fresh Burst',
  description: 'A flower burst with a tick in the middle, to flag a new issue or a confirmed sign-up.',
  tags: ['burst', 'badge', 'new', 'flower', 'tick', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F0785A', accent: '#FFE9A8', ink: '#7A2416' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  leaf: { fill: '#9DBE62', accent: '#F6F3DC', ink: '#2F4A22' },
  gold: { fill: '#E7C04A', accent: '#FFF8E1', ink: '#5E4510' },
};

/** Nine rounded petals round a centre. */
const petals = (): Pt[] =>
  Array.from({ length: 90 }, (_, i): Pt => {
    const a = (i / 90) * Math.PI * 2;
    const r = 72 + 28 * Math.abs(Math.sin(a * 4.5)) ** 0.7;
    return [128 + Math.cos(a) * r, 128 + Math.sin(a) * r];
  });

export default function FreshBurst(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Flower burst with a tick">
      <Doodle shape={sk.curve(petals(), true)} />
      <Doodle shape={sk.circle(128, 128, 48)} fill={p.accent} hatch={false} />
      <Line shape={sk.poly([[104, 130], [122, 148], [154, 108]], { closed: false })} weight={p.weight * 2} />
    </Sticker>
  );
}
