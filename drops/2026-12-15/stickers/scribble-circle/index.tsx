import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker loop drawn round twice, for circling a flag, a breaking change or the version number in a screenshot.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF3DB4', ink: '#FF3DB4', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#22283A' },
  blue: { ink: '#3D5AFE' },
  graphite: { ink: '#101219' },
  'die-cut': { border: true, style: 'crayon' },
};

/** An oval that goes round ~1.8 times, drifting a little each lap like a real quick circle. */
function loop(): Pt[] {
  const n = 72;
  const ring = Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.5 + t * Math.PI * 2 * 1.85;
    // Each lap is a little smaller, tilted and shifted, like a fast hand.
    const rx = 104 - t * 22;
    const ry = 66 - t * 14;
    const tilt = -0.12 + t * 0.16;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    return [128 + x * Math.cos(tilt) - y * Math.sin(tilt) + t * 10, 130 + x * Math.sin(tilt) + y * Math.cos(tilt) - t * 6];
  });
  // A flick off the end where the pen lifts.
  const [lx, ly] = ring[ring.length - 1];
  return [...ring, [lx + 22, ly - 22]];
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop())} weight={p.weight * 1.3} />
    </Sticker>
  );
}
