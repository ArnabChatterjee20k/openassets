import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Tunnel the Mole',
  description: 'The shop mascot, a mole who has just surfaced in his first pair of glasses and can finally see where he is.',
  tags: ['mascot', 'mole', 'glasses', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7C7A80', accent: '#E3000F', ink: '#26242A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cocoa: { fill: '#9A6B4B', accent: '#F2B90F', ink: '#3A2015' },
  midnight: { fill: '#5A6B8C', accent: '#FF7A59', ink: '#17223A' },
};

export default function TunnelTheMole(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const pink = '#F2A9A4';
  const soil = '#8A5A3A';
  return (
    <Sticker p={p} label="Mole wearing glasses">
      {/* Head and shoulders, one round-topped lump */}
      <Doodle shape={sk.curve([[58, 208], [54, 160], [58, 106], [82, 58], [128, 38], [174, 58], [198, 106], [202, 160], [198, 208]], true)} />
      {/* Three hairs */}
      <Line shape={[sk.curve([[128, 52], [128, 40], [126, 28], [122, 20]]), sk.curve([[114, 54], [111, 42], [105, 33], [97, 28]]), sk.curve([[142, 54], [145, 42], [151, 34], [159, 31]])]} weight={p.weight * 0.8} />
      {/* Glasses: far too big */}
      <Line shape={[sk.curve([[56, 104], [44, 100]]), sk.curve([[200, 104], [212, 100]])]} ink={p.accent} weight={p.weight * 1.6} />
      <Doodle shape={sk.circle(91, 104, 36)} fill={p.accent} />
      <Doodle shape={sk.circle(165, 104, 36)} fill={p.accent} />
      <Doodle shape={sk.circle(91, 104, 24)} fill="#FFFFFF" hatch={false} weight={p.weight * 0.7} />
      <Doodle shape={sk.circle(165, 104, 24)} fill="#FFFFFF" hatch={false} weight={p.weight * 0.7} />
      <Doodle shape={sk.circle(95, 106, 11)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(161, 106, 11)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(99, 101, 4)} fill="#FFFFFF" outline={false} hatch={false} />
      <Doodle shape={sk.circle(165, 101, 4)} fill="#FFFFFF" outline={false} hatch={false} />
      {/* Snout, nose, and a small open mouth */}
      <Doodle shape={sk.ellipse(128, 150, 34, 24)} fill={tint(p.fill, 0.45)} />
      <Doodle shape={sk.ellipse(128, 137, 15, 11)} fill={pink} hatch={false} />
      <Line shape={sk.arc(128, 150, 13, 25, 155)} weight={p.weight * 0.9} />
      {/* Mound of earth, and two spade hands resting on it */}
      <Doodle shape={sk.curve([[26, 226], [28, 208], [40, 194], [56, 190], [70, 196], [84, 206], [100, 206], [112, 198], [128, 194], [144, 198], [156, 206], [172, 206], [186, 196], [200, 190], [216, 194], [228, 208], [230, 226], [218, 233], [180, 234], [128, 234], [76, 234], [38, 233]], true)} fill={soil} />
      <Doodle shape={sk.curve([[60, 210], [58, 190], [72, 180], [92, 182], [102, 196], [96, 212], [78, 216]], true)} fill={pink} />
      <Doodle shape={sk.curve([[196, 210], [198, 190], [184, 180], [164, 182], [154, 196], [160, 212], [178, 216]], true)} fill={pink} />
      <Line shape={[sk.curve([[73, 200], [71, 212]]), sk.curve([[86, 200], [87, 213]]), sk.curve([[170, 200], [169, 213]]), sk.curve([[183, 200], [185, 212]])]} weight={p.weight * 0.7} />
    </Sticker>
  );
}
