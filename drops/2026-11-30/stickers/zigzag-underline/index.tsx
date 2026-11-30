import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Zigzag Underline',
  description: 'A bold Memphis zigzag with a little wave beneath it, to underline "sorts itself" in a headline.',
  tags: ['underline', 'zigzag', 'memphis', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#00B3A4', ink: '#00968A', accent: '#FF6F91', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1A1A2E', accent: '#1A1A2E' },
  flamingo: { ink: '#E5446E', accent: '#00968A' },
  sun: { ink: '#E0A500', accent: '#1A1A2E' },
  'die-cut': { border: true },
};

export default function ZigzagUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Zigzag underline">
      <Line shape={sk.zigzag(30, 118, 196, 34, 7)} weight={p.weight * 1.6} />
      <Line shape={sk.wave(48, 172, 160, 9, 4)} ink={p.accent} weight={p.weight * 1.3} />
    </Sticker>
  );
}
