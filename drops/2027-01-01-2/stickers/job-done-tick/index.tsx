import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Job Done Tick',
  description: 'A fat tick bursting out of a scribbled ring, for finished chores, feature lists and "it can do that" moments.',
  tags: ['tick', 'check', 'done', 'circle', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D4FF3A', accent: '#3FA7A0', ink: '#3E5A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  signal: { fill: '#FF8A66', accent: '#F2B90F', ink: '#8A2A12' },
  lilac: { fill: '#B7A6F2', accent: '#F49CBB', ink: '#43327F' },
};

// The ring goes round twice and never quite closes, like a pen circling an answer.
const ring: Pt[] = Array.from({ length: 46 }, (_, i): Pt => {
  const t = i / 45;
  const a = -2.2 + t * Math.PI * 3.7;
  const r = 82 + t * 11;
  return [120 + Math.cos(a) * r, 138 + Math.sin(a) * r * 0.9];
});

export default function JobDoneTick(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Job done tick">
      <Line shape={sk.curve(ring)} ink={p.accent} weight={p.weight * 1.25} />
      <Doodle shape={sk.poly([[58, 132], [84, 110], [113, 142], [196, 36], [228, 60], [118, 200]])} />
    </Sticker>
  );
}
