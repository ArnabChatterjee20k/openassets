import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Highlight Circle',
  description: 'A quick scribbled ring, drawn round one and a half times, to circle a salary band, a perk or "Remote OK" on a job post.',
  tags: ['circle', 'highlight', 'annotation', 'scribble', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF3D7F', ink: '#FF3D7F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1C2B1A' },
  orange: { ink: '#FF7A00' },
  leaf: { ink: '#2BB24C', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

// A tilted ellipse traced ~1.4 turns, drifting outward so the passes don't overlap exactly.
const RING: Pt[] = Array.from({ length: 40 }, (_, i): Pt => {
  const t = i / 39;
  const a = -2.4 + t * Math.PI * 2 * 1.32;
  const grow = 0.86 + t * 0.2;
  const rx = 100 * grow;
  const ry = 66 * grow;
  const x = Math.cos(a) * rx;
  const y = Math.sin(a) * ry;
  const tilt = -0.18;
  return [128 + x * Math.cos(tilt) - y * Math.sin(tilt), 132 + x * Math.sin(tilt) + y * Math.cos(tilt)];
});

export default function HighlightCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Highlight circle">
      <Line shape={sk.curve(RING)} weight={p.weight * 1.2} />
    </Sticker>
  );
}
