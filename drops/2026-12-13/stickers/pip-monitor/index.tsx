import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pip the Monitor',
  description: "Farside's original mascot: a chunky beige CRT monitor with pixel eyes, a grin and a blinking amber cursor, waving hello.",
  tags: ['mascot', 'computer', 'crt', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F5C6AA', accent: '#E3173E', ink: '#5A1420' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E9B79A', ink: '#4A1A1A' },
  'die-cut': { border: true },
  mint: { fill: '#CDEFE3', accent: '#1B7FA6', ink: '#0F4A44' },
  cola: { fill: '#E3173E', accent: '#F7B32B', ink: '#3F0A14' },
};

export default function PipMonitor(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const screen = '#3F1019';
  return (
    <Sticker p={p} label="Pip the monitor">
      {/* feet + stand first so the body overlaps them */}
      <Doodle shape={sk.rect(86, 200, 32, 22, 10)} fill={p.accent} />
      <Doodle shape={sk.rect(140, 200, 32, 22, 10)} fill={p.accent} />
      {/* waving arm */}
      <Line shape={sk.curve([[204, 128], [218, 110], [222, 88]])} weight={p.weight * 1.1} />
      <Doodle shape={sk.circle(220, 74, 13)} />
      {/* CRT body */}
      <Doodle shape={sk.rect(40, 44, 172, 162, 30)} />
      {/* screen */}
      <Doodle shape={sk.rect(62, 64, 128, 98, 18)} fill={screen} hatch={false} />
      {/* pixel eyes */}
      <Doodle shape={sk.rect(90, 92, 16, 22, 3)} fill="#FFE8E0" outline={false} hatch={false} />
      <Doodle shape={sk.rect(146, 92, 16, 22, 3)} fill="#FFE8E0" outline={false} hatch={false} />
      {/* grin + blinking block cursor */}
      <Line shape={sk.arc(126, 116, 24, 25, 155)} ink="#FFE8E0" weight={p.weight * 0.9} />
      <Doodle shape={sk.rect(158, 130, 18, 22, 2)} fill="#F7B32B" outline={false} hatch={false} />
      {/* power LED + vent lines on the chin */}
      <Doodle shape={sk.circle(184, 184, 6)} fill={p.accent} outline={false} hatch={false} />
      <Line shape={[sk.poly([[64, 180], [104, 180]], { closed: false }), sk.poly([[64, 190], [96, 190]], { closed: false })]} weight={p.weight * 0.6} />
    </Sticker>
  );
}
