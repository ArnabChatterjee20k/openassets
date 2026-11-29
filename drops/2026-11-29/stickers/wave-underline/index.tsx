import type { z } from 'zod';
import type { AssetMeta, } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Wave Underline',
  description: 'A hand-drawn sound-wave underline that swells in the middle and ends in a play dot, for underlining "read aloud" in a headline.',
  tags: ['fathom', 'underline', 'waveform', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7A59', accent: '#FF7A59', ink: '#14B892', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#0B4A5A' },
  coral: { ink: '#FF7A59', fill: '#0B4A5A', accent: '#0B4A5A' },
  deep: { ink: '#0B4A5A', style: 'crayon' },
  'die-cut': { border: true, style: 'crayon' },
};

/** A waveform: amplitude swells toward the middle, like a voice saying one word. */
function wavePts(): Pt[] {
  const out: Pt[] = [];
  const n = 64;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const env = Math.sin(Math.PI * t) ** 1.4;
    out.push([26 + t * 180, 128 + Math.sin(t * Math.PI * 11) * 46 * env]);
  }
  return out;
}

export default function WaveUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Wave underline">
      <Line shape={sk.curve(wavePts())} weight={p.weight * 1.25} />
      <Line shape={sk.curve([[24, 186], [80, 180], [140, 184], [200, 178]])} weight={p.weight * 0.9} />
      <Doodle shape={sk.circle(224, 128, 14)} fill={p.accent} ink={p.ink} />
    </Sticker>
  );
}
