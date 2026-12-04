import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Rivet the Foreman',
  description: "Millrun's original mascot: a round tangerine robot foreman in a lemon hard hat, waving a wrench. For onboarding, empty states and 'your line is ready' moments.",
  tags: ['mascot', 'robot', 'character', 'agent', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF9A3D', accent: '#FFD23F', ink: '#6B2E00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  lime: { fill: '#6FD26A', accent: '#FF9A3D', ink: '#1C4A22' },
  grapefruit: { fill: '#FF8FB1', accent: '#FFE9A8', ink: '#7A1238' },
};

/** Hard hat: a dome over a brim. */
const dome: Pt[] = Array.from({ length: 15 }, (_, i): Pt => {
  const a = Math.PI + (i / 14) * Math.PI;
  return [124 + Math.cos(a) * 62, 84 + Math.sin(a) * 50];
});

export default function Rivet(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Rivet the foreman">
      {/* wrench arm (behind the body) */}
      <Line shape={sk.curve([[180, 152], [200, 128], [206, 104]])} weight={p.weight * 1.6} />
      {/* open-ended wrench: a ring with a notch bitten out of the top */}
      <Doodle shape={sk.rect(201, 64, 12, 52, 6)} fill="#C9CED6" hatch={false} />
      <Doodle shape={sk.curve([[192, 62], [190, 46], [200, 34], [204, 50], [214, 50], [216, 34], [226, 44], [224, 62], [208, 72]], true)} fill="#C9CED6" hatch={false} />
      {/* body */}
      <Doodle shape={sk.rect(54, 82, 140, 132, 52)} />
      {/* hat */}
      <Doodle shape={sk.curve([...dome, [190, 84], [196, 94], [52, 94], [58, 84]], true)} fill={p.accent} />
      <Line shape={sk.curve([[124, 36], [124, 84]])} weight={p.weight * 0.6} />
      {/* face plate */}
      <Doodle shape={sk.rect(76, 112, 96, 60, 26)} fill="#FFF8E1" hatch={false} />
      <Doodle shape={sk.circle(104, 138, 7)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(144, 138, 7)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={sk.arc(124, 148, 12, 25, 155)} weight={p.weight * 0.7} />
      <Doodle shape={sk.ellipse(90, 156, 8, 5)} fill="#FF7FA6" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(158, 156, 8, 5)} fill="#FF7FA6" outline={false} hatch={false} />
      {/* feet + chest rivets */}
      <Doodle shape={sk.rect(78, 208, 34, 18, 8)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.rect(138, 208, 34, 18, 8)} fill={p.ink} hatch={false} />
      <Doodle shape={sk.circle(70, 190, 5)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(178, 190, 5)} fill={p.ink} outline={false} hatch={false} />
    </Sticker>
  );
}
