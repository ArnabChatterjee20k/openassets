import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A fast marker loop gone round one and a half times, for circling the answer that matters ("= $716.67").',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD600', ink: '#FFC400', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  pink: { ink: '#FF2E88' },
  uv: { ink: '#9B1FE8', style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3A0A5C' },
  'die-cut': { border: true, ink: '#FF2E88', style: 'crayon' },
};

// An ellipse traced ~1.4 turns; the radius drifts so the passes don't overlap
// exactly, and the loop is tilted like a quick hand gesture.
function loop(): Pt[] {
  const n = 46;
  const tilt = -0.18;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.5 + t * Math.PI * 2 * 1.32;
    // First pass wide and flat, second pass narrower and taller, then a tail flicks out.
    const tail = Math.max(0, t - 0.88) * 260;
    const rx = 104 - t * 24 + tail;
    const ry = 56 + t * 22 + tail * 0.4;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    return [128 + x * Math.cos(tilt) - y * Math.sin(tilt), 130 + x * Math.sin(tilt) + y * Math.cos(tilt)];
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop())} weight={p.weight * 1.3} />
    </Sticker>
  );
}
