import type { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Tumbler the Padlock',
  description: "Tumbler, Deadbolt's original padlock mascot, grinning through its keyhole mouth. For onboarding, the lock screen, empty vaults and social posts.",
  tags: ['mascot', 'padlock', 'character', 'security', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D4FF4A', accent: '#FF4FEA', ink: '#2A3600' }).extend({
  shackle: color('Shackle').default('#E6E9DF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  ultraviolet: { fill: '#C79BFF', accent: '#FFD600', ink: '#2B0A4A', shackle: '#F2E6FF' },
  cyan: { fill: '#7FF6FF', accent: '#FF4FEA', ink: '#003A40' },
};

export default function TumblerMascot(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Tumbler the padlock">
      <g transform="rotate(-6 128 140)">
        {/* shackle: a thick U drawn first so the body overlaps its feet */}
        <Doodle
          shape={sk.curve(
            [
              [76, 124], [74, 84], [92, 50], [128, 40], [164, 50], [182, 84], [180, 124],
              [154, 124], [156, 88], [146, 68], [128, 64], [110, 68], [100, 88], [102, 124],
            ],
            true,
          )}
          fill={p.shackle}
          hatch={false}
        />
        {/* body */}
        <Doodle shape={sk.rect(52, 112, 152, 112, 30)} />
        {/* eyes */}
        <Doodle shape={sk.ellipse(100, 146, 8, 11)} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
        <Doodle shape={sk.ellipse(156, 146, 8, 11)} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
        {/* a wide, pleased grin */}
        <Line shape={sk.arc(128, 160, 22, 25, 155)} weight={p.weight * 0.85} />
        {/* blush */}
        <Doodle shape={sk.ellipse(80, 170, 11, 7)} fill={p.accent} outline={false} hatch={false} />
        <Doodle shape={sk.ellipse(176, 170, 11, 7)} fill={p.accent} outline={false} hatch={false} />
        {/* a little shine on the body */}
        <Line shape={sk.arc(128, 168, 66, 200, 228)} ink="#FFFFFF" weight={p.weight * 0.8} />
      </g>
      {/* sparkle: it just locked something */}
      <Doodle shape={sk.sparkle(214, 64, 20)} fill={p.accent} />
      <Doodle shape={sk.sparkle(36, 92, 11)} fill={p.accent} />
    </Sticker>
  );
}
