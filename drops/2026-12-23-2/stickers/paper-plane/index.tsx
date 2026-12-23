import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Paper Plane',
  description: 'A folded paper plane looping off with a dashed trail, for "application sent" screens and "we will be in touch" emails.',
  tags: ['paper plane', 'sent', 'application', 'message', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFE9A8', accent: '#FF7A00', ink: '#6B4A00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  orange: { fill: '#FF9A3C', accent: '#FFF1C9', ink: '#6B2C00' },
  mint: { fill: '#BFEFCB', accent: '#2BB24C', ink: '#1F5A2B' },
};

// The trail: a loop behind the tail, cut into dashes.
const TRAIL: Pt[] = Array.from({ length: 49 }, (_, i): Pt => {
  const t = i / 48;
  const x = 104 - t * 80 + Math.sin(t * Math.PI * 2) * 22;
  const y = 172 + t * 50 - Math.sin(t * Math.PI * 2) * 4 - Math.cos(t * Math.PI * 2) * 18 + 18;
  return [x, y];
});
const DASHES = Array.from({ length: 6 }, (_, k) => sk.curve(TRAIL.slice(k * 8, k * 8 + 5)));

export default function PaperPlane(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Paper plane">
      <Line shape={DASHES} ink={p.accent} weight={p.weight * 0.9} />
      {/* keel (shaded underside), then the near wing on top */}
      <Doodle shape={sk.poly([[226, 34], [116, 146], [140, 208]])} fill={p.accent} />
      <Doodle shape={sk.poly([[226, 34], [34, 112], [116, 146]])} />
      <Doodle shape={sk.poly([[226, 34], [116, 146], [104, 170]])} fill={tint(p.fill, -0.18)} hatch={false} />
    </Sticker>
  );
}
