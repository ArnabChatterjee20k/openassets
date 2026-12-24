import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Casita',
  description: 'Casita, the agency’s mascot: a small plaster house with lit-window eyes, out for a walk and waving its own front-door key.',
  tags: ['mascot', 'house', 'key', 'character', 'real estate', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE6C9', accent: '#F4764A', ink: '#5A2433' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  bougainvillea: { fill: '#FFD3DC', accent: '#E5487A', ink: '#5A1738' },
  juniper: { fill: '#F3EBCF', accent: '#5FA08C', ink: '#1F4038' },
};

const ROOF: Pt[] = [[112, 42], [192, 106], [178, 118], [46, 118], [32, 106]];
const LIT = '#FFC44D';

export default function Casita(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Casita the house mascot">
      {/* Legs mid-stride */}
      <Line shape={[sk.curve([[92, 188], [88, 208], [82, 222], [66, 222]]), sk.curve([[134, 188], [142, 206], [154, 218], [170, 212]])]} weight={p.weight * 1.25} />
      <Doodle shape={sk.rect(144, 46, 20, 42, 2)} fill={tint(p.accent, -0.2)} />
      <Doodle shape={sk.rect(52, 106, 120, 84, 9)} />
      <Doodle shape={sk.poly(ROOF)} fill={p.accent} />
      {/* A few loose tiles */}
      <Line shape={[sk.arc(84, 92, 9, 10, 170), sk.arc(112, 92, 9, 10, 170), sk.arc(140, 92, 9, 10, 170), sk.arc(98, 72, 9, 10, 170), sk.arc(126, 72, 9, 10, 170)]} weight={p.weight * 0.7} />
      {/* Window eyes, looking at the key */}
      <Doodle shape={sk.rect(66, 124, 32, 34, 12)} fill={LIT} hatch={false} weight={p.weight * 0.7} />
      <Doodle shape={sk.rect(124, 124, 32, 34, 12)} fill={LIT} hatch={false} weight={p.weight * 0.7} />
      <Doodle shape={sk.circle(86, 142, 5.5)} fill={p.ink} hatch={false} weight={4} />
      <Doodle shape={sk.circle(144, 142, 5.5)} fill={p.ink} hatch={false} weight={4} />
      <Line shape={sk.arc(111, 160, 13, 10, 170)} weight={p.weight} />
      <Doodle shape={sk.ellipse(66, 169, 8, 5)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(158, 169, 8, 5)} fill={p.accent} outline={false} hatch={false} />
      {/* One arm swinging, one up with the key */}
      <Line shape={sk.curve([[52, 158], [38, 168], [30, 184]])} weight={p.weight * 1.25} />
      <Doodle shape={sk.poly([[202, 60], [214, 60], [214, 84], [228, 84], [228, 96], [214, 96], [214, 104], [224, 104], [224, 116], [214, 116], [214, 132], [202, 132]])} fill={LIT} hatch={false} weight={p.weight * 0.8} />
      <Doodle shape={sk.circle(208, 46, 22)} fill={LIT} hatch={false} weight={p.weight * 0.9} />
      <Doodle shape={sk.circle(208, 46, 7)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={sk.curve([[172, 158], [192, 152], [208, 126]])} weight={p.weight * 1.25} />
    </Sticker>
  );
}
