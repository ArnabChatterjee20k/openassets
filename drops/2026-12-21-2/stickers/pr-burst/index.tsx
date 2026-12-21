import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'PR Burst',
  description: 'A spiky crayon starburst with hand-lettered "PR" for new personal records, best scans and launch-day shouts.',
  tags: ['burst', 'personal record', 'badge', 'celebration', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE45C', accent: '#FF5C8A', ink: '#6B4A00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  mint: { fill: '#7FF0CF', accent: '#5C8AFF', ink: '#00563F' },
  hot: { fill: '#FF5C8A', accent: '#FFE45C', ink: '#6E0F2E' },
};

export default function PrBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight * 1.5;
  return (
    <Sticker p={p} label="PR burst">
      <Doodle shape={sk.burst(128, 130, 98, 74, 13)} />
      <Doodle shape={sk.circle(128, 128, 58)} fill={p.accent} hatch={false} />
      {/* Hand-lettered "PR": P = stem + bowl, R = stem + bowl + leg. */}
      <Line shape={[sk.poly([[96, 156], [96, 98]], { closed: false }), sk.curve([[96, 100], [116, 98], [124, 112], [114, 126], [96, 127]])]} weight={w} />
      <Line
        shape={[
          sk.poly([[138, 156], [138, 98]], { closed: false }),
          sk.curve([[138, 100], [158, 98], [166, 112], [156, 126], [138, 127]]),
          sk.poly([[148, 127], [166, 156]], { closed: false }),
        ]}
        weight={w}
      />
      {/* Two sparks off the top-right point */}
      <Line shape={[sk.poly([[200, 46], [214, 32]], { closed: false }), sk.poly([[214, 66], [228, 62]], { closed: false })]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
