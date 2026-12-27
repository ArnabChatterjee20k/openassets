import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Night Shift Laptop',
  description: 'An open laptop with a small sun writing lines on the screen and a moon over its shoulder: you left, it is still working.',
  tags: ['laptop', 'assistant', 'night', 'automation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B784E8', accent: '#FFB627', ink: '#3D0E2A' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  coral: { fill: '#FF8FA0', accent: '#FFB627' },
  sage: { fill: '#A9C48A', accent: '#FF7A59', ink: '#1E2A1A' },
};

export default function NightShiftLaptop(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Laptop working at night">
      {/* Case, screen, keyboard deck */}
      <Doodle shape={sk.rect(48, 62, 164, 118, 16)} />
      <Doodle shape={sk.rect(63, 77, 134, 88, 8)} fill="#FFEDE1" hatch={false} weight={p.weight * 0.8} />
      <Doodle shape={sk.poly([[48, 180], [212, 180], [238, 214], [230, 224], [30, 224], [22, 214]])} fill={tint(p.fill, -0.12)} />
      <Line shape={[sk.poly([[62, 192], [198, 192]], { closed: false }), sk.poly([[106, 208], [154, 208]], { closed: false })]} weight={p.weight * 0.8} />
      {/* The sun, writing */}
      <Doodle shape={sk.circle(130, 106, 19)} fill="#FF4F6D" weight={p.weight * 0.8} />
      <Line shape={sk.poly([[92, 136], [168, 136]], { closed: false })} ink="#FF4F6D" weight={p.weight * 1.3} />
      <Line shape={sk.poly([[108, 151], [150, 151]], { closed: false })} ink={p.accent} weight={p.weight * 1.3} />
      {/* Moon tucked behind the corner */}
      <Doodle shape={sk.curve([[206, 18], [190, 26], [184, 44], [192, 62], [210, 70], [230, 62], [236, 52], [220, 54], [206, 46], [201, 32]], true)} fill={p.accent} />
      <Doodle shape={sk.sparkle(44, 36, 18)} fill={p.accent} weight={p.weight * 0.8} />
    </Sticker>
  );
}
