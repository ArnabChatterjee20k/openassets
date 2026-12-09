import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Notchy',
  description: "Eyeline's original mascot: a little black notch with big round eyes, a red tally light on top and a script ribbon for a scarf.",
  tags: ['mascot', 'character', 'notch', 'doodle', 'eyeline'],
};

export const schema = stickerSchema({ fill: '#33312E', accent: '#E3000F', ink: '#0E0D0C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  frost: { fill: '#2F4E63', accent: '#F2B90F', ink: '#0E1C26' },
  blush: { fill: '#F2C6D0', accent: '#E3000F', ink: '#6B2B3A' },
};

export default function Notchy(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Notchy mascot">
      {/* Tally light on a little stalk. */}
      <Line shape={sk.curve([[128, 74], [128, 54]])} weight={p.weight * 1.1} />
      <Doodle shape={sk.circle(128, 44, 15)} fill={p.accent} />
      {/* Feet. */}
      <Doodle shape={sk.ellipse(96, 200, 20, 11)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.ellipse(160, 200, 20, 11)} fill={p.ink} hatch={false} />
      {/* Body: the notch cut-out, a flat top whose shoulders flare out, round belly below. */}
      <Doodle
        shape={sk.curve(
          [[24, 72], [60, 74], [52, 96], [52, 150], [70, 186], [128, 194], [186, 186], [204, 150], [204, 96], [196, 74], [232, 72]],
          true,
        )}
      />
      {/* Scarf: a red script ribbon with a trailing end. */}
      <Doodle shape={sk.curve([[60, 160], [128, 172], [196, 160], [198, 176], [128, 188], [58, 176]], true)} fill={p.accent} />
      <Doodle shape={sk.poly([[176, 172], [204, 206], [186, 212], [164, 180]])} fill={p.accent} />
      {/* Eyes: paper whites with pupils glancing up at the camera. */}
      <Doodle shape={sk.circle(102, 116, 22)} fill="#F5F2EA" hatch={false} />
      <Doodle shape={sk.circle(154, 116, 22)} fill="#F5F2EA" hatch={false} />
      <Doodle shape={sk.circle(106, 108, 9)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(158, 108, 9)} fill={p.ink} outline={false} hatch={false} />
      {/* Smile and blush. */}
      <Line shape={sk.arc(128, 138, 13, 25, 155)} ink="#F5F2EA" weight={p.weight * 0.7} />
      <Doodle shape={sk.ellipse(74, 144, 9, 6)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(182, 144, 9, 6)} fill={p.accent} outline={false} hatch={false} />
    </Sticker>
  );
}
