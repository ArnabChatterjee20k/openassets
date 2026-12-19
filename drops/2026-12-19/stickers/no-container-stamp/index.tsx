import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'No-Container Stamp',
  description: 'A shipping container under a hand-drawn "no" sign: the kit\'s cheeky shorthand for "no Docker, no Kubernetes".',
  tags: ['no docker', 'container', 'stamp', 'devops', 'doodle'],
};

export const schema = stickerSchema({ fill: '#6FB7E6', accent: '#FF48B0', ink: '#1F2A6B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sunny: { fill: '#FFE14D', accent: '#FF48B0', ink: '#5C4300' },
  mono: { fill: '#C9C1B2', accent: '#1F2A6B', ink: '#1F2A6B' },
};

const RIBS = [64, 84, 104, 124, 144, 164, 184];

export default function NoContainerStamp(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="No containers">
      {/* the container */}
      <Doodle shape={sk.rect(44, 92, 168, 86, 6)} />
      <Line shape={RIBS.map((x) => sk.poly([[x, 104], [x, 166]], { closed: false }))} weight={p.weight * 0.55} ink={tint(p.fill, -0.45)} />
      {/* the "no" ring and slash, drawn over it */}
      <Line shape={sk.circle(128, 135, 96)} weight={p.weight * 1.6} ink={p.accent} />
      <Line shape={sk.poly([[62, 66], [196, 204]], { closed: false })} weight={p.weight * 1.6} ink={p.accent} />
    </Sticker>
  );
}
