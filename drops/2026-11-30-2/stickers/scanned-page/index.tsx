import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scanned Page',
  description: 'A dog-eared page caught under a glowing scan bar, with a gold "sent" tick: scan-to-email, working again.',
  tags: ['scan', 'document', 'page', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE9D6', accent: '#FF8E5E', ink: '#5B2B45' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  rose: { fill: '#FFD6E0', accent: '#E5487A', ink: '#6A1F3C' },
  midcentury: { fill: '#F4E9D8', accent: '#2C7873', ink: '#2E2A24' },
};

export default function ScannedPage(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scanned page">
      {/* Page with a folded corner (top right) */}
      <Doodle shape={sk.poly([[62, 34], [160, 34], [196, 70], [196, 222], [62, 222]])} />
      <Doodle shape={sk.poly([[160, 34], [160, 70], [196, 70]])} fill={tint(p.fill, -0.14)} />
      {/* Lines of text */}
      <Line shape={sk.curve([[82, 70], [140, 70]])} weight={p.weight * 0.8} />
      <Line shape={sk.curve([[82, 96], [174, 96]])} weight={p.weight * 0.8} />
      <Line shape={sk.curve([[82, 156], [168, 156]])} weight={p.weight * 0.8} />
      <Line shape={sk.curve([[82, 182], [140, 182]])} weight={p.weight * 0.8} />
      {/* The scan bar: a glowing band across the page, overhanging both sides */}
      <Doodle shape={sk.rect(40, 116, 178, 22, 10)} fill={p.accent} />
      {/* Sent tick */}
      <Doodle shape={sk.circle(198, 196, 30)} fill="#FFD27F" />
      <Line shape={sk.poly([[184, 196], [195, 208], [214, 184]], { closed: false })} weight={p.weight * 1.1} />
    </Sticker>
  );
}
