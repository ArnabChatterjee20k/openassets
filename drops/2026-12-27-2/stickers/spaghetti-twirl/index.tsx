import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Spaghetti Twirl',
  description: 'A fork wound with a fat twirl of spaghetti and sauce, for menu pages and "come hungry" posts.',
  tags: ['spaghetti', 'fork', 'pasta', 'menu', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD98A', accent: '#F2577F', ink: '#5A2348' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pesto: { fill: '#FFE9A8', accent: '#7DBB4A', ink: '#2E4A1E' },
  squid: { fill: '#8C7BD9', accent: '#FF9A5C', ink: '#2A1B4A' },
};

// The twirl: loops of spaghetti wound round the tines, tilted like a real wind.
const LOOPS: [number, number, number, number][] = [
  [130, 190, 40, 17],
  [126, 170, 58, 20],
  [130, 147, 66, 21],
  [128, 124, 56, 19],
];

export default function SpaghettiTwirl(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const steel = '#DDD6F8';
  const tail: Pt[] = [[184, 154], [206, 166], [213, 188], [202, 206], [208, 222], [224, 222]];
  return (
    <Sticker p={p} label="Fork twirling spaghetti">
      {/* Fork, tines down: the tips show under the twirl. */}
      {[98, 118, 138, 158].map((x) => (
        <Doodle key={x} shape={sk.rect(x - 5, 110, 10, 118, 5)} fill={steel} hatch={false} />
      ))}
      <Doodle shape={sk.rect(118, 22, 20, 76, 9)} fill={steel} hatch={false} />
      <Doodle shape={sk.curve([[118, 80], [138, 80], [158, 90], [168, 108], [166, 124], [90, 124], [88, 108], [98, 90]], true)} fill={steel} hatch={false} />
      {/* A strand that got away: outline, then colour. */}
      <Line shape={sk.curve(tail)} weight={p.weight * 2.8} />
      <Line shape={sk.curve(tail)} ink={p.fill} weight={p.weight * 1.4} />
      {LOOPS.map(([x, y, rx, ry]) => (
        <Doodle key={y} shape={sk.ellipse(x, y, rx, ry, -9)} />
      ))}
      <Line
        shape={LOOPS.map(([x, y, rx, ry]) => sk.curve([[x - rx * 0.72, y + ry * 0.35], [x - rx * 0.2, y + ry * 0.42], [x + rx * 0.35, y + ry * 0.12], [x + rx * 0.75, y - ry * 0.3]]))}
        ink={tint(p.fill, -0.35)}
        weight={p.weight * 0.6}
      />
      {/* Sauce, and heat coming off it. */}
      <Doodle shape={sk.curve([[90, 116], [112, 104], [142, 101], [166, 109], [170, 124], [157, 129], [151, 145], [140, 133], [122, 133], [113, 149], [104, 134], [91, 129]], true)} fill={p.accent} />
      <Line shape={[sk.curve([[58, 106], [48, 90], [58, 74]]), sk.curve([[84, 76], [74, 60], [84, 44]]), sk.curve([[178, 82], [168, 66], [178, 50]])]} weight={p.weight * 0.85} />
    </Sticker>
  );
}
