import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Studio Mic',
  description: 'A chunky desk microphone picking up sound on both sides. For show notes, guest posts and "we are recording" slides.',
  tags: ['microphone', 'podcast', 'recording', 'studio', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D9A0FF', accent: '#FF5FA2', ink: '#3A0A5C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  stub: { fill: '#FFD93B', accent: '#B026FF', ink: '#4A2A00' },
  acid: { fill: '#D6FF4A', accent: '#FF00E5', ink: '#23330A' },
};

export default function StudioMic(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Studio microphone">
      {/* stand and foot */}
      <Doodle shape={sk.rect(120, 168, 16, 42, 4)} fill={p.accent} />
      <Doodle shape={sk.rect(82, 202, 92, 24, 12)} fill={p.accent} />
      {/* yoke */}
      <Line shape={sk.curve([[72, 108], [74, 140], [96, 168], [128, 176], [160, 168], [182, 140], [184, 108]])} weight={p.weight * 1.8} />
      {/* capsule */}
      <Doodle shape={sk.rect(90, 30, 76, 122, 38)} />
      <Doodle shape={sk.rect(88, 92, 80, 20, 8)} fill={p.accent} />
      <Line shape={[sk.curve([[108, 54], [128, 50], [148, 54]]), sk.curve([[104, 72], [128, 68], [152, 72]])]} weight={p.weight * 0.9} />
      <Doodle shape={sk.ellipse(108, 128, 6, 12)} fill={tint(p.fill, 0.6)} outline={false} hatch={false} />
      {/* sound on both sides */}
      <Line shape={[sk.arc(128, 78, 74, 158, 202), sk.arc(128, 78, 96, 162, 198)]} ink={p.accent} />
      <Line shape={[sk.arc(128, 78, 74, -22, 22), sk.arc(128, 78, 96, -18, 18)]} ink={p.accent} />
    </Sticker>
  );
}
