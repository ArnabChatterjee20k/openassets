import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Terminal Window',
  description: 'A hand-drawn terminal with a glowing prompt and cursor, for "kiln resume" callouts, CLI docs and dev posts.',
  tags: ['terminal', 'cli', 'code', 'kiln', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD9C2', accent: '#FF4D00', ink: '#4A1607' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  acid: { fill: '#E6FFC2', accent: '#6BCB00', ink: '#1E3A0A' },
  gold: { fill: '#F3E6C8', accent: '#C9A45C', ink: '#2B2418' },
};

export default function TerminalWindow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const screen = tint(p.ink, 0.08);
  return (
    <Sticker p={p} label="Terminal">
      <Doodle shape={sk.rect(30, 50, 196, 156, 22)} />
      {/* screen */}
      <Doodle shape={sk.rect(44, 88, 168, 104, 12)} fill={screen} hatch={false} />
      {/* traffic lights */}
      <Doodle shape={sk.circle(58, 70, 10)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.circle(86, 70, 10)} fill={tint(p.accent, 0.35)} outline={false} hatch={false} />
      <Doodle shape={sk.circle(114, 70, 10)} fill={p.ink} outline={false} hatch={false} />
      {/* prompt chevron + cursor */}
      <Line shape={sk.poly([[64, 112], [96, 136], [64, 160]], { closed: false })} ink={p.accent} weight={p.weight * 1.7} />
      <Line shape={sk.curve([[114, 162], [164, 162]])} ink={p.fill} weight={p.weight * 1.7} />
      {/* a line of output */}
      <Line shape={sk.curve([[114, 114], [190, 114]])} ink={tint(p.fill, -0.15)} weight={p.weight} />
    </Sticker>
  );
}
