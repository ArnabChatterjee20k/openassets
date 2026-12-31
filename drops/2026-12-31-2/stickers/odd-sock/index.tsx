import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Odd Sock',
  description: 'The kit mascot: a single sock with a hopeful face, still looking for its pair. For lost-property posts and empty states.',
  tags: ['mascot', 'sock', 'character', 'laundry', 'doodle'],
};

export const schema = stickerSchema({ fill: '#4FD0C3', accent: '#F49CBB', ink: '#231942' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  violet: { fill: '#8F7EF2', accent: '#FFD9E6', ink: '#231942' },
  mustard: { fill: '#F5B83D', accent: '#FFF1D6', ink: '#4A2A0C' },
};

// Leg on the left, foot pointing right, toe lifted slightly.
const sock: Pt[] = [
  [64, 46], [64, 64], [64, 104], [63, 140], [59, 168], [64, 198], [86, 218], [118, 222], [152, 216], [186, 208], [214, 194], [224, 172], [212, 152], [188, 146], [166, 144], [153, 132], [150, 104], [150, 64], [150, 46],
];

export default function OddSock(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="A sock with a face">
      <Doodle shape={sk.curve(sock, true)} />
      {/* Toe and heel patches */}
      <Doodle shape={sk.curve([[190, 149], [212, 153], [222, 172], [212, 192], [192, 203], [181, 176]], true)} fill={p.accent} weight={p.weight * 0.7} />
      <Doodle shape={sk.curve([[63, 170], [65, 197], [86, 215], [98, 200], [88, 178]], true)} fill={p.accent} weight={p.weight * 0.7} />
      {/* Ribbed cuff */}
      <Doodle shape={sk.rect(56, 32, 102, 40, 13)} fill={p.accent} />
      <Line shape={[80, 107, 134].map((x) => sk.curve([[x, 43], [x + 1, 52], [x, 61]]))} weight={p.weight * 0.7} />
      {/* Face: looking along its own foot */}
      <Doodle shape={sk.circle(92, 104, 7)} fill={p.ink} hatch={false} weight={p.weight * 0.9} />
      <Doodle shape={sk.circle(130, 104, 7)} fill={p.ink} hatch={false} weight={p.weight * 0.9} />
      <Doodle shape={sk.circle(95, 101, 3)} fill="#FFFFFF" outline={false} hatch={false} />
      <Doodle shape={sk.circle(133, 101, 3)} fill="#FFFFFF" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(82, 126, 8, 5)} fill={tint(p.accent, -0.08)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(140, 126, 8, 5)} fill={tint(p.accent, -0.08)} outline={false} hatch={false} />
      <Line shape={sk.arc(112, 118, 12, 15, 165)} weight={p.weight * 0.9} />
      {/* "Anyone?" ticks */}
      <Line shape={[sk.curve([[178, 104], [190, 88]]), sk.curve([[190, 122], [212, 112]]), sk.curve([[172, 88], [174, 66]])]} weight={p.weight} />
    </Sticker>
  );
}
