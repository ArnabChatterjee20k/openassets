import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pocket Calculator',
  description: 'A chunky crayon calculator with a glowing display and a tall pink equals key: the "old way" Sumline replaces, drawn with love.',
  tags: ['calculator', 'math', 'object', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C98BFF', accent: '#FF2E88', ink: '#3A0A5C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  sunny: { fill: '#FFD84D', accent: '#FF5C8A', ink: '#5C3A00' },
  mint: { fill: '#8EE8C8', accent: '#7A4DFF', ink: '#14453A' },
};

export default function PocketCalculator(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const key = tint(p.fill, 0.55);
  const cols = [86, 124, 162];
  const rows = [118, 152, 186];
  return (
    <Sticker p={p} label="Calculator">
      <Doodle shape={sk.rect(62, 30, 132, 198, 22)} />
      {/* VFD display */}
      <Doodle shape={sk.rect(80, 50, 96, 42, 8)} fill="#FFE45C" />
      <Doodle shape={sk.rect(142, 62, 22, 8, 3)} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.rect(142, 74, 22, 8, 3)} fill={p.ink} outline={false} hatch={false} />
      {rows.map((y, r) =>
        cols.slice(0, r === 2 ? 2 : 3).map((x) => <Doodle key={`${x}-${y}`} shape={sk.rect(x - 13, y - 12, 26, 24, 7)} fill={key} hatch={false} />),
      )}
      {/* tall equals key in the corner */}
      <Doodle shape={sk.rect(149, 174, 26, 36, 8)} fill={p.accent} />
    </Sticker>
  );
}
