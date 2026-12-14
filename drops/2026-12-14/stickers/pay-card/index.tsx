import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pay Card',
  description: 'A tilted crayon debit card with a chip, contactless waves and a Memphis squiggle.',
  tags: ['card', 'debit', 'payment', 'contactless', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6F91', accent: '#FFC93C', ink: '#6E1A33' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#00B3A4', accent: '#FFC93C', ink: '#003F3A' },
  ink: { fill: '#2E2E4A', accent: '#FFC93C', ink: '#10101E' },
};

const ANGLE = (-9 * Math.PI) / 180;
const C: Pt = [128, 130];
/** Rotate a point around the card's centre so every part shares the tilt. */
const r = ([x, y]: Pt): Pt => {
  const dx = x - C[0], dy = y - C[1];
  return [C[0] + dx * Math.cos(ANGLE) - dy * Math.sin(ANGLE), C[1] + dx * Math.sin(ANGLE) + dy * Math.cos(ANGLE)];
};
const rot = (s: Shape): Shape => ({ ...s, pts: s.pts.map(r) });

export default function PayCard(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pay card">
      <Doodle shape={rot(sk.rect(34, 68, 188, 122, 18))} />
      <Doodle shape={rot(sk.rect(56, 92, 40, 30, 7))} fill={p.accent} hatch={false} />
      {/* Contactless waves */}
      <Line shape={[rot(sk.arc(178, 108, 12, -50, 50)), rot(sk.arc(178, 108, 24, -50, 50)), rot(sk.arc(178, 108, 36, -50, 50))]} weight={p.weight * 0.8} />
      {/* Memphis squiggle across the card */}
      <Line shape={rot(sk.zigzag(58, 146, 92, 14, 5))} ink={tint(p.fill, 0.62)} weight={p.weight * 0.95} />
      {/* Card number dashes */}
      <Line shape={[rot(sk.curve([[58, 172], [84, 172]])), rot(sk.curve([[96, 172], [122, 172]])), rot(sk.curve([[170, 172], [196, 172]]))]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
