import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Frost Burst',
  description: 'A jagged crayon burst with a snowflake in the middle: a “new” or “beta” callout to slap next to a headline or price.',
  tags: ['burst', 'badge', 'callout', 'snowflake', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A7C4D4', accent: '#EEF3F6', ink: '#1F3A4D' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#8FB2C6', ink: '#2B3A44' },
  'die-cut': { border: true },
  lamp: { fill: '#E4572E', accent: '#FBE3D8', ink: '#6E2210' },
  glacier: { fill: '#2F6F8F', accent: '#E9EEF1', ink: '#0F2533' },
};

export default function FrostBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const c = 128;
  const R = 46;
  const arms = Array.from({ length: 3 }, (_, i) => {
    const a = (i * Math.PI) / 3 + Math.PI / 2;
    return sk.poly([[c + Math.cos(a) * R, c + Math.sin(a) * R], [c - Math.cos(a) * R, c - Math.sin(a) * R]], { closed: false });
  });
  // little V branches near each arm tip
  const twigs = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 + Math.PI / 2;
    const m: [number, number] = [c + Math.cos(a) * R * 0.62, c + Math.sin(a) * R * 0.62];
    const w = (d: number): [number, number] => [m[0] + Math.cos(a + d) * 16, m[1] + Math.sin(a + d) * 16];
    return sk.poly([w(0.9), m, w(-0.9)], { closed: false });
  });
  return (
    <Sticker p={p} label="Frost burst">
      <Doodle shape={sk.burst(c, c, 100, 74, 14)} />
      <Doodle shape={sk.circle(c, c, 62)} fill={p.accent} hatch={false} />
      <Line shape={arms} />
      <Line shape={twigs} weight={p.weight * 0.8} />
    </Sticker>
  );
}
