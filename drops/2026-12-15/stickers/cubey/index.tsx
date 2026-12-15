import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Cubey',
  description: 'Cubey, the Burnish mascot: a little chrome terminal-cube with a screen face, a cursor smile and an antenna light.',
  tags: ['mascot', 'robot', 'terminal', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#CDD3DE', accent: '#3D5AFE', ink: '#262C3A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pinkout: { fill: '#FFC2E6', accent: '#FF3DB4', ink: '#5A1240' },
  blueprint: { fill: '#7FB2FF', accent: '#FFDD00', ink: '#0F2A66' },
};

export default function Cubey(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const screen = '#1A1F2E';
  return (
    <Sticker p={p} label="Cubey">
      {/* antenna behind the head */}
      <Line shape={sk.curve([[128, 64], [130, 44], [140, 30]])} weight={p.weight * 0.9} />
      {/* body: front face + top bevel + right side, back to front */}
      <Doodle shape={sk.poly([[52, 78], [84, 54], [222, 54], [190, 78]])} fill={tint(p.fill, 0.45)} />
      <Doodle shape={sk.poly([[190, 78], [222, 54], [222, 186], [190, 212]])} fill={tint(p.fill, -0.18)} />
      <Doodle shape={sk.rect(40, 78, 152, 134, 18)} />
      {/* screen face */}
      <Doodle shape={sk.rect(58, 96, 116, 88, 14)} fill={screen} hatch={false} />
      {/* eyes: a chevron and a cursor-block wink */}
      <Line shape={sk.poly([[76, 112], [100, 128], [76, 144]], { closed: false })} ink={p.accent} weight={p.weight * 1.4} />
      <Doodle shape={sk.rect(128, 110, 22, 36, 3)} fill={p.accent} ink={p.accent} hatch={false} />
      <Line shape={sk.arc(114, 150, 20, 25, 155)} ink={tint(p.accent, 0.45)} weight={p.weight * 1.1} />
      {/* blush and antenna light last */}
      <Doodle shape={sk.ellipse(70, 166, 9, 5)} fill="#FF7CC8" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(162, 166, 9, 5)} fill="#FF7CC8" outline={false} hatch={false} />
      <Doodle shape={sk.circle(142, 28, 12)} fill={p.accent} />
      {/* little feet */}
      <Doodle shape={sk.rect(66, 210, 30, 16, 7)} fill={tint(p.fill, -0.3)} />
      <Doodle shape={sk.rect(138, 210, 30, 16, 7)} fill={tint(p.fill, -0.3)} />
    </Sticker>
  );
}
