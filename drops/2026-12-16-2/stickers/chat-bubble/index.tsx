import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Chat Bubble',
  description: 'A chunky speech bubble with typing dots: "your teammate is replying", for support and inbox features.',
  tags: ['chat', 'message', 'support', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8FB0', accent: '#FFFDF2', ink: '#7A1035' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lemon: { fill: '#FFE45C', accent: '#5C8AFF', ink: '#6B5200' },
  cornflower: { fill: '#8FB0FF', accent: '#FFE45C', ink: '#1D2F6B' },
};

export default function ChatBubble(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Chat bubble">
      {/* tail first (behind), then the bubble covers its root */}
      <Doodle shape={sk.poly([[64, 150], [116, 160], [46, 228]])} />
      <Doodle shape={sk.rect(26, 40, 206, 140, 48)} />
      {[84, 129, 174].map((x, i) => (
        <Doodle key={x} shape={sk.circle(x, 110 + (i === 1 ? -6 : 0), 16)} fill={p.accent} />
      ))}
    </Sticker>
  );
}
