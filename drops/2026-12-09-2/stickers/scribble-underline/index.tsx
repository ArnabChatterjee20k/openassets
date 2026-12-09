import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Cue Underline',
  description: 'A double hand-drawn underline with a tick, like a presenter marking the line to stress in their script.',
  tags: ['underline', 'emphasis', 'annotation', 'doodle', 'eyeline'],
};

export const schema = stickerSchema({ fill: '#E3000F', ink: '#E3000F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2A2A28' },
  ink: { ink: '#1A1A1A' },
  frost: { ink: '#2F6F8F' },
  'die-cut': { border: true, style: 'crayon' },
};

// A long, slightly rising swash, then a shorter return stroke under it.
const first: Pt[] = [[24, 150], [70, 140], [120, 134], [170, 128], [226, 116]];
const second: Pt[] = [[216, 136], [176, 152], [128, 160], [80, 166], [40, 176]];

export default function CueUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Underline">
      <Line shape={sk.curve(first)} weight={p.weight * 1.8} />
      <Line shape={sk.curve(second)} weight={p.weight * 1.4} />
      {/* Three emphasis ticks fanning out above the line. */}
      <Line shape={[sk.curve([[86, 108], [70, 72]]), sk.curve([[126, 102], [128, 56]]), sk.curve([[166, 98], [186, 62]])]} weight={p.weight * 1.3} />
    </Sticker>
  );
}
