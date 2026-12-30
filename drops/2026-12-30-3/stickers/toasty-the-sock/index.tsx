import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Toasty the Sock',
  description: 'The Hotfoot mascot: an odd sock with a warm toe, a stripy cuff and nowhere to be.',
  tags: ['mascot', 'sock', 'warm', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD9A8', accent: '#FF6A21', ink: '#7A3412' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#DDA368', ink: '#4A2A1E' },
  'die-cut': { border: true },
  'other-sock': { fill: '#FFB3C2', accent: '#FF2E63', ink: '#7A0F2C' },
  blue: { fill: '#CFE3F7', accent: '#3C7BE0', ink: '#1E3F75' },
};

export default function ToastyTheSock(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Toasty the sock">
      <Doodle
        shape={sk.curve([[66, 70], [64, 108], [62, 146], [54, 182], [68, 212], [104, 221], [150, 217], [196, 213], [224, 190], [217, 162], [186, 150], [160, 141], [153, 110], [154, 70], [110, 64]], true)}
      />
      {/* Warm toe and heel */}
      <Doodle shape={sk.curve([[186, 151], [214, 160], [225, 187], [202, 211], [178, 215], [170, 184]], true)} fill={p.accent} />
      <Doodle shape={sk.curve([[58, 172], [84, 186], [98, 219], [70, 213], [54, 188]], true)} fill={p.accent} />
      {/* Cuff */}
      <Doodle shape={sk.rect(52, 30, 114, 44, 14)} fill={p.accent} />
      {[82, 109, 136].map((x) => (
        <Line key={x} shape={sk.curve([[x, 40], [x + 1, 65]])} ink={tint(p.accent, 0.7)} weight={p.weight * 1.6} />
      ))}
      {/* Face */}
      <Doodle shape={sk.ellipse(80, 134, 9, 6)} fill="#FF9A7A" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(138, 134, 9, 6)} fill="#FF9A7A" outline={false} hatch={false} />
      {/* Eyes as fat dabs of the pen, so they stay solid in every style. */}
      <Line shape={sk.curve([[91, 107], [91, 110], [91, 114]])} weight={13} />
      <Line shape={sk.curve([[127, 107], [127, 110], [127, 114]])} weight={13} />
      <Line shape={sk.arc(109, 120, 13, 15, 165)} />
      {/* Heat off the toes */}
      <Line shape={sk.curve([[190, 134], [176, 122], [184, 110], [200, 99], [194, 84]])} ink={p.accent} weight={p.weight * 1.25} />
      <Line shape={sk.curve([[220, 142], [207, 130], [214, 118], [229, 107], [223, 92]])} ink={p.accent} weight={p.weight * 1.25} />
    </Sticker>
  );
}
