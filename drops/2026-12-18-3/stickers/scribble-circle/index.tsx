import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import type { Pt } from '@/kit';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A loose marker loop gone round one and a half times, to circle a price, a feature or a "No TUN" badge.',
  tags: ['circle', 'highlight', 'annotation', 'scribble', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7FC241', ink: '#6BB23A', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2A3A1E' },
  amber: { ink: '#F2861E' },
  ink: { ink: '#1E2A1A' },
  'die-cut': { border: true, style: 'crayon' },
};

/** An ellipse that goes round ~1.4 times, drifting so the second pass misses the first. */
function loop(): Pt[] {
  const n = 54;
  const tilt = -0.12;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.5 + t * Math.PI * 2 * 1.32;
    // the second lap runs wider and higher, so the two passes visibly separate
    const rx = 92 + t * 18;
    const ry = 54 + t * 14;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    return [124 + x * Math.cos(tilt) - y * Math.sin(tilt) + t * 8, 138 + x * Math.sin(tilt) + y * Math.cos(tilt) - t * 16];
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop())} weight={p.weight * 1.25} />
    </Sticker>
  );
}
