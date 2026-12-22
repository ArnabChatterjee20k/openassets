import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Question Bubble',
  description: 'Q, the Sala mascot: a round, curious speech bubble with a raised question mark, for Q&A panels, empty states and "ask the speaker" prompts.',
  tags: ['mascot', 'q&a', 'question', 'chat', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B9ACF7', accent: '#F49CBB', ink: '#2E2163' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  rose: { fill: '#F7B9CF', accent: '#5E4AE3', ink: '#5A1F45' },
  mint: { fill: '#9FE3DA', accent: '#F49CBB', ink: '#14504A' },
};

export default function QuestionBubble(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Question bubble mascot">
      {/* Tail first, the round body covers its root */}
      <Doodle shape={sk.poly([[60, 178], [32, 230], [104, 202]])} />
      <Doodle shape={sk.circle(110, 140, 80)} />
      {/* Question mark floating up-right, clear of the bubble */}
      <Line shape={sk.curve([[180, 46], [186, 24], [206, 14], [228, 20], [236, 40], [226, 56], [212, 64], [208, 82]])} weight={p.weight * 1.6} />
      <Doodle shape={sk.circle(208, 104, 8)} fill={p.ink} outline={false} hatch={false} />
      {/* Face: eyes looking up toward the question, a little "o" mouth */}
      <Doodle shape={sk.ellipse(70, 160, 13, 8)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(148, 160, 13, 8)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.circle(90, 132, 8)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.circle(132, 132, 8)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.circle(93, 129, 2.5)} fill={tint(p.fill, 0.8)} outline={false} hatch={false} />
      <Doodle shape={sk.circle(135, 129, 2.5)} fill={tint(p.fill, 0.8)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(111, 168, 9, 11)} fill={tint(p.ink, 0.2)} hatch={false} />
      {/* Curious brows: one raised */}
      <Line shape={[sk.arc(90, 124, 16, 230, 300), sk.arc(134, 116, 18, 225, 315)]} weight={p.weight * 0.7} />
    </Sticker>
  );
}
