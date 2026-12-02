import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker loop gone round twice, for circling a log line, a DENY chip or a price on a slide.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B026FF', ink: '#B026FF', style: 'marker' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3A0A66' },
  pink: { ink: '#FF2E88' },
  lamp: { ink: '#FFD600', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

/** ~1.8 turns of a tilted ellipse that drifts as it goes, like a fast hand. */
function loop(): Pt[] {
  const n = 46;
  const tilt = -0.12;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const a = -2.6 + t * Math.PI * 2 * 1.8;
    const rx = 102 - t * 22;
    const ry = 62 + t * 4;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    return [128 + x * Math.cos(tilt) - y * Math.sin(tilt) + t * 14, 132 + x * Math.sin(tilt) + y * Math.cos(tilt) - t * 18];
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop())} weight={p.weight * 1.15} />
    </Sticker>
  );
}
