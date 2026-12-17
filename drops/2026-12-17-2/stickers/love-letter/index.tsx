import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Love Letter',
  description: 'A crayon envelope with a letter peeking out and a heart wax seal, for welcome emails, "reader love" sections and subscribe forms.',
  tags: ['envelope', 'letter', 'newsletter', 'heart', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE9D6', accent: '#E5487A', ink: '#6B3A4E' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#F6CDB8' },
  'die-cut': { border: true },
  coral: { fill: '#FFB08A', accent: '#45293F', ink: '#6A2A1C' },
  airmail: { fill: '#DCE9F5', accent: '#E5487A', ink: '#28456B' },
};

export default function LoveLetter(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const paper = tint(p.fill, 0.55);
  return (
    <Sticker p={p} label="Love letter">
      {/* the letter peeking out behind the envelope */}
      <Doodle shape={sk.poly([[62, 116], [70, 46], [192, 58], [186, 126]])} fill={paper} hatch={false} />
      <Line shape={[sk.curve([[86, 70], [150, 76]]), sk.curve([[84, 88], [172, 96]]), sk.curve([[82, 104], [140, 108]])]} weight={p.weight * 0.6} />
      {/* envelope body + flap */}
      <Doodle shape={sk.rect(30, 98, 196, 124, 12)} />
      <Line shape={sk.poly([[34, 104], [128, 170], [222, 104]], { closed: false })} weight={p.weight * 0.9} />
      <Line shape={[sk.curve([[36, 216], [102, 160]]), sk.curve([[220, 216], [154, 160]])]} weight={p.weight * 0.6} />
      {/* heart seal on the flap point */}
      <Doodle shape={sk.circle(128, 170, 30)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.heart(128, 168, 17)} fill={tint(p.accent, -0.3)} outline={false} hatch={false} />
    </Sticker>
  );
}
