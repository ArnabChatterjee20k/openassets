import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Idea Lightbulb',
  description: 'A crayon lightbulb with a scribbled filament and shine rays: the "I have an idea" moment, for hero sections and onboarding.',
  tags: ['idea', 'lightbulb', 'invention', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E4DEFF', accent: '#FF7EB6', ink: '#4B3A9E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  glow: { fill: '#FFE7A3', accent: '#8A7BFF', ink: '#7A4A1E' },
  pencil: { style: 'pencil', ink: '#3A1F4A' },
  'die-cut': { border: true },
  bubblegum: { fill: '#FFC2DD', accent: '#3A1F4A', ink: '#8C2D63' },
  mint: { fill: '#BDF2EC', accent: '#FF7EB6', ink: '#1F6B64' },
};

/** Bulb silhouette: a round globe narrowing into the neck. */
function bulb(): Pt[] {
  const cx = 128, cy = 104, r = 64;
  const pts: Pt[] = [];
  // From the neck's right side, around the globe, to the neck's left side.
  for (let i = 0; i <= 22; i++) {
    const a = ((50 - (i / 22) * 280) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  pts.push([cx - 30, cy + 76], [cx + 30, cy + 76]);
  return pts;
}

export default function IdeaBulb(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Lightbulb">
      <Doodle shape={sk.curve(bulb(), true)} />
      {/* screw base */}
      <Doodle shape={sk.rect(96, 180, 64, 34, 8)} fill={p.accent} />
      <Doodle shape={sk.rect(110, 212, 36, 14, 6)} fill={p.accent} hatch={false} />
      {/* scribbled filament */}
      <Line shape={sk.poly([[112, 178], [112, 128], [120, 110], [128, 128], [136, 110], [144, 128], [144, 178]], { closed: false })} weight={p.weight * 0.8} />
      {/* shine */}
      <Line shape={sk.arc(128, 104, 46, 200, 250)} weight={p.weight * 0.7} />
      {/* rays */}
      <Line shape={sk.poly([[46, 64], [28, 52]], { closed: false })} />
      <Line shape={sk.poly([[210, 64], [228, 52]], { closed: false })} />
      <Line shape={sk.poly([[36, 120], [18, 120]], { closed: false })} />
      <Line shape={sk.poly([[220, 120], [238, 120]], { closed: false })} />
      <Line shape={sk.poly([[128, 30], [128, 14]], { closed: false })} />
    </Sticker>
  );
}
