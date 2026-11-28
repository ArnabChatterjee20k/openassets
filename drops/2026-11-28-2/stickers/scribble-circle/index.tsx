import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick double-loop circle to ring the one failing run, a seed or a price on a slide.',
  tags: ['circle', 'highlight', 'annotation', 'doodle', 'mark'],
};

export const schema = stickerSchema({ fill: '#E4572E', ink: '#E4572E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#17242E' },
  glacier: { ink: '#2F6F8F' },
  'die-cut': { border: true, style: 'crayon' },
};

// One continuous pen stroke that goes round ~1.8 times, drifting and tilting like a real hand.
function scribble(): Pt[] {
  const out: Pt[] = [];
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = -2.6 + t * Math.PI * 2 * 1.75;
    // The second lap swings wider and drifts, so both loops stay visible.
    const rx = 92 + t * 16;
    const ry = 58 + t * 18;
    const tilt = -0.2 + t * 0.12;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    out.push([126 + x * Math.cos(tilt) - y * Math.sin(tilt) + t * 8, 132 + x * Math.sin(tilt) + y * Math.cos(tilt) - t * 10]);
  }
  return out;
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(scribble())} weight={p.weight * 1.2} />
    </Sticker>
  );
}
