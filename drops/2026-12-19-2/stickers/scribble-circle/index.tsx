import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A hand-drawn ring, gone round one and a half times, to circle the winning ad variant or a score on a screenshot.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF4F6D', ink: '#FF4F6D', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3D0E2A' },
  marigold: { ink: '#FFB627', style: 'crayon' },
  grape: { ink: '#7B2CBF' },
  'die-cut': { border: true, style: 'crayon' },
};

// An ellipse traced ~1.4 times; the radius drifts so the passes don't sit on top of each other.
function loop(): Pt[] {
  const n = 46;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.6 + t * Math.PI * 2 * 1.4;
    const rx = 100 - t * 26;
    const ry = 72 - t * 20;
    return [128 + Math.cos(a) * rx + t * 4, 126 + Math.sin(a) * ry + t * 14];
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
