import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Link Underline',
  description: 'A double underline with a fat cursor about to click it. Sit it under a web address or a word you want people to press.',
  tags: ['underline', 'link', 'cursor', 'click', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2A541', accent: '#C8553D', ink: '#3B1F14' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  glaze: { fill: '#F4E9D8', accent: '#4F6D58', ink: '#1F3326' },
  cola: { fill: '#F7B32B', accent: '#E3173E', ink: '#2A0A10' },
};

export default function LinkUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Underline with a cursor">
      <Line shape={sk.curve([[26, 92], [70, 82], [120, 86], [170, 78], [230, 84]])} ink={p.accent} weight={p.weight * 2.3} />
      <Line shape={sk.curve([[40, 120], [70, 113], [100, 112], [126, 114]])} ink={p.accent} weight={p.weight * 1.7} />
      {/* Cursor */}
      <Doodle shape={sk.poly([[132, 96], [214, 166], [176, 172], [196, 214], [174, 224], [154, 182], [128, 206]])} weight={p.weight * 1.15} />
      {/* The click */}
      <Line shape={[sk.poly([[112, 158], [92, 166]], { closed: false }), sk.poly([[106, 134], [84, 134]], { closed: false }), sk.poly([[112, 182], [100, 198]], { closed: false })]} weight={p.weight * 1.1} />
    </Sticker>
  );
}
