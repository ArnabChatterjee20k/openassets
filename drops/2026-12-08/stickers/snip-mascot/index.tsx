import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Snip the Scissors',
  description: "Kerf's original mascot: a cheerful pair of safety scissors with yellow handles and googly eyes, mid-snip, for empty states and onboarding.",
  tags: ['mascot', 'scissors', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#EAF2FF', accent: '#FFDD00', ink: '#173C86' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cherry: { accent: '#FF6B6B', ink: '#6E1220' },
  moss: { accent: '#B5E550', fill: '#F2F7E8', ink: '#24452C' },
};

export default function Snip(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const paper = tint(p.fill, 0.6);
  return (
    <Sticker p={p} label="Snip the scissors">
      {/* blades, opened in a V, drawn behind the pivot */}
      <Doodle shape={sk.poly([[114, 128], [190, 50], [224, 22], [206, 62], [150, 150]])} fill={p.fill} />
      <Doodle shape={sk.poly([[130, 128], [200, 110], [240, 108], [204, 130], [140, 162]])} fill={tint(p.fill, -0.12)} />
      {/* handle rings: yellow loops with paper holes */}
      <Doodle shape={sk.ellipse(78, 92, 44, 36, -30)} fill={p.accent} />
      <Doodle shape={sk.ellipse(80, 92, 22, 16, -30)} fill={paper} hatch={false} />
      <Doodle shape={sk.ellipse(94, 188, 44, 36, 20)} fill={p.accent} />
      <Doodle shape={sk.ellipse(94, 188, 22, 16, 20)} fill={paper} hatch={false} />
      {/* necks from handles to the pivot */}
      <Doodle shape={sk.poly([[104, 104], [120, 116], [130, 136], [112, 126]])} fill={p.accent} />
      <Doodle shape={sk.poly([[112, 160], [126, 146], [138, 150], [124, 170]])} fill={p.accent} />
      {/* pivot face */}
      <Doodle shape={sk.circle(134, 140, 36)} fill={p.fill} />
      <Doodle shape={sk.circle(120, 132, 11)} fill="#FFFFFF" hatch={false} />
      <Doodle shape={sk.circle(150, 130, 11)} fill="#FFFFFF" hatch={false} />
      <Line shape={[sk.curve([[123, 133], [123, 136]]), sk.curve([[153, 131], [153, 134]])]} weight={p.weight * 1.7} />
      <Line shape={sk.arc(136, 146, 13, 30, 150)} weight={p.weight * 0.8} />
      <Doodle shape={sk.ellipse(112, 152, 7, 4)} fill={tint(p.accent, 0.2)} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(160, 150, 7, 4)} fill={tint(p.accent, 0.2)} outline={false} hatch={false} />
      {/* snip! motion ticks near the blade tips */}
      <Line shape={[sk.curve([[214, 76], [230, 70]]), sk.curve([[218, 88], [236, 88]])]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
