import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';
import { color } from '@/lib/params';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Photo Strip',
  description: 'A strip of three shots with a curled corner. The face in the middle one blinked.',
  tags: ['photo strip', 'print', 'faces', 'blink', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF9CC8', accent: '#A99EFF', ink: '#5A2A63' }).extend({
  paper: color('Paper').default('#FFF8FB'),
  third: color('Third shot').default('#8FE3DA'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E58AB6', ink: '#4A3A55' },
  'die-cut': { border: true },
  citrus: { fill: '#FFB04D', accent: '#FF7FA8', third: '#BFE07A', ink: '#7A3A12' },
  midnight: { fill: '#8A7BFF', accent: '#FF9CC8', third: '#FFD84D', ink: '#2A1A55', border: true },
};

export default function PhotoStrip(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight;
  // Everything sits on one tilted axis.
  const at = (x: number, y: number): [number, number] => {
    const a = 0.16;
    return [128 + x * Math.cos(a) - y * Math.sin(a), 128 + x * Math.sin(a) + y * Math.cos(a)];
  };
  const quad = (x: number, y: number, bw: number, bh: number) => sk.poly([at(x, y), at(x + bw, y), at(x + bw, y + bh), at(x, y + bh)]);
  const shots: [number, string, 'open' | 'shut'][] = [[-89, p.fill, 'open'], [-30, p.accent, 'shut'], [29, p.third, 'open']];
  return (
    <Sticker p={p} label="Photo strip">
      <Doodle shape={sk.poly([at(-43, -102), at(43, -102), at(43, 76), at(20, 102), at(-43, 102)])} fill={p.paper} hatch={false} />
      {shots.map(([y, c, eyes]) => {
        const [lx, ly] = at(-12, y + 20);
        const [rx, ry] = at(12, y + 20);
        const [mx, my] = at(0, y + 30);
        return (
          <g key={y}>
            <Doodle shape={quad(-31, y, 62, 50)} fill={c} weight={w * 0.75} />
            {eyes === 'open' ? (
              <>
                <Doodle shape={sk.circle(lx, ly, 4.5)} fill={p.ink} outline={false} hatch={false} />
                <Doodle shape={sk.circle(rx, ry, 4.5)} fill={p.ink} outline={false} hatch={false} />
              </>
            ) : (
              <Line shape={[sk.arc(lx, ly - 3, 7, 20, 170), sk.arc(rx, ry - 3, 7, 20, 170)]} weight={w * 0.75} />
            )}
            <Line shape={sk.arc(mx, my - 1, 8, 25, 165)} weight={w * 0.75} />
          </g>
        );
      })}
      {/* Curled corner */}
      <Doodle shape={sk.poly([at(43, 76), at(20, 102), at(18, 82)])} fill={p.fill} weight={w * 0.8} />
    </Sticker>
  );
}
