import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Wristband',
  description: 'A snapped club wristband with a check on its clasp: what a verified agent wears past the door. For access, scopes and "you are in" moments.',
  tags: ['wristband', 'access', 'pass', 'scope', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6FB0', accent: '#C98BFF', ink: '#5C0A33' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#FF8CC0', ink: '#4A0828' },
  'die-cut': { border: true },
  ultraviolet: { fill: '#B57BFF', accent: '#FFD95C', ink: '#2A0750' },
  lamp: { fill: '#FFE04D', accent: '#FF6FB0', ink: '#5A4100' },
};

/** Half of an elliptical band: outer edge one way, inner edge back. */
function band(from: number, to: number): Pt[] {
  const n = 16;
  const out: Pt[] = [];
  const at = (a: number, rx: number, ry: number, dy: number): Pt => [128 + Math.cos(a) * rx, 120 + dy + Math.sin(a) * ry];
  for (let i = 0; i <= n; i++) out.push(at(from + ((to - from) * i) / n, 96, 52, 22));
  for (let i = n; i >= 0; i--) out.push(at(from + ((to - from) * i) / n, 96, 52, -22));
  return out;
}

export default function Wristband(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Wristband">
      {/* back half of the loop, darker, behind */}
      <Doodle shape={sk.curve(band(Math.PI + 0.05, Math.PI * 2 - 0.05), true)} fill={tint(p.fill, -0.25)} hatch={false} />
      {/* front half */}
      <Doodle shape={sk.curve(band(0.02, Math.PI - 0.02), true)} />
      {/* clasp with a check */}
      <Doodle shape={sk.rect(100, 140, 56, 50, 12)} fill={p.accent} />
      <Line shape={sk.poly([[114, 166], [124, 176], [142, 154]], { closed: false })} weight={p.weight * 1.1} />
      {/* perforation dashes along the band */}
      <Line shape={[sk.curve([[52, 150], [62, 160]]), sk.curve([[194, 160], [204, 150]])]} weight={p.weight * 0.7} />
    </Sticker>
  );
}
