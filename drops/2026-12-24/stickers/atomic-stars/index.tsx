import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Atomic Stars',
  description: 'A 1950s starburst with two smaller sparks, to scatter around new destinations, deals and headlines.',
  tags: ['starburst', 'sparkle', 'mid-century', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2BE55', accent: '#3F9A92', ink: '#6B4210' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  neon: { fill: '#F08A5B', accent: '#F2BE55', ink: '#7A2A10' },
  pool: { fill: '#6CC2B8', accent: '#F08A5B', ink: '#14504A' },
};

/** Eight points, long ones on the axes and short ones between, with pinched waists. */
function atomic(cx: number, cy: number, R: number): Pt[] {
  return Array.from({ length: 16 }, (_, i): Pt => {
    const a = -Math.PI / 2 + (i * Math.PI) / 8;
    const r = i % 2 ? R * 0.36 : i % 4 === 0 ? R : R * 0.66;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
}

export default function AtomicStars(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Starbursts">
      <Doodle shape={sk.poly(atomic(110, 138, 94))} weight={p.weight * 0.85} />
      <Doodle shape={sk.circle(110, 138, 15)} fill={p.accent} weight={p.weight * 0.6} hatch={false} />
      <Doodle shape={sk.poly(atomic(196, 64, 42))} fill={p.accent} weight={p.weight * 0.65} />
      <Doodle shape={sk.circle(206, 206, 13)} fill={p.accent} weight={p.weight * 0.8} />
    </Sticker>
  );
}
