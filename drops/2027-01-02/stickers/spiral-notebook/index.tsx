import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Spiral Notebook',
  description: 'A spiral notebook with a question scribbled at the top and the answer blocked in yellow right below it.',
  tags: ['notes', 'doodle', 'notebook', 'question', 'writing'],
};

export const schema = stickerSchema({ fill: '#F4F8FF', accent: '#FFDD00', ink: '#0F3B8C' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', wobble: 0.6, fill: '#DCE8FF' },
  'die-cut': { border: true },
  moss: { fill: '#F3FADF', accent: '#FF9F43', ink: '#22452F' },
  cola: { fill: '#FFF0E8', accent: '#F7B32B', ink: '#8E1730' },
};

export default function SpiralNotebook(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const ring = (i: number) => {
    const x = i * 2.4, y = i * 33;
    return sk.curve([[78 + x, 66 + y], [56 + x, 52 + y], [33 + x, 62 + y], [46 + x, 76 + y], [68 + x, 70 + y]]);
  };
  return (
    <Sticker p={p} label="Spiral notebook">
      {/* back cover peeking out, then the page */}
      <Doodle shape={sk.poly([[70, 46], [216, 36], [228, 212], [84, 226]])} fill={p.ink} hatch={false} />
      <Doodle shape={sk.poly([[52, 40], [200, 28], [212, 202], [64, 214]])} hatch={false} />
      {[0, 1, 2, 3, 4].map((i) => <Line key={i} shape={ring(i)} weight={p.weight * 0.9} />)}
      {/* the question */}
      <Line shape={[sk.curve([[100, 72], [122, 69], [146, 68]]), sk.curve([[102, 98], [120, 96], [136, 95]])]} weight={p.weight * 1.4} />
      <Line shape={[sk.curve([[162, 68], [174, 58], [186, 67], [177, 80], [176, 88]]), sk.curve([[176, 101], [177, 103]])]} weight={p.weight * 1.4} />
      {/* the answer */}
      <Doodle shape={sk.poly([[102, 130], [190, 123], [194, 172], [105, 179]])} fill={p.accent} />
    </Sticker>
  );
}
