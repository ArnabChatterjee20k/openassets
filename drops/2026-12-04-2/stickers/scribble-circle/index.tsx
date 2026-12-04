import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker loop, drawn round one and a half times, to circle a headline word, a feature or a "$499" price.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8A7BFF', ink: '#6E5CF0', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3A1F4A' },
  bubblegum: { ink: '#E2559A' },
  mint: { ink: '#2BAEA3', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

/** An ellipse traced ~1.4 times with a drifting radius, like a hurried pen. */
function loop(): Pt[] {
  const n = 46;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = (-200 + t * 500) * (Math.PI / 180);
    const rx = 96 - t * 12;
    const ry = 62 - t * 8 + Math.sin(t * 9) * 2;
    const tilt = -0.12;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    return [128 + x * Math.cos(tilt) - y * Math.sin(tilt) + t * 6, 130 + x * Math.sin(tilt) + y * Math.cos(tilt) - t * 6];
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
