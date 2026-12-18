import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Desk Mic',
  description: 'A chunky crayon desk microphone with sound waves, for the "just say it" section of the Sotto landing page.',
  tags: ['microphone', 'voice', 'speak', 'doodle'],
};

export const schema = stickerSchema({ fill: '#CBBFF4', accent: '#5E4AE3', ink: '#2E2266' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#A99AE8' },
  'die-cut': { border: true },
  blush: { fill: '#F9C3D5', accent: '#E0628F', ink: '#6E2245' },
  mint: { fill: '#A8EDE4', accent: '#1E9E92', ink: '#14514B' },
};

export default function DeskMic(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Desk microphone">
      {/* base and stem first, then the yoke, then the capsule on top */}
      <Doodle shape={sk.ellipse(128, 222, 56, 14)} fill={p.accent} />
      <Doodle shape={sk.rect(120, 168, 16, 52, 6)} fill={p.accent} />
      <Line shape={sk.arc(128, 116, 54, 10, 170)} weight={p.weight * 1.2} />
      <Doodle shape={sk.rect(92, 34, 72, 128, 36)} />
      {/* grille band and slots */}
      <Doodle shape={sk.rect(92, 100, 72, 16, 4)} fill={p.accent} />
      <Line shape={sk.curve([[110, 54], [110, 88]])} weight={p.weight * 0.7} />
      <Line shape={sk.curve([[128, 48], [128, 88]])} weight={p.weight * 0.7} />
      <Line shape={sk.curve([[146, 54], [146, 88]])} weight={p.weight * 0.7} />
      {/* sound waves */}
      <Line shape={sk.arc(128, 98, 86, -30, 20)} weight={p.weight * 0.9} />
      <Line shape={sk.arc(128, 98, 106, -24, 14)} weight={p.weight * 0.9} />
      <Line shape={sk.arc(128, 98, 86, 160, 210)} weight={p.weight * 0.9} />
    </Sticker>
  );
}
