// Dollhouse Tour: a listing's floor plan stands up out of a tablet with the roof lifted
// off. A guide dot walks the rooms; once per loop the map pin hops and rings out.
import type { ReactNode } from 'react';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, font, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, Flicker, IsoBox, IsoCylinder, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Dollhouse Tour',
  description: 'Landing-page hero for a listing or 3D-tour page: the floor plan stands up out of a tablet with its roof lifted off, rooms furnished and lamps on, while a guide dot walks through.',
  tags: ['real estate', 'floor plan', 'virtual tour', 'house', 'isometric', 'interior', 'listing', 'hero'],
};

export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  address: text('Address').default('1420 Juniper Row'),
  price: text('Price').default('$685,000'),
  kitchen: text('Kitchen label').default('Kitchen'),
  kitchenSize: text('Kitchen size').default('14 x 12 ft'),
  living: text('Living label').default('Living room'),
  livingSize: text('Living size').default('19 x 13 ft'),
  bedroom: text('Bedroom label').default('Main bedroom'),
  bedroomSize: text('Bedroom size').default('12 x 12 ft'),
  outside: text('Outside label').default('Heated pool'),
  outsideSize: text('Outside size').default('9 x 18 ft'),
  frontage: text('Frontage').default('42 ft'),
  display: font('Sign font').default('bungee'),
  body: font('Label font').default('outfit'),
  label: font('Size font').default('vt323'),
  skyTop: color('Sky top').default('#231528'),
  skyLow: color('Sky low').default('#6B3350'),
  moon: color('Moon').default('#FF8E5E'),
  ink: color('Text').default('#FFE9D6'),
  outline: color('Outline').default('#2B1B2E'),
  tablet: color('Tablet').default('#3A2136'),
  lawn: color('Lawn').default('#6A3F5C'),
  plaster: color('Plaster').default('#FFD9BC'),
  cut: color('Cut walls').default('#FFF1E2'),
  wood: color('Floorboards').default('#C8714F'),
  roof: color('Roof tiles').default('#FF8E5E'),
  fabric: color('Fabrics').default('#E5487A'),
  leaf: color('Planting').default('#4A3350'),
  water: color('Pool').default('#F58A8C'),
  glow: color('Lamps').default('#FFD27F'),
  lamps: toggle('Lamps on').default(true),
  showRoof: toggle('Show roof').default(true),
  showLabels: toggle('Show room labels').default(true),
  showPin: toggle('Show pin').default(true),
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'morning-viewing': {
    skyTop: '#F9E3CC', skyLow: '#F3B79A', moon: '#FFF6E4', ink: '#4A2318', outline: '#5B2C1E', tablet: '#7A3B28', lawn: '#A9B27A', plaster: '#FFF0DC', cut: '#C6532F', wood: '#E0A26E', roof: '#D9603A', fabric: '#2F7F78', leaf: '#4F6B3C', water: '#6CC4BE', glow: '#FFD98A', lamps: false,
  },
  'snowed-in': {
    address: '7 Fjell Lane', price: '$412,000', outside: 'Plunge pool', skyTop: '#D7E3EA', skyLow: '#F4EFE6', moon: '#FFFFFA', ink: '#1F3440', outline: '#2A4250', tablet: '#2E4A58', lawn: '#EEF4F5', plaster: '#F7EBDD', cut: '#B8473A', wood: '#D8B48C', roof: '#B8473A', fabric: '#3F6F86', leaf: '#3E6257', water: '#7FB6C9', glow: '#FFC46B',
  },
  'harbour-night': {
    address: '88 Harbour Steps', price: '$1,240,000', skyTop: '#04202C', skyLow: '#0F5563', moon: '#BFEDE0', ink: '#E9FFF6', outline: '#052029', tablet: '#0B3440', lawn: '#1C6470', plaster: '#CFEFE4', cut: '#F4FFF8', wood: '#4E9A98', roof: '#FF7F5C', fabric: '#FF7F5C', leaf: '#0F4650', water: '#5FE0CE', glow: '#FFE39A',
  },
  'silkscreen': {
    address: 'Orchard Mews', price: '$2,900 / mo', skyTop: '#F4EBDD', skyLow: '#F4EBDD', moon: '#FF5A4E', ink: '#22408F', outline: '#22408F', tablet: '#22408F', lawn: '#F7B9B4', plaster: '#FFF7EA', cut: '#22408F', wood: '#F6D9C4', roof: '#FF5A4E', fabric: '#FF5A4E', leaf: '#3E5FB8', water: '#8FA9E6', glow: '#FFD25E', lamps: false,
  },
  'just-the-plan': { showRoof: false, showLabels: false },
};

const U = 46;
const OX = 540;
const OY = 360;
const C30 = Math.cos(Math.PI / 6);
const GROUND = `matrix(${C30} 0.5 ${-C30} 0.5 0 0)`;
const LOOP = scene.loop;

