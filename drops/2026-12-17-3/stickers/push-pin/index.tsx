import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Push Pin',
  description: 'A tilted gold crayon push-pin with a shine: Lapel\'s "pin it to your Home Screen" verb as a doodle.',
  tags: ['pin', 'push pin', 'save', 'home screen', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D9B467', accent: '#F1E3BF', ink: '#6B4E1C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#3B3326' },
  'die-cut': { border: true },
  cola: { fill: '#E3173E', accent: '#F5C6AA', ink: '#5C0A18' },
  ink: { fill: '#34343C', accent: '#C9A45C', ink: '#141417' },
};

// A classic thumbtack, built upright around (0, 0) then tilted 30° so it reads as "pinning".
const TILT = (30 * Math.PI) / 180;
const rot = (x: number, y: number): [number, number] => [128 + x * Math.cos(TILT) - y * Math.sin(TILT), 116 + x * Math.sin(TILT) + y * Math.cos(TILT)];
const ell = (cx: number, cy: number, rx: number, ry: number) => {
  const [x, y] = rot(cx, cy);
  return sk.ellipse(x, y, rx, ry, 30);
};

export default function PushPin(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Push pin">
      {/* needle first so the base plate overlaps its top */}
      <Line shape={sk.poly([rot(0, 40), rot(0, 112)], { closed: false })} weight={p.weight * 1.2} />
      {/* base plate */}
      <Doodle shape={ell(0, 34, 62, 18)} fill={tint(p.fill, -0.12)} />
      {/* neck */}
      <Doodle shape={sk.poly([rot(-24, -40), rot(24, -40), rot(28, 32), rot(-28, 32)])} />
      {/* domed cap: side band then the top disc */}
      <Doodle shape={sk.poly([rot(-56, -66), rot(56, -66), rot(56, -44), rot(-56, -44)])} fill={tint(p.fill, -0.08)} />
      <Doodle shape={ell(0, -68, 56, 20)} fill={tint(p.fill, 0.12)} />
      <Doodle shape={ell(-22, -70, 14, 6)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.poly([rot(-14, -30), rot(-8, -30), rot(-10, 22), rot(-16, 22)])} fill={p.accent} outline={false} hatch={false} />
    </Sticker>
  );
}
