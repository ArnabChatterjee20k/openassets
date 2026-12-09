import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Script Page',
  description: 'A dog-eared script page with scribbled lines and one red-marked cue, for "paste your script" moments.',
  tags: ['script', 'page', 'document', 'doodle', 'eyeline'],
};

export const schema = stickerSchema({ fill: '#F4EFE2', accent: '#E3000F', ink: '#2A2A28' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  frost: { fill: '#DCE8EE', accent: '#2F6F8F', ink: '#17242E' },
  butter: { fill: '#FFE9A8', accent: '#E3000F', ink: '#4A3A10' },
};

export default function ScriptPage(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Script page">
      {/* Page, tilted a touch, with a folded corner top-right. */}
      <Doodle shape={sk.poly([[52, 40], [170, 32], [210, 72], [214, 222], [60, 228]])} />
      <Doodle shape={sk.poly([[170, 32], [174, 70], [210, 72]])} fill={p.ink} hatch={false} />
      {/* Script lines, the third one highlighted as the current cue. */}
      <Line shape={[sk.curve([[80, 78], [150, 74]]), sk.curve([[80, 104], [186, 100]])]} weight={p.weight * 1.1} />
      <Doodle shape={sk.rect(68, 118, 130, 30, 12)} fill={p.accent} outline={false} />
      <Line shape={[sk.curve([[80, 133], [184, 130]])]} ink="#F5F2EA" weight={p.weight * 1.1} />
      <Line shape={[sk.curve([[80, 168], [188, 164]]), sk.curve([[80, 194], [146, 192]])]} weight={p.weight * 1.1} />
    </Sticker>
  );
}
