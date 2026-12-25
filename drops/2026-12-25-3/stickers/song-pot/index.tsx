import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Song Pot',
  description: 'A clay jug with a pair of notes floating out of it: the single, fresh from the kiln.',
  tags: ['pot', 'vase', 'music notes', 'pottery', 'song', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D9694F', accent: '#F2A541', ink: '#5A2115' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  glaze: { fill: '#8FB09A', accent: '#F2A541', ink: '#2A4033' },
  dusk: { fill: '#FF8E5E', accent: '#FFD27F', ink: '#5B2147' },
};

const HALF: Pt[] = [[24, 110], [20, 122], [27, 134], [50, 150], [59, 172], [52, 196], [36, 214], [30, 224]];
const jug: Pt[] = [...HALF.map(([x, y]): Pt => [112 + x, y]), ...[...HALF].reverse().map(([x, y]): Pt => [112 - x, y])];

export default function SongPot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pot with music notes">
      <Line shape={sk.curve([[134, 120], [168, 114], [184, 134], [164, 158]])} weight={p.weight * 1.7} />
      <Doodle shape={sk.curve(jug, true)} />
      <Doodle shape={sk.ellipse(112, 110, 27, 8)} fill={tint(p.fill, -0.35)} />
      {/* A glazed band with a wave thumbed into it. */}
      <Doodle shape={sk.curve([[57, 164], [112, 172], [167, 164], [169, 184], [112, 193], [55, 184]], true)} fill={p.accent} outline={false} />
      <Line shape={sk.wave(66, 178, 92, 5, 3)} weight={p.weight * 0.8} />
      {/* Joined notes. */}
      <Doodle shape={sk.ellipse(122, 82, 13, 10, -18)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.ellipse(170, 68, 13, 10, -18)} fill={p.ink} hatch={false} />
      <Line shape={[sk.curve([[134, 82], [134, 60], [134, 38]]), sk.curve([[182, 68], [182, 46], [182, 25]])]} weight={p.weight * 1.1} />
      <Doodle shape={sk.poly([[132, 34], [184, 20], [184, 36], [132, 50]])} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
      <Doodle shape={sk.sparkle(76, 62, 20)} fill={p.accent} />
    </Sticker>
  );
}
