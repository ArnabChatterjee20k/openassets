import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { color } from '@/lib/params';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Recovery Key',
  description: 'A chunky key with a paper tag, for "write it down, keep it offline" backup reminders.',
  tags: ['key', 'recovery', 'backup', 'security', 'web3', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2B90F', accent: '#4B7CCB', ink: '#3A1710' }).extend({
  tag: color('Tag').default('#F7EFDF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  red: { fill: '#E4553D', accent: '#F2B90F' },
  sea: { fill: '#5FC2B6', accent: '#FF7A59', ink: '#0E3A44' },
};

/** Rotate points around the key's bow so the whole key leans down to the right. */
const A = (38 * Math.PI) / 180;
const at = (x: number, y: number): Pt => [92 + x * Math.cos(A) - y * Math.sin(A), 88 + x * Math.sin(A) + y * Math.cos(A)];

export default function RecoveryKey(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const blade: [number, number][] = [[38, -14], [158, -14], [158, 38], [134, 38], [134, 14], [116, 14], [116, 32], [92, 32], [92, 14], [38, 14]];
  return (
    <Sticker p={p} label="Key with a tag">
      <Doodle shape={sk.poly(blade.map(([x, y]) => at(x, y)))} />
      <Doodle shape={sk.circle(92, 88, 56)} />
      <Doodle shape={sk.circle(86, 82, 22)} fill={p.accent} />
      {/* String and tag. */}
      <Line shape={sk.curve([[80, 92], [64, 116], [60, 138], [66, 156]])} weight={p.weight * 0.8} />
      <Doodle shape={sk.poly([[64, 148], [94, 166], [90, 224], [34, 220], [36, 162]])} fill={p.tag} />
      <Line shape={[sk.poly([[50, 186], [78, 188]], { closed: false }), sk.poly([[49, 203], [70, 205]], { closed: false })]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
