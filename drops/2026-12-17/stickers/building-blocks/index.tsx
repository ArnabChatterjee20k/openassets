import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Building Blocks',
  description: 'Three stacked crayon blocks topped with a little gable roof and a lit window: “build mode” for feature grids and onboarding.',
  tags: ['build', 'blocks', 'create', 'house', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A7C4D4', accent: '#E4572E', ink: '#1F3A4D' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#8FB2C6', ink: '#2B3A44' },
  'die-cut': { border: true },
  glacier: { fill: '#2F6F8F', accent: '#F2C66D', ink: '#0F2533' },
  candy: { fill: '#F7DDEB', accent: '#8A7BFF', ink: '#3A1F4A' },
};

export default function BuildingBlocks(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Building blocks">
      {/* base row */}
      <Doodle shape={sk.rect(38, 160, 86, 64, 10)} />
      <Doodle shape={sk.rect(132, 160, 86, 64, 10)} fill={tint(p.fill, 0.35)} />
      {/* top block and roof */}
      <Doodle shape={sk.rect(78, 100, 100, 60, 10)} fill={tint(p.fill, 0.55)} />
      <Doodle shape={sk.poly([[66, 104], [128, 40], [190, 104]])} fill={p.accent} />
      {/* lit window */}
      <Doodle shape={sk.rect(110, 116, 36, 30, 5)} fill="#FFD58A" hatch={false} />
      <Line shape={[sk.poly([[128, 116], [128, 146]], { closed: false }), sk.poly([[110, 131], [146, 131]], { closed: false })]} weight={p.weight * 0.6} />
      {/* a little build sparkle */}
      <Doodle shape={sk.sparkle(214, 70, 18)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
