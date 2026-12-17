import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pip the Pigeon',
  description: 'Pip, Dovecote’s original mascot: a round little carrier pigeon trotting along with a sealed letter in its beak.',
  tags: ['mascot', 'pigeon', 'bird', 'character', 'letter', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F3E3EE', accent: '#E5487A', ink: '#5B3550' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  dusk: { fill: '#FFB08A', accent: '#45293F', ink: '#6A2A1C' },
  slate: { fill: '#C9D3E0', accent: '#FF8E5E', ink: '#2E3A52' },
};

export default function PipThePigeon(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const beak = '#FF8E5E';
  return (
    <Sticker p={p} label="Pip the pigeon">
      {/* tail feathers behind the body */}
      <Doodle shape={sk.poly([[70, 160], [24, 150], [30, 172], [22, 196], [78, 188]])} fill={tint(p.fill, -0.18)} />
      {/* legs */}
      <Line shape={[sk.poly([[108, 196], [102, 224], [90, 230]], { closed: false }), sk.poly([[102, 224], [112, 230]], { closed: false })]} ink={beak} weight={p.weight * 0.8} />
      <Line shape={[sk.poly([[140, 198], [146, 224], [134, 230]], { closed: false }), sk.poly([[146, 224], [158, 230]], { closed: false })]} ink={beak} weight={p.weight * 0.8} />
      {/* round body + head as one bold silhouette */}
      {/* plump pigeon body: chest pushed forward, small head on a neck */}
      <Doodle shape={sk.curve([[56, 160], [86, 128], [130, 118], [150, 96], [150, 70], [170, 56], [194, 66], [198, 92], [186, 118], [190, 150], [168, 192], [120, 204], [74, 190]], true)} />
      {/* iridescent throat patch */}
      <Doodle shape={sk.curve([[156, 104], [184, 106], [188, 132], [170, 140], [154, 124]], true)} fill={tint(p.accent, 0.5)} outline={false} hatch={false} />
      {/* folded wing: a feather-tipped teardrop sweeping back */}
      <Doodle shape={sk.curve([[150, 140], [130, 132], [96, 142], [48, 170], [84, 176], [128, 172], [156, 158]], true)} fill={tint(p.fill, -0.14)} />
      <Line shape={[sk.curve([[118, 152], [84, 166]]), sk.curve([[132, 160], [98, 172]])]} weight={p.weight * 0.55} />
      {/* beak with a sealed letter */}
      <Doodle shape={sk.poly([[194, 74], [214, 82], [196, 90]])} fill={beak} hatch={false} />
      <Doodle shape={sk.rect(200, 72, 44, 30, 4)} fill="#FFF6EC" hatch={false} />
      <Line shape={sk.poly([[202, 75], [222, 90], [242, 75]], { closed: false })} weight={p.weight * 0.55} />
      <Doodle shape={sk.circle(222, 90, 6)} fill={p.accent} outline={false} hatch={false} />
      {/* face last: eye + blush */}
      <Doodle shape={sk.circle(176, 74, 6.5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(170, 94, 8, 4.5)} fill="#F6A6B2" outline={false} hatch={false} />
    </Sticker>
  );
}
