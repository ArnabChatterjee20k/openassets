import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Signed Page',
  description: 'A tilted crayon document with text lines, a loopy signature and a rosette seal with ribbons, for "signed & sealed" callouts.',
  tags: ['document', 'signature', 'seal', 'doodle'],
};

export const schema = stickerSchema({ fill: '#EAF4EF', accent: '#D4FF3A', ink: '#16302F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#CFE3DC' },
  'die-cut': { border: true },
  teal: { fill: '#BFE6E1', accent: '#FF5A36', ink: '#123A38' },
  gold: { fill: '#F3EDE2', accent: '#C9A45C', ink: '#3A2C14' },
};

export default function SignedPage(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const soft = tint(p.ink, 0.45);
  return (
    <Sticker p={p} label="Signed document">
      {/* The page, tilted a few degrees. */}
      <Doodle shape={sk.poly([[54, 40], [184, 30], [198, 208], [68, 218]])} hatch={false} />
      {/* Text lines follow the page tilt. */}
      <Line shape={sk.poly([[76, 66], [160, 60]], { closed: false })} weight={p.weight * 0.9} />
      <Line
        shape={[sk.poly([[78, 90], [172, 83]], { closed: false }), sk.poly([[80, 110], [150, 105]], { closed: false })]}
        ink={soft}
        weight={p.weight * 0.6}
      />
      {/* Ribbon tails behind the seal, then the rosette. */}
      <Doodle shape={sk.poly([[156, 196], [146, 238], [160, 230], [170, 242], [176, 200]])} fill={p.accent} />
      <Doodle shape={sk.poly([[186, 200], [196, 240], [204, 228], [218, 234], [204, 194]])} fill={p.accent} />
      <Doodle shape={sk.burst(180, 182, 36, 29, 14)} fill={p.accent} />
      <Line shape={sk.circle(180, 182, 16)} weight={p.weight * 0.6} />
      {/* Signature: a confident loop, then the underline. */}
      <Line
        shape={sk.curve([[74, 162], [84, 132], [96, 122], [98, 138], [86, 164], [80, 170], [96, 154], [110, 140], [114, 152], [108, 160], [122, 150], [130, 140], [132, 156], [144, 146], [150, 136], [154, 152], [166, 148]])}
        weight={p.weight * 1.0}
      />
      <Line shape={sk.poly([[74, 172], [140, 167]], { closed: false })} ink={soft} weight={p.weight * 0.55} />
    </Sticker>
  );
}
