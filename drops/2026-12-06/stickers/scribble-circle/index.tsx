import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker loop that goes round one and a half times, for circling "6:45 AM", a new feature or a price on a landing page.',
  tags: ['circle', 'highlight', 'annotation', 'doodle', 'lull'],
};

export const schema = stickerSchema({ fill: '#E3173E', ink: '#E3173E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#5A1220' },
  amber: { ink: '#F7B32B', style: 'crayon' },
  linen: { ink: '#FFE8E0' },
  'die-cut': { border: true, style: 'crayon' },
};

/** An ellipse drawn in one stroke that overshoots: radius drifts as it goes round 1.45 times. */
function loop(): Pt[] {
  const n = 46;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.6 + t * Math.PI * 2 * 1.45;
    const drift = 1 + 0.07 * Math.sin(t * 5.3) - t * 0.06;
    return [128 + Math.cos(a) * 98 * drift, 130 + Math.sin(a) * 66 * drift + t * 8];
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
