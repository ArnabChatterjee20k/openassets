import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Bix the Teammate',
  description: 'Bix, Ensemble’s original mascot: a boxy little robot teammate with a dark visor, happy eyes and a glowing antenna.',
  tags: ['mascot', 'robot', 'teammate', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#6FE6C6', accent: '#FF5C8A', ink: '#0B4F3F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lemon: { fill: '#FFE45C', accent: '#5C8AFF', ink: '#5A4400' },
  pink: { fill: '#FF9DBA', accent: '#FFE45C', ink: '#6E0F33' },
};

export default function Bix(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const visor = tint(p.ink, -0.15);
  return (
    <Sticker p={p} label="Bix">
      {/* antenna stalk, then the head */}
      <Line shape={sk.curve([[128, 62], [126, 44], [132, 32]])} weight={p.weight * 1.1} />
      {/* ear bolts behind the head */}
      <Doodle shape={sk.rect(24, 116, 26, 50, 9)} fill={tint(p.fill, -0.2)} />
      <Doodle shape={sk.rect(206, 116, 26, 50, 9)} fill={tint(p.fill, -0.2)} />
      <Doodle shape={sk.rect(42, 60, 172, 160, 38)} />
      {/* visor */}
      <Doodle shape={sk.rect(64, 96, 128, 78, 26)} fill={visor} hatch={false} />
      {/* happy arc eyes + smile */}
      <Line shape={[sk.arc(100, 138, 14, 200, 340), sk.arc(156, 138, 14, 200, 340)]} ink={p.fill} weight={p.weight * 1.1} />
      <Line shape={sk.arc(128, 150, 14, 30, 150)} ink={p.fill} weight={p.weight * 0.9} />
      {/* blush */}
      <Doodle shape={sk.ellipse(78, 194, 13, 7)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(178, 194, 13, 7)} fill={p.accent} outline={false} hatch={false} />
      {/* antenna bulb last: the spark */}
      <Doodle shape={sk.circle(132, 28, 15)} fill={p.accent} />
    </Sticker>
  );
}
