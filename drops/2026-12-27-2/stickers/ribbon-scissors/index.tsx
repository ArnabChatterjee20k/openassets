import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Ribbon Scissors',
  description: 'Big scissors biting into an opening-day ribbon, for ribbon-cutting invites and "we\'re open" posts.',
  tags: ['scissors', 'ribbon cutting', 'grand opening', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7DB8', accent: '#A79BFF', ink: '#4A1F5C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  mint: { fill: '#5FD8CD', accent: '#FF8FC3', ink: '#1E4A55' },
  cherry: { fill: '#F0445E', accent: '#FFC46B', ink: '#5A1020' },
};

const turn = (pts: Pt[], deg: number, [ox, oy]: Pt): Pt[] => {
  const a = (deg * Math.PI) / 180;
  return pts.map(([x, y]): Pt => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)]);
};
const PIVOT: Pt = [118, 128];
const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]): Pt => [x, 256 - y]);
// One blade lying flat, from the pivot out to the right.
const BLADE: Pt[] = [[98, 120], [118, 114], [176, 112], [222, 121], [232, 129], [224, 136], [170, 138], [118, 138], [98, 136]];

export default function RibbonScissors(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const steel = tint(p.accent, 0.68);
  const up = turn(BLADE, -21, PIVOT);
  const down = mirror(up);
  const shank = (pts: Pt[]) => (
    <>
      <Line shape={sk.curve(pts)} weight={p.weight * 3.4} />
      <Line shape={sk.curve(pts)} ink={p.accent} weight={p.weight * 1.7} />
    </>
  );
  return (
    <Sticker p={p} label="Scissors cutting a ribbon">
      {/* Far blade, ribbon, near blade: the ribbon sits in the bite. */}
      <Doodle shape={sk.curve(down, true)} fill={steel} />
      <Doodle shape={sk.poly([[162, 24], [187, 42], [212, 24], [213, 62], [204, 96], [208, 130], [214, 164], [206, 196], [211, 232], [187, 214], [163, 232], [165, 196], [173, 164], [167, 130], [163, 96], [173, 62]])} />
      <Line shape={[sk.curve([[190, 56], [192, 68], [187, 80]]), sk.curve([[190, 178], [194, 194], [188, 208]])]} ink={tint(p.fill, 0.6)} weight={p.weight * 1.1} />
      <Doodle shape={sk.curve(up, true)} fill={steel} />
      {/* Handles: shanks cross at the pivot and end in thick rings. */}
      {shank([[118, 128], [100, 138], [84, 152]])}
      {shank([[118, 128], [100, 118], [84, 104]])}
      <Doodle shape={sk.ellipse(60, 82, 35, 31, 32)} fill={p.accent} />
      <Doodle shape={sk.ellipse(60, 174, 35, 31, -32)} fill={p.accent} />
      <Doodle shape={sk.ellipse(59, 82, 17, 14, 32)} fill="#FFFFFF" hatch={false} />
      <Doodle shape={sk.ellipse(59, 174, 17, 14, -32)} fill="#FFFFFF" hatch={false} />
      <Doodle shape={sk.circle(122, 128, 7)} fill={p.ink} outline={false} hatch={false} />
      {/* Snip! */}
      <Line shape={[sk.poly([[222, 110], [235, 103]], { closed: false }), sk.poly([[224, 128], [240, 128]], { closed: false }), sk.poly([[222, 146], [235, 153]], { closed: false })]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
