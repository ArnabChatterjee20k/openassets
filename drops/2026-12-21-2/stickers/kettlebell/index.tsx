import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Kettlebell',
  description: 'A round crayon kettlebell with a fat handle and a shine, for workout plans, gym posts and the strength log.',
  tags: ['gym', 'kettlebell', 'strength', 'workout', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF5C8A', accent: '#FFE45C', ink: '#6E0F2E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  blue: { fill: '#5C8AFF', accent: '#FFE45C', ink: '#1C2E7A' },
  mint: { fill: '#00D1A0', accent: '#FFFDF2', ink: '#00563F' },
};

// The handle: a thick arch band (outer arc out, inner arc back).
function handle(): Pt[] {
  const cx = 128, cy = 104;
  const arc = (r: number, a0: number, a1: number, n = 12) =>
    Array.from({ length: n + 1 }, (_, i): Pt => {
      const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95];
    });
  return [...arc(70, 160, 380), ...arc(44, 380, 160)];
}

export default function Kettlebell(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Kettlebell">
      <Doodle shape={sk.curve(handle(), true)} fill="#3A3A3A" hatch={false} />
      <Doodle shape={sk.ellipse(128, 160, 78, 70)} />
      {/* flat base */}
      <Doodle shape={sk.rect(92, 214, 72, 14, 6)} fill={p.ink} outline={false} hatch={false} />
      {/* shine */}
      <Doodle shape={sk.ellipse(96, 134, 16, 24, 30)} fill="#FFFFFF" outline={false} hatch={false} />
      {/* weight label plate */}
      <Doodle shape={sk.rect(108, 166, 54, 30, 10)} fill={p.accent} hatch={false} />
      <Line shape={[sk.poly([[120, 181], [150, 181]], { closed: false })]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
