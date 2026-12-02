import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Verified Seal',
  description: 'A scalloped crayon seal with a big check and two ribbon tails: the Doorlist stamp of entry, for "verified agent" callouts.',
  tags: ['verified', 'seal', 'badge', 'trust', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C98BFF', accent: '#FF2E88', ink: '#3A0A66' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#B57BFF', ink: '#2A0750' },
  'die-cut': { border: true },
  gold: { fill: '#FFD95C', accent: '#B026FF', ink: '#6A4300' },
  acid: { fill: '#D7FF5C', accent: '#FF4FE0', ink: '#2F3A00' },
};

export default function VerifiedSeal(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Verified seal">
      {/* ribbon tails first, so the seal overlaps their tops */}
      <Doodle shape={sk.poly([[86, 150], [118, 168], [104, 230], [88, 210], [66, 220]])} fill={p.accent} />
      <Doodle shape={sk.poly([[170, 150], [138, 168], [152, 230], [168, 210], [190, 220]])} fill={p.accent} />
      <Doodle shape={sk.cloud(128, 112, 176, 176, 12)} />
      <Doodle shape={sk.circle(128, 112, 54)} fill="#F3E3FF" hatch={false} />
      <Line shape={sk.poly([[100, 114], [120, 134], [158, 92]], { closed: false })} weight={p.weight * 1.6} />
    </Sticker>
  );
}
