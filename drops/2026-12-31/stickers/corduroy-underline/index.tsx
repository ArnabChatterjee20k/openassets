import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Corduroy Underline',
  description: 'Four long grooves with a dip in the middle, for underlining the word "fresh" in a headline.',
  tags: ['underline', 'stroke', 'emphasis', 'grooves', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A7C4D4', accent: '#E4572E', ink: '#2F6F8F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.3 },
  pencil: { style: 'pencil', ink: '#17242E' },
  'die-cut': { border: true },
  sunrise: { ink: '#E4572E', accent: '#F2A541' },
  spruce: { ink: '#2C6B55', accent: '#E8B93E' },
};

const rail = (y: number, inset: number): Pt[] =>
  Array.from({ length: 13 }, (_, i): Pt => {
    const u = i / 12;
    return [24 + inset + u * (208 - inset * 1.6), y + Math.sin(u * Math.PI * 2) * 15 - u * 12];
  });

export default function CorduroyUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Grooved underline">
      <Line shape={sk.curve(rail(98, 0))} weight={p.weight * 1.6} />
      <Line shape={sk.curve(rail(123, 8))} weight={p.weight * 1.6} />
      <Line shape={sk.curve(rail(148, 3))} weight={p.weight * 1.6} />
      <Line shape={sk.curve(rail(173, 16))} ink={p.accent} weight={p.weight * 1.6} />
    </Sticker>
  );
}
