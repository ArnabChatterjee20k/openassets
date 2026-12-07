import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Plink the Key',
  description: 'Plink, Sumline\'s original mascot: a squishy equals key with a grin, waving hello. For onboarding, empty states and "you did the math!" moments.',
  tags: ['mascot', 'character', 'key', 'equals', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF5FA8', accent: '#FFE45C', ink: '#5C0A33' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  uv: { fill: '#B98AFF', accent: '#FF7EB6', ink: '#2E0752' },
  amber: { fill: '#FFC94D', accent: '#FF5C8A', ink: '#5C3A00' },
};

export default function Plink(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Plink">
      {/* arms first so the body sits over their roots */}
      <Line shape={sk.curve([[192, 140], [212, 118], [218, 92]])} weight={p.weight * 1.3} />
      <Line shape={sk.curve([[62, 150], [42, 166], [36, 188]])} weight={p.weight * 1.3} />
      <Doodle shape={sk.circle(218, 80, 11)} fill={p.accent} />
      <Doodle shape={sk.circle(36, 198, 11)} fill={p.accent} />
      {/* key skirt (the part that sinks when pressed) */}
      <Doodle shape={sk.rect(52, 84, 152, 138, 34)} fill={tint(p.fill, -0.28)} hatch={false} />
      {/* key cap */}
      <Doodle shape={sk.rect(60, 54, 136, 136, 32)} />
      {/* equals printed on the cap, like a forehead mark */}
      <Doodle shape={sk.rect(102, 70, 52, 11, 5)} fill={tint(p.fill, 0.8)} outline={false} hatch={false} />
      <Doodle shape={sk.rect(102, 88, 52, 11, 5)} fill={tint(p.fill, 0.8)} outline={false} hatch={false} />
      {/* face */}
      {/* eyes as fat strokes so they survive every style (pencil has no solid fill) */}
      <Line shape={[sk.curve([[104, 122], [104, 134]]), sk.curve([[152, 122], [152, 134]])]} weight={p.weight * 2.3} />
      <Line shape={sk.arc(128, 142, 20, 25, 155)} weight={p.weight * 0.85} />
      <Doodle shape={sk.ellipse(86, 152, 11, 7)} fill={tint(p.fill, 0.45)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(170, 152, 11, 7)} fill={tint(p.fill, 0.45)} outline={false} hatch={false} />
      {/* wave motion ticks beside the raised hand */}
      <Line shape={[sk.arc(218, 80, 24, -165, -115), sk.arc(218, 80, 24, -65, -20)]} weight={p.weight * 0.6} />
    </Sticker>
  );
}
