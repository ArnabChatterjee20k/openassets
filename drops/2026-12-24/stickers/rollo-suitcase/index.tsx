import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Rollo the Suitcase',
  description: 'Vacancy’s mascot: a cheerful little suitcase striding off on a trip, for empty states, onboarding and thank-you notes.',
  tags: ['mascot', 'suitcase', 'luggage', 'travel', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E8794A', accent: '#FFE2A0', ink: '#5E2413' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pool: { fill: '#4BA79E', accent: '#FFF1CF', ink: '#143F3B' },
  marigold: { fill: '#F2BE55', accent: '#FFF6DF', ink: '#6B4210' },
};

export default function RolloSuitcase(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Walking suitcase">
      {/* Handle and legs sit behind the body. */}
      <Line shape={sk.curve([[100, 70], [102, 42], [128, 36], [154, 42], [156, 70]])} weight={p.weight * 1.9} />
      <Line shape={[sk.curve([[98, 184], [86, 200], [72, 212]]), sk.curve([[156, 184], [166, 200], [168, 216]])]} weight={p.weight * 1.5} />
      <Doodle shape={sk.ellipse(64, 214, 17, 9, -28)} fill={p.accent} />
      <Doodle shape={sk.ellipse(180, 219, 19, 9)} fill={p.accent} />
      <Doodle shape={sk.rect(44, 68, 168, 118, 24)} />
      {/* Two straps. */}
      <Doodle shape={sk.rect(62, 69, 18, 116, 2)} fill={p.accent} weight={p.weight * 0.7} />
      <Doodle shape={sk.rect(176, 69, 18, 116, 2)} fill={p.accent} weight={p.weight * 0.7} />
      {/* Face between them. */}
      <Doodle shape={sk.ellipse(96, 138, 10, 7)} fill="#F7A9A0" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(160, 138, 10, 7)} fill="#F7A9A0" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(108, 118, 4.5, 7)} fill={p.ink} hatch={false} weight={4} />
      <Doodle shape={sk.ellipse(148, 118, 4.5, 7)} fill={p.ink} hatch={false} weight={4} />
      <Line shape={sk.arc(128, 130, 14, 15, 165)} weight={p.weight * 0.9} />
      {/* Waving arm. */}
      <Line shape={sk.curve([[212, 122], [226, 108], [228, 86]])} weight={p.weight * 1.4} />
    </Sticker>
  );
}
