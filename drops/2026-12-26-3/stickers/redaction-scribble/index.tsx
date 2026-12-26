import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Redaction Scribble',
  description: 'A key on a note, half scribbled out in thick crayon. Lay it over a secret, a name or an old price.',
  tags: ['redacted', 'scribble', 'secret', 'cross out', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE8E0', accent: '#E3173E', ink: '#3F1019' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.3 },
  pencil: { style: 'pencil', accent: '#7A2233' },
  'die-cut': { border: true },
  censor: { accent: '#1C1C20', fill: '#F3EDE2', ink: '#1C1C20' },
  teal: { accent: '#1F8A80', fill: '#E3F3EE', ink: '#12383A' },
};

// A tight zigzag, slightly slanted, like someone leaning on the crayon.
const SCRIBBLE: Pt[] = Array.from({ length: 13 }, (_, i): Pt => [98 + i * 8.4 + (i % 2 ? 12 : 0), i % 2 ? 76 + (i % 3) * 7 : 158 - (i % 3) * 7]);

export default function RedactionScribble(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="A secret scribbled out">
      <Doodle shape={sk.poly([[32, 60], [220, 46], [226, 174], [28, 186]])} hatch={false} />
      {/* The part that is still readable: the bow of a key. */}
      <Doodle shape={sk.circle(65, 120, 19)} hatch={false} weight={p.weight * 1.7} />
      <Line shape={sk.poly([[86, 119], [124, 116]], { closed: false })} weight={p.weight * 1.7} />
      <Line shape={{ pts: SCRIBBLE, closed: false, sharp: true }} ink={p.accent} weight={p.weight * 2.5} />
      <Line shape={sk.curve([[56, 214], [110, 206], [168, 208], [204, 202]])} ink={p.accent} weight={p.weight * 1.3} />
    </Sticker>
  );
}
