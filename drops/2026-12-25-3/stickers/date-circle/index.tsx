import { z } from 'zod';
import { num } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Date Circle',
  description: 'A calendar day circled twice in crayon, for the release date. Set your own day.',
  tags: ['circle', 'scribble', 'date', 'calendar', 'release', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F6CF93', accent: '#C8553D', ink: '#3B1F14' }).extend({
  day: num(1, 31, 1, 'Day').default(29),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sage: { fill: '#CFE0C8', accent: '#4F6D58', ink: '#3B1F14', day: 12 },
  riso: { fill: '#FFE800', accent: '#FF48B0', ink: '#1F2A6B', day: 5 },
};

/** Handwritten digits on a 40 × 70 box. */
const DIGITS: Record<string, Pt[][]> = {
  '0': [[[20, 0], [4, 14], [1, 38], [8, 62], [21, 70], [34, 60], [39, 36], [34, 12], [20, 0]]],
  '1': [[[8, 14], [24, 0], [24, 36], [23, 70]]],
  '2': [[[3, 14], [14, 1], [31, 3], [36, 20], [26, 40], [4, 68], [22, 66], [40, 67]]],
  '3': [[[4, 6], [20, 0], [34, 10], [30, 26], [15, 33], [33, 39], [37, 56], [22, 70], [2, 63]]],
  '4': [[[26, 0], [14, 24], [1, 46], [20, 46], [40, 44]], [[29, 26], [28, 48], [27, 70]]],
  '5': [[[35, 1], [22, 2], [8, 3], [6, 16], [5, 30], [20, 26], [35, 36], [35, 58], [20, 70], [2, 64]]],
  '6': [[[31, 1], [13, 18], [2, 44], [8, 66], [24, 70], [37, 58], [34, 40], [20, 35], [5, 46]]],
  '7': [[[2, 3], [20, 3], [38, 2], [28, 28], [16, 70]]],
  '8': [[[34, 9], [20, 0], [6, 9], [10, 25], [30, 40], [37, 57], [21, 70], [3, 57], [12, 40], [31, 25], [34, 9]]],
  '9': [[[35, 17], [22, 1], [6, 8], [4, 26], [17, 35], [32, 27], [36, 14], [34, 42], [25, 70]]],
};

/** Two turns of a loose ellipse that never quite meets itself. */
const lap: Pt[] = Array.from({ length: 46 }, (_, i): Pt => {
  const t = i / 45;
  const a = -2.1 + t * Math.PI * 4.15;
  const k = 1 + Math.sin(a * 0.5 + 0.6) * 0.055 - t * 0.05;
  return [128 + Math.cos(a) * 95 * k, 128 + Math.sin(a - 0.12) * 80 * k + (t - 0.5) * 8];
});

export default function DateCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const chars = [...String(p.day)];
  const s = 1.3;
  const gap = 5;
  const x0 = 128 - (chars.length * 40 * s + (chars.length - 1) * gap) / 2;
  const strokes: Shape[] = chars.flatMap((c, i) => DIGITS[c].map((line) => sk.curve(line.map(([x, y]): Pt => [x0 + i * (40 * s + gap) + x * s, 83 + y * s]))));
  return (
    <Sticker p={p} label={`Day ${p.day}, circled`}>
      {/* A quick wash of colour under the number; it also keeps the die-cut solid. */}
      <Doodle shape={sk.ellipse(132, 132, 88, 70, -6)} fill={p.fill} outline={false} />
      <Line shape={strokes} weight={p.weight * 2.1} />
      <Line shape={sk.curve(lap)} ink={p.accent} weight={p.weight * 1.25} />
    </Sticker>
  );
}
