import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Allowlist Circle',
  description: 'A ring scribbled twice around, with a ticked coin on its edge. Drop it over a name, a wallet address or a date.',
  tags: ['circle', 'scribble', 'highlight', 'allowlist', 'tick', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2B90F', accent: '#D9381E', ink: '#3A1710' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', accent: '#3A1710' },
  'die-cut': { border: true },
  blue: { fill: '#F2B90F', accent: '#1D4E9E', ink: '#12274D' },
  riso: { fill: '#FFE800', accent: '#FF48B0', ink: '#1F2A6B' },
};

/** Just under two turns around an ellipse, the second one drifting off the first. */
const ring: Pt[] = Array.from({ length: 54 }, (_, i) => {
  const t = i / 53;
  const a = -2.5 + t * Math.PI * 3.85;
  // The second lap runs wider and tilts the other way, so both lines stay visible.
  const tilt = t * 0.34 - 0.2;
  const x = Math.cos(a) * (84 + t * 20);
  const y = Math.sin(a) * (56 + t * 20);
  return [124 + x * Math.cos(tilt) - y * Math.sin(tilt), 118 + x * Math.sin(tilt) + y * Math.cos(tilt)];
});

export default function AllowlistCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribbled circle with a tick">
      <Line shape={sk.curve(ring)} ink={p.accent} weight={p.weight * 1.4} />
      <Doodle shape={sk.circle(194, 182, 35)} />
      <Line shape={sk.poly([[177, 183], [190, 197], [213, 168]], { closed: false })} weight={p.weight * 1.6} />
    </Sticker>
  );
}
