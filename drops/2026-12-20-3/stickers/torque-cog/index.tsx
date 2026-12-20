import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Torque Cog',
  description: 'A chunky crayon cog with a blinking block cursor in its hub, the Torque mark for "built native, runs fast" callouts.',
  tags: ['cog', 'gear', 'engine', 'native', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C6FF00', accent: '#FF00E5', ink: '#243000' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cyan: { fill: '#00F0FF', accent: '#C6FF00', ink: '#00363A' },
  ultraviolet: { fill: '#B026FF', accent: '#FFD600', ink: '#2A0047' },
};

/** Cog outline: trapezoid teeth around a ring. */
function cog(cx: number, cy: number, R: number, r: number, n: number): Pt[] {
  const out: Pt[] = [];
  const step = (Math.PI * 2) / n;
  const at = (a: number, k: number): Pt => [cx + Math.cos(a) * k, cy + Math.sin(a) * k];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + i * step;
    out.push(at(a - step * 0.3, r), at(a - step * 0.18, R), at(a + step * 0.18, R), at(a + step * 0.3, r));
  }
  return out;
}

export default function TorqueCog(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Torque cog">
      <Doodle shape={sk.poly(cog(128, 132, 96, 74, 8))} />
      {/* hub */}
      <Doodle shape={sk.circle(128, 132, 44)} fill={tint(p.fill, 0.75)} hatch={false} />
      {/* block cursor inside the hub */}
      <Doodle shape={sk.rect(116, 108, 24, 48, 3)} fill={p.accent} />
      {/* speed ticks */}
      <Line shape={[sk.curve([[208, 40], [222, 28]]), sk.curve([[222, 62], [240, 56]]), sk.curve([[190, 26], [196, 12]])]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
