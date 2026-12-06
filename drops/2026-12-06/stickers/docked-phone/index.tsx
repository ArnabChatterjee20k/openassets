import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Docked Phone',
  description: 'A phone lying sideways on its charging dock, showing a big red 7:00 with a blinking colon. The whole Lull idea in one doodle.',
  tags: ['phone', 'clock', 'charging', 'dock', 'bedside', 'doodle', 'lull'],
};

export const schema = stickerSchema({ fill: '#F5C6AA', accent: '#E3173E', ink: '#4A0E1A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#4A0E1A' },
  'die-cut': { border: true },
  cherry: { fill: '#E3173E', accent: '#F7B32B', ink: '#2A0A10' },
  frost: { fill: '#D3DDE3', accent: '#E4572E', ink: '#17242E' },
};

const seven = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w * 0.35, y + h],
];

export default function DockedPhone(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Phone on a charging dock">
      {/* dock: a low wedge with a cable trailing off */}
      <Line shape={sk.curve([[196, 196], [216, 210], [212, 228], [228, 236]])} weight={p.weight * 0.9} />
      <Doodle shape={sk.rect(54, 170, 148, 34, 14)} fill={p.accent} />
      {/* the phone, lying sideways */}
      <Doodle shape={sk.rect(30, 74, 196, 106, 22)} />
      <Doodle shape={sk.rect(46, 86, 164, 80, 12)} fill="#2A0A10" hatch={false} />
      {/* 7:00 in red LED strokes */}
      <Line shape={sk.poly(seven(64, 102, 34, 48), { closed: false })} ink={p.accent} weight={p.weight * 1.1} />
      <Doodle shape={sk.circle(114, 112, 4.5)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.circle(114, 138, 4.5)} fill={p.accent} outline={false} hatch={false} />
      <Line shape={sk.ellipse(144, 126, 14, 23)} ink={p.accent} weight={p.weight * 1.1} />
      <Line shape={sk.ellipse(184, 126, 14, 23)} ink={p.accent} weight={p.weight * 1.1} />
      {/* charging spark, popping off the dock */}
      <Doodle shape={sk.bolt(214, 44, 17)} fill="#F7B32B" weight={p.weight * 0.7} hatch={false} />
    </Sticker>
  );
}
