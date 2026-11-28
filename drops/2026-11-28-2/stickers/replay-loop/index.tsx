import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Replay Loop',
  description: 'A hand-drawn circular rewind arrow for "replay this run" callouts on the Coldrun landing page and decks.',
  tags: ['arrow', 'replay', 'loop', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#2F6F8F', ink: '#2F6F8F', accent: '#E4572E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#17242E' },
  'bug-orange': { ink: '#E4572E' },
  'die-cut': { border: true, style: 'crayon' },
};

// A rewind loop: most of a circle running counter-clockwise, ending in a head.
function loop(): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= 22; i++) {
    const a = ((-40 - (i / 22) * 285) * Math.PI) / 180;
    const r = 82 + Math.sin(i * 0.9) * 2;
    out.push([128 + Math.cos(a) * r, 132 + Math.sin(a) * r]);
  }
  return out;
}

export default function ReplayLoop(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Replay loop arrow">
      <Line shape={sk.arrow(loop(), 30)} weight={p.weight * 1.35} />
      {/* Clock hands inside, being wound back */}
      <Line shape={[sk.curve([[128, 132], [128, 86]]), sk.curve([[128, 132], [162, 154]])]} weight={p.weight * 1.5} ink={p.accent} />
      <Doodle shape={sk.circle(128, 132, 9)} fill={p.accent} outline={false} hatch={false} />
    </Sticker>
  );
}
