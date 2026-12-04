import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker loop gone round almost twice, for circling a number ("142 PRs shipped") or a key word in a headline.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF3D7F', ink: '#FF3D7F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1C2B1A' },
  tangerine: { ink: '#FF7A00' },
  lime: { ink: '#2BB24C' },
  'die-cut': { border: true, style: 'crayon' },
};

// A tilted ellipse traced ~1.8 times; the radius drifts so the two passes don't sit on top of each other.
function loop(): Pt[] {
  const n = 52;
  const tilt = -0.18;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.5 + t * Math.PI * 2 * 1.9;
    const rx = 100 - t * 22;
    const ry = 70 - t * 18 + Math.sin(t * 7) * 3;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    return [128 + x * Math.cos(tilt) - y * Math.sin(tilt), 130 + x * Math.sin(tilt) + y * Math.cos(tilt)];
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={{ pts: loop(), closed: false }} weight={p.weight * 1.4} />
    </Sticker>
  );
}
