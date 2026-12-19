import type { z } from 'zod';
import type { AssetMeta, } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A loose double-loop marker circle for ringing a price, a command or a "0 YAML files" stat.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#0078BF', ink: '#0078BF', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1F2A6B' },
  pink: { ink: '#FF48B0' },
  navy: { ink: '#1F2A6B' },
  'die-cut': { border: true, style: 'crayon' },
};

// One and three-quarter turns of an ellipse that drifts as it goes, like a quick pen loop.
const LOOP: Pt[] = Array.from({ length: 72 }, (_, i): Pt => {
  const t = i / 71;
  const a = -2.5 + t * Math.PI * 2 * 1.8;
  const rx = 104 - t * 22;
  const ry = 66 + t * 4;
  return [128 + Math.cos(a) * rx + t * 14, 130 + Math.sin(a) * ry - t * 16];
});

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(LOOP)} weight={p.weight * 1.2} />
    </Sticker>
  );
}
