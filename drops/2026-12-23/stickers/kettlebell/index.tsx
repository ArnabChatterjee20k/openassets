import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Kettlebell',
  description: 'A chunky crayon kettlebell with an ember weight band, for strength-plan pages and workout recaps.',
  tags: ['kettlebell', 'strength', 'gym', 'fitness', 'doodle'],
};

export const schema = stickerSchema({ fill: '#6E9DB5', accent: '#E4572E', ink: '#1B3A4B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  charcoal: { fill: '#4A5560', accent: '#F2B13B', ink: '#1A1F24' },
  terracotta: { fill: '#D27A5E', accent: '#4F6D58', ink: '#5A2516' },
};

/** Handle: a thick arch, outer arc out and inner arc back, as one closed blob. */
function handle(cx: number, cy: number, R: number, r: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= 12; i++) {
    const a = ((165 + (210 * i) / 12) * Math.PI) / 180;
    out.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
  }
  for (let i = 12; i >= 0; i--) {
    const a = ((170 + (200 * i) / 12) * Math.PI) / 180;
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return out;
}

export default function Kettlebell(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Kettlebell">
      <Doodle shape={sk.curve(handle(128, 100, 64, 40), true)} />
      <Doodle shape={sk.ellipse(128, 158, 84, 70)} />
      {/* flat foot */}
      <Doodle shape={sk.rect(84, 214, 88, 16, 6)} fill={p.ink} hatch={false} />
      {/* round weight tag */}
      <Doodle shape={sk.circle(156, 176, 22)} fill={p.accent} />
      {/* highlight */}
      <Doodle shape={sk.ellipse(86, 134, 9, 20, 25)} fill="#E9EEF1" outline={false} hatch={false} />
      <Line shape={sk.arc(128, 158, 64, 115, 160)} weight={p.weight * 0.6} />
    </Sticker>
  );
}
