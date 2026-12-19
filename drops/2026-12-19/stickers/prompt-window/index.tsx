import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Prompt Window',
  description: 'A crayon terminal window with a > prompt and a yellow block cursor, for "just run punt deploy" moments.',
  tags: ['terminal', 'cli', 'prompt', 'developer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8CC8F0', accent: '#FFE800', ink: '#1F2A6B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pink: { fill: '#FF9ACF', accent: '#FFE800', ink: '#6E1450' },
  night: { fill: '#2B3A8C', accent: '#FF48B0', ink: '#0E1440' },
};

export default function PromptWindow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Terminal prompt">
      {/* window body, then the darker title bar on top */}
      <Doodle shape={sk.rect(30, 52, 196, 156, 18)} />
      <Doodle shape={sk.rect(30, 52, 196, 38, 18)} fill={tint(p.fill, -0.25)} />
      <Doodle shape={sk.circle(54, 71, 7)} fill={p.accent} hatch={false} weight={p.weight * 0.6} />
      <Doodle shape={sk.circle(76, 71, 7)} fill={tint(p.fill, 0.5)} hatch={false} weight={p.weight * 0.6} />
      {/* the prompt chevron and a short command line */}
      <Line shape={sk.poly([[62, 122], [92, 144], [62, 166]], { closed: false })} weight={p.weight * 1.4} />
      {/* block cursor */}
      <Doodle shape={sk.rect(108, 150, 40, 22, 3)} fill={p.accent} />
    </Sticker>
  );
}
