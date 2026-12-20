import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Paid Receipt',
  description: 'A curling till receipt with scribbled line items and a mint "paid" tick, for invoices, checkout success and settled-payment posts.',
  tags: ['receipt', 'invoice', 'paid', 'payment', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE6F1', accent: '#4FD1C5', ink: '#7A2E5C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#FFC2DD', ink: '#3A1F4A' },
  'die-cut': { border: true },
  lilac: { fill: '#E4E0FF', accent: '#FF7EB6', ink: '#3E2F9A' },
  plum: { fill: '#F2D8FF', accent: '#FFC46B', ink: '#3A1F4A' },
};

/** Rotate points about the sticker centre so the receipt leans like it was tossed down. */
const tilt = (pts: Pt[], deg = -7): Pt[] => {
  const a = (deg * Math.PI) / 180;
  return pts.map(([x, y]): Pt => [128 + (x - 128) * Math.cos(a) - (y - 128) * Math.sin(a), 128 + (x - 128) * Math.sin(a) + (y - 128) * Math.cos(a)]);
};

export default function PaidReceipt(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // Paper: straight top, torn zigzag bottom.
  const zig: Pt[] = Array.from({ length: 9 }, (_, i): Pt => [184 - i * 14, i % 2 ? 212 : 224]);
  const paper = tilt([[72, 34], [184, 34], ...zig]);
  const row = (y: number, x0: number, x1: number) => sk.poly(tilt([[x0, y], [x1, y]]), { closed: false });
  return (
    <Sticker p={p} label="Paid receipt">
      <Doodle shape={sk.poly(paper)} />
      {/* header bar + line items */}
      <Doodle shape={sk.poly(tilt([[90, 54], [166, 54], [166, 70], [90, 70]]))} fill={p.ink} hatch={false} outline={false} />
      <Line shape={[row(94, 90, 140), row(116, 90, 128), row(138, 90, 146)]} weight={p.weight * 0.7} />
      <Line shape={[row(94, 154, 168), row(116, 150, 168), row(138, 156, 168)]} weight={p.weight * 0.7} />
      <Line shape={row(164, 90, 168)} weight={p.weight * 0.9} />
      {/* the paid tick */}
      <Doodle shape={sk.circle(178, 186, 38)} fill={p.accent} />
      <Line shape={sk.poly([[160, 186], [173, 200], [198, 170]], { closed: false })} weight={p.weight * 1.3} />
    </Sticker>
  );
}
