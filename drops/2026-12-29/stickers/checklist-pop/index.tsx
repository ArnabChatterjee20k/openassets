import { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Checklist Pop',
  description: 'A crayon ice pop with three tasks pressed into it, two ticked and a bite gone. For feature sections, empty states and launch posts.',
  tags: ['checklist', 'to-do', 'ice pop', 'tasks', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF6B80', accent: '#FFC247', ink: '#6E1238' }).extend({
  stick: color('Stick').default('#F0C692'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E0637A', stick: '#B98A55', ink: '#4A2036' },
  'die-cut': { border: true },
  blackcurrant: { fill: '#B07BE0', accent: '#FFE07A', ink: '#3B1466' },
  lime: { fill: '#A9CF5C', accent: '#FFF2B8', ink: '#2F4A17' },
};

/** Round-shouldered pop with a three-tooth bite out of its right shoulder. */
function pop(): Pt[] {
  const out: Pt[] = [[70, 160], [66, 140], [66, 112], [66, 88]];
  for (let a = 190; a <= 280; a += 15) out.push([128 + Math.cos((a * Math.PI) / 180) * 62, 90 + Math.sin((a * Math.PI) / 180) * 62]);
  out.push([143, 30], [134, 38], [133, 52], [144, 60], [155, 55], [150, 66], [154, 79], [167, 83], [176, 76], [174, 88], [181, 97], [191, 95]);
  out.push([191, 116], [191, 142], [187, 162], [170, 171], [148, 172], [108, 172], [84, 171]);
  return out;
}

export default function ChecklistPop(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Checklist ice pop">
      <Doodle shape={sk.rect(113, 160, 30, 70, 14)} fill={p.stick} />
      <Doodle shape={sk.curve(pop(), true)} />
      {/* A lick of light on the left shoulder. */}
      <Line shape={sk.arc(128, 92, 47, 196, 244)} ink={tint(p.fill, 0.62)} weight={p.weight * 1.3} />
      {/* A drip off the bottom edge. */}
      <Doodle shape={sk.drop(82, 194, 13)} />
      {/* Two fat ticks and one empty ring: no boxes, so it still reads at 96 px. */}
      <Line shape={[78, 111].map((y) => sk.poly([[82, y], [92, y + 11], [111, y - 13]], { closed: false }))} ink={p.accent} weight={p.weight * 1.7} />
      <Doodle shape={sk.circle(96, 145, 11)} fill={tint(p.fill, 0.8)} hatch={false} weight={p.weight * 0.8} />
      <Line shape={[sk.curve([[124, 80], [132, 79], [140, 80]]), sk.curve([[124, 112], [146, 111], [172, 112]]), sk.curve([[124, 145], [140, 144], [164, 145]])]} weight={p.weight * 1.25} />
    </Sticker>
  );
}
