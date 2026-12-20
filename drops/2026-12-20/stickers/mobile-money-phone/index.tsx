import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Mobile Money Phone',
  description: 'A chunky phone sending a coin, with signal waves, for mobile-money transfers, "pay by phone" and collection links.',
  tags: ['phone', 'mobile money', 'transfer', 'payment', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A89CFF', accent: '#FF7EB6', ink: '#33267F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#8A7BFF', ink: '#2A1F5E' },
  'die-cut': { border: true },
  bubblegum: { fill: '#FF9CC8', accent: '#8A7BFF', ink: '#7A2E5C' },
  mint: { fill: '#8FE3DA', accent: '#FF7EB6', ink: '#1C5F59' },
};

export default function MobileMoneyPhone(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Mobile money phone">
      {/* body, then screen */}
      <Doodle shape={sk.rect(58, 40, 108, 184, 24)} />
      <Doodle shape={sk.rect(72, 64, 80, 120, 10)} fill={tint(p.fill, 0.75)} hatch={false} />
      <Line shape={sk.poly([[100, 52], [124, 52]], { closed: false })} weight={p.weight * 0.8} />
      <Doodle shape={sk.circle(112, 204, 8)} fill={tint(p.fill, 0.5)} hatch={false} weight={p.weight * 0.6} />
      {/* on-screen amount bars */}
      <Line shape={[sk.poly([[84, 150], [140, 150]], { closed: false }), sk.poly([[84, 168], [122, 168]], { closed: false })]} weight={p.weight * 0.7} />
      {/* the coin leaving the screen */}
      <Doodle shape={sk.circle(168, 116, 34)} fill={p.accent} />
      <Doodle shape={sk.circle(168, 116, 20)} fill={tint(p.accent, 0.4)} hatch={false} weight={p.weight * 0.7} />
      {/* signal waves */}
      <Line shape={[sk.arc(170, 96, 50, -70, -15), sk.arc(170, 96, 68, -70, -15)]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
