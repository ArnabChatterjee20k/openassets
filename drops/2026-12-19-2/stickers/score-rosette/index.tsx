import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Score Rosette',
  description: 'A prize rosette with ribbon tails and a star, for "top-scoring ad" callouts and winning variants.',
  tags: ['award', 'score', 'winner', 'badge', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF4F6D', accent: '#FFB627', ink: '#5C1230' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  grape: { fill: '#9D5CE0', accent: '#FFD3C2', ink: '#2E0D52' },
  gold: { fill: '#FFB627', accent: '#FFEDE1', ink: '#6B3A00' },
};

export default function ScoreRosette(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Score rosette">
      {/* ribbon tails behind the medal, notched ends */}
      <Doodle shape={sk.poly([[96, 140], [130, 150], [106, 226], [92, 208], [70, 216]])} fill={p.accent} />
      <Doodle shape={sk.poly([[126, 150], [160, 140], [186, 216], [164, 208], [150, 226]])} fill={p.accent} />
      <Doodle shape={sk.burst(128, 106, 80, 66, 14)} />
      <Doodle shape={sk.circle(128, 106, 48)} fill={p.accent} />
      <Doodle shape={sk.star(128, 108, 30, 13)} fill={p.fill} hatch={false} />
      <Line shape={sk.arc(128, 106, 58, 200, 250)} weight={p.weight * 0.6} />
    </Sticker>
  );
}
