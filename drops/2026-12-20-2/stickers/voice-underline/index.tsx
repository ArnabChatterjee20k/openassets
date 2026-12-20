import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Voice Underline',
  description: 'A wavy hand-drawn underline that swells like a voice waveform, for underlining "by voice" or a price in a headline.',
  tags: ['underline', 'annotation', 'waveform', 'mark', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E3000F', ink: '#E3000F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2E2E2B' },
  ink: { ink: '#1E1E1C' },
  blue: { ink: '#3D74D9' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function VoiceUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  // A wave whose amplitude swells in the middle, like speech.
  const n = 48;
  const pts: [number, number][] = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const amp = 8 + 30 * Math.sin(Math.PI * t) ** 1.5;
    return [24 + t * 208, 120 + Math.sin(t * Math.PI * 7) * amp];
  });
  return (
    <Sticker p={p} label="Voice underline">
      <Line shape={sk.curve(pts)} weight={p.weight * 1.8} />
      {/* a second, faster pass underneath like a real double stroke */}
      <Line shape={sk.curve([[40, 184], [110, 176], [176, 182], [222, 172]])} weight={p.weight * 1.4} />
    </Sticker>
  );
}
