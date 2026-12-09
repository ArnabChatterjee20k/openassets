import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sealy Mascot',
  description: 'Sealy, Stampwell\'s original wax-seal mascot: a scalloped acid-green seal with a happy face, a tick on its belly and stubby feet.',
  tags: ['mascot', 'seal', 'character', 'approved', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C6FF00', accent: '#FF00E5', ink: '#2E3D00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  magenta: { fill: '#FF7AF0', accent: '#C6FF00', ink: '#4A0044' },
  wax: { fill: '#E3443A', accent: '#FFD27F', ink: '#5A1210' },
};

// A wax-seal edge: soft, rounded scallops (a sharp star reads as a sun).
function seal(): Pt[] {
  const n = 96;
  return Array.from({ length: n }, (_, i): Pt => {
    const a = (i / n) * Math.PI * 2;
    const r = 84 + Math.abs(Math.cos(a * 6)) * 9 - 4;
    return [128 + Math.cos(a) * r, 120 + Math.sin(a) * r * 0.96];
  });
}

export default function SealyMascot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sealy">
      {/* feet behind the body */}
      <Doodle shape={sk.ellipse(98, 214, 22, 12)} fill={tint(p.fill, -0.25)} />
      <Doodle shape={sk.ellipse(158, 214, 22, 12)} fill={tint(p.fill, -0.25)} />
      {/* scalloped seal body */}
      <Doodle shape={sk.curve(seal(), true)} />
      {/* embossed inner ring */}
      <Line shape={sk.circle(128, 120, 62)} weight={p.weight * 0.6} />
      {/* face */}
      <Doodle shape={sk.ellipse(106, 104, 5, 8)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.ellipse(150, 104, 5, 8)} fill={p.ink} hatch={false} />
      <Line shape={sk.arc(128, 116, 18, 25, 155)} weight={p.weight * 0.8} />
      <Doodle shape={sk.ellipse(90, 126, 10, 6)} fill={p.accent} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(166, 126, 10, 6)} fill={p.accent} outline={false} hatch={false} />
      {/* tick on the belly */}
      <Line shape={sk.poly([[114, 156], [124, 166], [144, 146]], { closed: false })} weight={p.weight} />
      {/* a sparkle: freshly approved */}
      <Doodle shape={sk.sparkle(222, 40, 18)} fill={p.accent} />
    </Sticker>
  );
}
