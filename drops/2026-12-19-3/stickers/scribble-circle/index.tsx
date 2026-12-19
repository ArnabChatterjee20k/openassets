import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker loop gone round twice, to circle "30 days", a stat or a session in a screenshot.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF2E63', ink: '#FF2E63', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3B1206' },
  molten: { ink: '#FF4D00' },
  amber: { ink: '#FFB000' },
  'die-cut': { border: true, style: 'crayon' },
};

// An oval that goes round ~2.2 times, drifting and tilting a little each lap.
function loop(): Pt[] {
  const n = 64;
  const turns = 2.2;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -Math.PI * 0.95 + t * turns * Math.PI * 2;
    const rx = 104 - t * 18;
    const ry = 62 + t * 14;
    const tilt = -0.16 + t * 0.2;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    return [124 + x * Math.cos(tilt) - y * Math.sin(tilt) + t * 12, 134 + x * Math.sin(tilt) + y * Math.cos(tilt) - t * 12];
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop())} weight={p.weight * 1.5} />
    </Sticker>
  );
}
