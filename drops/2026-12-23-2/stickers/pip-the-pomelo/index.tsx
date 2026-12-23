import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pip the Pomelo',
  description: 'Pomelo’s recruiting mascot: a beaming crayon citrus with a leaf, for careers pages, offer emails and "welcome to the team" posts.',
  tags: ['mascot', 'citrus', 'character', 'welcome', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF9A2E', accent: '#2BB24C', ink: '#6B2C00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lemon: { fill: '#FFD84A', accent: '#2BB24C', ink: '#6B5200' },
  grapefruit: { fill: '#FF7A9C', accent: '#3FA34D', ink: '#6E1433' },
};

export default function PipThePomelo(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pip the Pomelo">
      {/* body: a slightly squat fruit */}
      <Doodle shape={sk.ellipse(128, 150, 92, 84)} />
      {/* stem and leaf */}
      <Line shape={sk.curve([[126, 70], [128, 56], [134, 44]])} weight={p.weight * 1.1} />
      <Doodle shape={sk.curve([[134, 48], [152, 28], [190, 22], [204, 26], [190, 48], [160, 60], [138, 56]], true)} fill={p.accent} />
      <Line shape={sk.curve([[142, 52], [168, 40], [192, 30]])} weight={p.weight * 0.6} />
      {/* peel shine */}
      <Doodle shape={sk.ellipse(82, 108, 16, 9, -35)} fill="#FFE6B8" outline={false} hatch={false} />
      {/* face */}
      <Doodle shape={sk.ellipse(86, 168, 13, 8)} fill="#FF6F7F" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(170, 168, 13, 8)} fill="#FF6F7F" outline={false} hatch={false} />
      <Line shape={[sk.arc(104, 148, 11, 200, 340), sk.arc(152, 148, 11, 200, 340)]} weight={p.weight * 0.85} />
      <Doodle shape={sk.curve([[104, 168], [128, 172], [152, 168], [146, 188], [128, 198], [110, 188]], true)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.ellipse(128, 189, 9, 5)} fill="#FF6F7F" outline={false} hatch={false} />
    </Sticker>
  );
}
