import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Mott the Moth',
  description: "Coat Check's mascot: a fuzzy cloakroom moth in oversized headphones, lost in the episode.",
  tags: ['mascot', 'moth', 'headphones', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#CF94FF', accent: '#FF5FA2', ink: '#3A0A5C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  dusty: { fill: '#E8CFA8', accent: '#E4572E', ink: '#4A2A18' },
  acid: { fill: '#D6FF4A', accent: '#FF00E5', ink: '#23330A' },
};

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]): Pt => [256 - x, y]);
const UPPER: Pt[] = [[122, 132], [92, 106], [56, 92], [28, 96], [24, 120], [36, 150], [66, 170], [104, 168]];
const LOWER: Pt[] = [[112, 162], [78, 168], [54, 184], [56, 208], [80, 220], [106, 206], [120, 184]];

export default function MottTheMoth(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const fluff = tint(p.fill, 0.62);
  return (
    <Sticker p={p} label="Mott the Moth">
      {/* wings, lower pair first */}
      {[LOWER, mirror(LOWER)].map((w, i) => (
        <Doodle key={`l${i}`} shape={sk.curve(w, true)} fill={tint(p.fill, 0.3)} />
      ))}
      {[UPPER, mirror(UPPER)].map((w, i) => (
        <Doodle key={`u${i}`} shape={sk.curve(w, true)} />
      ))}
      {[50, 206].map((x) => (
        <Doodle key={x} shape={sk.circle(x, 134, 10)} fill={p.accent} outline={false} />
      ))}
      {/* fuzzy body and head */}
      <Doodle shape={sk.ellipse(128, 176, 25, 42)} fill={fluff} />
      <Line shape={[sk.curve([[108, 176], [128, 182], [148, 176]]), sk.curve([[110, 194], [128, 200], [146, 194]])]} weight={p.weight * 0.8} />
      {/* feather antennae */}
      <Line shape={[sk.curve([[108, 64], [100, 48], [90, 40]]), sk.curve([[148, 64], [156, 48], [166, 40]])]} />
      <Doodle shape={sk.ellipse(78, 34, 19, 9, 24)} fill={p.accent} />
      <Doodle shape={sk.ellipse(178, 34, 19, 9, -24)} fill={p.accent} />
      <Doodle shape={sk.circle(128, 100, 44)} fill={fluff} />
      {/* headphones */}
      <Line shape={sk.arc(128, 98, 49, 188, 352)} ink={p.accent} weight={p.weight * 2} />
      {[76, 180].map((x) => (
        <Doodle key={x} shape={sk.ellipse(x, 104, 14, 23)} fill={p.accent} />
      ))}
      {/* blissed-out face */}
      <Line shape={[sk.arc(110, 104, 9, 200, 340), sk.arc(146, 104, 9, 200, 340)]} weight={p.weight * 0.95} />
      <Line shape={sk.arc(128, 114, 9, 25, 155)} weight={p.weight * 0.9} />
      {[100, 156].map((x) => (
        <Doodle key={x} shape={sk.ellipse(x, 118, 7, 4)} fill={p.accent} outline={false} hatch={false} />
      ))}
    </Sticker>
  );
}
