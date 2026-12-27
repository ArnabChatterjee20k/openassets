import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Lifted Cloche',
  description: 'A serving dome tipped open over a pink jelly, for menu reveals and "opening soon" pages.',
  tags: ['cloche', 'restaurant', 'reveal', 'jelly', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B3A8FF', accent: '#FF7DB8', ink: '#4A1F5C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  mint: { fill: '#7FE0D6', accent: '#FF7DB8', ink: '#1E4A55' },
  citrus: { fill: '#FFC94D', accent: '#FF7A3D', ink: '#5A2A12' },
};

/** Rotate points about a pivot (the lid is hinged at its right rim). */
const turn = (pts: Pt[], deg: number, [ox, oy]: Pt): Pt[] => {
  const a = (deg * Math.PI) / 180;
  return pts.map(([x, y]): Pt => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)]);
};
const HINGE: Pt = [204, 160];
const lid = (pts: Pt[]) => turn(pts, 30, HINGE).map(([x, y]): Pt => [x + 2, y - 12]);

export default function LiftedCloche(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const dome: Pt[] = Array.from({ length: 17 }, (_, i): Pt => {
    const a = Math.PI + (i / 16) * Math.PI;
    return [122 + Math.cos(a) * 80, 152 + Math.sin(a) * 80];
  });
  return (
    <Sticker p={p} label="Serving dome lifted off a jelly">
      {/* Jelly first, then the lid over it. */}
      <Doodle shape={sk.curve([[48, 198], [50, 178], [62, 164], [68, 148], [84, 136], [104, 134], [124, 138], [138, 150], [146, 166], [160, 180], [162, 198]], true)} fill={p.accent} />
      <Line shape={[sk.curve([[62, 166], [84, 172], [106, 168], [128, 173], [146, 168]]), sk.curve([[84, 174], [79, 186], [78, 194]]), sk.curve([[106, 172], [106, 184], [106, 194]]), sk.curve([[128, 175], [133, 186], [134, 194]])]} weight={p.weight * 0.6} />
      <Doodle shape={{ pts: lid([...dome, [202, 162], [42, 162]]), closed: true }} />
      <Doodle shape={{ pts: lid([[34, 154], [210, 154], [212, 162], [208, 170], [36, 170], [32, 162]]), closed: true }} fill={tint(p.fill, 0.45)} />
      <Doodle shape={{ pts: lid(sk.circle(122, 60, 12).pts), closed: true }} fill={p.accent} />
      <Line shape={{ pts: lid([[62, 138], [68, 116], [82, 100], [94, 93]]), closed: false }} ink={tint(p.fill, 0.75)} weight={p.weight * 1.3} />
      {/* Plate */}
      <Doodle shape={sk.curve([[30, 196], [128, 192], [226, 196], [204, 214], [128, 220], [52, 214]], true)} fill={tint(p.fill, 0.72)} />
      <Line shape={[sk.curve([[32, 168], [24, 154], [32, 140]]), sk.curve([[50, 134], [40, 118], [48, 102]])]} weight={p.weight * 0.85} />
    </Sticker>
  );
}
