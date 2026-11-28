import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Seed Die',
  description: 'A chunky crayon die showing five: the random seed that makes every Coldrun simulation replayable.',
  tags: ['dice', 'seed', 'random', 'deterministic', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E9EEF1', accent: '#E4572E', ink: '#1F4A60' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  glacier: { fill: '#A7C4D4', accent: '#17242E', ink: '#17242E' },
  ember: { fill: '#E4572E', accent: '#E9EEF1', ink: '#5A1E0E' },
};

export default function SeedDie(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // A die in three-quarter view: front face, top face, right face.
  const F = { x: 52, y: 92, s: 120 };
  const d = 34; // depth offset up-right
  const pip = (x: number, y: number, c = p.ink) => <Doodle shape={sk.circle(F.x + x * F.s, F.y + y * F.s, 11)} fill={c} outline={false} hatch={false} />;
  return (
    <Sticker p={p} label="Seed die">
      <Doodle shape={sk.poly([[F.x + 10, F.y], [F.x + 10 + d, F.y - d], [F.x + F.s + d, F.y - d], [F.x + F.s, F.y]])} fill={tint(p.fill, 0.5)} />
      <Doodle shape={sk.poly([[F.x + F.s, F.y + 6], [F.x + F.s + d, F.y - d + 4], [F.x + F.s + d, F.y + F.s - d - 6], [F.x + F.s, F.y + F.s - 4]])} fill={tint(p.fill, -0.22)} />
      <Doodle shape={sk.rect(F.x, F.y, F.s, F.s, 20)} />
      {pip(0.26, 0.26)}
      {pip(0.74, 0.26)}
      {pip(0.5, 0.5, p.accent)}
      {pip(0.26, 0.74)}
      {pip(0.74, 0.74)}
      {/* two top-face pips (a "2" on top), squashed by perspective */}
      <Doodle shape={sk.ellipse(F.x + 46, F.y - 12, 10, 5.5, -18)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(F.x + 112, F.y - 22, 10, 5.5, -18)} fill={p.ink} outline={false} hatch={false} />
      {/* a ground shadow so it sits */}
      <Line shape={sk.curve([[48, 228], [120, 230], [196, 222]])} weight={p.weight * 0.9} />
    </Sticker>
  );
}
