import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A fast double-loop marker circle to ring the number that matters: "−6.1 cm", a PR, a price.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF5C8A', ink: '#E83A6E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#5A1530' },
  blue: { ink: '#2747C9' },
  mint: { ink: '#00A07A' },
  'die-cut': { border: true, style: 'crayon' },
};

// Nearly two turns of a tilted ellipse that drifts outward, like a hurried pen:
// the second lap misses the first and the tail flicks out past the start.
function loop(): Pt[] {
  const n = 48;
  const tilt = (-12 * Math.PI) / 180;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.5 + t * Math.PI * 2 * 1.78;
    // Each lap is a different size and centre, so both passes stay visible.
    const rx = 82 + t * 22;
    const ry = 56 + t * 12 - Math.sin(t * Math.PI) * 6;
    const x = Math.cos(a) * rx - t * 8;
    const y = Math.sin(a) * ry + t * 10;
    return [124 + x * Math.cos(tilt) - y * Math.sin(tilt), 124 + x * Math.sin(tilt) + y * Math.cos(tilt)];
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
