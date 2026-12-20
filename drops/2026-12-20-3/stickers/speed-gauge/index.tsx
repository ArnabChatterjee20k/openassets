import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Speed Gauge',
  description: 'A crayon speedometer pinned in the red zone, for "120 fps" and "opens in 90 ms" callouts.',
  tags: ['speed', 'gauge', 'performance', 'fps', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C6FF00', accent: '#FF00E5', ink: '#243000' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  phosphor: { fill: '#F0FFE0', accent: '#FF00E5', ink: '#1E2600' },
  cyan: { fill: '#00F0FF', accent: '#FF00E5', ink: '#00363A' },
};

const CX = 128;
const CY = 160;
const pol = (deg: number, r: number): Pt => [CX + Math.cos((deg * Math.PI) / 180) * r, CY + Math.sin((deg * Math.PI) / 180) * r];

export default function SpeedGauge(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // Dial: a half-disc with a flat base.
  const dial: Pt[] = [...Array.from({ length: 19 }, (_, i) => pol(180 + i * 10, 104)), [CX + 104, CY + 18], [CX - 104, CY + 18]];
  // Red zone: the last 50° of the arc as a thick band.
  const zone: Pt[] = [...Array.from({ length: 6 }, (_, i) => pol(310 + i * 10, 92)), ...Array.from({ length: 6 }, (_, i) => pol(360 - i * 10, 64))];
  const ticks = [200, 230, 260, 290].map((a) => sk.curve([pol(a, 88), pol(a, 70)]));
  return (
    <Sticker p={p} label="Speed gauge">
      <Doodle shape={sk.curve(dial, true)} />
      <Doodle shape={sk.poly(zone)} fill={p.accent} />
      <Line shape={ticks} weight={p.weight * 0.9} />
      {/* needle pinned into the red zone */}
      <Line shape={sk.curve([[CX, CY], pol(328, 84)])} weight={p.weight * 1.5} />
      <Doodle shape={sk.circle(CX, CY, 14)} fill={tint(p.ink, 0.15)} hatch={false} />
    </Sticker>
  );
}
