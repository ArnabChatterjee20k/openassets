import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A loose hand-drawn ring gone round twice, to circle a chore, a time slot or "free" on a landing page.',
  tags: ['circle', 'highlight', 'annotation', 'mark', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D96C3D', ink: '#D96C3D', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2E2A24' },
  teal: { ink: '#2C7873' },
  mustard: { ink: '#E9B44C', style: 'crayon' },
  'die-cut': { border: true },
};

/** Just under two laps of a tilted ellipse that drifts outward, like a quick pen loop. */
function loop(): Pt[] {
  const out: Pt[] = [];
  const turns = 1.82;
  const N = 64;
  const tilt = (-9 * Math.PI) / 180;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = (-150 * Math.PI) / 180 + t * turns * Math.PI * 2;
    // The second lap runs wider and lower, so both passes show.
    const rx = 88 + t * 18;
    const ry = 58 + t * 12;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    out.push([124 + t * 8 + x * Math.cos(tilt) - y * Math.sin(tilt), 126 + t * 8 + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  return out;
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop())} weight={p.weight * 1.1} />
    </Sticker>
  );
}
