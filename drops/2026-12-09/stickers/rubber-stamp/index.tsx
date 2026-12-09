import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Rubber Stamp',
  description: 'A chunky crayon rubber stamp, mid-thunk, with acid ink on its face: the "filed" moment of an incorporation.',
  tags: ['stamp', 'filed', 'approved', 'incorporation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7AF0', accent: '#C6FF00', ink: '#4A0044' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  acid: { fill: '#C6FF00', accent: '#FF00E5', ink: '#2E3D00' },
  ink: { fill: '#E8E1D0', accent: '#E3000F', ink: '#1A1A1A' },
};

export default function RubberStamp(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Rubber stamp">
      {/* the ink impression under the stamp, drawn first so the stamp sits on it */}
      <Doodle shape={sk.ellipse(128, 222, 84, 10)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.circle(34, 220, 6)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.circle(224, 214, 4)} fill={p.accent} outline={false} hatch={false} />
      {/* knob + neck */}
      <Doodle shape={sk.circle(128, 56, 30)} />
      <Doodle shape={sk.poly([[112, 80], [144, 80], [154, 132], [102, 132]])} />
      {/* block */}
      <Doodle shape={sk.rect(48, 128, 160, 50, 10)} />
      {/* rubber face, inked */}
      <Doodle shape={sk.rect(58, 176, 140, 22, 4)} fill={p.accent} />
      {/* grip band across the block */}
      <Line shape={sk.curve([[62, 146], [194, 146]])} weight={p.weight * 0.6} />
      {/* highlight on the knob */}
      <Doodle shape={sk.ellipse(118, 46, 9, 6, -30)} fill={tint(p.fill, 0.55)} outline={false} hatch={false} />
      {/* motion ticks */}
      <Line shape={[sk.curve([[28, 118], [40, 132]]), sk.curve([[228, 118], [216, 132]])]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
