import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'PDF Page',
  description: 'A crayon PDF page with a folded corner and a coral tag whose last text lines curl off into sound waves.',
  tags: ['fathom', 'pdf', 'document', 'page', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E6FFFA', accent: '#FF7A59', ink: '#0B4A5A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  biolume: { fill: '#7FF0D2', accent: '#FF7A59', ink: '#0B4A5A' },
  coral: { fill: '#FFD9CC', accent: '#1B7FA6', ink: '#7A2E1C' },
};

/** A flat text line that swells into a sound wave (dense points so the wobble can't average it flat). */
const wave = (): Pt[] =>
  Array.from({ length: 41 }, (_, i): Pt => {
    const t = i / 40;
    const amp = t < 0.3 ? 0 : 22 * Math.sin(((t - 0.3) / 0.7) * Math.PI) ** 0.8;
    return [74 + t * 112, 180 + Math.sin(t * Math.PI * 9) * amp];
  });

export default function PdfPage(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const lw = p.weight * 0.85;
  return (
    <Sticker p={p} label="PDF page">
      {/* the sheet, with its top-right corner cut for the fold */}
      <Doodle shape={sk.poly([[50, 30], [160, 30], [206, 76], [206, 226], [50, 226]])} />
      <Doodle shape={sk.poly([[160, 30], [160, 76], [206, 76]])} fill="#BFEFE3" hatch={false} />
      {/* the coral PDF tag */}
      <Doodle shape={sk.rect(34, 52, 78, 40, 10)} fill={p.accent} />
      {/* text lines */}
      <Line shape={sk.curve([[74, 120], [180, 120]])} weight={lw} />
      <Line shape={sk.curve([[74, 146], [170, 146]])} weight={lw} />
      {/* the last line turns into a sound wave */}
      <Line shape={sk.curve(wave())} weight={lw} ink={p.accent} />
    </Sticker>
  );
}
