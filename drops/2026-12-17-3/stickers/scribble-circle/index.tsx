import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A hand-drawn ring that goes round twice and overshoots, for circling a widget, a price or "Free" on Lapel posts.',
  tags: ['circle', 'highlight', 'annotation', 'doodle', 'scribble'],
};

export const schema = stickerSchema({ fill: '#C9A45C', ink: '#C9A45C', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3B3326' },
  champagne: { ink: '#E8D9B5', border: true },
  'swiss-red': { ink: '#E3000F' },
  'die-cut': { border: true, style: 'crayon' },
};

/** A loose ellipse that goes round ~1.8 times, drifting outward like a fast hand. */
function loop(): Pt[] {
  const n = 46;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const a = -2.6 + t * Math.PI * 2 * 1.75;
    const rx = 84 + t * 26;
    const ry = 58 + t * 20;
    const tilt = -0.18;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    return [128 + x * Math.cos(tilt) - y * Math.sin(tilt), 132 + x * Math.sin(tilt) + y * Math.cos(tilt)];
  });
}

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop())} weight={p.weight * 1.2} />
    </Sticker>
  );
}
