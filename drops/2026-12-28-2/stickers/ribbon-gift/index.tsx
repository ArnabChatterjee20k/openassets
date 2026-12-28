import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Ribbon Gift',
  description: 'A blue gift box with a floppy yellow bow, for gift-wrap offers, bundles and order confirmations.',
  tags: ['gift', 'present', 'bow', 'holiday', 'doodle'],
};

export const schema = stickerSchema({ fill: '#6FA8EE', accent: '#FFD91A', ink: '#1B3F7D' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  berry: { fill: '#F06A6A', accent: '#FFF1DC', ink: '#7A1626' },
  spruce: { fill: '#6FB58A', accent: '#FFB9A8', ink: '#1D4A35' },
};

export default function RibbonGift(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Gift">
      <Doodle shape={sk.poly([[52, 124], [204, 124], [198, 224], [58, 224]])} />
      <Doodle shape={sk.poly([[112, 124], [144, 124], [143, 224], [113, 224]])} fill={p.accent} />
      <Doodle shape={sk.rect(40, 94, 176, 36, 6)} fill={tint(p.fill, 0.25)} />
      <Doodle shape={sk.poly([[111, 95], [145, 95], [145, 129], [111, 129]])} fill={p.accent} />
      {/* Bow: two loops and a knot. */}
      <Doodle shape={sk.curve([[124, 86], [100, 40], [66, 30], [50, 54], [66, 80], [100, 90]], true)} fill={p.accent} />
      <Doodle shape={sk.curve([[132, 86], [156, 40], [190, 30], [206, 54], [190, 80], [156, 90]], true)} fill={p.accent} />
      <Line shape={[sk.curve([[114, 80], [94, 64], [80, 58]]), sk.curve([[142, 80], [162, 64], [176, 58]])]} weight={p.weight * 0.75} />
      <Doodle shape={sk.ellipse(128, 84, 16, 14)} fill={tint(p.accent, 0.3)} />
    </Sticker>
  );
}
