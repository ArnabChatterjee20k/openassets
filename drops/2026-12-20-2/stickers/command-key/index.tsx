import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Command Key',
  description: 'A fat hand-drawn ⌘ keycap with a red LED, the summon-Mynah hotkey, for shortcut tips and onboarding slides.',
  tags: ['keyboard', 'shortcut', 'hotkey', 'mac', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E6E6E1', accent: '#E3000F', ink: '#2E2E2B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  red: { fill: '#E8323C', accent: '#FFC21A', ink: '#6E0710' },
  acid: { fill: '#D7FF4A', accent: '#FF00E5', ink: '#2F3A00' },
};

/**
 * The ⌘ symbol: the inner square's sides run on past each corner and curl into
 * a three-quarter loop tangent to both extended sides.
 */
function commandGlyph(cx: number, cy: number, s: number, r: number) {
  const x0 = cx - s / 2, x1 = cx + s / 2, y0 = cy - s / 2, y1 = cy + s / 2;
  const open = { closed: false };
  return [
    sk.poly([[x0 - r, y0], [x1 + r, y0]], open),
    sk.poly([[x0 - r, y1], [x1 + r, y1]], open),
    sk.poly([[x0, y0 - r], [x0, y1 + r]], open),
    sk.poly([[x1, y0 - r], [x1, y1 + r]], open),
    sk.arc(x0 - r, y0 - r, r, 90, 360),
    sk.arc(x1 + r, y0 - r, r, 180, 450),
    sk.arc(x1 + r, y1 + r, r, 270, 540),
    sk.arc(x0 - r, y1 + r, r, 0, 270),
  ];
}

export default function CommandKey(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Command key">
      {/* keycap: darker base skirt, then the lighter top face */}
      <Doodle shape={sk.rect(34, 48, 188, 184, 34)} fill={tint(p.fill, -0.22)} />
      <Doodle shape={sk.rect(52, 52, 152, 150, 26)} />
      {/* the symbol */}
      <Line shape={commandGlyph(124, 130, 34, 15)} weight={p.weight * 1.15} />
      {/* LED */}
      <Doodle shape={sk.ellipse(184, 74, 9, 7)} fill={p.accent} />
    </Sticker>
  );
}
