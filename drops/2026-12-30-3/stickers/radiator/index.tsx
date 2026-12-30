import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Radiator',
  description: 'An old column radiator with its valve on and warmth coming off the top.',
  tags: ['radiator', 'heating', 'home', 'warm', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE3CC', accent: '#FF6A21', ink: '#8A3A18' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#D9A483', ink: '#4A2A1E' },
  'die-cut': { border: true },
  'red-hot': { fill: '#FF7A3D', accent: '#FFC04A', ink: '#7A1E06' },
  mint: { fill: '#CDE9DA', accent: '#FF6F61', ink: '#2F6A55' },
};

export default function Radiator(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Radiator">
      {/* Feed pipe up to a T-shaped valve, beside the end column. */}
      <Doodle shape={sk.rect(172, 178, 42, 20, 6)} fill={p.accent} />
      <Doodle shape={sk.rect(196, 150, 18, 48, 6)} fill={p.accent} />
      <Doodle shape={sk.rect(182, 124, 46, 26, 11)} fill={p.accent} />
      {[42, 142].map((x) => (
        <Doodle key={x} shape={sk.rect(x, 196, 20, 30, 6)} fill={tint(p.fill, -0.22)} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Doodle key={i} shape={sk.rect(28 + i * 38, 96, 37, 114, 17)} />
      ))}
      {[53, 102, 151].map((x, i) => (
        <Line key={x} shape={sk.curve([[x, 84], [x - 16, 72], [x - 6, 60], [x + 13, 50], [x + 6, 38], [x - 8, 28 + (i % 2) * 4]])} ink={p.accent} weight={p.weight * 1.35} />
      ))}
    </Sticker>
  );
}
