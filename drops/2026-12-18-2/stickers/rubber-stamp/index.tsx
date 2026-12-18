import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Rubber Stamp',
  description: 'A chunky crayon notary stamp mid-thump, with a check on its base and impact ticks, for "Notarised" moments on landing pages and posts.',
  tags: ['stamp', 'notary', 'approve', 'doodle'],
};

export const schema = stickerSchema({ fill: '#8FD3CB', accent: '#D4FF3A', ink: '#16302F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#5FB3AA', ink: '#16302F' },
  'die-cut': { border: true },
  coral: { fill: '#FFB39E', accent: '#FF5A36', ink: '#5C1E10' },
  blueprint: { fill: '#A9C8FF', accent: '#FFDD00', ink: '#0F3B8C' },
};

export default function RubberStamp(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Rubber stamp">
      {/* Big silhouette first: base block, rubber pad, neck, knob. */}
      <Doodle shape={sk.rect(44, 146, 168, 46, 12)} fill={p.accent} />
      <Doodle shape={sk.rect(54, 190, 148, 20, 5)} fill={tint(p.ink, 0.35)} hatch={false} />
      <Doodle shape={sk.rect(106, 100, 44, 52, 8)} />
      <Doodle shape={sk.ellipse(128, 74, 46, 38)} />
      <Doodle shape={sk.ellipse(110, 60, 12, 7, -20)} fill={tint(p.fill, 0.6)} outline={false} hatch={false} />
      {/* Details: the check on the base, then impact ticks either side. */}
      <Line shape={sk.poly([[102, 168], [120, 182], [154, 156]], { closed: false })} weight={p.weight * 1.15} />
      <Line shape={[sk.poly([[30, 196], [14, 188]], { closed: false }), sk.poly([[34, 214], [18, 220]], { closed: false })]} weight={p.weight * 0.9} />
      <Line shape={[sk.poly([[226, 196], [242, 188]], { closed: false }), sk.poly([[222, 214], [238, 220]], { closed: false })]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
