import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A fast marker ring, drawn round almost twice, to circle "$0 state fee" or a deadline on a slide.',
  tags: ['circle', 'highlight', 'annotation', 'doodle', 'marker'],
};

export const schema = stickerSchema({ fill: '#C6FF00', ink: '#FF00E5', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2A2A2A' },
  acid: { ink: '#7A9C00' },
  cyan: { ink: '#00A8B5', weight: 8 },
  'die-cut': { border: true, style: 'crayon' },
};

// An ellipse gone round 1.8 times; the radius drifts so the passes don't overlap.
function loop(): Pt[] {
  const n = 64;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.6 + t * Math.PI * 2 * 1.8;
    // Second pass is smaller, shifted and tilted: a quick hand, not a compass.
    const k = 1.04 - t * 0.2 + Math.sin(t * 7) * 0.03;
    const tilt = -0.12 + t * 0.12;
    const x = Math.cos(a) * 104 * k, y = Math.sin(a) * 64 * k;
    return [126 + t * 8 + x * Math.cos(tilt) - y * Math.sin(tilt), 132 - t * 10 + x * Math.sin(tilt) + y * Math.cos(tilt)];
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Circle">
      <Line shape={{ pts: loop(), closed: false }} weight={p.weight * 1.2} />
    </Sticker>
  );
}
