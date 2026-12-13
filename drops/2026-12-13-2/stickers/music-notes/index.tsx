import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Music Notes',
  description: 'Two beamed crayon eighth notes with a little sparkle, for "now playing" moments and top-song callouts.',
  tags: ['music', 'notes', 'song', 'melody', 'doodle'],
};

export const schema = stickerSchema({ fill: '#5E7E67', accent: '#F2A541', ink: '#24372B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  terracotta: { fill: '#C8553D', accent: '#F2A541', ink: '#4E1D12' },
  plum: { fill: '#8C4A7A', accent: '#F2C14E', ink: '#3A1733' },
};

export default function MusicNotes(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Music notes">
      {/* beam first so the stems tuck under the heads */}
      <Doodle shape={sk.poly([[92, 50], [204, 30], [204, 60], [92, 80]])} />
      <Doodle shape={sk.ellipse(72, 184, 30, 22, -22)} />
      <Doodle shape={sk.ellipse(184, 164, 30, 22, -22)} />
      {/* stems run from inside the beam down to each head's right shoulder */}
      <Line shape={[sk.poly([[98, 62], [99, 120], [98, 178]], { closed: false, sharp: false }), sk.poly([[210, 42], [211, 100], [210, 158]], { closed: false, sharp: false })]} weight={p.weight * 1.5} />
      <Doodle shape={sk.sparkle(52, 78, 20)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
