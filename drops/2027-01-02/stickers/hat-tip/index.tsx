import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Hat Tip',
  description: 'Original mascot: a letter i on two short legs, politely lifting its dot like a hat.',
  tags: ['notes', 'doodle', 'mascot', 'character', 'hello'],
};

export const schema = stickerSchema({ fill: '#7FB2FF', accent: '#FFDD00', ink: '#0F3B8C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', wobble: 0.6 },
  'die-cut': { border: true },
  moss: { fill: '#B5E550', accent: '#FF9F43', ink: '#22452F' },
  cola: { fill: '#F2788A', accent: '#F7B32B', ink: '#7A1228' },
};

export default function HatTip(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Letter i tipping its dot">
      <Line shape={[sk.curve([[108, 200], [106, 218]]), sk.curve([[132, 200], [134, 218]])]} weight={p.weight * 1.3} />
      <Doodle shape={sk.ellipse(97, 222, 15, 6)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.ellipse(144, 222, 15, 6)} fill={p.ink} hatch={false} />
      {/* the stem of the i: tall and narrow, so it still reads as a letter */}
      <Doodle shape={sk.rect(89, 92, 62, 112, 5)} />
      {/* the dot, lifted, with the arm that lifts it */}
      <Doodle shape={sk.poly([[118, 30], [174, 20], [184, 70], [128, 80]])} fill={p.accent} />
      <Line shape={sk.curve([[141, 154], [188, 146], [212, 108], [180, 58]])} weight={p.weight * 1.4} />
      <Line shape={sk.curve([[89, 150], [64, 160], [56, 184]])} weight={p.weight * 1.4} />
      <Doodle shape={sk.ellipse(100, 142, 7, 5)} fill="#FF9DB0" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(140, 142, 7, 5)} fill="#FF9DB0" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(108, 124, 3.5, 6)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.ellipse(132, 124, 3.5, 6)} fill={p.ink} hatch={false} />
      <Line shape={sk.curve([[110, 143], [120, 150], [130, 143]])} weight={p.weight} />
      <Line shape={[sk.curve([[96, 62], [80, 56]]), sk.curve([[102, 42], [88, 30]])]} />
    </Sticker>
  );
}