// House footprint, wall heights and thickness, in world units.
const [X0, X1, Y0, Y1] = [0.9, 8.7, 0.8, 5.8];
const [H, LOW, T] = [1.7, 0.55, 0.16];
const MID = 3.2;
const ROOF_Z = 6.8;

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const rep = { repeatCount: 'indefinite' as const };
const soft = { calcMode: 'spline' as const, keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' };

/** Arch outline on a wall plane: `x` planes face right, `y` planes face left. */
const arch = (plane: 'x' | 'y', at: number, a: number, z0: number, w: number, h: number) => {
  const put = (s: number, b: number): P3 => (plane === 'x' ? [at, s, b] : [s, at, b]);
  const r = w / 2;
  const curve = Array.from({ length: 13 }, (_, i) => {
    const t = Math.PI * (1 - i / 12);
    return put(a + r + Math.cos(t) * r, z0 + h - r + Math.sin(t) * r);
  });
  return poly([put(a, z0), ...curve, put(a + w, z0)]);
};

const Flat = ({ children }: { children: ReactNode }) => <g transform={GROUND}>{children}</g>;

export default function DollhouseTour(p: Params) {
  const ink = { stroke: p.outline, strokeWidth: 0.9 };
  const line = { stroke: p.outline, strokeWidth: 0.9, strokeLinejoin: 'round' as const };
  const display = FONTS[p.display];
  const body = FONTS[p.body];
  const label = FONTS[p.label];
  const lit = p.lamps;

  const box = (x: number, y: number, z0: number, w: number, d: number, h: number, c: string) => <IsoBox x={x} y={y} z={z0} w={w} d={d} h={h} color={c} u={U} ink={ink} />;
  const slab = (x: number, y: number, w: number, d: number, fill: string, z0 = 0, stroke = true) => (
    <polygon points={poly([[x, y, z0], [x + w, y, z0], [x + w, y + d, z0], [x, y + d, z0]])} fill={fill} {...(stroke ? line : {})} />
  );
  const disc = (x: number, y: number, z0: number, r: number, fill: string, more = {}) => {
    const [cx, cy] = S([x, y, z0]);
    return <ellipse cx={cx} cy={cy} rx={r * U * 1.2247} ry={r * U * 0.7071} fill={fill} {...more} />;
  };
  /** Wall with its cut top picked out, the way a floor plan inks its walls. */
  const wall = (x: number, y: number, w: number, d: number, h = LOW) => (
    <g>
      <Face u={U} ink={ink} fill={shade(p.plaster, -0.2)} p={[[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]]} />
      <Face u={U} ink={ink} fill={shade(p.plaster, -0.08)} p={[[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]]} />
      <Face u={U} ink={ink} fill={p.cut} p={[[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]]} />
    </g>
  );
  const pool = (x: number, y: number, r: number, o: number, seed: number) =>
    lit && (
      <g opacity={o}>
        {disc(x, y, 0.02, r, 'url(#dt-pool)', { children: <Flicker dur={LOOP} seed={seed} low={0.8} /> })}
      </g>
    );
  const halo = (x: number, y: number, z0: number, r: number, seed: number) => {
    const [cx, cy] = S([x, y, z0]);
    return lit && (
      <circle cx={cx} cy={cy} r={r} fill="url(#dt-pool)">
        <Flicker dur={LOOP} seed={seed} low={0.7} />
      </circle>
    );
  };
  const lamp = (x: number, y: number, z0: number, stem: number, seed: number) => {
    const [cx, base] = S([x, y, z0]);
    const top = base - stem * U;
    return (
      <g>
        <ellipse cx={cx} cy={base} rx="7" ry="4" fill={p.outline} />
        <path d={`M${cx} ${base}V${top}`} stroke={p.outline} strokeWidth="2.4" />
        <path d={`M${cx - 7} ${top - 14}H${cx + 7}L${cx + 13} ${top + 3}Q${cx} ${top + 9} ${cx - 13} ${top + 3}Z`} fill={lit ? p.glow : shade(p.glow, 0.3)} {...line} />
        {halo(x, y, z0 + stem, 46, seed)}
      </g>
    );
  };
  const cypress = (x: number, y: number, h: number, i: number) => {
    const [cx, cy] = S([x, y, 0]);
    const t = h * U;
    const w = t * 0.15;
    return (
      <g key={`c${i}`}>
        <ellipse cx={cx + 10} cy={cy + 3} rx={w * 1.6} ry={w * 0.6} fill={p.outline} opacity="0.28" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values={`-1 ${cx} ${cy};1.2 ${cx} ${cy};-1 ${cx} ${cy}`} dur="4s" begin={`${-i * 0.7}s`} {...soft} {...rep} />
          <path d={`M${cx} ${cy - t}C${cx + w * 0.9} ${cy - t * 0.75} ${cx + w * 1.2} ${cy - t * 0.3} ${cx + w * 0.8} ${cy - 4}Q${cx} ${cy + 5} ${cx - w * 0.8} ${cy - 4}C${cx - w * 1.2} ${cy - t * 0.3} ${cx - w * 0.9} ${cy - t * 0.75} ${cx} ${cy - t}Z`} fill={p.leaf} {...line} />
          <path d={`M${cx} ${cy - t}C${cx + w * 0.9} ${cy - t * 0.75} ${cx + w * 1.2} ${cy - t * 0.3} ${cx + w * 0.8} ${cy - 4}Q${cx + w * 0.4} ${cy} ${cx + w * 0.1} ${cy}C${cx + w * 0.6} ${cy - t * 0.4} ${cx + w * 0.4} ${cy - t * 0.7} ${cx} ${cy - t}Z`} fill={shade(p.leaf, 0.2)} />
        </g>
      </g>
    );
  };
  const agave = (x: number, y: number, s: number, c = p.leaf) => {
    const [cx, cy] = S([x, y, 0]);
    return (
      <g transform={`translate(${cx} ${cy}) scale(${s})`}>
        <ellipse cx="4" cy="1" rx="19" ry="7" fill={p.outline} opacity="0.26" />
        {[-72, 72, -46, 46, -22, 22, 0].map((a, i) => (
          <path key={a} d="M-4 0Q-6 -13 0 -27Q6 -13 4 0Z" transform={`rotate(${a})`} fill={shade(c, i * 0.05)} {...line} strokeWidth="0.7" />
        ))}
      </g>
    );
  };
  /** Bougainvillea: a loose heap of bracts. */
  const bloom = (x: number, y: number, z0: number, n: number, spread: number, seed: number) => {
    const [cx, cy] = S([x, y, z0]);
    return Array.from({ length: n }, (_, i) => {
      const a = i * 2.4 + seed;
      const r = Math.sqrt(i / n) * spread;
      return <circle key={i} cx={(cx + Math.cos(a) * r * 1.5).toFixed(1)} cy={(cy + Math.sin(a) * r * 0.8).toFixed(1)} r={5.4 - (i % 3)} fill={i % 4 === 0 ? p.leaf : shade(p.fabric, (i % 3) * 0.14)} />;
    });
  };
  const steam = (x: number, y: number, z0: number, delay: number) => {
    const [cx, cy] = S([x, y, z0]);
    return [0, 1, 2].map((i) => (
      <path key={i} d={`M${cx} ${cy}q-5 -7 0 -13t0 -13`} fill="none" stroke={p.cut} strokeWidth="2.6" strokeLinecap="round" opacity="0">
        <animateTransform attributeName="transform" type="translate" values={`${i * 3 - 3} 4;${i * 5 - 5} -16`} dur="2s" begin={`${-delay - i * 0.66}s`} {...rep} />
        <animate attributeName="opacity" values="0;0.75;0" dur="2s" begin={`${-delay - i * 0.66}s`} {...rep} />
      </path>
    ));
  };
  const pane = (plane: 'x' | 'y', at: number, a: number, z0: number, w: number, h: number) => {
    const put = (s: number, b: number): P3 => (plane === 'x' ? [at, s, b] : [s, at, b]);
    const [m0, m1] = [S(put(a + w / 2, z0)), S(put(a + w / 2, z0 + h))];
    const [n0, n1] = [S(put(a, z0 + h * 0.5)), S(put(a + w, z0 + h * 0.5))];
    return (
      <g>
        <polygon points={arch(plane, at, a - 0.07, z0 - 0.07, w + 0.14, h + 0.14)} fill={p.cut} {...line} />
        <polygon points={arch(plane, at, a, z0, w, h)} fill="url(#dt-pane)" {...line} />
        <path d={`M${m0}L${m1}M${n0}L${n1}`} stroke={p.cut} strokeWidth="2.4" />
      </g>
    );
  };

  // The walk: in at the arch, kitchen, study, bedroom, and back out.
  const walk: P3[] = [[4.1, 7.1, 0], [4.1, 3.62, 0], [3.3, 3.62, 0], [3.3, 2.1, 0], [3.3, 3.62, 0], [4.1, 3.62, 0], [4.1, 4.25, 0], [6.75, 4.25, 0], [6.75, 2.5, 0]];
  const route = walk.map((q, i) => `${i ? 'L' : 'M'}${S(q).map((v) => v.toFixed(1)).join(' ')}`).join('');
  const back = [...walk].reverse().slice(1).map((q) => `L${S(q).map((v) => v.toFixed(1)).join(' ')}`).join('');

  const [pinX, pinY] = S([10.55, 5.75, 0]);
  const steps = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

  // Roof corners, before the hover.
  const [rx0, rx1, ry0, ry1] = [X0 - 0.28, X1 + 0.28, Y0 - 0.28, Y1 + 0.28];
  const ridge = (ry0 + ry1) / 2;
  const RZ = ROOF_Z + 1.35;
  const onSlope = (x: number, t: number): P3 => [x, ridge + (ry1 - ridge) * t, RZ + (ROOF_Z - RZ) * t];

  const callout = (x: number, y: number, name: string, size: string, to: P3, side: 'left' | 'right') => {
    const [tx, ty] = S(to);
    const w = Math.max(name.length * 13.4, size.length * 11.5) + 6;
    const near = side === 'left' ? x + w : x - w;
    const elbow = near + (side === 'left' ? 1 : -1) * 26;
    return (
      <g>
        <path d={`M${x} ${y + 12}H${elbow}L${tx} ${ty}`} fill="none" stroke={p.ink} strokeWidth="1.8" opacity="0.8" />
        <circle cx={tx} cy={ty} r="9" fill="none" stroke={p.cut} strokeWidth="1.6">
          <animate attributeName="r" values="5;13;5" dur="4s" begin={`${-x / 300}s`} {...soft} {...rep} />
        </circle>
        <circle cx={tx} cy={ty} r="5" fill={p.cut} stroke={p.outline} strokeWidth="1.4" />
        <text x={x} y={y} textAnchor={side === 'left' ? 'start' : 'end'} fill={p.ink} fontFamily={body} fontWeight="700" fontSize="25">{name}</text>
        <text x={x} y={y + 38} textAnchor={side === 'left' ? 'start' : 'end'} fill={p.ink} fontFamily={label} fontSize="27">{size}</text>
      </g>
    );
  };

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="dt-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyLow} />
        </linearGradient>
        <linearGradient id="dt-pane" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.moon} />
        </linearGradient>
        <linearGradient id="dt-water" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(p.water, 0.28)} />
          <stop offset="1" stopColor={shade(p.water, -0.16)} />
        </linearGradient>
        <radialGradient id="dt-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.85" />
          <stop offset="0.45" stopColor={p.glow} stopOpacity="0.32" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dt-moonglow">
          <stop offset="0.3" stopColor={p.moon} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.moon} stopOpacity="0" />
        </radialGradient>
        <filter id="dt-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16" /></filter>
        <clipPath id="dt-water-clip"><polygon points={poly([[9.42, 0.98, 0], [11, 0.98, 0], [11, 4.18, 0], [9.42, 4.18, 0]])} /></clipPath>
      </defs>

      <rect width="1200" height="900" fill="url(#dt-sky)" />
      <circle cx="850" cy="212" r="270" fill="url(#dt-moonglow)" opacity="0.6">
        <animate attributeName="opacity" values="0.5;0.75;0.5" dur="8s" {...soft} {...rep} />
      </circle>
      <circle cx="850" cy="212" r="118" fill={p.moon} />
      {lit && Array.from({ length: 46 }, (_, i) => {
        const x = (i * 211.7) % 1200;
        const y = 24 + ((i * 97.3) % 330);
        return Math.hypot(x - 850, y - 212) < 140 || (x < 330 && y > 255) ? null : (
          <circle key={i} cx={x} cy={y} r={i % 5 ? 1.5 : 2.6} fill={shade(p.plaster, 0.3)} opacity="0.7">
            <animate attributeName="opacity" values="0.75;0.15;0.75" dur={i % 2 ? '4s' : '8s'} begin={`${-(i % 7) * 0.6}s`} {...rep} />
          </circle>
        );
      })}
      {/* Long flat clouds sliding across the moon */}
      {[[760, 176, 210], [880, 250, 250], [120, 150, 190]].map(([x, y, w], i) => (
        <g key={i} opacity={i === 2 ? 0.35 : 0.8}>
          <animateTransform attributeName="transform" type="translate" values={`-16 0;${18 + i * 4} 0;-16 0`} dur="8s" begin={`${-i * 2.3}s`} {...soft} {...rep} />
          <path d={`M${x} ${y}h${w}a8 8 0 0 1 0 16h${-w * 0.35}a6 6 0 0 0 0 12h${-w * 0.42}a6 6 0 0 1 0 -12h${-w * 0.23}a8 8 0 0 1 0 -16Z`} fill={i === 2 ? p.skyLow : shade(p.skyLow, lit ? -0.12 : 0.18)} />
        </g>
      ))}

      {/* Without the roof the plan moves up and closer, into the space it leaves */}
      <g transform={p.showRoof ? `translate(${OX} ${OY})` : `translate(${OX - 8} 262) scale(1.12)`}>
        {/* The table: faint grid and the tablet's shadow */}
        <g stroke={p.ink} strokeWidth="1" opacity="0.1">
          {Array.from({ length: 12 }, (_, i) => {
            const k = i * 2 - 5;
            const [a, b, c, d] = [S([k, 2, 0]), S([k, 17, 0]), S([2, k, 0]), S([17, k, 0])];
            return <path key={i} d={`M${a}L${b}M${c}L${d}`} />;
          })}
        </g>
        <polygon points={poly([[0.8, 1.6, -0.9], [12.6, 1.6, -0.9], [12.6, 9.8, -0.9], [0.8, 9.8, -0.9]])} fill={shade(p.outline, -0.3)} opacity="0.5" filter="url(#dt-blur)" />

        {/* House keys left on the table */}
        <g transform="translate(300 424)">
          {[8, 4, 0].map((dy) => (
            <g key={dy} transform={`translate(0 ${dy})`}>
              <Flat>
                <g fill="none" stroke={dy ? shade(p.glow, -0.42) : p.glow} strokeWidth="13" strokeLinejoin="round">
                  <circle r="25" />
                  <path d="M27 0H112M84 0V21M106 0V25" />
                </g>
              </Flat>
            </g>
          ))}
          <Flat>
            <circle cx="-36" cy="10" r="22" fill="none" stroke={p.ink} strokeWidth="3.5" />
            <g transform="translate(-56 24) rotate(158)">
              <path d="M0 -17H56L72 0L56 17H0Z" transform="translate(3 -6)" fill={shade(p.fabric, -0.4)} />
              <path d="M0 -17H56L72 0L56 17H0Z" fill={p.fabric} {...line} />
              <circle cx="8" r="4.5" fill={p.outline} />
            </g>
          </Flat>
        </g>

        {/* Agent's pencil, laid along the tablet's edge */}
        <g transform={`translate(${S([1.7, 10.5, 0]).join(' ')})`}>
          <g transform="translate(6 12)" opacity="0.4"><Flat><path d="M0 -8H176L206 0L176 8H0Z" fill={shade(p.outline, -0.3)} /></Flat></g>
          {[6, 4, 2, 0].map((dy) => (
            <g key={dy} transform={`translate(0 ${dy})`}>
              <Flat>
                <path d="M0 -8H176L206 0L176 8H0Z" fill={shade(p.plaster, dy ? -0.35 : 0)} />
                <path d="M16 -8H176V8H16Z" fill={shade(p.fabric, dy ? -0.35 : 0)} />
                <path d="M16 -8H28V8H16Z" fill={shade(p.glow, dy ? -0.35 : 0)} />
                <path d="M196 -2.7L206 0L196 2.7Z" fill={p.outline} />
                {!dy && <path d="M28 -3H176" stroke={shade(p.fabric, 0.4)} strokeWidth="2.6" />}
              </Flat>
            </g>
          ))}
        </g>

        {/* Tablet */}
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i} transform={`translate(0 ${20 - i * 2})`}>
            <Flat><rect width={11.6 * U} height={8.6 * U} rx="26" fill={i === 10 ? p.tablet : shade(p.tablet, i === 9 ? 0.32 : -0.3)} /></Flat>
          </g>
        ))}
        <Flat>
          <rect x="1.5" y="1.5" width={11.6 * U - 3} height={8.6 * U - 3} rx="25" fill="none" stroke={shade(p.tablet, 0.4)} strokeWidth="2" />
          <rect x={0.22 * U} y={0.22 * U} width={11.16 * U} height={8.16 * U} rx="17" fill={p.lawn} />
          {/* Mown stripes */}
          {steps(8, 0.4, 11.2).map((x) => <rect key={x} x={(x - 0.32) * U} y={0.22 * U} width={0.62 * U} height={7.28 * U} fill={shade(p.lawn, 0.07)} />)}
          {/* Title bar of the listing page */}
          <path d={`M${0.22 * U} ${7.5 * U}H${11.38 * U}V${8.38 * U - 17}a17 17 0 0 1 -17 17H${0.22 * U + 17}a17 17 0 0 1 -17 -17Z`} fill={shade(p.tablet, -0.25)} />
          <text x={0.62 * U} y={8.13 * U} fontFamily={display} fontSize="25" fill={p.plaster} textLength={p.address.length > 17 ? 270 : undefined}>{p.address.toUpperCase()}</text>
          <text x={11.05 * U} y={8.13 * U} fontFamily={display} fontSize="25" textAnchor="end" fill={p.glow} textLength={p.price.length > 11 ? 172 : undefined}>{p.price.toUpperCase()}</text>
          {/* Frontage dimension */}
          <g stroke={p.ink} strokeWidth="1.8" fill={p.ink}>
            <path d={`M${X0 * U} ${7.18 * U}H${3.42 * U}M${4.78 * U} ${7.18 * U}H${X1 * U}M${X0 * U} ${7.02 * U}V${7.34 * U}M${X1 * U} ${7.02 * U}V${7.34 * U}`} fill="none" />
            <text x={7.2 * U} y={7.06 * U} fontFamily={label} fontSize="25" stroke="none" textAnchor="middle">{p.frontage}</text>
          </g>
        </Flat>

        {/* Soft shadow of the house on the lawn */}
        <polygon points={poly([[X0, Y1, 0], [X1, Y0, 0], [X1 + 0.5, Y0 + 0.4, 0], [X1 + 0.5, Y1 + 0.5, 0], [X0 + 0.4, Y1 + 0.5, 0]])} fill={p.outline} opacity="0.35" />

        {/* Pool terrace */}
        {[[9.35, 0.55, 1.7], [10.2, 0.5, 2.1], [11, 0.6, 1.5]].map(([x, y, h], i) => cypress(x, y, h, i))}
        {slab(9.2, 0.78, 2, 3.6, shade(p.cut, -0.08))}
        {steps(6, 0.78, 4.38).map((y) => <path key={y} d={`M${S([9.2, y, 0])}L${S([11.2, y, 0])}`} stroke={p.outline} strokeWidth="0.7" opacity="0.4" />)}
        {slab(9.42, 0.98, 1.58, 3.2, 'url(#dt-water)')}
        <g clipPath="url(#dt-water-clip)">
          <polygon points={poly([[9.42, 0.98, 0], [11, 0.98, 0], [11, 0.98, -0.2], [9.42, 0.98, -0.2]])} fill={p.outline} opacity="0.28" />
          <polygon points={poly([[9.42, 0.98, 0], [9.42, 4.18, 0], [9.42, 4.18, -0.2], [9.42, 0.98, -0.2]])} fill={p.outline} opacity="0.18" />
          {steps(7, 1.1, 4.2).map((y, i) => {
            const [a, b] = S([9.6 + (i % 3) * 0.3, y, 0]);
            return (
              <path key={y} d={`M${a} ${b}q9 0 15 8t16 8t15 8`} fill="none" stroke={shade(p.water, 0.65)} strokeWidth="2.4" strokeLinecap="round">
                <animateTransform attributeName="transform" type="translate" values="-9 -5;9 5;-9 -5" dur="4s" begin={`${-i * 0.55}s`} {...soft} {...rep} />
                <animate attributeName="opacity" values="0.3;0.95;0.3" dur="4s" begin={`${-i * 0.8}s`} {...rep} />
              </path>
            );
          })}
          {/* Swim ring adrift */}
          <g>
            <animateMotion path={`M${S([10.1, 2.2, 0])}L${S([10.4, 3, 0])}L${S([10.1, 2.2, 0])}`} dur="8s" {...soft} {...rep} />
            <ellipse rx="16" ry="9.2" cy="2" fill="none" stroke={p.outline} strokeWidth="8" opacity="0.25" />
            <ellipse rx="16" ry="9.2" fill="none" stroke={p.cut} strokeWidth="8" />
            <ellipse rx="16" ry="9.2" fill="none" stroke={p.fabric} strokeWidth="8" strokeDasharray="10 10.3" />
          </g>
        </g>
        {box(9.45, 4.55, 0, 0.42, 0.85, 0.14, p.cut)}
        {box(9.45, 4.5, 0.14, 0.42, 0.2, 0.2, p.fabric)}

        {/* Floors */}
        {slab(X0, Y0, X1 - X0, Y1 - Y0, p.wood)}
        <g stroke={shade(p.wood, -0.22)} strokeWidth="0.9">
          {steps(16, MID, Y1).map((y) => <path key={y} d={`M${S([X0, y, 0])}L${S([X1, y, 0])}`} />)}
          {steps(8, Y0, MID).map((y) => <path key={y} d={`M${S([6.1, y, 0])}L${S([X1, y, 0])}`} />)}
        </g>
        {slab(X0, Y0, 5.2, MID - Y0, shade(p.plaster, -0.04))}
        {Array.from({ length: 13 * 6 }, (_, i) => {
          const [a, b] = [i % 13, Math.floor(i / 13)];
          return (a + b) % 2 ? <polygon key={i} points={poly([[X0 + a * 0.4, Y0 + b * 0.4, 0], [X0 + a * 0.4 + 0.4, Y0 + b * 0.4, 0], [X0 + a * 0.4 + 0.4, Y0 + b * 0.4 + 0.4, 0], [X0 + a * 0.4, Y0 + b * 0.4 + 0.4, 0]])} fill={a < 9 ? shade(p.roof, 0.18) : shade(p.water, 0.25)} /> : null;
        })}
        {pool(2.3, 2.2, 1.35, 0.8, 1)}
        {pool(7.9, 2, 1.3, 0.9, 2)}

        {/* Back walls, full height, with their windows */}
        <Face u={U} ink={ink} fill={shade(p.plaster, -0.13)} p={[[X0 + T, Y0 + T, 0], [X0 + T, Y1, 0], [X0 + T, Y1, H], [X0 + T, Y0 + T, H]]} />
        <Face u={U} ink={ink} fill={p.plaster} p={[[X0 + T, Y0 + T, 0], [X1, Y0 + T, 0], [X1, Y0 + T, H], [X0 + T, Y0 + T, H]]} />
        <Face u={U} ink={ink} fill={shade(p.plaster, -0.3)} p={[[X0, Y1, 0], [X0 + T, Y1, 0], [X0 + T, Y1, H], [X0, Y1, H]]} />
        <Face u={U} ink={ink} fill={shade(p.plaster, -0.16)} p={[[X1, Y0, 0], [X1, Y0 + T, 0], [X1, Y0 + T, H], [X1, Y0, H]]} />
        <polygon points={poly([[X0, Y0, H], [X1, Y0, H], [X1, Y0 + T, H], [X0 + T, Y0 + T, H], [X0 + T, Y1, H], [X0, Y1, H]])} fill={p.cut} {...line} />
        {/* Skirting, kitchen tiles, bedroom paint */}
        <Face u={U} ink={{ strokeWidth: 0 }} fill={shade(p.fabric, 0.35)} p={[[6.2, Y0 + T, 0], [X1, Y0 + T, 0], [X1, Y0 + T, 0.95], [6.2, Y0 + T, 0.95]]} />
        <Face u={U} ink={{ strokeWidth: 0 }} fill={shade(p.water, 0.4)} p={[[4.5, Y0 + T, 0], [6.1, Y0 + T, 0], [6.1, Y0 + T, 0.95], [4.5, Y0 + T, 0.95]]} />
        {steps(8, 1.1, 4.4).map((x, i) => <Face key={x} u={U} ink={ink} fill={i % 2 ? p.fabric : p.glow} p={[[x - 0.2, Y0 + T, 0.62], [x + 0.2, Y0 + T, 0.62], [x + 0.2, Y0 + T, 0.8], [x - 0.2, Y0 + T, 0.8]]} />)}
        {pane('x', X0 + T, 1.55, 0.72, 0.8, 0.8)}
        {pane('x', X0 + T, 3.85, 0.72, 1.1, 0.84)}
        {pane('y', Y0 + T, 2, 0.88, 0.8, 0.66)}
        {pane('y', Y0 + T, 5.05, 1.02, 0.42, 0.52)}
        {/* Framed print over the bed */}
        <Face u={U} ink={ink} fill={p.cut} p={[[6.95, Y0 + T, 1.04], [7.65, Y0 + T, 1.04], [7.65, Y0 + T, 1.52], [6.95, Y0 + T, 1.52]]} />
        <Face u={U} ink={{ strokeWidth: 0 }} fill={p.roof} p={[[7.02, Y0 + T, 1.1], [7.58, Y0 + T, 1.1], [7.58, Y0 + T, 1.46], [7.02, Y0 + T, 1.46]]} />
        <polygon points={arch('y', Y0 + T, 7.2, 1.1, 0.2, 0.28)} fill={p.glow} />

        {/* Kitchen */}
        {box(1.1, 0.98, 0, 2.6, 0.5, 0.56, p.cut)}
        {box(1.08, 0.98, 0.56, 2.64, 0.54, 0.06, p.wood)}
        {steps(5, 1.1, 3.7).map((x) => <path key={x} d={`M${S([x + 0.26, 1.48, 0.04])}L${S([x + 0.26, 1.48, 0.54])}M${S([x + 0.1, 1.48, 0.42])}L${S([x + 0.18, 1.48, 0.42])}`} stroke={p.outline} strokeWidth="1.2" />)}
        {slab(2.15, 1.1, 0.5, 0.3, shade(p.water, 0.1), 0.63)}
        <path d={`M${S([2.4, 1.06, 0.62])}v-12q0 -5 -5 -4`} fill="none" stroke={p.outline} strokeWidth="2.6" strokeLinecap="round" />
        {slab(3, 1.05, 0.58, 0.4, p.outline, 0.63)}
        <IsoCylinder x={3.3} y={1.25} z={0.64} r={0.13} h={0.17} color={p.fabric} u={U} ink={ink} />
        {steam(3.3, 1.25, 0.95, 0)}
        {box(3.78, 0.98, 0, 0.56, 0.56, 1.32, p.water)}
        <path d={`M${S([3.78, 1.54, 0.8])}L${S([4.34, 1.54, 0.8])}M${S([3.88, 1.54, 0.56])}L${S([3.88, 1.54, 0.72])}M${S([3.88, 1.54, 0.88])}L${S([3.88, 1.54, 1.1])}`} stroke={p.outline} strokeWidth="1.8" />
        <IsoCylinder x={1.75} y={2.05} r={0.13} h={0.34} color={p.fabric} u={U} ink={ink} />
        <IsoCylinder x={2.15} y={2.4} r={0.08} h={0.46} color={p.wood} u={U} ink={ink} />
        <IsoCylinder x={2.15} y={2.4} z={0.46} r={0.42} h={0.05} color={p.cut} u={U} ink={ink} />
        {disc(2.05, 2.4, 0.56, 0.11, p.roof, line)}
        {disc(2.32, 2.5, 0.53, 0.09, p.glow, line)}
        <IsoCylinder x={2.72} y={2.72} r={0.13} h={0.34} color={p.fabric} u={U} ink={ink} />

        {/* Bathroom */}
        {wall(4.4, Y0 + T, T * 0.75, MID - Y0 - T)}
        {box(4.72, 1.02, 0, 1.2, 0.58, 0.44, p.cut)}
        {slab(4.8, 1.1, 1.04, 0.42, shade(p.water, 0.2), 0.45)}
        {[[5, 1.25], [5.25, 1.36], [5.5, 1.22], [5.62, 1.38]].map(([x, y], i) => <g key={x}>{disc(x, y, 0.48, 0.09 - (i % 2) * 0.02, p.cut, { stroke: p.outline, strokeWidth: 0.6 })}</g>)}
        {steam(5.35, 1.3, 0.6, 1)}
        {box(5.55, 2.05, 0, 0.42, 0.42, 0.4, p.cut)}
        {disc(5.76, 2.26, 0.41, 0.13, shade(p.water, 0.1), line)}
        {slab(4.75, 1.85, 0.6, 0.4, p.fabric, 0.02)}

        {/* Main bedroom */}
        {wall(6.02, Y0 + T, T * 0.75, MID - Y0 - T)}
        {disc(7.35, 2.5, 0.01, 0.62, p.glow, line)}
        {box(7.05, 0.98, 0, 1.12, 0.1, 0.82, p.wood)}
        {box(7.08, 1.08, 0, 1.06, 1.42, 0.3, p.cut)}
        {box(7.06, 1.5, 0.16, 1.1, 1.02, 0.2, p.fabric)}
        {slab(7.06, 1.5, 1.1, 0.2, shade(p.fabric, 0.5), 0.37)}
        {box(7.14, 1.12, 0.3, 0.42, 0.26, 0.12, p.cut)}
        {box(7.66, 1.12, 0.3, 0.42, 0.26, 0.12, p.cut)}
        {box(8.24, 1, 0, 0.36, 0.36, 0.4, p.wood)}
        {lamp(8.42, 1.18, 0.4, 0.34, 4)}

        {/* Partition between the back rooms and the front ones, with three openings */}
        {pool(1.9, 4.4, 1.7, 0.75, 3)}
        {pool(7.9, 4, 1.2, 0.7, 5)}
        {[[X0 + T, 2.9], [3.7, 4.65], [5.25, 6.4], [7.1, X1 - T]].map(([a, b]) => <g key={a}>{wall(a, MID, b - a, T * 0.75)}</g>)}

        {/* Living room */}
        {slab(2, 3.72, 1.62, 1.6, p.fabric, 0.01)}
        {slab(2.12, 3.84, 1.38, 1.36, shade(p.fabric, 0.45), 0.015)}
        {slab(2.24, 3.96, 1.14, 1.12, p.fabric, 0.02)}
        <path d={route} fill="none" stroke={p.glow} strokeWidth="3.2" strokeDasharray="2 9" strokeLinecap="round">
          <animate attributeName="stroke-dashoffset" values="22;0" dur="1s" {...rep} />
        </path>
        {lamp(1.36, 3.6, 0, 1.05, 6)}
        {box(1.1, 3.86, 0, 0.72, 1.5, 0.26, p.roof)}
        {box(1.1, 3.86, 0.26, 0.2, 1.5, 0.32, p.roof)}
        {box(1.32, 4, 0.26, 0.48, 0.58, 0.1, shade(p.roof, 0.3))}
        {box(1.32, 4.62, 0.26, 0.48, 0.58, 0.1, shade(p.roof, 0.3))}
        {box(1.1, 3.74, 0, 0.72, 0.16, 0.42, p.roof)}
        {box(1.1, 5.24, 0, 0.72, 0.16, 0.42, p.roof)}
        {box(2.46, 4.1, 0.14, 0.62, 0.84, 0.08, p.wood)}
        {box(2.6, 4.3, 0.22, 0.26, 0.34, 0.05, p.glow)}
        {disc(2.86, 4.78, 0.25, 0.07, p.cut, line)}
        {/* The cat, who comes with the house */}
        {(() => {
          const [cx, cy] = S([3.12, 5.02, 0]);
          return (
            <g transform={`translate(${cx} ${cy})`} fill={p.outline}>
              <path d="M9 -4Q24 -3 22 -15" fill="none" stroke={p.outline} strokeWidth="4" strokeLinecap="round">
                <animateTransform attributeName="transform" type="rotate" values="0 9 -4;-26 9 -4;0 9 -4" dur="2s" {...soft} {...rep} />
              </path>
              <ellipse cx="1" cy="-6" rx="11.5" ry="7.5" />
              <circle cx="-9" cy="-14" r="6.6" />
              <path d="M-15 -16L-15 -25L-9 -20Z M-8 -20L-3 -25L-3 -15Z" />
              <circle cx="-11.4" cy="-14" r="1.2" fill={p.glow} />
              <circle cx="-6.6" cy="-14" r="1.2" fill={p.glow} />
            </g>
          );
        })()}

        {/* Study with a spare bed */}
        {wall(5.2, MID + T * 0.75, T * 0.75, 0.55)}
        {wall(5.2, 4.68, T * 0.75, Y1 - 4.68 - T)}
        {box(7.3, 3.36, 0.42, 1.2, 0.46, 0.06, p.wood)}
        {[[7.32, 3.74], [8.42, 3.74]].map(([x, y]) => <g key={x}>{box(x, y, 0, 0.06, 0.06, 0.42, p.wood)}</g>)}
        {box(7.62, 3.46, 0.48, 0.42, 0.26, 0.03, p.cut)}
        <Face u={U} ink={ink} fill={p.water} p={[[7.62, 3.46, 0.5], [8.04, 3.46, 0.5], [8.04, 3.4, 0.8], [7.62, 3.4, 0.8]]} />
        <IsoCylinder x={7.75} y={4.12} r={0.15} h={0.26} color={p.fabric} u={U} ink={ink} />
        {box(7.3, 4.56, 0, 1.22, 0.88, 0.26, p.cut)}
        {box(7.3, 4.54, 0.14, 0.86, 0.92, 0.17, p.water)}
        {box(8.2, 4.68, 0.26, 0.26, 0.62, 0.11, p.cut)}
        {disc(6.2, 5.1, 0.01, 0.42, p.glow, line)}
        {box(5.9, 4.86, 0, 0.5, 0.5, 0.2, p.fabric)}
        {box(5.9, 4.86, 0.2, 0.14, 0.5, 0.3, p.fabric)}
        <IsoCylinder x={5.62} y={3.62} r={0.13} h={0.22} color={p.roof} u={U} ink={ink} />
        {(() => {
          const [cx, cy] = S([5.62, 3.62, 0.22]);
          return [-60, 60, -32, 32, 0].map((a) => <path key={a} d="M-3.5 0Q-9 -15 0 -31Q9 -15 3.5 0Z" transform={`translate(${cx} ${cy}) rotate(${a})`} fill={shade(p.leaf, 0.12)} {...line} strokeWidth="0.7" />);
        })()}

        {/* Front walls, cut low, and the arched door left standing */}
        {wall(X1 - T, Y0 + T, T, Y1 - Y0 - T)}
        {wall(X0 + T, Y1 - T, 3.5 - X0 - T, T)}
        {wall(4.7, Y1 - T, X1 - 4.7, T)}
        {[[5.6, 6.3], [7.1, 7.8]].map(([a]) => (
          <Face key={a} u={U} ink={ink} fill={lit ? p.glow : shade(p.water, 0.3)} p={[[a, Y1, 0.16], [a + 0.7, Y1, 0.16], [a + 0.7, Y1, 0.42], [a, Y1, 0.42]]} />
        ))}
        {halo(4.1, Y1, 0.7, 88, 8)}
        <polygon points={arch('y', Y1 - T, 3.46, 0, 1.28, 1.86)} fill={shade(p.plaster, -0.34)} {...line} />
        <polygon points={arch('y', Y1, 3.46, 0, 1.28, 1.86)} fill={p.cut} {...line} />
        <polygon points={arch('y', Y1, 3.56, 0, 1.08, 1.75)} fill={p.fabric} {...line} />
        <polygon points={arch('y', Y1, 3.68, 0, 0.84, 1.62)} fill={p.glow} {...line}>
          {lit && <animate attributeName="fill" values={`${p.glow};${shade(p.glow, 0.35)};${p.glow}`} dur="4s" {...rep} />}
        </polygon>
        {/* Door leaf, swung out */}
        <polygon points={arch('x', 3.68, Y1, 0, 0.78, 1.52)} fill={p.roof} {...line} />
        <circle cx={S([3.68, Y1 + 0.62, 0.72])[0]} cy={S([3.68, Y1 + 0.62, 0.72])[1]} r="2.6" fill={p.glow} stroke={p.outline} strokeWidth="0.8" />

        {/* Front garden */}
        {lit && <polygon points={poly([[3.7, Y1, 0], [4.52, Y1, 0], [5, 7.46, 0], [3.3, 7.46, 0]])} fill={p.glow} opacity="0.32" />}
        {steps(4, Y1 + 0.04, 7.44).map((y, i) => <g key={y}>{slab(3.76 + (i % 2) * 0.06, y - 0.16, 0.68, 0.33, shade(p.cut, -0.06), 0.01)}</g>)}
        {bloom(1.4, Y1, 0.42, 26, 19, 1)}
        {bloom(2.6, Y1, 0.3, 18, 14, 2)}
        {bloom(X1, 5.2, 0.4, 24, 17, 4)}
        {bloom(3.4, Y1, 1.3, 20, 14, 5)}
        {cypress(0.7, 6.5, 2.1, 4)}
        {cypress(1.5, 6.7, 1.45, 5)}
        {agave(2.6, 6.55, 0.9)}
        {agave(5.35, 6.4, 0.95)}
        {agave(8.2, 6.5, 1.1)}
        {agave(9.6, 6.9, 0.9)}
        {agave(10.9, 4.8, 0.8)}
        {/* Yard sign */}
        {box(6.35, 6.35, 0, 0.08, 0.08, 0.95, p.cut)}
        <Face u={U} ink={ink} fill={p.fabric} p={[[6.43, 6.44, 0.36], [7.23, 6.44, 0.36], [7.23, 6.44, 0.86], [6.43, 6.44, 0.86]]} />
        <polygon points={arch('y', 6.45, 6.73, 0.42, 0.2, 0.36)} fill={p.glow} />

        {/* The guide dot walks the route and back */}
        <g>
          <animateMotion path={`${route}${back}`} dur={`${LOOP}s`} {...rep} />
          <ellipse rx="17" ry="10" fill={p.glow} opacity="0.4">
            <animate attributeName="rx" values="12;24;12" dur="2s" {...rep} />
            <animate attributeName="ry" values="7;14;7" dur="2s" {...rep} />
          </ellipse>
          <circle cy="-9" r="8.5" fill={p.glow} stroke={p.outline} strokeWidth="2.4" />
        </g>

        {/* Pin: hops at 5.5 of 10, lands, rings out */}
        {p.showPin && (
          <g transform={`translate(${pinX} ${pinY})`}>
            {[0, 0.05].map((d) => (
              <ellipse key={d} rx="16" ry="9" fill="none" stroke={p.glow} strokeWidth="4" opacity="0">
                <animate attributeName="rx" values="16;16;120;120" keyTimes={`0;${0.53 + d};${0.85 + d};1`} dur={`${LOOP}s`} {...rep} />
                <animate attributeName="ry" values="9;9;69;69" keyTimes={`0;${0.53 + d};${0.85 + d};1`} dur={`${LOOP}s`} {...rep} />
                <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${0.53 + d};${0.54 + d};${0.85 + d};1`} dur={`${LOOP}s`} {...rep} />
              </ellipse>
            ))}
            <ellipse rx="20" ry="11" fill={p.outline} opacity="0.4" />
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -58;0 0;0 -9;0 0;0 0" keyTimes="0;0.4;0.48;0.53;0.57;0.61;1" dur={`${LOOP}s`} calcMode="spline" keySplines="0 0 1 1;0.2 0 0.4 1;0.6 0 1 0.7;0.2 0 0.5 1;0.5 0 0.8 1;0 0 1 1" {...rep} />
              <path d="M0 0C-7 -27 -36 -46 -36 -80A36 36 0 0 1 36 -80C36 -46 7 -27 0 0Z" fill={p.fabric} stroke={p.outline} strokeWidth="1.6" />
              <path d="M14 -113A36 36 0 0 1 36 -80C36 -46 7 -27 0 0C2 -30 22 -48 22 -80Q22 -100 14 -113Z" fill={shade(p.fabric, -0.22)} />
              <path d="M-15 -62V-84A15 15 0 0 1 15 -84V-62Z" fill={p.glow} stroke={p.outline} strokeWidth="1.4" />
            </g>
          </g>
        )}

        {p.showLabels && (
          <g>
            {callout(-470, -62, p.kitchen, p.kitchenSize, [1.75, 2.75, 0], 'left')}
            {callout(-470, 66, p.living, p.livingSize, [1.5, 4.6, 0.36], 'left')}
            {callout(590, 60, p.bedroom, p.bedroomSize, [8.35, 2.2, 0], 'right')}
            {callout(590, 172, p.outside, p.outsideSize, [10.75, 2.4, 0], 'right')}
          </g>
        )}

        {/* The roof, lifted off and hovering, with lines back to its corners */}
        {p.showRoof && (
          <g>
            <g stroke={p.ink} strokeWidth="1.8" strokeDasharray="7 7" opacity="0.75">
              {([[X0, Y1], [X1, Y0]] as const).map(([x, y]) => {
                const [a, b] = [S([x, y, H]), S([x, y, ROOF_Z])];
                return (
                  <path key={x} d={`M${a}L${b}`}>
                    <animate attributeName="stroke-dashoffset" values="14;0" dur="1s" {...rep} />
                  </path>
                );
              })}
            </g>
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 3;0 -10;0 3" dur="4s" {...soft} {...rep} />
              {/* Gable end, slope, eave board */}
              <Face u={U} ink={ink} fill={shade(p.plaster, -0.1)} p={[[rx1 - 0.28, ry0 + 0.28, ROOF_Z], [rx1 - 0.28, ry1 - 0.28, ROOF_Z], [rx1 - 0.28, ridge, RZ - 0.12]]} />
              <polygon points={arch('x', rx1 - 0.27, ridge - 0.26, ROOF_Z + 0.22, 0.52, 0.66)} fill={lit ? p.glow : p.outline} {...line} />
              <Face u={U} ink={ink} fill={shade(p.roof, -0.05)} p={[onSlope(rx0, 0), onSlope(rx1, 0), onSlope(rx1, 1), onSlope(rx0, 1)]} />
              {steps(9, 0, 1).map((t, i) => (
                <polygon key={t} points={poly([onSlope(rx0, i / 9), onSlope(rx1, i / 9), onSlope(rx1, (i + 0.32) / 9), onSlope(rx0, (i + 0.32) / 9)])} fill={shade(p.roof, -0.26)} opacity="0.55" />
              ))}
              {steps(30, rx0, rx1).map((x, i) => (
                <g key={x}>
                  <path d={`M${S(onSlope(x, 0))}L${S(onSlope(x, 1))}`} stroke={shade(p.roof, 0.2)} strokeWidth="3.4" opacity="0.65" />
                  <path d={`M${S(onSlope(x + 0.14, 0))}L${S(onSlope(x + 0.14, 1))}`} stroke={shade(p.roof, -0.42)} strokeWidth="1.5" />
                  {i % 7 === 3 && <polygon points={poly([onSlope(x - 0.13, 0.44), onSlope(x + 0.13, 0.44), onSlope(x + 0.13, 0.55), onSlope(x - 0.13, 0.55)])} fill={shade(p.roof, 0.4)} opacity="0.7" />}
                  <ellipse cx={S(onSlope(x, 1))[0]} cy={S(onSlope(x, 1))[1]} rx="5.4" ry="6.2" fill={shade(p.roof, -0.3)} {...line} />
                </g>
              ))}
              {/* Verge and ridge tiles */}
              <path d={`M${S(onSlope(rx1, 1))}L${S(onSlope(rx1, 0))}L${S([rx1, ry0, ROOF_Z])}`} fill="none" stroke={p.outline} strokeWidth="9" strokeLinejoin="round" />
              <path d={`M${S(onSlope(rx1, 1))}L${S(onSlope(rx1, 0))}L${S([rx1, ry0, ROOF_Z])}`} fill="none" stroke={p.cut} strokeWidth="6.4" strokeLinejoin="round" />
              <path d={`M${S(onSlope(rx0, 0))}L${S(onSlope(rx1, 0))}`} stroke={p.outline} strokeWidth="11" strokeLinecap="round" />
              <path d={`M${S(onSlope(rx0, 0))}L${S(onSlope(rx1, 0))}`} stroke={shade(p.roof, 0.12)} strokeWidth="8.6" strokeLinecap="round" strokeDasharray="13 3" />
              {/* Chimney */}
              {box(2.35, ridge + 0.55, ROOF_Z + 0.82, 0.5, 0.5, 1.05, p.plaster)}
              {box(2.27, ridge + 0.47, ROOF_Z + 1.87, 0.66, 0.66, 0.12, p.roof)}
              {[0, 1, 2, 3].map((i) => {
                const [cx, cy] = S([2.6, ridge + 0.8, ROOF_Z + 2.05]);
                return (
                  <circle key={i} cx={cx} cy={cy} r="6" fill={p.cut} opacity="0">
                    <animate attributeName="r" values="5;17" dur="4s" begin={`${-i}s`} {...rep} />
                    <animate attributeName="opacity" values="0;0.5;0" dur="4s" begin={`${-i}s`} {...rep} />
                    <animateTransform attributeName="transform" type="translate" values="0 0;34 -48" dur="4s" begin={`${-i}s`} {...rep} />
                  </circle>
                );
              })}
            </g>
          </g>
        )}
      </g>
    </svg>
  );
}
