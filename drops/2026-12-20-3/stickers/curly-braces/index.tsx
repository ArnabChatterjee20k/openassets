import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Curly Braces',
  description: 'Fat hand-drawn { } with an acid block cursor between them, for code callouts on the Torque landing page.',
  tags: ['code', 'braces', 'cursor', 'developer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF00E5', accent: '#C6FF00', ink: '#3D0036' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  acid: { fill: '#C6FF00', accent: '#FF00E5', ink: '#243000' },
  lava: { fill: '#FF4D00', accent: '#FFB000', ink: '#3A0F00' },
};

/** A filled brace as a closed outline: thick body that pinches to a point in the middle. */
function brace(cx: number, flip: 1 | -1): Pt[] {
  const s = (x: number) => cx + x * flip;
  // Outer edge from the top tip down to the bottom tip; the hooks run out horizontally.
  const outer: Pt[] = [
    [s(48), 34],
    [s(20), 36],
    [s(4), 52],
    [s(0), 96],
    [s(-10), 118],
    [s(-36), 128],
    [s(-10), 138],
    [s(0), 160],
    [s(4), 204],
    [s(20), 220],
    [s(48), 222],
  ];
  // Inner edge back up, ~22 px inside.
  const inner: Pt[] = [
    [s(48), 200],
    [s(32), 198],
    [s(24), 186],
    [s(22), 156],
    [s(14), 136],
    [s(2), 128],
    [s(14), 120],
    [s(22), 100],
    [s(24), 70],
    [s(32), 58],
    [s(48), 56],
  ];
  return [...outer, ...inner];
}

export default function CurlyBraces(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Curly braces">
      <Doodle shape={sk.curve(brace(66, 1), true)} />
      <Doodle shape={sk.curve(brace(190, -1), true)} />
      <Doodle shape={sk.rect(112, 94, 32, 68, 4)} fill={p.accent} />
    </Sticker>
  );
}
