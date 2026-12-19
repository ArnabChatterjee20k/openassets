import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Hunchy the Bulb',
  description: 'Hunchy, the kit\'s original lightbulb mascot, beaming with a good idea: for onboarding, empty states and "great score!" moments.',
  tags: ['mascot', 'lightbulb', 'idea', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFB627', accent: '#FFD3C2', ink: '#5C2A00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  coral: { fill: '#FF7A8E', accent: '#FFEDE1', ink: '#5C1230' },
  grape: { fill: '#B98AF0', accent: '#FFE1A1', ink: '#2E0D52' },
};

export default function HunchyBulb(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Hunchy the bulb">
      {/* glass bulb, slightly pear-shaped */}
      <Doodle shape={sk.curve([[128, 30], [176, 42], [194, 90], [178, 132], [160, 156], [156, 174], [100, 174], [96, 156], [78, 132], [62, 90], [80, 42]], true)} />
      {/* screw base */}
      <Doodle shape={sk.rect(100, 172, 56, 20, 6)} fill={p.accent} />
      <Doodle shape={sk.rect(104, 190, 48, 18, 6)} fill={p.accent} />
      <Doodle shape={sk.rect(116, 206, 24, 14, 6)} fill={tint(p.ink, 0.2)} hatch={false} />
      {/* face */}
      {/* eyes: tiny outlined dots so they survive the pencil style too */}
      <Doodle shape={sk.ellipse(108, 100, 4, 7)} fill={p.ink} hatch={false} weight={p.weight * 0.9} />
      <Doodle shape={sk.ellipse(148, 100, 4, 7)} fill={p.ink} hatch={false} weight={p.weight * 0.9} />
      <Line shape={sk.arc(128, 112, 20, 25, 155)} weight={p.weight * 0.8} />
      <Doodle shape={sk.ellipse(90, 124, 11, 6)} fill="#FF4F6D" outline={false} hatch={p.style === 'pencil'} />
      <Doodle shape={sk.ellipse(166, 124, 11, 6)} fill="#FF4F6D" outline={false} hatch={p.style === 'pencil'} />
      {/* idea rays fanning out from the bulb */}
      <Line
        shape={[
          sk.curve([[60, 52], [40, 36]]),
          sk.curve([[50, 92], [26, 88]]),
          sk.curve([[128, 18], [128, 8]]),
          sk.curve([[196, 52], [216, 36]]),
          sk.curve([[206, 92], [230, 88]]),
        ]}
        weight={p.weight * 1.05}
      />
    </Sticker>
  );
}
