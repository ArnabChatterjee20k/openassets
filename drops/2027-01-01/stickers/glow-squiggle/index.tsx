import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Glow Squiggle',
  description: 'A looping glow-pen underline with a heart at the end, for putting under a headline or a name.',
  tags: ['underline', 'squiggle', 'heart', 'glow pen', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF9CC8', accent: '#FFD3E6', ink: '#E8468F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#4A3A55', fill: '#E58AB6' },
  'die-cut': { border: true },
  violet: { ink: '#6A5AE8', accent: '#D6D0FF', fill: '#A99EFF' },
  mint: { ink: '#1F9C90', accent: '#BFF1EB', fill: '#8FE3DA', border: true },
};

export default function GlowSquiggle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // Three forward-rolling loops, then a tail that runs up to the heart.
  const loops: [number, number][] = [];
  for (let i = 0; i <= 44; i++) {
    const t = (i / 44) * 3.2;
    const a = t * Math.PI * 2 + Math.PI * 0.75;
    loops.push([52 + t * 46 + Math.cos(a) * 30, 158 + Math.sin(a) * 42 - t * 4]);
  }
  const line = sk.curve(loops);
  return (
    <Sticker p={p} label="Squiggle underline with a heart">
      {/* Wide pale stroke first: the halo of a glow pen */}
      <Line shape={line} ink={p.accent} weight={p.weight * 3.4} />
      <Line shape={line} weight={p.weight * 1.35} />
      <Doodle shape={sk.heart(190, 66, 36)} />
      <Line shape={sk.arc(177, 57, 11, 180, 260)} ink={p.accent} weight={p.weight * 0.8} />
    </Sticker>
  );
}
