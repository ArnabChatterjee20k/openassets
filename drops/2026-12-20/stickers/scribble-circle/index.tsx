import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A loose marker ring drawn round one and a half times, for circling an exchange rate, a fee or a "0%" on a landing page.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8A7BFF', ink: '#6E5BE8', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3A1F4A' },
  bubblegum: { ink: '#E2468F' },
  mint: { ink: '#1FA89C' },
  'die-cut': { border: true, style: 'crayon' },
};

/** A hand-drawn ring: ~1.4 turns, the radius drifting so the second pass misses the first. */
function ring(): Pt[] {
  const n = 52;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.5 + t * Math.PI * 2 * 1.42;
    // The second lap runs wider and drifts up-right, like a quick hand.
    const k = 0.9 + t * 0.16;
    return [124 + t * 10 + Math.cos(a) * 92 * k, 136 - t * 14 + Math.sin(a) * 60 * k];
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(ring())} weight={p.weight * 1.25} />
    </Sticker>
  );
}
