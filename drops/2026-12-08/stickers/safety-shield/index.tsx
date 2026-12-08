import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Safety Shield',
  description: 'A crayon shield with a fat check and a sparkle: "every link scanned", for feature sections and trust badges.',
  tags: ['shield', 'safe', 'security', 'doodle'],
};

export const schema = stickerSchema({ fill: '#9CC4FF', accent: '#FFDD00', ink: '#173C86' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  moss: { fill: '#B5E550', accent: '#FFFFFF', ink: '#24452C' },
  cherry: { fill: '#FF8A8A', accent: '#FFE1B0', ink: '#6E1220' },
};

export default function SafetyShield(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Safety shield">
      {/* shield silhouette */}
      <Doodle shape={sk.poly([[128, 30], [176, 44], [212, 44], [212, 112], [196, 176], [128, 228], [60, 176], [44, 112], [44, 44], [80, 44]], { sharp: false })} />
      {/* inner bevel */}
      <Doodle shape={sk.poly([[128, 56], [166, 68], [190, 68], [190, 114], [176, 164], [128, 202], [80, 164], [66, 114], [66, 68], [90, 68]], { sharp: false })} fill={tint(p.fill, 0.45)} />
      {/* fat check: ink under, safety yellow on top */}
      <Line shape={sk.poly([[88, 126], [116, 156], [170, 96]], { closed: false })} weight={p.weight * 3.2} ink={p.ink} />
      <Line shape={sk.poly([[88, 126], [116, 156], [170, 96]], { closed: false })} weight={p.weight * 1.6} ink={p.accent} />
      <Doodle shape={sk.sparkle(214, 40, 22)} fill={p.accent} />
    </Sticker>
  );
}
