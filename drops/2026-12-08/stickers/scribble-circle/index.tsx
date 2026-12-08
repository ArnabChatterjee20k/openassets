import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker loop gone round one and a half times, for circling a stat, a price or "0 threats" in a screenshot.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFDD00', ink: '#FFDD00', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  chalk: { ink: '#EAF2FF', style: 'crayon' },
  blueprint: { ink: '#1B4FB5' },
  pencil: { style: 'pencil', ink: '#16336E' },
  'die-cut': { border: true, ink: '#E2463B', style: 'crayon' },
};

/** A tilted ellipse that drifts outward as it loops, like a hand circling twice. */
function loop(): Pt[] {
  const pts: Pt[] = [];
  const turns = 1.55;
  const n = 46;
  const tilt = -0.18;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = -2.4 + t * turns * Math.PI * 2;
    const grow = 1 + t * 0.12;
    const x = Math.cos(a) * 98 * grow;
    const y = Math.sin(a) * 62 * grow;
    pts.push([128 + x * Math.cos(tilt) - y * Math.sin(tilt), 128 + x * Math.sin(tilt) + y * Math.cos(tilt) + t * 6]);
  }
  return pts;
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop())} weight={p.weight * 1.25} />
    </Sticker>
  );
}
