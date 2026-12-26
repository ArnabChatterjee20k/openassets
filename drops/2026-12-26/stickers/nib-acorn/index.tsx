import type { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Nib the Acorn',
  description: 'Nib, an original acorn volunteer waving hello with a heart on their chest, for welcome emails and thank-you cards.',
  tags: ['mascot', 'acorn', 'volunteer', 'wave', 'thank you', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F0B469', accent: '#4E8A5B', ink: '#4A2A1C' }).extend({
  heart: color('Heart').default('#FF6B4A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  dusk: { fill: '#FFD27F', accent: '#E5487A', ink: '#4A1838', heart: '#FF8E5E' },
  riso: { fill: '#FFE800', accent: '#0078BF', ink: '#1F2A6B', heart: '#FF48B0' },
};

export default function NibAcorn(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Acorn waving">
      {/* Arms and legs first, so the body covers their roots. */}
      <Line shape={[sk.curve([[180, 150], [204, 138], [214, 108]]), sk.curve([[72, 156], [52, 172], [48, 190]])]} weight={p.weight * 1.4} />
      <Line shape={[sk.curve([[108, 206], [106, 228], [92, 230]]), sk.curve([[146, 206], [148, 228], [162, 230]])]} weight={p.weight * 1.4} />
      <Doodle shape={sk.curve([[62, 104], [64, 146], [82, 186], [110, 208], [127, 217], [144, 208], [172, 186], [190, 146], [192, 104], [127, 92]], true)} />
      <Doodle shape={sk.curve([[46, 104], [52, 74], [82, 50], [127, 42], [172, 50], [202, 74], [208, 104], [190, 116], [127, 112], [64, 116]], true)} fill={p.accent} />
      {/* Cap texture: a woven cross-hatch following the dome. */}
      <Line shape={[sk.curve([[74, 58], [92, 82], [100, 110]]), sk.curve([[112, 46], [130, 76], [136, 110]]), sk.curve([[150, 48], [166, 76], [174, 108]])]} weight={p.weight * 0.6} />
      <Line shape={[sk.curve([[182, 58], [164, 82], [156, 110]]), sk.curve([[144, 46], [124, 76], [118, 110]]), sk.curve([[106, 48], [88, 76], [80, 108]])]} weight={p.weight * 0.6} />
      <Line shape={sk.curve([[127, 42], [130, 30], [140, 22]])} weight={p.weight * 1.6} />
      <Doodle shape={sk.circle(102, 138, 6.5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(152, 138, 6.5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(86, 152, 10, 6)} fill={tint(p.heart, 0.35)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(168, 152, 10, 6)} fill={tint(p.heart, 0.35)} outline={false} hatch={false} />
      <Line shape={sk.arc(127, 144, 13, 20, 160)} weight={p.weight * 0.85} />
      <Doodle shape={sk.heart(127, 184, 15)} fill={p.heart} weight={p.weight * 0.6} />
      <Line shape={[sk.curve([[228, 108], [238, 98], [240, 86]]), sk.curve([[212, 92], [218, 82], [218, 70]])]} weight={p.weight} />
    </Sticker>
  );
}
