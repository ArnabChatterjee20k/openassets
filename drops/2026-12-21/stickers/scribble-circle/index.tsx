import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A loose marker ring gone round twice, for circling a #1 rank, a price or a key stat on a screenshot.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF5A36', ink: '#FF5A36', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1F4A3A' },
  lime: { ink: '#C2EE1F' },
  ink: { ink: '#0D1B1E' },
  'die-cut': { border: true, style: 'crayon', ink: '#1F4A3A' },
};

// An open spiral-ish ellipse: just over two turns, each slightly offset and tilted.
function scribble(): Pt[] {
  const n = 60;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.4 + t * Math.PI * 2 * 2.15;
    const rx = 98 - t * 14;
    const ry = 66 - t * 6;
    const tilt = -0.12;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    return [128 + x * Math.cos(tilt) - y * Math.sin(tilt) + t * 6, 130 + x * Math.sin(tilt) + y * Math.cos(tilt) - t * 4];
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
