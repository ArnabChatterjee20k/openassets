import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Markdown Page',
  description: 'A dog-eared page with a # heading and clean lines, sealed with a gold check: “served as markdown”.',
  tags: ['markdown', 'page', 'document', 'served', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F6EFDF', accent: '#E2B85C', ink: '#4A3A1C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#2E2618' },
  'die-cut': { border: true },
  noir: { fill: '#3A3833', accent: '#C9A45C', ink: '#151412' },
  mint: { fill: '#E4F2EA', accent: '#3DAA7D', ink: '#1F4A39' },
};

/** A straight hand-drawn stroke (resampled so the wobble smoothing keeps its full length). */
const seg = (a: Pt, b: Pt) => sk.poly([a, b], { closed: false, sharp: false });

export default function MarkdownPage(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight;
  return (
    <Sticker p={p} label="Markdown page">
      {/* The page, then its folded corner. */}
      <Doodle shape={sk.poly([[52, 30], [158, 30], [200, 72], [200, 226], [52, 226]])} hatch={false} />
      <Doodle shape={sk.poly([[158, 30], [158, 72], [200, 72]])} fill={tint(p.fill, -0.12)} hatch={false} />
      {/* "# Heading" */}
      <Line shape={[seg([86, 58], [80, 106]), seg([106, 58], [100, 106]), seg([70, 74], [118, 74]), seg([68, 92], [116, 92])]} weight={w * 0.85} />
      <Line shape={seg([130, 83], [178, 82])} weight={w * 1.7} />
      {/* Body copy lines */}
      <Line shape={seg([74, 128], [178, 128])} weight={w * 0.75} />
      <Line shape={seg([74, 152], [164, 152])} weight={w * 0.75} />
      <Line shape={seg([74, 176], [140, 176])} weight={w * 0.75} />
      {/* Gold seal with a check */}
      <Doodle shape={sk.burst(190, 196, 36, 29, 12)} fill={p.accent} />
      <Line shape={sk.poly([[174, 196], [186, 208], [206, 184]], { closed: false })} weight={w * 1.1} />
    </Sticker>
  );
}
