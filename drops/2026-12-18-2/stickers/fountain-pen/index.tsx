import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Fountain Pen',
  description: 'A diagonal crayon fountain pen with a bright nib, writing a little signature flourish, for e-sign callouts.',
  tags: ['pen', 'signature', 'sign', 'doodle'],
};

export const schema = stickerSchema({ fill: '#5FC1B8', accent: '#D4FF3A', ink: '#16302F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#3FA7A0' },
  'die-cut': { border: true },
  coral: { fill: '#FF8A6B', accent: '#FFE45C', ink: '#5C1E10' },
  ink: { fill: '#3A3F4A', accent: '#C9A45C', ink: '#14161B' },
};

// The pen is drawn along a local x axis, then rotated onto the diagonal.
const ANGLE = (-38 * Math.PI) / 180;
const CX = 138;
const CY = 112;
const at = ([x, y]: Pt): Pt => [CX + x * Math.cos(ANGLE) - y * Math.sin(ANGLE), CY + x * Math.sin(ANGLE) + y * Math.cos(ANGLE)];
const capsule = (x0: number, x1: number, r: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI;
    out.push([x1 + Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI;
    out.push([x0 + Math.cos(a) * r * 0.5, Math.sin(a) * r]);
  }
  return out.map(at);
};

export default function FountainPen(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Fountain pen">
      {/* Barrel, grip, nib — back to front. */}
      <Doodle shape={sk.curve(capsule(-24, 92, 24), true)} />
      <Doodle shape={sk.poly([[-26, -17], [-62, -13], [-62, 13], [-26, 17]].map((q) => at(q as Pt)))} fill={tint(p.fill, -0.25)} />
      <Doodle shape={sk.poly([[-60, -14], [-112, 0], [-60, 14]].map((q) => at(q as Pt)))} fill={p.accent} />
      {/* Band, clip, nib slit and breather hole. */}
      <Line shape={sk.poly([[-20, -23], [-20, 23]].map((q) => at(q as Pt)), { closed: false })} weight={p.weight * 0.8} />
      <Line shape={sk.poly([[12, -22], [12, -29], [80, -29]].map((q) => at(q as Pt)), { closed: false })} weight={p.weight * 0.9} />
      <Line shape={sk.poly([[-76, 0], [-104, 0]].map((q) => at(q as Pt)), { closed: false })} weight={p.weight * 0.55} />
      <Doodle shape={sk.circle(...at([-72, 0]), 3.5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(...at([40, -10]), 30, 5, (ANGLE * 180) / Math.PI)} fill={tint(p.fill, 0.55)} outline={false} hatch={false} />
      {/* Ink flourish from the nib tip. */}
      <Line
        shape={sk.curve([[48, 186], [52, 208], [66, 222], [80, 210], [74, 198], [66, 210], [86, 226], [104, 208], [112, 222], [132, 214], [158, 210], [206, 204]])}
        ink={p.ink}
        weight={p.weight * 0.8}
      />
    </Sticker>
  );
}
