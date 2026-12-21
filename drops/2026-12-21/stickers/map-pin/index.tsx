import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Map Pin',
  description: 'A chunky crayon map pin standing in its scan ring, for "your business is here" callouts on rank heatmaps and landing pages.',
  tags: ['map', 'pin', 'location', 'local seo', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D4FF3A', accent: '#3FA7A0', ink: '#1F4A3A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  coral: { fill: '#FF8A6B', accent: '#FFD36B', ink: '#6B2416' },
  sea: { fill: '#7FD3CB', accent: '#D4FF3A', ink: '#164845' },
};

// Pin silhouette: a round head swept down to a point.
function pin(cx: number, cy: number, r: number, tipY: number): Pt[] {
  const pts: Pt[] = [[cx, tipY], [cx + 3, tipY - 4]];
  for (let i = 0; i <= 22; i++) {
    const a = ((40 - (i / 22) * 260) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  pts.push([cx - 3, tipY - 4]);
  return pts;
}

export default function MapPin(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Map pin">
      {/* Scan ring on the ground, drawn first so the pin stands in it. */}
      <Doodle shape={sk.ellipse(128, 206, 84, 22)} fill={p.accent} />
      <Doodle shape={sk.ellipse(128, 206, 40, 10)} fill={tint(p.accent, -0.25)} outline={false} hatch={false} />
      <Doodle shape={sk.curve(pin(128, 96, 64, 206), true)} />
      <Doodle shape={sk.circle(128, 94, 24)} fill="#FFFBEF" hatch={false} />
      {/* Shine on the head. */}
      <Line shape={sk.arc(128, 96, 48, 200, 245)} ink="#FFFBEF" weight={p.weight * 0.9} />
    </Sticker>
  );
}
