import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A loose double-loop marker circle for ringing a number like "90 ms" or "140 MB" on a screenshot.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF00E5', ink: '#FF00E5', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  acid: { ink: '#C6FF00' },
  ink: { ink: '#0B0B0B' },
  pencil: { style: 'pencil', ink: '#1E2600' },
  'die-cut': { border: true, ink: '#FF00E5' },
};

/** Just under two laps of a tilted ellipse, drifting outward so the laps don't overlap exactly. */
function loop(): Pt[] {
  const n = 44;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const a = -2.4 + t * Math.PI * 2 * 1.9;
    const rx = 88 + t * 22;
    const ry = 58 + t * 16;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    const rot = -0.16;
    // the centre drifts a little between laps, like a fast hand
    const cx = 128 + (t - 0.5) * 12;
    const cy = 132 - (t - 0.5) * 10;
    return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)] as Pt;
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={{ pts: loop(), closed: false }} weight={p.weight * 1.3} />
    </Sticker>
  );
}
