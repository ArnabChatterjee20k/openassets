import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Groove Arrow',
  description: 'An arrow drawn as three ski-trail grooves bending round to its point. Aim it at a button, a date or a loop on the map.',
  tags: ['arrow', 'pointer', 'annotation', 'grooves', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A7C4D4', accent: '#E4572E', ink: '#2F6F8F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#17242E' },
  'die-cut': { border: true },
  sunrise: { ink: '#E4572E', accent: '#F2A541' },
  spruce: { ink: '#2C6B55', accent: '#E8B93E' },
};

/** One groove: a quarter bend offset sideways by `o`. */
const groove = (o: number): Pt[] => {
  const pts: Pt[] = [[70 + o, 34], [70 + o, 70]];
  const r = 92 - o;
  for (let i = 1; i <= 7; i++) {
    const a = Math.PI - (i / 7) * (Math.PI / 2);
    pts.push([162 + Math.cos(a) * r, 78 + Math.sin(a) * r]);
  }
  // The middle groove runs right up to the point.
  pts.push([o === 0 ? 208 : 184, 78 + r]);
  return pts;
};

export default function GrooveArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow made of trail grooves">
      <Line shape={sk.curve(groove(-22))} weight={p.weight * 1.35} />
      <Line shape={sk.curve(groove(0))} weight={p.weight * 1.35} />
      <Line shape={sk.curve(groove(22))} weight={p.weight * 1.35} />
      <Line shape={sk.poly([[172, 118], [224, 170], [172, 222]], { closed: false })} ink={p.accent} weight={p.weight * 2.1} />
    </Sticker>
  );
}
