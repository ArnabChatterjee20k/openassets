import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Birthday Cupcake',
  description: 'A frosted cupcake with one lit candle and sprinkles, for team birthday shout-outs and anniversary posts.',
  tags: ['birthday', 'cupcake', 'celebration', 'doodle', 'anniversary'],
};

export const schema = stickerSchema({ fill: '#FFB3DA', accent: '#0078BF', ink: '#5C1A47' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  mint: { fill: '#A8E6DA', accent: '#FF6F91', ink: '#1E4B45' },
  lemon: { fill: '#FFF07A', accent: '#FF48B0', ink: '#5A4200' },
};

export default function BirthdayCupcake(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Birthday cupcake">
      {/* Wrapper (tapered cup) */}
      <Doodle shape={sk.poly([[62, 140], [194, 140], [176, 224], [80, 224]])} fill={p.accent} />
      <Line shape={sk.poly([[104, 146], [110, 220]], { closed: false })} weight={p.weight * 0.6} ink={tint(p.accent, -0.45)} />
      <Line shape={sk.poly([[128, 146], [128, 220]], { closed: false })} weight={p.weight * 0.6} ink={tint(p.accent, -0.45)} />
      <Line shape={sk.poly([[152, 146], [146, 220]], { closed: false })} weight={p.weight * 0.6} ink={tint(p.accent, -0.45)} />
      {/* Frosting swirl */}
      <Doodle shape={sk.cloud(128, 124, 168, 76, 6)} />
      <Doodle shape={sk.cloud(128, 94, 110, 54, 5)} fill={tint(p.fill, 0.3)} />
      {/* Candle + flame */}
      <Doodle shape={sk.rect(118, 48, 20, 36, 4)} fill="#FBF6EC" />
      <Doodle shape={sk.drop(128, 30, 20)} fill="#FFE800" />
      {/* Sprinkles */}
      <Line shape={sk.poly([[86, 120], [96, 114]], { closed: false })} ink={p.accent} />
      <Line shape={sk.poly([[150, 108], [160, 116]], { closed: false })} ink="#FFE800" weight={p.weight * 1.1} />
      <Line shape={sk.poly([[170, 132], [180, 126]], { closed: false })} ink={p.accent} />
      <Line shape={sk.poly([[106, 98], [112, 88]], { closed: false })} ink="#FFE800" weight={p.weight * 1.1} />
    </Sticker>
  );
}
