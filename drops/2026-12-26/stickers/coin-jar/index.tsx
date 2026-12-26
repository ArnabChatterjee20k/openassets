import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Coin Jar',
  description: 'A jam jar half full of coins with one more dropping in, for totals, thank-you posts and bake-sale posters.',
  tags: ['jar', 'coins', 'savings', 'donation', 'fundraising', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D6F0DC', accent: '#FF9F43', ink: '#24503A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  dusk: { fill: '#FFE1D0', accent: '#FFC24D', ink: '#7A2350' },
  riso: { fill: '#CFE6F5', accent: '#FF48B0', ink: '#1F2A6B' },
};

export default function CoinJar(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Jar of coins">
      <Doodle shape={sk.rect(58, 104, 140, 122, 34)} hatch={false} />
      {/* Coins lie flat in the jar, back row first. */}
      {([[100, 168], [152, 164], [126, 182], [88, 192], [166, 188], [124, 204]] as const).map(([x, y], i) => (
        <Doodle key={i} shape={sk.ellipse(x, y, 25, 14, i % 2 ? 8 : -7)} fill={p.accent} weight={p.weight * 0.75} />
      ))}
      <Doodle shape={sk.rect(70, 82, 116, 26, 11)} />
      <Line shape={sk.curve([[74, 134], [72, 148], [73, 160]])} ink="#FFFFFF" weight={p.weight * 1.2} />
      <Doodle shape={sk.circle(128, 48, 22)} fill={p.accent} />
      <Doodle shape={sk.heart(128, 48, 10)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={[sk.curve([[88, 26], [86, 44], [88, 62]]), sk.curve([[168, 26], [170, 44], [168, 62]])]} weight={p.weight} />
    </Sticker>
  );
}
