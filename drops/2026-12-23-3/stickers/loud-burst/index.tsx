import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loud Burst',
  description: 'A jagged burst with a big play triangle inside. Slap it on cover art, a thumbnail or a "new episode" post.',
  tags: ['burst', 'play', 'new episode', 'badge', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF5FA2', accent: '#FFF3FB', ink: '#5A0838' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  uv: { fill: '#C46BFF', accent: '#FFD600', ink: '#3A0A5C' },
  acid: { fill: '#C6FF00', accent: '#FF00E5', ink: '#23330A' },
};

export default function LoudBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loud burst with a play triangle">
      <Doodle shape={sk.burst(128, 128, 100, 72, 12)} />
      <Doodle shape={sk.curve([[104, 90], [112, 86], [164, 120], [168, 128], [164, 136], [112, 170], [104, 166], [102, 128]], true)} fill={p.accent} hatch={false} />
      <Line shape={[sk.arc(128, 128, 116, -62, -40), sk.arc(128, 128, 116, 118, 140)]} weight={p.weight * 0.9} />
    </Sticker>
  );
}
