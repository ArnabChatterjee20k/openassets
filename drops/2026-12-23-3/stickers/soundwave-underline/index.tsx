import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Soundwave Underline',
  description: 'A fat crayon waveform sitting on a double scribble underline. Put it beneath a headline, an episode title or a quote.',
  tags: ['underline', 'waveform', 'sound', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D58BFF', accent: '#FF2E88', ink: '#4A0A6B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  stub: { fill: '#FFD600', accent: '#B026FF', ink: '#4A2A00' },
  acid: { fill: '#C6FF00', accent: '#FF00E5', ink: '#23330A' },
};

/** Half-heights of the wave's bars, quiet to loud and back. */
const BARS = [18, 42, 26, 66, 48, 30, 14];

export default function SoundwaveUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Soundwave underline">
      {BARS.map((h, i) => (
        <Doodle key={i} shape={sk.rect(32 + i * 28.4, 108 - h, 21, h * 2, 10)} fill={i === 3 ? p.accent : i % 2 ? p.fill : tint(p.fill, 0.35)} />
      ))}
      <Line shape={sk.curve([[34, 196], [90, 188], [150, 192], [224, 184]])} ink={p.accent} weight={p.weight * 1.7} />
      <Line shape={sk.curve([[70, 216], [120, 210], [196, 208]])} ink={p.accent} weight={p.weight * 1.3} />
    </Sticker>
  );
}
