import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'An open double ring with two flick marks, for circling a price, a date or a word in a headline.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#2F6FC4', accent: '#F2B705', ink: '#1C55AB' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#1B2F52' },
  'die-cut': { border: true },
  chalk: { ink: '#8FC1F5' },
  berry: { ink: '#C2213A', accent: '#1F7A4D' },
};

/** Two loops of an ellipse that drift inwards, so the pen never closes neatly. */
const loops: Pt[] = Array.from({ length: 41 }, (_, i): Pt => {
  const t = i / 40;
  const a = -2.3 + t * Math.PI * 2 * 1.92;
  // The second lap is flatter, tilts the other way and slides right.
  const x = Math.cos(a) * (98 - t * 8);
  const y = Math.sin(a) * (66 - t * 22);
  const tilt = 0.2 - t * 0.34;
  return [120 + t * 8 + x, 144 + y - x * tilt];
});

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loops)} weight={p.weight * 1.15} />
      <Line shape={[sk.curve([[188, 62], [200, 34]]), sk.curve([[208, 80], [230, 62]]), sk.curve([[164, 52], [166, 30]])]} ink={p.accent} weight={p.weight * 1.4} />
    </Sticker>
  );
}
