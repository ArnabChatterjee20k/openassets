import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker ring drawn round twice, for circling a price, a stat or "$0 to self-host".',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#5C8AFF', ink: '#2F5CE0', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1E1A12' },
  pink: { ink: '#E62E6B' },
  mint: { ink: '#00A67E' },
  'die-cut': { border: true, style: 'crayon' },
};

// A tilted ellipse gone round ~1.3 times, starting inside the ring and
// overshooting past its start, the way a fast pen circles something.
function ring(): Pt[] {
  const out: Pt[] = [];
  const n = 44;
  const tilt = (-8 * Math.PI) / 180;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = Math.PI * 0.9 + t * Math.PI * 2 * 1.72;
    // The second lap runs visibly inside and lower than the first.
    const rx = 104 - 20 * t + 4 * Math.sin(t * 9);
    const ry = 66 - 14 * t + 3 * Math.cos(t * 7);
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    out.push([128 + x * Math.cos(tilt) - y * Math.sin(tilt), 142 +x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  return out;
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(ring())} weight={p.weight * 1.25} />
    </Sticker>
  );
}
