import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Widget Phone',
  description: 'A chunky crayon phone with a Home Screen of widgets: a gold ring gauge, a clock and a bar chart. The Lapel product in one doodle.',
  tags: ['phone', 'widgets', 'home screen', 'app', 'doodle'],
};

export const schema = stickerSchema({ fill: '#3C3C45', accent: '#D9B467', ink: '#17171B', style: 'marker' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon', fill: '#4A4A54', grain: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  ivory: { fill: '#F3EDE2', accent: '#C9A45C', ink: '#5A4520' },
  blueprint: { fill: '#134AA8', accent: '#FFDD00', ink: '#0A2459' },
};

export default function WidgetPhone(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const screen = tint(p.fill, 0.12);
  const light = tint(p.accent, 0.45);
  return (
    <Sticker p={p} label="Phone with widgets">
      {/* body, then the screen */}
      <Doodle shape={sk.rect(66, 22, 124, 214, 26)} />
      <Doodle shape={sk.rect(78, 36, 100, 186, 16)} fill={screen} hatch={false} />
      {/* big gold widget: ring gauge */}
      <Doodle shape={sk.rect(86, 46, 84, 70, 12)} fill={p.accent} />
      <Doodle shape={sk.circle(112, 81, 19)} fill={light} />
      <Line shape={sk.arc(112, 81, 19, -90, 150)} ink={p.ink} weight={p.weight * 0.9} />
      <Line shape={sk.poly([[140, 70], [160, 70]], { closed: false })} weight={p.weight * 0.7} />
      <Line shape={sk.poly([[140, 88], [154, 88]], { closed: false })} weight={p.weight * 0.7} />
      {/* small widgets: clock + chart */}
      <Doodle shape={sk.rect(86, 126, 38, 38, 9)} fill={light} />
      <Line shape={sk.poly([[105, 145], [105, 133], [105, 145], [116, 150]], { closed: false })} weight={p.weight * 0.6} />
      <Doodle shape={sk.rect(132, 126, 38, 38, 9)} fill={light} />
      <Line shape={sk.poly([[141, 156], [141, 146]], { closed: false })} weight={p.weight * 0.8} />
      <Line shape={sk.poly([[151, 156], [151, 136]], { closed: false })} weight={p.weight * 0.8} />
      <Line shape={sk.poly([[161, 156], [161, 141]], { closed: false })} weight={p.weight * 0.8} />
      {/* wide widget: a "next train" bar */}
      <Doodle shape={sk.rect(86, 174, 84, 30, 9)} fill={p.accent} />
      <Doodle shape={sk.circle(100, 189, 6)} fill={light} />
      <Line shape={sk.poly([[114, 189], [158, 189]], { closed: false })} weight={p.weight * 0.7} />
    </Sticker>
  );
}
