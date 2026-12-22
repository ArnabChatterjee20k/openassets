import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Stage Mic',
  description: 'A chunky tilted handheld microphone with a rose band and sound waves, for speaker lineups and "you’re on air" moments.',
  tags: ['microphone', 'speaker', 'webinar', 'live', 'doodle'],
};

export const schema = stickerSchema({ fill: '#CFC4F2', accent: '#F49CBB', ink: '#2E2163' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  gala: { fill: '#E8D9B5', accent: '#C9A45C', ink: '#3A2E14' },
  teal: { fill: '#A8E8E1', accent: '#5E4AE3', ink: '#14504A' },
};

// The mic leans 35° to the left; everything is drawn upright around (128,128) and rotated.
const A = (35 * Math.PI) / 180;
const R = ([x, y]: Pt): Pt => {
  const dx = x - 128;
  const dy = y - 128;
  return [116 + dx * Math.cos(A) - dy * Math.sin(A), 146 + dx * Math.sin(A) + dy * Math.cos(A)];
};

export default function StageMic(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const grille = tint(p.fill, -0.22);
  const HEAD: Pt = [128, 56];
  const [hx, hy] = R(HEAD);
  return (
    <Sticker p={p} label="Stage microphone">
      {/* Tapered handle, then the ball head, then the band over the joint */}
      <Doodle shape={sk.poly([R([108, 112]), R([148, 112]), R([138, 222]), R([118, 222])])} fill={tint(p.ink, 0.45)} />
      <Doodle shape={sk.circle(hx, hy, 50)} />
      {/* Grille mesh across the ball */}
      <Line
        shape={[
          sk.curve([R([90, 36]), R([128, 30]), R([166, 36])]),
          sk.curve([R([80, 60]), R([128, 54]), R([176, 60])]),
          sk.curve([R([88, 84]), R([128, 78]), R([168, 84])]),
          sk.curve([R([108, 10]), R([102, 56]), R([108, 100])]),
          sk.curve([R([148, 10]), R([154, 56]), R([148, 100])]),
        ]}
        ink={grille}
        weight={p.weight * 0.65}
      />
      <Doodle shape={sk.curve([R([94, 92]), R([162, 92]), R([156, 126]), R([100, 126])], true)} fill={p.accent} />
      {/* Sound waves off the top-right */}
      <Line shape={[sk.arc(hx, hy, 66, -62, -12), sk.arc(hx, hy, 86, -55, -18)]} weight={p.weight * 0.9} />
      {/* Highlight on the ball */}
      <Doodle shape={sk.ellipse(...R([106, 32]), 7, 13, 35)} fill={tint(p.fill, 0.7)} outline={false} hatch={false} />
    </Sticker>
  );
}
