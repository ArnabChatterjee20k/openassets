import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Copy the Copier',
  description: "Tonerpost's mascot: Copy, a cheerful little office copier sticking out a fresh page like a tongue, with a glowing scan-light grin.",
  tags: ['mascot', 'copier', 'printer', 'character', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFB38F', accent: '#FFE9D6', ink: '#5B2B45' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  rose: { fill: '#F48FB0', accent: '#FFF1E6', ink: '#6A1F3C' },
  frost: { fill: '#A7C4D4', accent: '#FFFFFF', ink: '#17242E' },
};

export default function CopyMascot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Copy the copier">
      {/* Little feet */}
      <Doodle shape={sk.rect(64, 190, 34, 32, 10)} fill={tint(p.fill, -0.35)} />
      <Doodle shape={sk.rect(158, 190, 34, 32, 10)} fill={tint(p.fill, -0.35)} />
      {/* Body */}
      <Doodle shape={sk.rect(46, 92, 164, 108, 22)} />
      {/* Lid, propped open at the back like a raised eyebrow */}
      <Doodle shape={sk.poly([[38, 92], [212, 66], [220, 86], [44, 112]])} fill={tint(p.fill, -0.18)} />
      {/* Scan light leaking out under the lid */}
      <Doodle shape={sk.poly([[56, 112], [206, 90], [206, 98], [58, 118]])} fill="#FF8E5E" outline={false} hatch={false} />
      {/* Paper tongue out of the output slot */}
      <Doodle shape={sk.poly([[100, 172], [156, 172], [162, 226], [96, 230]])} fill={p.accent} />
      <Line shape={sk.curve([[110, 194], [146, 193]])} weight={p.weight * 0.6} />
      <Line shape={sk.curve([[110, 210], [138, 209]])} weight={p.weight * 0.6} />
      {/* Face: dot eyes, blush, a wide scan-light smile */}
      <Doodle shape={sk.circle(98, 128, 8)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(158, 128, 8)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(78, 150, 11, 7)} fill="#E5487A" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(178, 150, 11, 7)} fill="#E5487A" outline={false} hatch={false} />
      <Line shape={sk.arc(128, 136, 20, 25, 155)} weight={p.weight * 0.85} />
      {/* Status light on the lid */}
      <Doodle shape={sk.circle(190, 112, 7)} fill="#FFD27F" />
      {/* Sparkle of pride */}
      <Doodle shape={sk.sparkle(224, 46, 18)} fill="#FFD27F" />
    </Sticker>
  );
}
