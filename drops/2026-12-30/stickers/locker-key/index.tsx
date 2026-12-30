import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Locker Key',
  description: 'A pool locker key, number 8, on a springy wristband. For membership, sign-in and "your spot is saved" moments.',
  tags: ['key', 'locker', 'membership', 'pool', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7CF5DB', accent: '#FF7A59', ink: '#0B4354' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', fill: '#1FB7C9' },
  'die-cut': { border: true },
  brass: { fill: '#F5CF6B', accent: '#1B7FA6', ink: '#5A3D0A' },
  plum: { fill: '#E3C6FF', accent: '#8A3FFC', ink: '#3A1F4A' },
};

/** Turn points about the bow so the key hangs at an angle. */
const hang = (pts: Pt[]): Pt[] => {
  const a = (-38 * Math.PI) / 180;
  return pts.map(([x, y]): Pt => [150 + x * Math.cos(a) - y * Math.sin(a), 142 + x * Math.sin(a) + y * Math.cos(a)]);
};

export default function LockerKey(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // Telephone-cord coil: small loops carried round a big one.
  const coil = Array.from({ length: 169 }, (_, i): Pt => {
    const a = 0.75 + (i / 168) * Math.PI * 2;
    const k = 52 + 13 * Math.cos(a * 14);
    const b = a + 0.2 * Math.sin(a * 14);
    return [92 + Math.cos(b) * k, 86 + Math.sin(b) * k];
  });
  return (
    <Sticker p={p} label="Locker key">
      <Line shape={sk.curve(coil)} ink={p.accent} weight={p.weight * 1.05} />
      {/* Blade and teeth, then the round bow over it. */}
      <Doodle shape={sk.poly(hang([[-11, 24], [11, 24], [11, 62], [27, 62], [27, 76], [11, 76], [11, 86], [23, 86], [23, 100], [0, 112], [-11, 100]]))} />
      <Doodle shape={sk.circle(150, 142, 41)} />
      <Line shape={[sk.circle(150, 130, 10), sk.circle(150, 154, 13)]} weight={p.weight * 1.15} />
    </Sticker>
  );
}
