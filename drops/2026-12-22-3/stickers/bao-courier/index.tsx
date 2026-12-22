import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Bao the Courier',
  description: "Brasa's mascot: a cheerful steamed bun in a delivery helmet, zooming in with speed lines.",
  tags: ['mascot', 'character', 'dumpling', 'courier', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFF1E2', accent: '#FF4D00', ink: '#6B2A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  amber: { fill: '#FFE3B0', accent: '#FF2E63', ink: '#5A2A08' },
  night: { fill: '#FFEDE0', accent: '#2C7873', ink: '#1F2A3A' },
};

const BODY: Pt[] = [[48, 192], [56, 154], [88, 124], [138, 114], [188, 124], [220, 154], [226, 192], [196, 212], [138, 218], [78, 212]];
const HELMET: Pt[] = [[70, 142], [74, 98], [104, 62], [138, 52], [172, 62], [202, 98], [206, 142], [138, 150]];

export default function BaoCourier(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Bao the Courier">
      <Doodle shape={sk.curve(BODY, true)} />
      <Doodle shape={sk.curve(HELMET, true)} fill={p.accent} />
      {/* helmet stripe + visor */}
      <Line shape={sk.curve([[138, 58], [140, 96], [138, 140]])} ink="#FFB000" weight={p.weight * 2.2} />
      <Doodle shape={sk.rect(94, 118, 88, 18, 9)} fill="#FFEDE0" />
      {/* face */}
      <Doodle shape={sk.circle(116, 172, 4)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.circle(160, 172, 4)} fill={p.ink} hatch={false} />
      <Line shape={sk.arc(138, 180, 12, 20, 160)} weight={p.weight * 0.8} />
      <Doodle shape={sk.ellipse(98, 190, 11, 6)} fill="#FF8A8A" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(178, 190, 11, 6)} fill="#FF8A8A" outline={false} hatch={false} />
      {/* speed lines */}
      <Line
        shape={[sk.poly([[30, 150], [14 + 30, 150]], { closed: false }), sk.poly([[22, 172], [38, 172]], { closed: false }), sk.poly([[28, 194], [40, 194]], { closed: false })]}
        weight={p.weight}
      />
    </Sticker>
  );
}
