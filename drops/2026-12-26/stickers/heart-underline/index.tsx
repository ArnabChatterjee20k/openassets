import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Heart Underline',
  description: 'A quick double underline that loops up into a heart, to put under a donor name, a total or a thank-you.',
  tags: ['underline', 'heart', 'thank you', 'highlight', 'mark', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF9F43', accent: '#B5E550', ink: '#24503A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  dusk: { fill: '#FF8E5E', accent: '#FFD27F', ink: '#7A2350' },
  riso: { fill: '#FF48B0', accent: '#FFE800', ink: '#1F2A6B' },
};

export default function HeartUnderline(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Underline with a heart">
      <Line shape={sk.curve([[34, 186], [80, 176], [126, 172], [174, 174], [220, 166]])} weight={p.weight * 3.6} ink={p.accent} />
      <Line shape={sk.curve([[32, 186], [90, 174], [150, 172], [224, 164], [196, 184], [124, 200], [66, 218], [122, 222], [196, 214]])} weight={p.weight * 1.6} />
      <Doodle shape={sk.heart(130, 86, 66)} weight={p.weight * 1.3} />
      <Line shape={sk.curve([[92, 84], [94, 64], [108, 52]])} ink="#FFF6E4" weight={p.weight * 1.2} />
    </Sticker>
  );
}
