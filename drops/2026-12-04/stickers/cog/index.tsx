import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Cog',
  description: 'A chunky six-tooth crayon cog, the Millrun seal, for "how it works" sections and settings callouts.',
  tags: ['gear', 'cog', 'settings', 'factory', 'doodle'],
};

export const schema = stickerSchema({ fill: '#2BB24C', accent: '#FFF8E1', ink: '#123D1A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  tangerine: { fill: '#FF7A00', accent: '#FFE9A8', ink: '#6B2E00' },
  lemon: { fill: '#FFD23F', accent: '#FFF8E1', ink: '#6B4A00' },
};

/** Six flat-topped teeth around a ring. */
function gear(cx: number, cy: number, R: number, r: number, teeth = 6): Pt[] {
  const pts: Pt[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = -Math.PI / 2 + i * step;
    const half = step * 0.2; // tooth half-width (angle at the tip)
    const base = step * 0.28; // half-width where it meets the ring
    pts.push([cx + Math.cos(a - base) * r, cy + Math.sin(a - base) * r]);
    pts.push([cx + Math.cos(a - half) * R, cy + Math.sin(a - half) * R]);
    pts.push([cx + Math.cos(a + half) * R, cy + Math.sin(a + half) * R]);
    pts.push([cx + Math.cos(a + base) * r, cy + Math.sin(a + base) * r]);
    // a short arc of ring between teeth
    for (let k = 1; k <= 2; k++) {
      const b = a + base + ((step - 2 * base) * k) / 3;
      pts.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r]);
    }
  }
  return pts;
}

export default function Cog(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Cog">
      <Doodle shape={sk.poly(gear(128, 130, 100, 74))} />
      <Doodle shape={sk.circle(128, 130, 30)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.ellipse(98, 92, 14, 7, -40)} fill="#FFFFFF" outline={false} hatch={false} />
    </Sticker>
  );
}
