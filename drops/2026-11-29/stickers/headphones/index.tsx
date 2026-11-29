import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Headphones',
  description: 'Chunky crayon headphones with coral ear cups and little sound arcs, for "listen on your commute" moments.',
  tags: ['fathom', 'headphones', 'listen', 'audio', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7FF0D2', accent: '#FF7A59', ink: '#0B4A5A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  coral: { fill: '#FF7A59', accent: '#FFD27F', ink: '#7A2E1C' },
  sonar: { fill: '#8FD3EE', accent: '#2EF2C4', ink: '#0E3F57' },
};

export default function Headphones(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Headphones">
      {/* headband: a thick filled arch */}
      <Doodle
        shape={sk.curve(
          [[46, 150], [48, 104], [76, 62], [128, 46], [180, 62], [208, 104], [210, 150], [190, 150], [188, 110], [168, 78], [128, 66], [88, 78], [68, 110], [66, 150]],
          true,
        )}
      />
      {/* ear cups */}
      <Doodle shape={sk.rect(30, 136, 56, 84, 24)} fill={p.accent} />
      <Doodle shape={sk.rect(170, 136, 56, 84, 24)} fill={p.accent} />
      <Doodle shape={sk.rect(76, 150, 18, 56, 8)} />
      <Doodle shape={sk.rect(162, 150, 18, 56, 8)} />
      {/* a glossy highlight on the band and a little note of sound */}
      <Line shape={sk.arc(128, 128, 70, 222, 262)} weight={p.weight * 0.7} ink="#FFFFFF" />
      <Doodle shape={sk.sparkle(128, 186, 20, 0.34)} fill={p.accent} />
    </Sticker>
  );
}
