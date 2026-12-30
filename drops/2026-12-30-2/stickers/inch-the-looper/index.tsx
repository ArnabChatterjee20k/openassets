import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Inch the Looper',
  description: 'The club mascot: a looper caterpillar whose back is a dressmaker\'s tape measure. An original character.',
  tags: ['mascot', 'caterpillar', 'tape measure', 'inchworm', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B9E35A', accent: '#FFE39A', ink: '#24452B' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  tailor: { fill: '#F2C14E', accent: '#FFF3CF', ink: '#4A2A12' },
  plum: { fill: '#C9A2E0', accent: '#FFE2C4', ink: '#43204F' },
};

// The spine: a tall loop with both ends on the ground. The body is an even band either side of it.
const SPINE: Pt[] = Array.from({ length: 25 }, (_, i) => {
  const t = i / 24;
  const x = 60 + 112 * t;
  const hump = Math.sin(Math.PI * Math.min(1, t * 1.06)) ** 0.8;
  return [x + Math.sin(t * Math.PI * 2) * -20, 200 - hump * 130];
});
const normal = (i: number): Pt => {
  const a = SPINE[Math.max(0, i - 1)];
  const b = SPINE[Math.min(SPINE.length - 1, i + 1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
};
const off = (i: number, d: number): Pt => {
  const n = normal(i);
  return [SPINE[i][0] + n[0] * d, SPINE[i][1] + n[1] * d];
};
const ids = SPINE.map((_, i) => i);
const BODY: Pt[] = [...ids.map((i) => off(i, 21)), ...[...ids].reverse().map((i) => off(i, -21))];
const TAPE: Pt[] = [...ids.map((i) => off(i, 21)), ...[...ids].reverse().map((i) => off(i, 3))];

export default function InchTheLooper(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Looper caterpillar with a tape-measure back">
      {/* Feet go in first so the body covers their tops. */}
      <Line shape={[sk.curve([[50, 190], [48, 220]]), sk.curve([[70, 192], [72, 220]]), sk.curve([[150, 176], [148, 214]]), sk.curve([[166, 186], [164, 220]])]} weight={p.weight * 1.7} />
      <Doodle shape={{ pts: BODY, closed: true }} />
      <Doodle shape={{ pts: TAPE, closed: true }} fill={p.accent} hatch={false} weight={p.weight * 0.7} />
      {/* Tape marks: every third one is long. */}
      <Line shape={ids.slice(2, -4).map((i) => sk.curve([off(i, 18), off(i, i % 3 === 2 ? 6 : 12)]))} weight={p.weight * 0.6} />
      <Line shape={[sk.curve([[202, 146], [206, 122], [200, 104]]), sk.curve([[212, 148], [224, 132], [232, 114]])]} weight={p.weight} />
      <Doodle shape={sk.circle(192, 176, 37)} />
      <Doodle shape={sk.circle(181, 170, 6.5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(208, 170, 6.5)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={sk.arc(195, 179, 12, 20, 160)} weight={p.weight * 0.8} />
      <Doodle shape={sk.ellipse(172, 186, 7, 5)} fill={tint('#FF9F43', 0.1)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(217, 186, 7, 5)} fill={tint('#FF9F43', 0.1)} outline={false} hatch={false} />
    </Sticker>
  );
}
