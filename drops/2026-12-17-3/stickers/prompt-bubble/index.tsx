import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Prompt Bubble',
  description: 'A crayon chat bubble with three gold typing dots and a sparkle: "ask Lapel for a widget".',
  tags: ['chat', 'prompt', 'ask', 'typing', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F3EDE2', accent: '#C9A45C', ink: '#5A4520' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#3B3326' },
  'die-cut': { border: true },
  gold: { fill: '#D9B467', accent: '#F3EDE2', ink: '#5A4520' },
  nordic: { fill: '#D3DDE3', accent: '#E4572E', ink: '#17242E' },
};

export default function PromptBubble(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Prompt bubble">
      {/* tail first (sharp), then the bubble overlaps its root */}
      <Doodle shape={sk.poly([[70, 150], [118, 160], [58, 214]])} />
      <Doodle shape={sk.rect(30, 50, 196, 122, 46)} />
      <Doodle shape={sk.circle(92, 112, 13)} fill={p.accent} />
      <Doodle shape={sk.circle(130, 112, 13)} fill={p.accent} />
      <Doodle shape={sk.circle(168, 112, 13)} fill={p.accent} />
      <Doodle shape={sk.sparkle(214, 40, 24, 0.3)} fill={p.accent} />
    </Sticker>
  );
}
