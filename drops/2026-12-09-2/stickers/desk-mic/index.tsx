import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Desk Mic',
  description: 'A chunky crayon desk microphone with sound waves, for voice-paced scrolling and "start talking" prompts.',
  tags: ['microphone', 'voice', 'podcast', 'doodle', 'eyeline'],
};

export const schema = stickerSchema({ fill: '#E8E4DA', accent: '#E3000F', ink: '#2A2A28' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  red: { fill: '#F2554F', accent: '#2A2A28', ink: '#5A0A0E' },
  frost: { fill: '#BFD6E2', accent: '#2F6F8F', ink: '#17242E' },
};

export default function DeskMic(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Desk microphone">
      {/* Stand and base first, then the capsule on top. */}
      <Line shape={sk.curve([[128, 164], [128, 208]])} weight={p.weight * 1.4} />
      <Doodle shape={sk.ellipse(128, 214, 46, 12)} fill={p.ink} hatch={false} />
      <Line shape={sk.arc(128, 116, 54, 20, 160)} weight={p.weight * 1.1} />
      <Doodle shape={sk.rect(96, 36, 64, 122, 32)} />
      {/* Grille stripes and the red live band. */}
      <Line shape={[sk.curve([[108, 66], [148, 66]]), sk.curve([[106, 84], [150, 84]]), sk.curve([[106, 102], [150, 102]])]} weight={p.weight * 0.6} />
      <Doodle shape={sk.rect(98, 116, 60, 16, 6)} fill={p.accent} outline={false} hatch={false} />
      {/* Sound waves either side. */}
      <Line shape={[sk.arc(128, 96, 92, -32, 32), sk.arc(128, 96, 92, 148, 212)]} ink={p.accent} weight={p.weight * 1.2} />
    </Sticker>
  );
}
