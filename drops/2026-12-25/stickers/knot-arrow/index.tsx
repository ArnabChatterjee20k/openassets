import { z } from 'zod';
import { num } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Knot Arrow',
  description: 'A crayon arrow that ties itself in a knot, then points straight at your chat button, form or answer.',
  tags: ['arrow', 'pointer', 'annotation', 'support', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6F91', accent: '#00B3A4', ink: '#FF5C82' }).extend({
  weight: num(2, 14, 0.5, 'Line weight').default(10),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#2B1B3D' },
  'die-cut': { border: true },
  teal: { ink: '#00A596' },
  ink: { ink: '#2B1B3D', style: 'marker' },
};

/** An overhand knot (a trefoil cut open at one lobe), then a dead straight run to the tip. */
function cord(): Pt[] {
  const out: Pt[] = [[66, 40], [92, 52], [114, 74]];
  const n = 40;
  const rot = (-98 * Math.PI) / 180;
  for (let i = 0; i <= n; i++) {
    const t = Math.PI / 3 + 0.45 + (i / n) * (Math.PI * 2 - 0.9);
    const x = (Math.sin(t) + 2 * Math.sin(2 * t)) * 26;
    const y = (Math.cos(t) - 2 * Math.cos(2 * t)) * 26;
    out.push([98 + x * Math.cos(rot) - y * Math.sin(rot), 156 + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return [...out, [128, 82], [160, 64], [194, 46], [228, 28]];
}

export default function KnotArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Knot arrow">
      <Line shape={sk.arrow(cord(), 44)} weight={p.style === 'pencil' ? p.weight * 0.55 : p.weight} />
    </Sticker>
  );
}
