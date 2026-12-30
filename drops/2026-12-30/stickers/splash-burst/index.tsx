import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Splash Burst',
  description: 'A crown of water with flying drops, for launch days, new dates and anything that lands with a bang.',
  tags: ['splash', 'burst', 'water', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7CF5DB', accent: '#1FB7C9', ink: '#0B4354' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', fill: '#1FB7C9' },
  'die-cut': { border: true },
  coral: { fill: '#FFB39C', accent: '#FF6A45', ink: '#7A2A18' },
  ultraviolet: { fill: '#D9B3FF', accent: '#B026FF', ink: '#3A0F5C' },
};

/** A finger of water: a thin neck that ends in a round blob, thrown outward. */
const FINGERS: { neck: Pt; tip: Pt; r: number }[] = [
  { neck: [58, 138], tip: [38, 118], r: 13 },
  { neck: [90, 120], tip: [78, 84], r: 14 },
  { neck: [128, 112], tip: [130, 62], r: 17 },
  { neck: [166, 120], tip: [180, 82], r: 14 },
  { neck: [198, 138], tip: [218, 114], r: 13 },
];

function crown(): Pt[] {
  const out: Pt[] = [[44, 178], [50, 158]];
  FINGERS.forEach(({ neck, tip, r }, i) => {
    const a = Math.atan2(tip[1] - neck[1], tip[0] - neck[0]);
    const side = (p: Pt, d: number): Pt => [p[0] + Math.cos(a + Math.PI / 2) * d, p[1] + Math.sin(a + Math.PI / 2) * d];
    out.push(side(neck, -9));
    for (let k = 0; k <= 6; k++) {
      const b = a - 2.3 + (k / 6) * 4.6;
      out.push([tip[0] + Math.cos(b) * r, tip[1] + Math.sin(b) * r]);
    }
    out.push(side(neck, 9));
    const next = FINGERS[i + 1];
    if (next) out.push([(neck[0] + next.neck[0]) / 2, Math.max(neck[1], next.neck[1]) + 14]);
  });
  out.push([208, 154], [214, 178], [180, 198], [128, 204], [76, 198]);
  return out;
}

export default function SplashBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Splash">
      <Doodle shape={sk.ellipse(128, 190, 98, 30)} fill={p.accent} />
      <Doodle shape={sk.curve(crown(), true)} />
      {/* The hole the swimmer went through, seen inside the crown. */}
      <Doodle shape={sk.ellipse(128, 178, 58, 13)} fill={p.accent} />
      <Doodle shape={sk.drop(96, 42, 15)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.drop(168, 36, 13)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.circle(48, 74, 10)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.circle(212, 66, 9)} fill={p.accent} hatch={false} />
      <Line shape={[sk.arc(130, 62, 9, 190, 260), sk.arc(78, 84, 7, 190, 260)]} ink="#FFFFFF" weight={p.weight * 0.8} />
    </Sticker>
  );
}
