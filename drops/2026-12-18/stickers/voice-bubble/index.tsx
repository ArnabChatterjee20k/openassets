import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Voice Bubble',
  description: 'A speech bubble full of waveform bars, the doodle for "speak a command" callouts and social posts.',
  tags: ['speech', 'voice', 'waveform', 'bubble', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F9C3D5', accent: '#5E4AE3', ink: '#6E2245' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lilac: { fill: '#CBBFF4', accent: '#E0628F', ink: '#2E2266' },
  mint: { fill: '#A8EDE4', accent: '#5E4AE3', ink: '#14514B' },
};

const BARS = [26, 52, 80, 44, 66, 30];

export default function VoiceBubble(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Voice bubble">
      {/* tail first so the bubble covers its root */}
      <Doodle shape={sk.poly([[70, 168], [52, 220], [112, 172]])} />
      <Doodle shape={sk.rect(30, 46, 196, 132, 52)} />
      {BARS.map((h, i) => {
        const x = 78 + i * 20;
        return <Doodle key={i} shape={sk.rect(x - 6, 108 - h / 2, 12, h, 6)} fill={p.accent} outline={false} />;
      })}
      <Doodle shape={sk.sparkle(222, 196, 22)} fill={p.accent} />
    </Sticker>
  );
}
