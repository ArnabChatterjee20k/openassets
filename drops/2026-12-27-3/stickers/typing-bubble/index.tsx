import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Typing Bubble',
  description: 'A plump speech bubble with three typing dots, for chat sections and "ask it anything" call-outs.',
  tags: ['chat', 'speech bubble', 'typing', 'assistant', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8FA0', accent: '#FFEDE1', ink: '#3D0E2A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', fill: '#FF4F6D' },
  'die-cut': { border: true },
  amber: { fill: '#FFC75A', accent: '#7B2CBF' },
  grape: { fill: '#B784E8', accent: '#FFEDE1', ink: '#3A1163' },
};

// One outline: a squashed circle that runs out into the tail at the lower left.
const BUBBLE: Pt[] = [
  ...Array.from({ length: 27 }, (_, i): Pt => {
    const a = ((128 - (i / 26) * 318) * Math.PI) / 180;
    return [130 + Math.cos(a) * 96, 112 + Math.sin(a) * 78];
  }),
  [40, 200], [44, 214], [62, 212], [86, 196],
].reverse() as Pt[];

export default function TypingBubble(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Typing bubble">
      <Doodle shape={sk.curve(BUBBLE, true)} />
      {[84, 130, 176].map((x, i) => (
        <Doodle key={x} shape={sk.circle(x, 114 - [0, 10, 0][i], 15)} fill={p.accent} hatch={false} weight={p.weight * 0.85} />
      ))}
    </Sticker>
  );
}
