import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Vinyl Record',
  description: 'A crayon vinyl record with groove rings and a terracotta label, for "your year on record" headers and share cards.',
  tags: ['music', 'vinyl', 'record', 'replay', 'doodle'],
};

// fill = the record's warm black-brown; accent = the label.
export const schema = stickerSchema({ fill: '#4A2A1E', accent: '#C8553D', ink: '#2A140C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sage: { fill: '#3E5646', accent: '#F2A541', ink: '#1E2C23' },
  riso: { fill: '#1F2A6B', accent: '#FF48B0', ink: '#111842' },
};

export default function VinylRecord(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const groove = tint(p.fill, 0.38);
  return (
    <Sticker p={p} label="Vinyl record">
      <Doodle shape={sk.circle(128, 128, 98)} />
      {/* groove rings: broken arcs, like light catching the grooves */}
      <Line shape={[sk.arc(128, 128, 80, 200, 330), sk.arc(128, 128, 80, 20, 140)]} ink={groove} weight={p.weight * 0.7} />
      <Line shape={[sk.arc(128, 128, 62, 215, 320), sk.arc(128, 128, 62, 35, 125)]} ink={groove} weight={p.weight * 0.65} />
      <Doodle shape={sk.circle(128, 128, 38)} fill={p.accent} />
      <Doodle shape={sk.circle(128, 128, 7)} fill={tint(p.accent, 0.75)} hatch={false} />
      {/* a glint across the top-left */}
      <Line shape={sk.arc(128, 128, 90, 205, 240)} ink={tint(p.fill, 0.75)} weight={p.weight * 0.9} />
    </Sticker>
  );
}
