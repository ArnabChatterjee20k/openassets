import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Ottie',
  description: "Ottie, Inkfish's original mascot: a round little octopus with dot eyes, curly arms and one arm waving a pencil.",
  tags: ['mascot', 'octopus', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8FF5DA', accent: '#FF9A7E', ink: '#0B4A5E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#2EF2C4', ink: '#123845' },
  'die-cut': { border: true },
  coral: { fill: '#FFB39E', accent: '#FF5C8A', ink: '#7A2E1E' },
  lilac: { fill: '#C9BEFF', accent: '#F49CBB', ink: '#3A2A7A' },
};

/** A tapered tentacle: a closed outline around a centre line, thick at the root, thin at the tip. */
function tentacle(c: Pt[], w0: number, w1: number): Shape {
  const n = c.length;
  const left: Pt[] = [];
  const right: Pt[] = [];
  c.forEach((q, i) => {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * (i / (n - 1))) / 2;
    left.push([q[0] - (dy / l) * w, q[1] + (dx / l) * w]);
    right.push([q[0] + (dy / l) * w, q[1] - (dx / l) * w]);
  });
  return sk.curve([...left, ...right.reverse()], true);
}

const ARMS: Pt[][] = [
  [[86, 140], [64, 168], [44, 186], [36, 208], [52, 216], [58, 202]],
  [[108, 150], [100, 184], [94, 210], [106, 226], [118, 216]],
  [[148, 150], [156, 184], [162, 210], [150, 226], [138, 216]],
  [[170, 140], [192, 166], [212, 184], [220, 206], [204, 214], [198, 200]],
];

export default function Ottie(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const shade = tint(p.fill, -0.12);
  return (
    <Sticker p={p} label="Ottie the octopus">
      {/* waving arm with the pencil, behind the head */}
      <Doodle shape={tentacle([[180, 112], [204, 94], [214, 72], [208, 56]], 26, 16)} fill={shade} />
      {/* the pencil: body, sharpened cone, lead */}
      <Doodle shape={sk.poly([[194, 70], [222, 26], [238, 36], [210, 80]])} fill={p.accent} hatch={false} />
      <Doodle shape={sk.poly([[222, 26], [238, 36], [240, 14]])} fill="#F4D9B0" hatch={false} />
      {/* arms */}
      {ARMS.map((a, i) => (
        <Doodle key={i} shape={tentacle(a, 30, 10)} fill={shade} />
      ))}
      {/* head */}
      <Doodle shape={sk.ellipse(128, 104, 66, 60)} />
      {/* face */}
      <Doodle shape={sk.circle(106, 110, 8)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(150, 110, 8)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(90, 128, 10, 6)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(166, 128, 10, 6)} fill={p.accent} outline={false} hatch={false} />
      <Line shape={sk.arc(128, 118, 11, 30, 150)} weight={p.weight * 0.7} />
      {/* head spots */}
      <Doodle shape={sk.circle(104, 70, 7)} fill={tint(p.fill, 0.55)} outline={false} hatch={false} />
      <Doodle shape={sk.circle(124, 60, 5)} fill={tint(p.fill, 0.55)} outline={false} hatch={false} />
    </Sticker>
  );
}
