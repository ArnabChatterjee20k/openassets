import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pearl Ring',
  description: 'The ring from the invitation: a fat gold band with a pearl. For engagement posts and the ceremony section.',
  tags: ['wedding', 'ring', 'pearl', 'engagement', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFC27A', accent: '#C9FBEF', ink: '#6B3316' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  coral: { fill: '#FF8F70', accent: '#FFF1E6', ink: '#74241A' },
  silver: { fill: '#BFE3EC', accent: '#FF9C82', ink: '#0B4F5E' },
};

const CX = 128;
const CY = 158;

/** The band as one shape: outer edge, then back round the inner edge, so the finger hole stays open. */
function band(): Shape {
  const pts: Pt[] = [];
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI / 2 + (i / N) * Math.PI * 2;
    pts.push([CX + Math.cos(a) * 70, CY + Math.sin(a) * 68]);
  }
  for (let i = N; i >= 0; i--) {
    const a = -Math.PI / 2 + (i / N) * Math.PI * 2;
    pts.push([CX + Math.cos(a) * 45, CY + 2 + Math.sin(a) * 45]);
  }
  return { pts, closed: true };
}

export default function PearlRing(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Pearl Ring">
      <Doodle shape={band()} />
      <Line shape={sk.arc(CX, CY, 58, 150, 215)} ink={tint(p.fill, 0.65)} weight={p.weight * 1.1} />
      {/* setting */}
      <Doodle shape={sk.poly([[92, 84], [164, 84], [150, 110], [106, 110]])} fill={tint(p.fill, -0.12)} />
      <Doodle shape={sk.circle(128, 66, 37)} fill={p.accent} />
      <Doodle shape={sk.ellipse(115, 51, 10, 6, -38)} fill="#FFFFFF" outline={false} hatch={false} />
      <Line shape={sk.arc(128, 66, 24, 10, 75)} ink={tint(p.accent, -0.28)} weight={p.weight * 0.8} />
      {/* shine */}
      <Line shape={[sk.curve([[190, 34], [206, 22]]), sk.curve([[196, 58], [218, 56]]), sk.curve([[66, 34], [50, 22]])]} />
    </Sticker>
  );
}
