import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Linked Loops',
  description: 'Two rolled clay loops hooked through each other. Stands for the link you send and the computer on the end of it.',
  tags: ['link', 'chain', 'share', 'connection', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C8553D', accent: '#7F9E87', ink: '#3B1F14' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#D9785F' },
  'die-cut': { border: true },
  egg: { fill: '#F2A541', accent: '#C8553D', ink: '#5A2114' },
  frost: { fill: '#2F6F8F', accent: '#E4572E', ink: '#17242E' },
};

/** Point t (0..1) round a stadium-shaped link, tilted 38 degrees. */
function link(cx: number, cy: number, from = 0, to = 1): Pt[] {
  const half = 34, r = 33, tilt = (-38 * Math.PI) / 180;
  const straight = half * 2, bend = Math.PI * r, total = 2 * (straight + bend);
  const at = (t: number): Pt => {
    let s = (((t % 1) + 1) % 1) * total, x: number, y: number;
    if (s < straight) [x, y] = [-half + s, -r];
    else if ((s -= straight) < bend) [x, y] = [half + Math.sin(s / r) * r, -Math.cos(s / r) * r];
    else if ((s -= bend) < straight) [x, y] = [half - s, r];
    else [x, y] = [-half - Math.sin((s - straight) / r) * r, Math.cos((s - straight) / r) * r];
    return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
  };
  const n = Math.round((to - from) * 26);
  return Array.from({ length: n + 1 }, (_, i) => at(from + ((to - from) * i) / n));
}

export default function LinkedLoops(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const coil = (pts: Pt[], fill: string) => (
    <>
      <Line shape={sk.curve(pts)} weight={p.weight * 4.7} />
      <Line shape={sk.curve(pts)} ink={fill} weight={p.weight * 2.9} />
    </>
  );
  return (
    <Sticker p={p} label="Two linked loops">
      {coil(link(92, 156, 0, 1.04), p.accent)}
      {coil(link(164, 100, 0, 1.04), p.fill)}
      {/* The sage loop passes back over the clay one on one side only. */}
      <Line shape={sk.curve(link(92, 156, 0.2, 0.36))} weight={p.weight * 4.7} />
      <Line shape={sk.curve(link(92, 156, 0.16, 0.4))} ink={p.accent} weight={p.weight * 2.9} />
      <Line shape={sk.curve(link(164, 100, 0.05, 0.2))} ink={tint(p.fill, 0.45)} weight={p.weight * 0.6} />
      <Line shape={sk.curve(link(92, 156, 0.62, 0.72))} ink={tint(p.accent, 0.5)} weight={p.weight * 0.6} />
    </Sticker>
  );
}
