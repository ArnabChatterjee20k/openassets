import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Equals Burst',
  description: 'A starburst stamped with a fat equals sign: Sumline\'s "here\'s your answer" moment as a sticker.',
  tags: ['equals', 'burst', 'answer', 'badge', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF2E88', accent: '#FFF1FA', ink: '#5C0A33' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  uv: { fill: '#B44DFF', accent: '#FFE45C', ink: '#2E0752' },
  amber: { fill: '#FFD600', accent: '#FFFFFF', ink: '#5C3A00' },
};

export default function EqualsBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Equals burst">
      <Doodle shape={sk.burst(128, 128, 100, 78, 14)} />
      <Doodle shape={sk.rect(78, 92, 100, 26, 12)} fill={p.accent} />
      <Doodle shape={sk.rect(78, 138, 100, 26, 12)} fill={p.accent} />
      {/* Little shine flicks off the top-right point */}
      <Line shape={[sk.curve([[206, 34], [218, 22]]), sk.curve([[224, 50], [240, 46]])]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
