import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Cord Arrow',
  description: 'An arrow drawn as a coiled telephone cord, for pointing at the "Start a Housecall" button, a screenshot or a friend’s name.',
  tags: ['arrow', 'phone cord', 'pointer', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#2C7873', ink: '#2C7873', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2E2A24' },
  orange: { ink: '#D96C3D' },
  espresso: { ink: '#2E2A24' },
  'die-cut': { border: true, style: 'crayon' },
};

/** A coiled cord: loops riding along a gentle curve from a to b, then a straight lead for the head. */
function cord(): Pt[] {
  const out: Pt[] = [];
  const loops = 6;
  const N = loops * 18;
  const r = 22;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    // Base path: a soft arc from bottom-left up to the right.
    const bx = 44 + t * 136;
    const by = 200 - t * 116 - Math.sin(t * Math.PI) * 26;
    const a = t * loops * Math.PI * 2;
    // Tangent of the base path, for loops that sit along it.
    const tx = 136, ty = -116 - Math.cos(t * Math.PI) * Math.PI * 26;
    const L = Math.hypot(tx, ty);
    const ux = tx / L, uy = ty / L;
    const nx = -uy, ny = ux;
    // Tall, narrow loops: a phone cord's coil seen from the side.
    const along = -Math.sin(a) * r * 0.55;
    const across = Math.cos(a) * r;
    out.push([bx + ux * along + nx * across, by + uy * along + ny * across]);
  }
  const [lx, ly] = out[out.length - 1];
  out.push([lx + 16, ly - 12], [lx + 36, ly - 30]);
  return out;
}

export default function CordArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Cord arrow">
      <Line shape={sk.arrow(cord(), 26)} weight={p.weight * 1.15} />
    </Sticker>
  );
}
