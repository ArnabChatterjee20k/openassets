import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Kemp the Mailbox',
  description: "Kempt's original mascot: a cheerful arched mailbox on a teal post, flag up, with a letter peeking from its door. For onboarding, empty states and social posts.",
  tags: ['mascot', 'mailbox', 'character', 'kempt', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8FAB', accent: '#00B3A4', ink: '#5A1F3A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#7FDCD3', accent: '#FF6F91', ink: '#0B4F4A' },
  sun: { fill: '#FFD56B', accent: '#1A1A2E', ink: '#6B3A1E' },
};

// Arched mailbox body seen from the front-side: flat bottom, round top.
const body = (() => {
  const pts: Pt[] = [[48, 170], [192, 170], [192, 104]];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI;
    pts.push([120 + Math.cos(a) * 72, 104 - Math.sin(a) * 58]);
  }
  return sk.poly(pts);
})();

export default function KempMascot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Kemp the mailbox">
      {/* post first so the body overlaps it */}
      <Doodle shape={sk.rect(106, 166, 28, 62, 4)} fill={p.accent} />
      <Doodle shape={sk.ellipse(120, 228, 46, 8)} fill={p.accent} hatch={false} />
      <Doodle shape={body} />
      {/* flag: pole on the side with a hinge, pennant up */}
      <Doodle shape={sk.rect(196, 54, 11, 96, 4)} fill="#FFC93C" />
      <Doodle shape={sk.poly([[204, 52], [238, 58], [238, 84], [204, 88]])} fill="#FFC93C" />
      <Doodle shape={sk.circle(201, 140, 8)} fill={p.accent} hatch={false} />
      {/* a letter peeking out of the door slot */}
      <Doodle shape={sk.poly([[70, 92], [116, 82], [122, 112], [76, 122]])} fill="#FFF6E9" hatch={false} />
      <Line shape={sk.poly([[70, 92], [97, 104], [116, 82]], { closed: false })} weight={p.weight * 0.6} />
      {/* face */}
      <Doodle shape={sk.circle(118, 134, 6)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.circle(160, 134, 6)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(104, 150, 10, 6)} fill="#FF5C86" outline={false} hatch={false} />
      <Doodle shape={sk.ellipse(174, 150, 10, 6)} fill="#FF5C86" outline={false} hatch={false} />
      <Line shape={sk.arc(139, 144, 11, 20, 160)} weight={p.weight * 0.75} />
    </Sticker>
  );
}
