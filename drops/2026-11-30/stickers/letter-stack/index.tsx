import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Letter Stack',
  description: 'Three letters squared into a neat stack and strapped with a band: the sorted inbox, as a doodle.',
  tags: ['letters', 'mail', 'stack', 'sorted', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8FAB', accent: '#00B3A4', ink: '#5A1F3A' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sun: { fill: '#FFD56B', accent: '#FF6F91', ink: '#6B3A1E' },
  riso: { fill: '#8FC3EA', accent: '#FF48B0', ink: '#1F2A6B' },
};

export default function LetterStack(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Stack of letters">
      {/* back to front: each letter a little more square to the page */}
      <Doodle shape={sk.rect(46, 64, 156, 100, 10)} fill="#FFE08A" />
      <Doodle shape={sk.rect(40, 92, 168, 104, 10)} fill="#9FE3DB" />
      <Doodle shape={sk.rect(34, 120, 180, 104, 10)} />
      {/* the front envelope's flap */}
      <Line shape={sk.poly([[40, 126], [124, 178], [208, 126]], { closed: false })} weight={p.weight * 0.8} />
      {/* band strapping the stack */}
      <Doodle shape={sk.rect(150, 56, 26, 172, 6)} fill={p.accent} />
      <Doodle shape={sk.circle(163, 176, 14)} fill="#FFC93C" hatch={false} />
    </Sticker>
  );
}
