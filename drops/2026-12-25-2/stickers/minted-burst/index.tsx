import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { color } from '@/lib/params';
import { Doodle, Sticker, sk, stickerSchema, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Minted Burst',
  description: 'A jagged burst behind a fresh round artwork cut into quarters, for "just minted" posts.',
  tags: ['burst', 'mint', 'new', 'token', 'art', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2B90F', accent: '#D9381E', ink: '#3A1710' }).extend({
  paper: color('Quarter 1').default('#F7EFDF'),
  third: color('Quarter 3').default('#4B7CCB'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  red: { fill: '#E4553D', accent: '#F2B90F' },
  sorbet: { fill: '#FFB627', accent: '#FF4F6D', third: '#A56BE0', ink: '#3D0E2A' },
};

/** A quarter disc whose corner sits at (cx, cy), starting at `from` degrees. */
const quarter = (cx: number, cy: number, r: number, from: number): Shape => {
  const arc = Array.from({ length: 9 }, (_, i): Pt => {
    const a = ((from + (i / 8) * 90) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  return { pts: [[cx, cy], ...arc], closed: true, sharp: true };
};

export default function MintedBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const g = 3;
  return (
    <Sticker p={p} label="Minted burst">
      <Doodle shape={sk.burst(128, 128, 101, 78, 13)} />
      <Doodle shape={quarter(128 - g, 128 - g, 57, 180)} fill={p.accent} weight={p.weight * 0.85} />
      <Doodle shape={quarter(128 + g, 128 - g, 57, 270)} fill={p.paper} weight={p.weight * 0.85} />
      <Doodle shape={quarter(128 + g, 128 + g, 57, 0)} fill={p.third} weight={p.weight * 0.85} />
      <Doodle shape={quarter(128 - g, 128 + g, 57, 90)} fill={p.paper} weight={p.weight * 0.85} />
      <Doodle shape={sk.circle(152, 105, 11)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={quarter(125, 131, 30, 90)} fill={p.ink} outline={false} hatch={false} />
    </Sticker>
  );
}
