import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Twin-Bell Clock',
  description: 'A chunky crayon twin-bell alarm clock set to quarter to seven, with ring marks, for alarm features and "wake up" posts.',
  tags: ['alarm', 'clock', 'wake', 'morning', 'doodle', 'lull'],
};

export const schema = stickerSchema({ fill: '#E3173E', accent: '#F7B32B', ink: '#4A0E1A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#F08A9B', ink: '#4A0E1A' },
  'die-cut': { border: true },
  peach: { fill: '#F5C6AA', accent: '#E3173E', ink: '#7A2A2A' },
  dusk: { fill: '#FF8E5E', accent: '#E5487A', ink: '#45293F' },
};

export default function TwinBellClock(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const face = tint(p.fill, 0.86);
  return (
    <Sticker p={p} label="Twin-bell alarm clock">
      {/* legs and bells sit behind the body */}
      <Line shape={sk.poly([[88, 196], [70, 222]], { closed: false })} weight={p.weight * 1.3} />
      <Line shape={sk.poly([[168, 196], [186, 222]], { closed: false })} weight={p.weight * 1.3} />
      <Doodle shape={sk.ellipse(78, 64, 32, 24, -35)} fill={p.accent} />
      <Doodle shape={sk.ellipse(178, 64, 32, 24, 35)} fill={p.accent} />
      <Line shape={sk.arc(128, 66, 40, 200, 340)} weight={p.weight * 1.1} />
      <Doodle shape={sk.circle(128, 138, 82)} />
      <Doodle shape={sk.circle(128, 138, 60)} fill={face} hatch={false} />
      {/* hour ticks at 12, 3, 6, 9 and hands at ten past ten */}
      <Line shape={sk.poly([[128, 86], [128, 96]], { closed: false })} weight={p.weight * 0.8} />
      <Line shape={sk.poly([[180, 138], [170, 138]], { closed: false })} weight={p.weight * 0.8} />
      <Line shape={sk.poly([[128, 190], [128, 180]], { closed: false })} weight={p.weight * 0.8} />
      <Line shape={sk.poly([[76, 138], [86, 138]], { closed: false })} weight={p.weight * 0.8} />
      <Line shape={sk.poly([[128, 140], [100, 118]], { closed: false })} weight={p.weight * 1.2} />
      <Line shape={sk.poly([[128, 140], [162, 108]], { closed: false })} weight={p.weight * 1.2} />
      <Doodle shape={sk.circle(128, 140, 7)} fill={p.ink} outline={false} hatch={false} />
      {/* ringing marks, hugging the bells */}
      <Line shape={[sk.poly([[40, 54], [26, 46]], { closed: false }), sk.poly([[38, 80], [22, 82]], { closed: false })]} weight={p.weight * 0.9} />
      <Line shape={[sk.poly([[216, 54], [230, 46]], { closed: false }), sk.poly([[218, 80], [234, 82]], { closed: false })]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
