import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pipe Arrow',
  description: 'A fat pipe that bends twice and ends in an arrow head, for pointing at a price, a date or a button.',
  tags: ['arrow', 'pointer', 'pipe', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6A21', accent: '#FFC04A', ink: '#7A2208' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E0713C', ink: '#4A2A1E' },
  'die-cut': { border: true },
  return: { fill: '#FFC04A', accent: '#FF6A21', ink: '#7D4A05' },
  blueprint: { fill: '#5B92EE', accent: '#FFE05A', ink: '#143C86' },
};

export default function PipeArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // One outline: tail, two 45-degree bends, head.
  const body: Pt[] = [[40, 170], [84, 170], [142, 94], [168, 94], [168, 54], [228, 116], [168, 178], [168, 138], [162, 138], [106, 212], [40, 212]];
  return (
    <Sticker p={p} label="Pipe arrow">
      <Doodle shape={sk.poly(body)} />
      {/* Joint collar at the open end, like a real run of pipe. */}
      <Doodle shape={sk.rect(28, 160, 26, 62, 8)} fill={p.accent} />
      <Line shape={sk.curve([[100, 172], [124, 141], [150, 110]])} ink="#FFF1E2" weight={p.weight * 0.9} />
    </Sticker>
  );
}
