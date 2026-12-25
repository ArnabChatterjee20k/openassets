import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Twine',
  description: 'Twine, the Unknot mascot: a ball of cord in a headset, happily pulling its own loose end straight.',
  tags: ['mascot', 'support', 'headset', 'yarn', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8FAA', accent: '#00B3A4', ink: '#2B1B3D' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sunny: { fill: '#FFC93C', accent: '#FF6F91' },
  minty: { fill: '#5FD6C9', accent: '#FFC93C' },
};

export default function Twine(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const cord = tint(p.fill, -0.28);
  return (
    <Sticker p={p} label="Twine the mascot">
      {/* Legs, then the headband behind the ball. */}
      <Line shape={[sk.curve([[96, 194], [94, 212], [92, 224], [78, 225]]), sk.curve([[134, 196], [136, 212], [138, 224], [152, 225]])]} />
      <Line shape={sk.arc(114, 122, 84, 176, 364)} ink={p.ink} weight={p.weight * 3.2} />
      <Line shape={sk.arc(114, 122, 84, 176, 364)} ink={p.accent} weight={p.weight * 1.6} />
      {/* Loose end: one slack loop, then pulled straight along the floor. */}
      <Line shape={sk.curve([[166, 170], [188, 176], [206, 190], [204, 206], [190, 206], [186, 192], [202, 184], [220, 196], [238, 210]])} ink={cord} weight={p.weight * 1.3} />
      <Doodle shape={sk.circle(114, 122, 78)} />
      {/* Wound cord: bands that wrap the ball from both sides, clear of the face. */}
      <Line
        shape={[
          sk.curve([[62, 66], [92, 72], [128, 68], [158, 58]]),
          sk.curve([[50, 82], [86, 90], [134, 86], [176, 74]]),
          sk.curve([[46, 162], [78, 180], [124, 186], [172, 172]]),
          sk.curve([[64, 180], [98, 196], [140, 194]]),
        ]}
        ink={cord}
        weight={p.weight * 0.9}
      />
      {/* Ear cup and mic. */}
      <Doodle shape={sk.rect(18, 96, 30, 54, 13)} fill={p.accent} />
      <Doodle shape={sk.rect(180, 96, 30, 54, 13)} fill={p.accent} />
      <Line shape={sk.curve([[34, 150], [44, 172], [66, 170], [82, 164]])} weight={p.weight * 0.9} />
      <Doodle shape={sk.ellipse(88, 163, 10, 7, -14)} fill={p.accent} hatch={false} />
      {/* Face. */}
      <Doodle shape={sk.ellipse(74, 138, 10, 6)} fill={tint(p.fill, -0.18)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(156, 138, 10, 6)} fill={tint(p.fill, -0.18)} outline={false} hatch={false} />
      <Line shape={[sk.curve([[90, 111], [90, 122]]), sk.curve([[140, 111], [140, 122]])]} weight={p.weight * 2.1} />
      <Line shape={sk.arc(115, 128, 15, 15, 165)} weight={p.weight * 0.9} />
    </Sticker>
  );
}
