import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Prompt Window',
  description: 'A crayon terminal window with a >_ prompt and a blinking-blue cursor block, for install steps and "try it in your shell" callouts.',
  tags: ['terminal', 'cli', 'prompt', 'developer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D9DEE7', accent: '#3D5AFE', ink: '#22283A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  midnight: { fill: '#2A3047', accent: '#FF3DB4', ink: '#0E111C' },
  lilac: { fill: '#E4DDF7', accent: '#5E4AE3', ink: '#2B2152' },
};

export default function PromptWindow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const dark = p.fill.toLowerCase() === '#2a3047';
  const glyph = dark ? tint(p.fill, 0.75) : p.ink;
  return (
    <Sticker p={p} label="Prompt window">
      {/* window body, then the title bar on top of it */}
      <Doodle shape={sk.rect(30, 52, 196, 152, 22)} />
      <Doodle shape={sk.rect(30, 52, 196, 40, 20)} fill={p.accent} />
      {/* traffic dots */}
      <Doodle shape={sk.circle(54, 72, 7)} fill={tint(p.fill, 0.6)} hatch={false} />
      <Doodle shape={sk.circle(76, 72, 7)} fill={tint(p.fill, 0.6)} hatch={false} />
      <Doodle shape={sk.circle(98, 72, 7)} fill={tint(p.fill, 0.6)} hatch={false} />
      {/* > prompt and _ */}
      <Line shape={sk.poly([[62, 122], [96, 144], [62, 166]], { closed: false })} weight={p.weight * 1.5} ink={glyph} />
      <Line shape={sk.curve([[110, 168], [124, 169], [146, 167], [160, 168]])} weight={p.weight * 1.5} ink={glyph} />
      {/* the cursor block, the one hot-pink spark */}
      <Doodle shape={sk.rect(174, 124, 28, 46, 4)} fill="#FF3DB4" />
    </Sticker>
  );
}
