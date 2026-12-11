import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker ring that goes round one and a half times, for circling a price, a feature name or "made in chat".',
  tags: ['circle', 'highlight', 'annotation', 'scribble', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF3D7F', ink: '#FF3D7F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1C2B1A' },
  orange: { ink: '#FF7A00' },
  lime: { ink: '#2BB24C' },
  'die-cut': { border: true, style: 'crayon' },
};

// One and a half loops of a slightly tilted ellipse whose radius drifts, so the
// second pass misses the first like a real hand.
function ring(): Pt[] {
  const n = 46;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.6 + t * Math.PI * 2 * 1.3;
    const rx = 100 - t * 20;
    const ry = 56 + t * 18;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    const tilt = -0.18;
    return [128 + x * Math.cos(tilt) - y * Math.sin(tilt), 130 + x * Math.sin(tilt) + y * Math.cos(tilt)];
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
