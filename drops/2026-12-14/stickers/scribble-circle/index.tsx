import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A loose marker loop gone round twice, to circle a price, a fee that says $0 or a button.',
  tags: ['circle', 'highlight', 'annotation', 'scribble', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6F91', ink: '#FF6F91', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1A1A2E' },
  teal: { ink: '#00B3A4' },
  sunflower: { ink: '#F2A900', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

/** About 1.8 turns of a tilted ellipse that drifts outward, like a quick pen loop. */
function loop(): Pt[] {
  const n = 64;
  const tilt = (-10 * Math.PI) / 180;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -Math.PI * 0.85 + t * Math.PI * 2 * 1.8;
    // Each pass is a bit bigger and drifts right/up, so the two loops visibly separate.
    const k = 0.84 + t * 0.2;
    const x = Math.cos(a) * 96 * k;
    const y = Math.sin(a) * 62 * k;
    return [124 + t * 10 + x * Math.cos(tilt) - y * Math.sin(tilt), 134 - t * 10 + x * Math.sin(tilt) + y * Math.cos(tilt)];
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop())} weight={p.weight * 1.2} />
    </Sticker>
  );
}
