import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Jingle Bell',
  description: 'A round gold sleigh bell with a coral bow and jingle lines: the "your video is ready" ping, drawn by hand.',
  tags: ['bell', 'jingle', 'notification', 'christmas', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFB627', accent: '#FF4F6D', ink: '#6B2A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  silver: { fill: '#D9DDE6', accent: '#7B2CBF', ink: '#2E2F4A' },
  plum: { fill: '#B98AF0', accent: '#FFB627', ink: '#3A1458' },
};

export default function JingleBell(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Jingle bell">
      {/* clapper peeking out under the lip */}
      <Doodle shape={sk.circle(128, 206, 15)} fill={tint(p.fill, -0.25)} />
      {/* classic flared bell */}
      <Doodle
        shape={sk.curve([[128, 70], [156, 76], [170, 102], [174, 140], [184, 168], [204, 186], [198, 196], [128, 198], [58, 196], [52, 186], [72, 168], [82, 140], [86, 102], [100, 76]], true)}
      />
      {/* lip band */}
      <Doodle shape={sk.rect(50, 180, 156, 20, 10)} fill={tint(p.fill, -0.12)} />
      <Doodle shape={sk.ellipse(104, 120, 9, 22, 8)} fill={tint(p.fill, 0.7)} outline={false} hatch={false} />
      {/* bow */}
      <Doodle shape={sk.curve([[124, 80], [90, 50], [66, 60], [80, 88], [124, 80]], true)} fill={p.accent} />
      <Doodle shape={sk.curve([[132, 80], [166, 50], [190, 60], [176, 88], [132, 80]], true)} fill={p.accent} />
      <Doodle shape={sk.circle(128, 80, 11)} fill={tint(p.accent, -0.15)} />
      {/* jingle lines */}
      <Line shape={[sk.arc(128, 140, 84, 200, 230), sk.arc(128, 140, 84, -50, -20)]} weight={p.weight * 0.9} />
      <Line shape={[sk.arc(128, 140, 104, 196, 218), sk.arc(128, 140, 104, -38, -16)]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
