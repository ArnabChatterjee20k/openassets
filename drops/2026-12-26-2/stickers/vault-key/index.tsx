import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Vault Key',
  description: 'A fat brass key with a flame-shaped hole in the bow, for early-access codes and unlock posts.',
  tags: ['key', 'unlock', 'early access', 'code', 'game', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F0BC57', accent: '#FFF6DF', ink: '#5A3A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  ember: { fill: '#FF6A3D', accent: '#FFE7D6', ink: '#5C1D10' },
  'ghost-light': { fill: '#5CCDB6', accent: '#EAFFF8', ink: '#0F4A48' },
};

// Drawn upright along +y, then turned so the key lies on the diagonal.
const ANGLE = (-42 * Math.PI) / 180;
const turn = (pts: Pt[]): Pt[] =>
  pts.map(([x, y]) => [128 + x * Math.cos(ANGLE) - y * Math.sin(ANGLE), 128 + x * Math.sin(ANGLE) + y * Math.cos(ANGLE)]);

export default function KeySticker(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const [bx, by] = turn([[0, -58]])[0];
  return (
    <Sticker p={p} label="Vault key">
      {/* Shaft and teeth in one outline. */}
      <Doodle shape={sk.poly(turn([[-11, -20], [11, -20], [11, 48], [42, 48], [42, 68], [28, 68], [28, 80], [46, 80], [46, 104], [-11, 104]]))} />
      {/* Bow, collar, flame-shaped hole. */}
      <Doodle shape={sk.circle(bx, by, 48)} />
      <Doodle shape={sk.curve(turn([[-3, -92], [2, -92], [8, -74], [14, -66], [20, -52], [15, -36], [0, -30], [-15, -36], [-20, -52], [-13, -66], [-7, -76]]), true)} fill={p.accent} />
      <Doodle shape={sk.poly(turn([[-22, -12], [22, -12], [22, 4], [-22, 4]]))} fill={tint(p.fill, -0.15)} />
      {/* Glints. */}
      <Line shape={sk.curve([[176, 60], [188, 42]])} weight={p.weight * 0.9} />
      <Line shape={sk.curve([[190, 80], [212, 72]])} weight={p.weight * 0.9} />
      <Line shape={sk.curve([[152, 46], [154, 26]])} weight={p.weight * 0.9} />
    </Sticker>
  );
}
