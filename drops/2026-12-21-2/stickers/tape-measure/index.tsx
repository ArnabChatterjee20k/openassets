import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Tape Measure',
  description: 'A crayon tape measure with the tape pulled out, for measurement screens, "−6.1 cm" posts and body-scan explainers.',
  tags: ['measure', 'tape', 'body', 'progress', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE45C', accent: '#FF5C8A', ink: '#5A3F00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  blue: { fill: '#5C8AFF', accent: '#FFE45C', ink: '#1C2E7A' },
  mint: { fill: '#7FF0CF', accent: '#FF5C8A', ink: '#00563F' },
};

export default function TapeMeasure(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const ticks = [150, 166, 182, 198].map((x, i) => sk.poly([[x, 156], [x, i % 2 ? 166 : 172]], { closed: false }));
  return (
    <Sticker p={p} label="Tape measure">
      {/* Tape strip runs out from under the case, with a hooked end tab */}
      <Doodle shape={sk.poly([[120, 152], [214, 152], [214, 186], [120, 186]])} fill={p.accent} hatch={false} />
      <Doodle shape={sk.poly([[208, 140], [226, 140], [226, 198], [208, 198]])} fill="#D9D4C7" hatch={false} />
      <Doodle shape={sk.rect(28, 62, 116, 132, 30)} />
      <Doodle shape={sk.circle(86, 126, 30)} fill="#FFFDF2" hatch={false} />
      <Doodle shape={sk.circle(86, 126, 10)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={ticks} weight={p.weight * 0.7} />
      {/* Lock button on top of the case */}
      <Doodle shape={sk.rect(72, 46, 30, 18, 6)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
