import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Straight Answer Underline',
  description: 'An underline that starts as a tangle and pulls straight, for the one phrase in a headline that matters.',
  tags: ['underline', 'squiggle', 'highlight', 'headline', 'doodle'],
};

export const schema = stickerSchema({ fill: '#00B3A4', accent: '#FFC93C', ink: '#00A596' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#2B1B3D', accent: '#FF6F91' },
  'die-cut': { border: true },
  pink: { ink: '#FF5C82', accent: '#00B3A4' },
  mono: { ink: '#2B1B3D', accent: '#2B1B3D', style: 'marker' },
};

/** Coils that lose height as they travel, then one straight pull. */
function pull(): Pt[] {
  const out: Pt[] = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = Math.PI - t * Math.PI * 4.5; // ends at the bottom, already heading right
    const r = 46 - t * 20;
    out.push([68 + t * 52 + Math.cos(a) * r * 0.82, 110 + t * 14 + Math.sin(a) * r]);
  }
  return [...out, [150, 149], [190, 145], [234, 140]];
}

export default function StraightAnswerUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.style === 'pencil' ? p.weight * 0.6 : p.weight * 1.7;
  return (
    <Sticker p={p} label="Straight answer underline">
      <Line shape={sk.curve(pull())} weight={w} />
      <Line shape={sk.curve([[62, 188], [110, 183], [160, 178], [218, 172]])} ink={p.accent} weight={w} />
    </Sticker>
  );
}
