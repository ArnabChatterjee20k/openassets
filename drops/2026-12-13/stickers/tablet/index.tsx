import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Tablet',
  description: 'A tilted crayon iPad showing a desktop window and a cursor: the "your computer, on here" doodle.',
  tags: ['tablet', 'ipad', 'device', 'remote', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE8E0', accent: '#E3173E', ink: '#5A1420' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#F5C6AA', ink: '#4A1A1A' },
  'die-cut': { border: true },
  peach: { fill: '#F5C6AA', accent: '#F7B32B', ink: '#6A2A14' },
  blueprint: { fill: '#D7E6FF', accent: '#0F3B8C', ink: '#0F2A66' },
};

/** Rotate a point around the sticker's centre. */
const rot = (pts: Pt[], deg: number): Pt[] => {
  const a = (deg * Math.PI) / 180;
  return pts.map(([x, y]) => [128 + (x - 128) * Math.cos(a) - (y - 128) * Math.sin(a), 128 + (x - 128) * Math.sin(a) + (y - 128) * Math.cos(a)]);
};
const box = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const TILT = -8;

export default function Tablet(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const body = sk.rect(30, 52, 196, 152, 22);
  return (
    <Sticker p={p} label="Tablet">
      {/* body + screen (rotated by hand: rect() isn't rotatable, so we tilt the points) */}
      <Doodle shape={{ ...body, pts: rot(body.pts, TILT) }} fill={tint(p.fill, -0.12)} />
      <Doodle shape={sk.poly(rot(box(46, 68, 164, 120), TILT))} fill={tint(p.ink, 0.3)} hatch={false} />
      {/* home-button dot on the bezel */}
      <Doodle shape={sk.circle(...(rot([[218, 128]], TILT)[0] as [number, number]), 4)} fill={p.ink} outline={false} hatch={false} />
      {/* desktop window with a red title bar */}
      <Doodle shape={sk.poly(rot(box(62, 84, 104, 72), TILT))} fill={p.fill} />
      <Doodle shape={sk.poly(rot(box(62, 84, 104, 18), TILT))} fill={p.accent} hatch={false} />
      {/* a couple of text lines */}
      <Line shape={[sk.poly(rot([[74, 118], [140, 118]], TILT), { closed: false }), sk.poly(rot([[74, 134], [122, 134]], TILT), { closed: false })]} weight={p.weight * 0.6} />
      {/* amber cursor block */}
      <Doodle shape={sk.poly(rot(box(128, 128, 12, 14), TILT))} fill="#F7B32B" outline={false} hatch={false} />
      {/* pointer arrow over the screen */}
      <Doodle shape={sk.poly(rot([[170, 128], [170, 178], [182, 166], [192, 186], [202, 181], [192, 162], [208, 160]], TILT))} fill="#FFFFFF" />
    </Sticker>
  );
}
