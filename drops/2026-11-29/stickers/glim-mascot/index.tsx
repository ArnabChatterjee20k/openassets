import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Glim the Jelly',
  description: "Fathom's original mascot: a glowing little jellyfish in coral headphones, bobbing along to a narrated PDF.",
  tags: ['fathom', 'mascot', 'jellyfish', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7FF0D2', accent: '#FF7A59', ink: '#0B4A5A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lilac: { fill: '#D6CCEC', accent: '#2EF2C4', ink: '#3A2A6B' },
  coral: { fill: '#FFB199', accent: '#1B7FA6', ink: '#7A2E1C' },
};

const tentacle = (x: number, len: number, phase: number): Pt[] =>
  Array.from({ length: 7 }, (_, i): Pt => [x + Math.sin(i * 1.1 + phase) * 8, 150 + (i / 6) * len]);

export default function GlimMascot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Glim the jellyfish">
      {/* tentacles first, so the bell overlaps their tops */}
      <Line shape={sk.curve(tentacle(86, 64, 0))} weight={p.weight * 0.9} />
      <Line shape={sk.curve(tentacle(114, 80, 1.4))} weight={p.weight * 0.9} />
      <Line shape={sk.curve(tentacle(142, 74, 2.6))} weight={p.weight * 0.9} />
      <Line shape={sk.curve(tentacle(170, 58, 0.8))} weight={p.weight * 0.9} />
      {/* the bell: a dome with a scalloped hem */}
      <Doodle
        shape={sk.curve(
          [[56, 152], [52, 112], [70, 72], [104, 52], [128, 48], [152, 52], [186, 72], [204, 112], [200, 152], [184, 160], [170, 150], [156, 162], [142, 152], [128, 164], [114, 152], [100, 162], [86, 150], [72, 160]],
          true,
        )}
      />
      {/* headphones */}
      <Line shape={sk.arc(128, 132, 96, 199, 341)} weight={p.weight * 1.3} />
      <Doodle shape={sk.rect(34, 92, 30, 50, 12)} fill={p.accent} />
      <Doodle shape={sk.rect(192, 92, 30, 50, 12)} fill={p.accent} />
      {/* face */}
      <Doodle shape={sk.ellipse(92, 124, 10, 6)} fill="#FF9DB0" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(164, 124, 10, 6)} fill="#FF9DB0" outline={false} hatch={false} />
      <Doodle shape={sk.circle(108, 108, 6)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.circle(148, 108, 6)} fill={p.ink} hatch={false} />
      <Line shape={sk.arc(128, 118, 12, 30, 150)} weight={p.weight * 0.75} />
      {/* a highlight on the bell */}
      <Doodle shape={sk.ellipse(150, 72, 14, 7, 20)} fill="#FFFFFF" outline={false} hatch={false} />
    </Sticker>
  );
}
