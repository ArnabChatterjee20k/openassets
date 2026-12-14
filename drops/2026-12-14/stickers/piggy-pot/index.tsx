import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Piggy Pot',
  description: "Pinch's round piggy bank mascot with a gold coin dropping into its slot, for Savings Pots and round-ups.",
  tags: ['piggy bank', 'savings', 'mascot', 'pots', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF9DB5', accent: '#FFC93C', ink: '#6E1A33' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  mint: { fill: '#6FD8CC', accent: '#FFC93C', ink: '#004D47' },
  sunny: { fill: '#FFC93C', accent: '#FF6F91', ink: '#7A4E00' },
};

export default function PiggyPot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const leg = tint(p.fill, -0.12);
  return (
    <Sticker p={p} label="Piggy bank">
      {/* Coin half-way into the slot: drawn first so the body hides its lower half */}
      <Doodle shape={sk.circle(124, 66, 24)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.rect(72, 176, 28, 40, 9)} fill={leg} hatch={false} />
      <Doodle shape={sk.rect(150, 176, 28, 40, 9)} fill={leg} hatch={false} />
      <Doodle shape={sk.ellipse(124, 140, 88, 66)} />
      <Doodle shape={sk.poly([[70, 98], [62, 58], [104, 82]], { sharp: false })} />
      <Doodle shape={sk.ellipse(208, 146, 20, 25)} fill={tint(p.fill, -0.08)} hatch={false} />
      <Doodle shape={sk.ellipse(203, 138, 3.5, 5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(213, 154, 3.5, 5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(168, 118, 7)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(166, 152, 14, 8)} fill={tint(p.fill, -0.2)} outline={false} hatch={false} />
      <Line shape={sk.curve([[104, 78], [124, 75], [144, 78]])} weight={p.weight * 1.1} />
      <Line shape={sk.curve([[38, 134], [26, 124], [30, 110], [42, 114], [38, 128]])} weight={p.weight * 0.85} />
    </Sticker>
  );
}
