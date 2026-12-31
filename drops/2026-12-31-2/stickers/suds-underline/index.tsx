import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Suds Underline',
  description: 'A soapy wave with bubbles rising off it, for underlining a price or a headline.',
  tags: ['underline', 'bubbles', 'suds', 'wave', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C9BEEB', accent: '#F9C9DA', ink: '#5E4AE3' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  night: { ink: '#231942', fill: '#8F7EF2', accent: '#F49CBB' },
  mint: { ink: '#14807A', fill: '#A9E6DF', accent: '#FFF1C9' },
};

export default function SudsUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const bubble = (x: number, y: number, r: number, fill: string) => (
    <>
      <Doodle shape={sk.circle(x, y, r)} fill={fill} />
      <Line shape={sk.arc(x, y, r * 0.55, 190, 265)} ink="#FFFFFF" weight={p.weight * 0.8} />
    </>
  );
  return (
    <Sticker p={p} label="Wavy underline with soap bubbles">
      <Line shape={sk.wave(26, 176, 204, 13, 3)} weight={p.weight * 1.9} />
      <Line shape={sk.wave(62, 212, 132, 8, 2)} weight={p.weight * 1.3} />
      {bubble(82, 112, 32, p.fill)}
      {bubble(144, 78, 42, p.accent)}
      {bubble(200, 124, 22, p.fill)}
      {bubble(66, 56, 14, p.accent)}
    </Sticker>
  );
}
