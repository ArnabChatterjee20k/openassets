import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A fast marker ring gone round twice, to circle "you own the file" or a price. Drop it over a headline word.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF00E5', ink: '#FF00E5', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  acid: { ink: '#8FB800' },
  ink: { ink: '#1A1A1A', style: 'pencil' },
  cyan: { ink: '#00B8C4' },
  'die-cut': { border: true, style: 'crayon' },
};

/** A loose oval that goes round ~1.8 times, drifting and tilting a little each lap. */
function scribble(): Pt[] {
  const out: Pt[] = [];
  const n = 46;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = -2.5 + t * Math.PI * 2 * 1.85;
    const rx = 102 - t * 20;
    const ry = 58 + t * 18;
    const tilt = -0.2 + t * 0.22;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    out.push([124 + x * Math.cos(tilt) - y * Math.sin(tilt) + t * 12, 132 + x * Math.sin(tilt) + y * Math.cos(tilt) - t * 10]);
  }
  return out;
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(scribble())} weight={p.weight * 1.1} />
    </Sticker>
  );
}
