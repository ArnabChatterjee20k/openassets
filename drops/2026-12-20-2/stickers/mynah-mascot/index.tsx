import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Mynah Mascot',
  description: 'Mynah, the red round talking bird that lives in your menu bar: pixel eyes, a yellow beak and sound waves coming out mid-sentence.',
  tags: ['mascot', 'avatar', 'bird', 'voice', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E8323C', accent: '#FFC21A', ink: '#6E0710' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  ink: { fill: '#3A3A38', accent: '#E3000F', ink: '#0A0A0A' },
  blueprint: { fill: '#3D74D9', accent: '#FFDD00', ink: '#0F2E6B' },
};

export default function MynahMascot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const belly = tint(p.fill, 0.55);
  return (
    <Sticker p={p} label="Mynah mascot">
      {/* feet first so the body overlaps them */}
      <Line shape={sk.poly([[90, 206], [86, 226], [74, 232]], { closed: false })} weight={p.weight * 0.9} />
      <Line shape={sk.poly([[126, 210], [128, 228], [142, 232]], { closed: false })} weight={p.weight * 0.9} />
      {/* crest tuft */}
      <Line shape={sk.curve([[100, 62], [92, 38], [76, 30]])} weight={p.weight * 0.9} />
      <Line shape={sk.curve([[114, 60], [116, 34], [132, 24]])} weight={p.weight * 0.9} />
      {/* round body */}
      <Doodle shape={sk.ellipse(106, 138, 80, 78)} />
      <Doodle shape={sk.ellipse(92, 176, 42, 26, -8)} fill={belly} outline={false} />
      {/* pixel eyes: square whites with square pupils looking forward */}
      <Doodle shape={sk.rect(84, 92, 38, 38, 6)} fill="#FBFBF6" />
      <Doodle shape={sk.rect(134, 92, 38, 38, 6)} fill="#FBFBF6" />
      <Doodle shape={sk.rect(102, 104, 14, 18, 2)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.rect(152, 104, 14, 18, 2)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(78, 146, 12, 7)} fill={tint(p.fill, 0.4)} outline={false} hatch={false} />
      {/* open beak, mid-sentence, poking out past the body */}
      <Doodle shape={sk.poly([[162, 128], [216, 148], [164, 162]])} fill={p.accent} />
      <Doodle shape={sk.poly([[166, 166], [202, 172], [164, 188]])} fill={tint(p.accent, -0.15)} />
      {/* sound waves */}
      <Line shape={sk.arc(206, 160, 20, -55, 55)} weight={p.weight * 0.8} />
      <Line shape={sk.arc(206, 160, 32, -45, 45)} weight={p.weight * 0.8} />
    </Sticker>
  );
}
