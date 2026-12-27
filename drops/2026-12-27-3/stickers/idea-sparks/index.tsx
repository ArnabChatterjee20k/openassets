import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Idea Sparks',
  description: 'One tall sparkle and two small ones with flick marks, for AI features, new labels and headlines.',
  tags: ['sparkle', 'ai', 'new', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFB627', accent: '#FF4F6D', ink: '#3D0E2A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  coral: { fill: '#FF4F6D', accent: '#FFB627' },
  grape: { fill: '#B784E8', accent: '#FFB627', ink: '#3A1163' },
};

export default function IdeaSparks(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(108, 138, 88, 0.36)} />
      <Doodle shape={sk.sparkle(196, 76, 42, 0.38)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 192, 28, 0.4)} fill={p.accent} />
      <Line
        shape={[sk.poly([[52, 64], [38, 46]], { closed: false }), sk.poly([[80, 48], [74, 28]], { closed: false }), sk.poly([[36, 90], [22, 82]], { closed: false })]}
        ink={p.accent}
        weight={p.weight * 1.1}
      />
    </Sticker>
  );
}
