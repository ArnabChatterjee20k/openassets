import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Wavy Underline',
  description: 'A double wavy marker underline to put under one word of a headline (“live”, “free”, “your agent”).',
  tags: ['underline', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E4572E', ink: '#E4572E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#17242E' },
  glacier: { ink: '#2F6F8F' },
  ice: { ink: '#A7C4D4', weight: 9 },
  'die-cut': { border: true, style: 'crayon' },
};

export default function WavyUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Wavy underline">
      <Line shape={sk.wave(30, 116, 196, 13, 4)} weight={p.weight * 1.5} />
      <Line shape={sk.wave(62, 152, 140, 9, 3)} weight={p.weight * 1.1} />
    </Sticker>
  );
}
