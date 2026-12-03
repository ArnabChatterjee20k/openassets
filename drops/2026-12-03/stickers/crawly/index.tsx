import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Crawly',
  description: 'Crawly, Hashmark’s original mascot: a round, polite crawler spider dangling on its thread, in a monocle and bow tie.',
  tags: ['mascot', 'crawler', 'spider', 'bot', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E2C27C', accent: '#2A2622', ink: '#5A431A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#3E2F14' },
  'die-cut': { border: true },
  noir: { fill: '#4A4741', accent: '#C9A45C', ink: '#151412' },
  blush: { fill: '#F4C9B8', accent: '#3B1F2A', ink: '#7A3A2C' },
};

/** A bent leg from the body edge out to a foot, mirrored for the right side. */
const leg = (y: number, side: 1 | -1, reach: number, drop: number): Pt[] => [
  [128 + side * 46, y],
  [128 + side * (46 + reach * 0.55), y - 26],
  [128 + side * (46 + reach), y + drop],
];

export default function Crawly(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight;
  return (
    <Sticker p={p} label="Crawly the crawler">
      {/* Thread, then legs behind the body. */}
      <Line shape={sk.curve([[128, 20], [129, 40], [127, 60], [128, 80], [128, 96]])} weight={w * 0.55} />
      {[
        [118, 58, -8],
        [138, 66, 14],
        [158, 62, 34],
        [176, 50, 50],
      ].map(([y, r, d], i) => (
        <Line key={i} shape={[sk.curve(leg(y, -1, r, d)), sk.curve(leg(y, 1, r, d))]} weight={w * 0.9} />
      ))}
      <Doodle shape={sk.ellipse(128, 150, 64, 60)} />
      {/* Eyes, one behind a monocle */}
      <Doodle shape={sk.circle(106, 136, 15)} fill="#FBF6EA" hatch={false} />
      <Doodle shape={sk.circle(150, 136, 15)} fill="#FBF6EA" hatch={false} />
      <Doodle shape={sk.circle(109, 139, 6)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.circle(153, 139, 6)} fill={p.accent} outline={false} hatch={false} />
      <Line shape={sk.circle(150, 136, 22)} ink={p.accent} weight={w * 0.7} />
      <Line shape={sk.curve([[170, 148], [182, 170], [178, 194]])} ink={p.accent} weight={w * 0.4} />
      <Doodle shape={sk.ellipse(92, 162, 9, 6)} fill="#F2A38E" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(166, 164, 9, 6)} fill="#F2A38E" outline={false} hatch={false} />
      <Line shape={sk.arc(128, 156, 12, 30, 150)} weight={w * 0.7} />
      {/* Bow tie */}
      <Doodle shape={sk.poly([[128, 190], [96, 174], [96, 208]])} fill={p.accent} hatch={false} />
      <Doodle shape={sk.poly([[128, 190], [160, 174], [160, 208]])} fill={p.accent} hatch={false} />
      <Doodle shape={sk.circle(128, 191, 9)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
