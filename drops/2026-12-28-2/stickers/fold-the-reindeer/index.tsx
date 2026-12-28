import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Fold the Reindeer',
  description: "Dado's original holiday mascot: a sleepy reindeer whose antlers are folding carpenter's rules.",
  tags: ['mascot', 'reindeer', 'ruler', 'holiday', 'diy', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8DB9EE', accent: '#FFD91A', ink: '#1B3F7D' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cocoa: { fill: '#C9966B', accent: '#FFE08A', ink: '#4A2514' },
  spruce: { fill: '#7DBB95', accent: '#FFC9B8', ink: '#1D4A35' },
};

/** One stick of the folding rule: a rounded bar from a to b. */
const stick = (a: Pt, b: Pt, w = 9) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const c = (q: Pt, s: number, e: number): Pt => [q[0] - uy * w * s + ux * e, q[1] + ux * w * s + uy * e];
  return sk.poly([c(a, 1, -5), c(b, 1, 5), c(b, -1, 5), c(a, -1, -5)]);
};
const mid = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ANTLER: Pt[] = [[104, 98], [58, 86], [70, 40], [34, 34]];
const flip = (q: Pt): Pt => [256 - q[0], q[1]];

export default function FoldTheReindeer(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const thin = p.weight * 0.8;
  const antler = (m: (q: Pt) => Pt) => {
    const a = ANTLER.map(m);
    return (
      <>
        <Doodle shape={stick(a[2], a[3])} fill={p.accent} weight={thin} hatch={false} />
        <Doodle shape={stick(a[1], a[2])} fill={tint(p.accent, 0.35)} weight={thin} hatch={false} />
        <Doodle shape={stick(a[0], a[1])} fill={p.accent} weight={thin} hatch={false} />
        {/* Rule marks along the middle stick. */}
        <Line
          shape={[0.3, 0.5, 0.7].map((t) => {
            const [x, y] = mid(a[1], a[2], t);
            return sk.curve([[x - 7, y - 1], [x + 1, y + 1]]);
          })}
          weight={p.weight * 0.45}
        />
      </>
    );
  };
  return (
    <Sticker p={p} label="Reindeer mascot">
      {antler((q) => q)}
      {antler(flip)}
      <Doodle shape={sk.ellipse(66, 124, 24, 12, 18)} fill={tint(p.fill, -0.12)} />
      <Doodle shape={sk.ellipse(190, 124, 24, 12, -18)} fill={tint(p.fill, -0.12)} />
      {/* Head: wide brow, soft muzzle. */}
      <Doodle shape={sk.curve([[128, 88], [166, 96], [180, 124], [172, 158], [174, 190], [156, 218], [128, 226], [100, 218], [82, 190], [84, 158], [76, 124], [90, 96]], true)} />
      <Doodle shape={sk.ellipse(128, 194, 38, 26)} fill={tint(p.fill, 0.5)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(128, 180, 17, 12)} fill={p.accent} />
      <Line shape={[sk.arc(106, 136, 13, 10, 170), sk.arc(150, 136, 13, 10, 170)]} weight={p.weight * 1.35} />
      <Line shape={sk.arc(128, 194, 15, 20, 160)} weight={p.weight * 1.1} />
      <Doodle shape={sk.ellipse(94, 162, 9, 6)} fill="#FF9E9E" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(162, 162, 9, 6)} fill="#FF9E9E" outline={false} hatch={false} />
    </Sticker>
  );
}
