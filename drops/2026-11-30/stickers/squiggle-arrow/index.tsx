import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Squiggle Arrow',
  description: 'A Memphis squiggle that straightens into an arrow: messy on the left, tidy on the right. Point it at a signup button or a sorted inbox.',
  tags: ['arrow', 'squiggle', 'annotation', 'memphis', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6F91', ink: '#E5446E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1A1A2E' },
  teal: { ink: '#00968A' },
  ink: { ink: '#1A1A2E' },
  'die-cut': { border: true, style: 'crayon' },
};

// Tight loops on the left that relax into a straight run: chaos → order.
const path: Pt[] = (() => {
  const pts: Pt[] = [];
  // A prolate cycloid: three real curls (radius > advance per radian) that
  // shrink as they go, then a straight run up to the head.
  const N = 120;
  const turns = 3;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = t * turns * Math.PI * 2;
    const r = 26 - 12 * t;
    const x = 44 + t * 120 - Math.sin(a) * r;
    const y = 190 - t * 46 - (1 - Math.cos(a)) * r;
    pts.push([x, y]);
  }
  pts.push([192, 112], [224, 78]);
  return pts;
})();

export default function SquiggleArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Squiggle arrow">
      <Line shape={sk.arrow(path, 28)} weight={p.weight * 1.3} />
    </Sticker>
  );
}
