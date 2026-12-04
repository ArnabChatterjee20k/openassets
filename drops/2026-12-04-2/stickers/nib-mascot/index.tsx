import type { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Nib the Pencil',
  description: "Nib, Napkin's original pencil mascot, mid-doodle and very pleased with its idea. For onboarding, empty states and social posts.",
  tags: ['mascot', 'pencil', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#B9AEFF', accent: '#FF7EB6', ink: '#3A1F4A' }).extend({
  wood: color('Wood').default('#FFE1BF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  classic: { fill: '#FFD45C', accent: '#FF8FA3', ink: '#5A3A12' },
  mint: { fill: '#9FEAE2', accent: '#8A7BFF', ink: '#1F4E4A' },
};

export default function NibMascot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Nib the pencil">
      {/* Nib leans into the stroke, slightly smaller so the tip stays inside the box. */}
      <g transform="rotate(-12 128 128) translate(128 120) scale(0.9) translate(-128 -128)">
        {/* body, eraser, ferrule, sharpened tip */}
        <Doodle shape={sk.rect(86, 70, 84, 112, 10)} />
        <Doodle shape={sk.rect(86, 28, 84, 34, 14)} fill={p.accent} />
        <Doodle shape={sk.rect(82, 56, 92, 20, 4)} fill="#D9D3E6" hatch={false} />
        <Doodle shape={sk.poly([[86, 180], [170, 180], [128, 232]])} fill={p.wood} hatch={false} />
        <Doodle shape={sk.poly([[114, 214], [142, 214], [128, 232]])} fill={p.ink} hatch={false} />
        {/* face */}
        <Doodle shape={sk.circle(110, 114, 5)} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
        <Doodle shape={sk.circle(146, 114, 5)} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
        <Doodle shape={sk.ellipse(100, 136, 9, 6)} fill={p.accent} outline={false} hatch={false} />
        <Doodle shape={sk.ellipse(156, 136, 9, 6)} fill={p.accent} outline={false} hatch={false} />
        <Line shape={sk.arc(128, 126, 13, 25, 155)} weight={p.weight * 0.75} />
        {/* a little arm, waving */}
        <Line shape={sk.curve([[86, 140], [64, 128], [56, 104]])} weight={p.weight * 0.85} />
      </g>
      {/* the line Nib just drew, starting at the tip */}
      <Line shape={sk.wave(150, 214, 76, 7, 2)} ink={p.accent} weight={p.weight * 1.1} />
      {/* idea spark */}
      <Doodle shape={sk.sparkle(206, 58, 22)} fill="#4FD1C5" />
    </Sticker>
  );
}
