import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Play Bubble',
  description: 'A chat bubble with a big play button inside: the whole Reelway idea (a message that comes back as a video) in one doodle.',
  tags: ['chat', 'video', 'play', 'message', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8FDB6A', accent: '#FF3D7F', ink: '#1F5A2A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  orange: { fill: '#FFB15C', accent: '#1C2B1A', ink: '#7A3300' },
  lemon: { fill: '#FFE066', accent: '#FF7A00', ink: '#6B4A00' },
};

export default function PlayBubble(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // One closed outline: rounded body plus a tail at the lower left.
  const bubble = sk.curve(
    [
      [64, 46], [128, 40], [192, 46], [220, 70], [224, 112], [218, 152], [192, 174],
      [128, 178], [98, 178], [70, 210], [64, 212], [70, 176], [48, 168], [34, 136], [34, 90], [42, 62],
    ],
    true,
  );
  return (
    <Sticker p={p} label="Play bubble">
      <Doodle shape={bubble} />
      <Doodle shape={sk.circle(130, 110, 46)} fill={p.accent} />
      <Doodle shape={sk.poly([[116, 88], [116, 132], [152, 110]])} fill="#FFF8E1" outline={false} hatch={false} />
      <Line shape={sk.arc(130, 110, 60, 200, 250)} weight={p.weight * 0.7} />
    </Sticker>
  );
}
