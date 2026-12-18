import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Laptop',
  description: 'A crayon laptop whose cursor clicks a button by itself, the "your Mac does it" doodle for the Sotto landing page.',
  tags: ['laptop', 'mac', 'cursor', 'automation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E4DDF7', accent: '#5E4AE3', ink: '#2E2266' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  blush: { fill: '#FCE0EA', accent: '#E0628F', ink: '#6E2245' },
  mint: { fill: '#D9F5F1', accent: '#1E9E92', ink: '#14514B' },
};

export default function Laptop(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Laptop">
      {/* lid, then the keyboard deck in front */}
      <Doodle shape={sk.rect(46, 40, 164, 128, 14)} />
      <Doodle shape={sk.poly([[22, 178], [234, 178], [218, 204], [38, 204]])} fill={p.accent} />
      {/* window title bar and a big button */}
      <Line shape={sk.curve([[64, 62], [192, 62]])} weight={p.weight * 0.6} />
      <Doodle shape={sk.rect(64, 86, 84, 34, 16)} fill={tint(p.accent, 0.55)} />
      {/* a fat cursor clicking the button, with click flicks */}
      <Doodle shape={sk.poly([[132, 104], [132, 172], [148, 156], [160, 182], [174, 176], [162, 150], [186, 148]])} fill={p.accent} />
      <Line shape={sk.curve([[114, 90], [122, 98]])} weight={p.weight * 0.8} />
      <Line shape={sk.curve([[136, 78], [136, 90]])} weight={p.weight * 0.8} />
      <Line shape={sk.curve([[158, 86], [150, 95]])} weight={p.weight * 0.8} />
    </Sticker>
  );
}
