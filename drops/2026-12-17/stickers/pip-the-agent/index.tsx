import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';
import { color } from '@/lib/params';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pip the Agent',
  description: 'Frostvale’s mascot: a round snowball agent with a visor face, a knitted scarf and a lamp antenna, standing on its plot tile.',
  tags: ['mascot', 'agent', 'bot', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#EEF3F6', accent: '#2F6F8F', ink: '#1F3A4D' }).extend({
  lamp: color('Antenna lamp').default('#E4572E'),
  tile: color('Plot tile').default('#A7C4D4'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#C9DCE6', ink: '#2B3A44' },
  'die-cut': { border: true },
  'night shift': { fill: '#7E9CB0', accent: '#E4572E', ink: '#0F1C24', tile: '#3E5A6E', lamp: '#FFC857' },
  lilac: { fill: '#F1ECFA', accent: '#5E4AE3', ink: '#2C2158', tile: '#D6CCEC', lamp: '#2EC4B6' },
};

export default function PipTheAgent(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pip the agent">
      {/* the plot tile first, so Pip stands on it */}
      <Doodle shape={sk.poly([[46, 206], [128, 226], [128, 240], [46, 220]])} fill={tint(p.tile, -0.25)} hatch={false} />
      <Doodle shape={sk.poly([[128, 226], [210, 206], [210, 220], [128, 240]])} fill={tint(p.tile, -0.12)} hatch={false} />
      <Doodle shape={sk.poly([[128, 186], [210, 206], [128, 226], [46, 206]])} fill={p.tile} />
      {/* body, then head */}
      <Doodle shape={sk.ellipse(128, 170, 54, 40)} />
      <Line shape={sk.curve([[76, 164], [56, 150], [50, 134]])} />
      <Line shape={sk.curve([[180, 164], [200, 156], [212, 138]])} />
      <Doodle shape={sk.circle(128, 108, 50)} />
      {/* visor with two eyes and a smile */}
      <Doodle shape={sk.rect(92, 90, 72, 40, 18)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.ellipse(112, 108, 6, 8)} fill={tint(p.tile, 0.55)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(144, 108, 6, 8)} fill={tint(p.tile, 0.55)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(102, 138, 8, 4.5)} fill="#F4A9A0" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(154, 138, 8, 4.5)} fill="#F4A9A0" outline={false} hatch={false} />
      {/* scarf across the neck, tail hanging */}
      <Doodle shape={sk.curve([[80, 146], [128, 160], [176, 146], [178, 160], [128, 174], [78, 160]], true)} fill={p.accent} />
      <Doodle shape={sk.poly([[150, 160], [170, 162], [166, 196], [148, 192]])} fill={p.accent} />
      {/* antenna and lamp */}
      <Line shape={sk.poly([[128, 58], [128, 38]], { closed: false })} />
      <Doodle shape={sk.circle(128, 34, 11)} fill={p.lamp} hatch={false} />
    </Sticker>
  );
}
