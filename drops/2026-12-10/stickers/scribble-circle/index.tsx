import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick red-pen ring, drawn round twice, to circle a ticket number, a price or "6 min to PR" in a screenshot.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E85D3F', ink: '#E85D3F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1E2A1A' },
  matcha: { ink: '#4E6B28' },
  gold: { ink: '#B08A12' },
  'die-cut': { border: true, style: 'crayon' },
};

/** An ellipse that goes round ~1.8 times, drifting outward and tilting, like a fast pen. */
function scribble(): Pt[] {
  const n = 52;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.6 + t * Math.PI * 2 * 1.9;
    // Second lap runs wider and lower, and the tail flicks out past the start.
    const rx = 92 + 14 * t + 6 * Math.sin(t * 9);
    const ry = 56 + 14 * t;
    const tilt = -0.2 + 0.22 * t;
    const cx = 124 + 8 * t, cy = 124 + 10 * t;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={{ pts: scribble(), closed: false }} weight={p.weight * 1.2} />
    </Sticker>
  );
}
