import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Evening Moth',
  description: 'A moth dressed for the evening: scalloped hem, fur collar, feathers on its head. The kit\'s signature doodle.',
  tags: ['moth', 'wings', 'insect', 'couture', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B9E35A', accent: '#FF9F43', ink: '#24452B' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  'peach-blossom': { fill: '#F7B9C4', accent: '#8A5A3C', ink: '#4B2A22' },
  'burnished-brass': { fill: '#E3BC5B', accent: '#4F9C86', ink: '#3E2B14' },
};

const mirror = (s: Shape): Shape => ({ ...s, pts: s.pts.map(([x, y]): Pt => [256 - x, y]) });

/** Runs from a to b in `n` round scallops that bulge away from the body. */
function scallop(a: Pt, b: Pt, n: number, depth: number): Pt[] {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy);
  return Array.from({ length: n * 6 + 1 }, (_, i): Pt => {
    const t = i / (n * 6);
    const k = Math.abs(Math.sin(t * n * Math.PI)) ** 0.7 * depth + Math.sin(t * Math.PI) * 6;
    return [a[0] + dx * t + (dy / l) * k, a[1] + dy * t - (dx / l) * k];
  });
}
const FORE = sk.curve([[136, 104], [158, 74], [192, 50], ...scallop([220, 44], [204, 134], 3, 12), [180, 136], [156, 134], [138, 126]], true);
const HIND = sk.curve([[136, 122], [164, 128], ...scallop([192, 138], [156, 206], 3, 13), [144, 184], [136, 150]], true);
// Scalloped bands that follow the outer edge of each wing.
const BAND = sk.curve(scallop([194, 58], [182, 126], 3, 8));
const HBAND = sk.curve(scallop([176, 146], [156, 186], 2, 8));

export default function EveningMoth(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const feather = [sk.curve([[133, 78], [140, 54], [160, 32]]), sk.curve([[136, 66], [150, 64]]), sk.curve([[141, 54], [156, 53]]), sk.curve([[149, 43], [163, 43]])];
  return (
    <Sticker p={p} label="Moth">
      {[HIND, mirror(HIND)].map((s, i) => (
        <Doodle key={i} shape={s} fill={p.accent} />
      ))}
      <Line shape={[HBAND, mirror(HBAND)]} weight={p.weight * 0.75} />
      {[FORE, mirror(FORE)].map((s, i) => (
        <Doodle key={i} shape={s} />
      ))}
      <Line shape={[BAND, mirror(BAND)]} weight={p.weight * 0.85} />
      <Doodle shape={sk.circle(172, 98, 11)} fill={tint(p.fill, 0.75)} weight={p.weight * 0.75} hatch={false} />
      <Doodle shape={sk.circle(84, 98, 11)} fill={tint(p.fill, 0.75)} weight={p.weight * 0.75} hatch={false} />
      <Line shape={[...feather, ...feather.map(mirror)]} weight={p.weight * 0.8} />
      <Doodle shape={sk.ellipse(128, 152, 13, 44)} fill={tint(p.accent, 0.35)} />
      <Line shape={[sk.curve([[118, 146], [128, 150], [138, 146]]), sk.curve([[118, 162], [128, 166], [138, 162]]), sk.curve([[120, 178], [128, 181], [136, 178]])]} weight={p.weight * 0.6} />
      {/* Fur collar */}
      <Doodle shape={sk.cloud(128, 102, 46, 42, 9)} fill={tint(p.fill, 0.8)} />
      <Doodle shape={sk.circle(128, 80, 11)} fill={p.ink} hatch={false} />
    </Sticker>
  );
}
