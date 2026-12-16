import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Staff Badge',
  description: 'A crayon staff badge on a lanyard, with a photo square and an on-shift dot: the kit’s "you’re hired" mark.',
  tags: ['badge', 'hire', 'teammate', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8FB0FF', accent: '#FFE45C', ink: '#1D2F6B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lemon: { fill: '#FFE45C', accent: '#FF8FB0', ink: '#6B5200' },
  pink: { fill: '#FF8FB0', accent: '#FFFDF2', ink: '#7A1035' },
};

export default function StaffBadge(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Staff badge">
      {/* lanyard strap from off the top, into the clip */}
      <Doodle shape={sk.poly([[86, 8], [104, 8], [128, 56], [118, 60]])} fill="#FF5C8A" />
      <Doodle shape={sk.poly([[170, 8], [152, 8], [128, 56], [138, 60]])} fill="#FF5C8A" />
      {/* card, tilted a touch */}
      <Doodle shape={sk.poly([[58, 74], [196, 66], [206, 232], [68, 240]], { sharp: false })} />
      {/* clip + punched slot */}
      <Doodle shape={sk.rect(108, 50, 40, 30, 6)} fill={tint(p.fill, -0.25)} />
      <Doodle shape={sk.rect(110, 90, 38, 10, 5)} fill={p.ink} outline={false} hatch={false} />
      {/* photo square with a little head-and-shoulders */}
      <Doodle shape={sk.rect(82, 112, 60, 62, 8)} fill={p.accent} />
      <Doodle shape={sk.circle(112, 134, 12)} fill={tint(p.fill, 0.5)} />
      <Doodle shape={sk.curve([[92, 172], [100, 154], [124, 154], [132, 172]], true)} fill={tint(p.fill, 0.5)} />
      {/* name lines */}
      <Line shape={[sk.curve([[152, 124], [184, 122]]), sk.curve([[152, 144], [176, 143]])]} weight={p.weight * 0.9} />
      <Line shape={[sk.curve([[86, 196], [182, 190]]), sk.curve([[88, 214], [150, 211]])]} weight={p.weight * 0.9} />
      {/* on-shift dot */}
      <Doodle shape={sk.circle(184, 166, 10)} fill="#00D1A0" />
    </Sticker>
  );
}
