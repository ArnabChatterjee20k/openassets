import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Message in a Bottle',
  description: 'An invitation rolled up in a corked bottle, bobbing on a wave. For "check your inbox" and guest-list reminders.',
  tags: ['wedding', 'invitation', 'bottle', 'letter', 'sea', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A9F0DF', accent: '#FF7A59', ink: '#0B4F5E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sunset: { fill: '#FFC9A8', accent: '#E5487A', ink: '#5B1F3A' },
  lilac: { fill: '#D8C8FF', accent: '#2EC4B6', ink: '#2F1F66' },
};

// Draw upright, then lean the whole bottle.
const A = (28 * Math.PI) / 180;
const lean = ([x, y]: Pt): Pt => {
  const dx = x - 128;
  const dy = y - 122;
  return [126 + dx * Math.cos(A) - dy * Math.sin(A), 116 + dx * Math.sin(A) + dy * Math.cos(A)];
};
const tilt = (s: Shape): Shape => ({ ...s, pts: s.pts.map(lean) });

export default function MessageInABottle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Message in a Bottle">
      {/* cork */}
      <Doodle shape={tilt(sk.rect(113, 10, 30, 32, 5))} fill="#D9A066" />
      {/* glass */}
      <Doodle shape={tilt(sk.curve([[110, 38], [146, 38], [147, 64], [152, 80], [172, 98], [177, 124], [176, 176], [168, 196], [128, 200], [88, 196], [80, 176], [79, 124], [84, 98], [104, 80], [109, 64]], true))} />
      <Doodle shape={tilt(sk.rect(105, 34, 46, 14, 6))} fill={tint(p.fill, -0.15)} />
      {/* the invitation, sealed with a heart */}
      <Doodle shape={tilt(sk.rect(100, 98, 56, 86, 6))} fill="#FFF8EA" hatch={false} />
      <Doodle shape={tilt(sk.heart(128, 140, 21))} fill={p.accent} weight={p.weight * 0.7} />
      <Line shape={tilt(sk.curve([[90, 112], [88, 136], [89, 164]]))} ink="#FFFFFF" weight={p.weight * 1.1} />
      {/* wave */}
      <Doodle shape={sk.curve([[26, 208], [46, 192], [66, 204], [88, 214], [112, 196], [134, 192], [156, 210], [180, 212], [202, 194], [222, 196], [230, 210], [222, 226], [128, 232], [36, 228]], true)} fill="#3FA9D6" />
    </Sticker>
  );
}
