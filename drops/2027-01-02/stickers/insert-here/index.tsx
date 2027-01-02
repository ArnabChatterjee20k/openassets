import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Insert Here',
  description: "A proofreader's caret pushed between two lines, with a yellow block dropping into the gap. Use it to show where something goes.",
  tags: ['notes', 'doodle', 'caret', 'insert', 'arrow'],
};

export const schema = stickerSchema({ fill: '#FFDD00', accent: '#7FB2FF', ink: '#0F3B8C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', wobble: 0.6 },
  'die-cut': { border: true },
  moss: { fill: '#FF9F43', accent: '#9CCB45', ink: '#22452F' },
  cola: { fill: '#F7B32B', accent: '#F29A86', ink: '#8E1730' },
};

export default function InsertHere(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Insert here">
      <Line shape={sk.curve([[28, 160], [56, 156], [88, 160]])} ink={p.accent} weight={p.weight * 2.4} />
      <Line shape={sk.curve([[168, 160], [200, 156], [228, 160]])} ink={p.accent} weight={p.weight * 2.4} />
      <Line shape={sk.poly([[74, 224], [128, 142], [182, 224]], { closed: false })} weight={p.weight * 2} />
      <Doodle shape={sk.rect(97, 58, 62, 60, 6)} />
      <Line shape={[sk.curve([[104, 42], [103, 28]]), sk.curve([[128, 40], [128, 22]]), sk.curve([[152, 42], [153, 28]])]} />
    </Sticker>
  );
}
