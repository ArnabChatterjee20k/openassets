import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Box',
  description: 'A fast marker box drawn round twice, the Bauhaus square of the kit, for framing the best match in a screenshot or a key number on a slide.',
  tags: ['box', 'highlight', 'annotation', 'frame', 'doodle'],
};

export const schema = stickerSchema({ fill: '#1D4E9E', ink: '#1D4E9E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  vermilion: { ink: '#D9381E' },
  yellow: { ink: '#F2B90F', style: 'crayon' },
  pencil: { style: 'pencil', ink: '#111111' },
  'die-cut': { border: true, style: 'crayon' },
};

// A square traced ~1.8 times; each pass drifts so the lines don't sit on top of
// each other, and the end overshoots past the start like a hand flick.
function box(): Pt[] {
  const c: Pt[] = [[44, 62], [214, 50], [206, 206], [50, 200]];
  const out: Pt[] = [[60, 76]];
  for (let pass = 0; pass < 2; pass++) {
    const d = pass * 15;
    c.forEach(([x, y], i) => {
      if (pass === 1 && i > 2) return;
      out.push([x + (i === 1 || i === 2 ? -d : d), y + (i < 2 ? d : -d)]);
    });
  }
  out.push([186, 222]);
  return out;
}

export default function ScribbleBox(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble box">
      <Line shape={sk.poly(box(), { closed: false, sharp: true })} weight={p.weight * 1.3} />
    </Sticker>
  );
}
