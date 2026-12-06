import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Flurry the Snowball',
  description: 'Sleighmail’s mascot: Flurry, a round, rosy-cheeked snowball in a coral bobble hat, waving hello from the North Pole.',
  tags: ['mascot', 'snowball', 'character', 'christmas', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFF4EE', accent: '#FF4F6D', ink: '#4A1A5C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  plum: { accent: '#7B2CBF', ink: '#2E0F4A' },
  gold: { fill: '#FFF1D6', accent: '#FFB627', ink: '#6B2A12' },
};

/** Shadow crescent hugging the lower-right of a circle: outer arc on the rim, inner arc offset up-left. */
function crescent(cx: number, cy: number, r: number): Pt[] {
  const outer = Array.from({ length: 13 }, (_, i): Pt => {
    const a = ((-20 + i * 10) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  const inner = Array.from({ length: 11 }, (_, i): Pt => {
    const a = ((100 - i * 11) * Math.PI) / 180;
    return [cx - 14 + Math.cos(a) * r * 0.98, cy - 12 + Math.sin(a) * r * 0.98];
  });
  return [...outer, ...inner];
}

export default function Flurry(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const shadow = tint(p.ink, 0.82);
  return (
    <Sticker p={p} label="Flurry the snowball">
      {/* twig arm, waving, behind the body */}
      <Line shape={[sk.curve([[186, 150], [208, 124], [220, 96]]), sk.curve([[210, 116], [230, 112]])]} ink={tint(p.ink, 0.2)} />
      {/* body + a soft shadow crescent for volume */}
      <Doodle shape={sk.circle(124, 150, 78)} hatch={false} />
      <Doodle shape={sk.curve(crescent(124, 150, 72), true)} fill={shadow} outline={false} hatch={false} />
      {/* bobble hat: cap, cuff, pompom */}
      <Doodle shape={sk.curve([[64, 104], [80, 56], [124, 38], [168, 56], [184, 104]], true)} fill={p.accent} />
      <Doodle shape={sk.rect(56, 94, 136, 26, 12)} fill={tint(p.accent, 0.55)} />
      <Doodle shape={sk.circle(126, 36, 15)} fill="#FFB627" />
      {/* face */}
      <Doodle shape={sk.circle(100, 148, 7)} fill={p.ink} />
      <Doodle shape={sk.circle(148, 148, 7)} fill={p.ink} />
      <Line shape={sk.arc(124, 160, 16, 30, 150)} weight={p.weight * 0.9} />
      <Doodle shape={sk.ellipse(80, 170, 12, 7)} fill={tint(p.accent, 0.4)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(168, 170, 12, 7)} fill={tint(p.accent, 0.4)} outline={false} hatch={false} />
      {/* a sparkle in the air */}
      <Doodle shape={sk.sparkle(34, 60, 13, 0.34)} fill="#FFB627" hatch={false} />
    </Sticker>
  );
}
