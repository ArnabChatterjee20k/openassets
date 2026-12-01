import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Tablet Sketch',
  description: 'A crayon iPad with a stylus, its screen showing three Bauhaus shapes: the "train it on your tablet" doodle.',
  tags: ['ipad', 'tablet', 'stylus', 'device', 'doodle'],
};

export const schema = stickerSchema({ fill: '#3A4A66', accent: '#F2EBDD', ink: '#1A2234' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cobalt: { fill: '#1D4E9E', accent: '#F7F1E4', ink: '#0F2A57' },
  sand: { fill: '#C9B58F', accent: '#FBF6EA', ink: '#5A4526' },
};

export default function TabletSketch(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Tablet">
      {/* body, then screen */}
      <Doodle shape={sk.rect(42, 40, 160, 186, 24)} />
      <Doodle shape={sk.rect(58, 56, 128, 154, 8)} fill={p.accent} hatch={false} />
      {/* the six-tile motif, reduced to three primaries */}
      <Doodle shape={sk.circle(96, 100, 24)} fill="#D9381E" ink={tint('#D9381E', -0.45)} />
      <Doodle shape={sk.rect(128, 78, 42, 42, 4)} fill="#1D4E9E" ink={tint('#1D4E9E', -0.45)} />
      <Doodle shape={sk.poly([[76, 186], [100, 140], [124, 186]])} fill="#F2B90F" ink={tint('#F2B90F', -0.55)} />
      <Line shape={sk.poly([[138, 176], [150, 160], [162, 168], [174, 144]], { closed: false })} weight={p.weight * 0.7} />
      {/* stylus leaning across the corner */}
      <Doodle shape={sk.poly([[176, 236], [232, 128], [244, 134], [188, 242]])} fill="#E4D9C4" ink={p.ink} />
      <Doodle shape={sk.poly([[176, 236], [188, 242], [176, 250]])} fill={p.ink} hatch={false} />
    </Sticker>
  );
}
