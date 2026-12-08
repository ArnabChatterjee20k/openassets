import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { FONTS } from '@/lib/fonts';
import { Flicker, IsoBox, IsoCylinder, IsoGrid, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Link Cutting Machine',
  description:
    'Landing-page hero for Kerf: an isometric machine on a blueprint drafting table. A long URL ribbon unspools, passes a safety-scan arch, is chopped by a cutter (spark!) into short-link tags that ride out, while a stats gauge wiggles and a backup cabinet files copies. Loops seamlessly.',
  tags: ['hero', 'isometric', 'machine', 'blueprint', 'animated svg', 'link shortener'],
};

// Every SMIL duration divides this loop (4, 2, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 4 };

export const schema = z.object({
  sheetLabel: text('Title block').default('KERF · LINK CUTTER · SHEET 02'),
  shortLink: text('Short link on tags').default('kerf.to/winter'),
  paper: color('Blueprint paper').default('#0F3B8C'),
  table: color('Drafting table').default('#134AA8'),
  body: color('Machine body').default('#EAF2FF'),
  trim: color('Machine trim').default('#7FB2FF'),
  line: color('Drafting lines').default('#FFFFFF'),
  ribbon: color('URL ribbon').default('#FFFFFF'),
  pop: color('Safe light / spark').default('#FFDD00'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { paper: '#081631', table: '#10264F', body: '#C9D6EE', trim: '#4F7CC4' },
  paper: { paper: '#F4EFE6', table: '#E6DCC8', body: '#FFFFFF', trim: '#2F5FB3', line: '#1F3F7A', ribbon: '#FFFFFF', pop: '#E4572E' },
  brutal: { paper: '#FFFDF2', table: '#FFE45C', body: '#FFFFFF', trim: '#5C8AFF', line: '#000000', pop: '#FF5C8A' },
  moss: { paper: '#0E1A14', table: '#18291F', body: '#EAF2DC', trim: '#4E8A5B', line: '#EAF2DC', pop: '#B5E550' },
};

type P = z.infer<typeof schema>;

const U = 42;
const LOOP = scene.loop;
const OX = 545;
const OY = 236;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const rep = { repeatCount: 'indefinite' } as const;
/** Screen offset of one world unit along +x (the belt's travel direction). */
const DX: [number, number] = [C30 * U, 0.5 * U];

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140;
};

/** Group drawn in a right-facing plane (x = const): local u runs along +y, v runs down. */
const rightFace = (x: number, y: number, z: number) => {
  const [ex, ey] = S([x, y, z]);
  return `matrix(${-C30} 0.5 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)})`;
};
/** Group drawn in a left-facing plane (y = const): local u runs along +x, v runs down. */
const leftFace = (x: number, y: number, z: number) => {
  const [ex, ey] = S([x, y, z]);
  return `matrix(${C30} 0.5 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)})`;
};

function Gear({ r, teeth, fill, ink, dur, reverse }: { r: number; teeth: number; fill: string; ink: string; dur: number; reverse?: boolean }) {
  const d: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.78 : r;
    d.push(`${(Math.cos(a) * rr).toFixed(2)},${(Math.sin(a) * rr).toFixed(2)}`);
  }
  return (
    <g>
      <polygon points={d.join(' ')} fill={fill} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
        <animateTransform attributeName="transform" type="rotate" values={reverse ? '360;0' : '0;360'} dur={`${dur}s`} {...rep} />
      </polygon>
      <circle r={r * 0.28} fill={shade(fill, -0.3)} stroke={ink} strokeWidth="1" />
    </g>
  );
}

/** Blueprint callout: numbered bubble + leader line to a point. */
function Callout({ n, label, at, to, p }: { n: string; label: string; at: [number, number]; to: [number, number]; p: P }) {
  const w = label.length * 11 + 56;
  return (
    <g fontFamily={FONTS.pressstart} fontSize="11">
      <polyline points={`${to[0]},${to[1]} ${at[0]},${at[1] + 14} ${at[0]},${at[1] + 14}`} fill="none" stroke={p.line} strokeWidth="1.2" strokeDasharray="2 4" />
      <circle cx={to[0]} cy={to[1]} r="3.5" fill={p.line} />
      <rect x={at[0] - 4} y={at[1]} width={w} height={28} fill={p.paper} stroke={p.line} strokeWidth="1.4" />
      <rect x={at[0] - 4} y={at[1]} width={28} height={28} fill={p.line} />
      <text x={at[0] + 10} y={at[1] + 19} textAnchor="middle" fill={p.paper}>
        {n}
      </text>
      <text x={at[0] + 34} y={at[1] + 19} fill={p.line}>
        {label}
      </text>
    </g>
  );
}

export default function LinkCuttingMachine(p: P) {
  const dark = isDark(p.paper);
  const INK = dark ? 'rgba(6,16,44,0.75)' : 'rgba(20,30,60,0.6)';
  const ink = { stroke: INK, strokeWidth: 1.2 };
  const body = p.body;
  const steel = shade(p.trim, -0.15);

  // Moment: the blade chops at 50% of the loop.
  const chopTimes = '0;0.44;0.5;0.56;1';
  const [bladeX, bladeY] = S([8.5, 4, 1.05]);
  const [scanTopX, scanTopY] = S([4.75, 4, 3.55]);

  // Belt stripes (one per world unit), scrolled by exactly one unit per second.
  const stripes: ReactNode[] = [];
  for (let i = -1; i <= 14; i++) stripes.push(<polyline key={i} points={poly([[i, 3, 1.01], [i, 5, 1.01]])} stroke={shade(steel, -0.35)} strokeWidth="1.4" fill="none" />);
  // Text-like dashes on the URL ribbon, scrolling with the belt.
  const dashes: ReactNode[] = [];
  for (let i = -2; i < 9; i++) {
    for (let k = 0; k < 3; k++) {
      const x0 = i + k * 0.32;
      dashes.push(<polyline key={`${i}-${k}`} points={poly([[x0, 4, 1.04], [x0 + 0.2, 4, 1.04]])} stroke={p.trim} strokeWidth="2.2" strokeLinecap="round" fill="none" />);
    }
  }

  const drawers = [0.25, 1.05, 1.85];
  const bg = p.paper;
  const gridC = dark ? 'rgba(255,255,255,0.09)' : 'rgba(31,63,122,0.12)';
  const gridM = dark ? 'rgba(255,255,255,0.16)' : 'rgba(31,63,122,0.2)';

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <pattern id="lc-grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M30 0H0V30" fill="none" stroke={gridC} strokeWidth="1" />
        </pattern>
        <pattern id="lc-grid5" width="150" height="150" patternUnits="userSpaceOnUse">
          <path d="M150 0H0V150" fill="none" stroke={gridM} strokeWidth="1.5" />
        </pattern>
        <radialGradient id="lc-lift" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity={dark ? 0.14 : 0.4} />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lc-vig" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={dark ? 0.45 : 0.12} />
        </radialGradient>
        <radialGradient id="lc-spark">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor={p.pop} />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lc-pool">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.45" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <filter id="lc-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="lc-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="lc-belt">
          <polygon points={poly([[1, 3, 1], [14, 3, 1], [14, 5, 1], [1, 5, 1]]).split(' ').map((q) => q.split(',').map(Number)).map(([a, b]) => `${a + OX},${b + OY}`).join(' ')} />
        </clipPath>
        <clipPath id="lc-ribbon">
          <polygon points={poly([[1.2, 3.55, 1.02], [8.5, 3.55, 1.02], [8.5, 4.45, 1.02], [1.2, 4.45, 1.02]]).split(' ').map((q) => q.split(',').map(Number)).map(([a, b]) => `${a + OX},${b + OY}`).join(' ')} />
        </clipPath>
      </defs>

      {/* ── Blueprint sheet ── */}
      <rect width="1200" height="900" fill={bg} />
      <rect width="1200" height="900" fill="url(#lc-grid)" />
      <rect width="1200" height="900" fill="url(#lc-grid5)" />
      <rect width="1200" height="900" fill="url(#lc-lift)" />
      <rect x="28" y="28" width="1144" height="844" fill="none" stroke={p.line} strokeWidth="2" opacity="0.8" />
      <rect x="38" y="38" width="1124" height="824" fill="none" stroke={p.line} strokeWidth="1" opacity="0.4" strokeDasharray="3 6" />
      {/* title block */}
      <g fontFamily={FONTS.pressstart} fill={p.line}>
        <rect x="760" y="806" width="402" height="56" fill={bg} stroke={p.line} strokeWidth="1.5" />
        <line x1="760" y1="834" x2="1162" y2="834" stroke={p.line} strokeWidth="1" />
        <text x="774" y="826" fontSize="11">{p.sheetLabel.slice(0, 34)}</text>
        <text x="774" y="854" fontSize="9" opacity="0.75">SCALE 1:1 · REV 2026-12-08</text>
        <text x="1148" y="854" fontSize="9" textAnchor="end" fill={p.pop}>
          ■ SAFE
        </text>
      </g>
      {/* headline dimension: long → short */}
      <g fontFamily={FONTS.pressstart} fontSize="12" fill={p.line} stroke={p.line}>
        <line x1="120" y1="96" x2="560" y2="96" strokeWidth="1.4" />
        <line x1="120" y1="86" x2="120" y2="106" strokeWidth="1.4" />
        <line x1="560" y1="86" x2="560" y2="106" strokeWidth="1.4" />
        <rect x="262" y="84" width="156" height="24" fill={bg} stroke="none" />
        <text x="340" y="101" textAnchor="middle" stroke="none">
          111 CHARS
        </text>
        <path d="M580,96 L640,96 M630,89 L640,96 L630,103" fill="none" strokeWidth="2" />
        <line x1="660" y1="96" x2="760" y2="96" strokeWidth="1.4" />
        <line x1="660" y1="86" x2="660" y2="106" strokeWidth="1.4" />
        <line x1="760" y1="86" x2="760" y2="106" strokeWidth="1.4" />
        <rect x="672" y="84" width="76" height="24" fill={bg} stroke="none" />
        <text x="710" y="101" textAnchor="middle" stroke="none" fill={p.pop}>
          14
        </text>
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Drafting table ── */}
        <IsoBox x={-2} y={0} z={-0.5} w={17} d={10} h={0.5} color={p.table} u={U} ink={ink} />
        <IsoGrid x={-2} y={0} w={17} d={10} u={U} color={p.line} opacity={0.18} />

        {/* drafting triangle + pencil lying on the sheet */}
        <polygon points={poly([[-1.2, 6.4, 0.02], [1.6, 6.4, 0.02], [-1.2, 9.2, 0.02]])} fill={p.trim} fillOpacity="0.35" stroke={p.line} strokeWidth="1.4" />
        <polygon points={poly([[-0.6, 7.0, 0.03], [0.4, 7.0, 0.03], [-0.6, 8.0, 0.03]])} fill={p.table} stroke={p.line} strokeWidth="1" />
        <polygon points={poly([[1.2, 9.3, 0.02], [4.2, 8.5, 0.02], [4.3, 8.75, 0.02], [1.3, 9.55, 0.02]])} fill={p.pop} stroke={INK} strokeWidth="1" />
        <polygon points={poly([[4.2, 8.5, 0.02], [4.75, 8.5, 0.02], [4.3, 8.75, 0.02]])} fill={shade(p.body, -0.2)} stroke={INK} strokeWidth="1" />

        {/* soft cast shadows (light from upper left) */}
        <g fill="#020818" opacity="0.35" filter="url(#lc-blur)">
          <polygon points={poly([[1, 5, 0.01], [14, 5, 0.01], [14.4, 6.2, 0.01], [1.4, 6.2, 0.01]])} />
          <polygon points={poly([[7.4, 5.6, 0.01], [9.6, 5.6, 0.01], [10.2, 7.4, 0.01], [8, 7.4, 0.01]])} />
          <polygon points={poly([[10.5, 8.2, 0.01], [12.7, 8.2, 0.01], [13.3, 9.8, 0.01], [11.1, 9.8, 0.01]])} />
          <ellipse cx={S([-0.8, 4.6, 0])[0]} cy={S([-0.8, 4.6, 0])[1] + 10} rx="46" ry="20" />
        </g>

        {/* ── Spool feeding the long URL ── */}
        <IsoCylinder x={-0.8} y={4} z={0} r={0.25} h={0.9} color={steel} u={U} ink={ink} />
        <IsoCylinder x={-0.8} y={4} z={0.9} r={1.25} h={0.7} color={p.ribbon} u={U} ink={ink} />
        {(() => {
          const [cx, cy] = S([-0.8, 4, 1.6]);
          return (
            <g transform={`translate(${cx} ${cy}) scale(1 0.577)`}>
              <circle r={U * 1.0} fill="none" stroke={p.trim} strokeWidth="2" strokeDasharray="6 6">
                <animateTransform attributeName="transform" type="rotate" values="0;360" dur="2s" {...rep} />
              </circle>
              <circle r={U * 0.35} fill={steel} stroke={INK} />
              <line x1={0} y1={0} x2={U * 0.3} y2={0} stroke={INK} strokeWidth="2">
                <animateTransform attributeName="transform" type="rotate" values="0;360" dur="2s" {...rep} />
              </line>
            </g>
          );
        })()}

        {/* ── back halves: scanner pillar, cutter wall ── */}
        <IsoBox x={4.5} y={2.3} z={0} w={0.5} d={0.5} h={3.2} color={body} u={U} ink={ink} />
        <IsoBox x={7.5} y={2.3} z={0} w={2} d={0.6} h={2.6} color={body} u={U} ink={ink} />

        {/* ── Conveyor ── */}
        {[2, 6, 10, 13].map((x) => (
          <IsoBox key={x} x={x} y={4.6} z={0} w={0.3} d={0.3} h={0.6} color={steel} u={U} ink={ink} />
        ))}
        <IsoBox x={1} y={3} z={0.6} w={13} d={2} h={0.4} color={p.trim} u={U} ink={ink} />
        <g clipPath="url(#lc-belt)" transform={`translate(${-OX} ${-OY})`}>
          <g transform={`translate(${OX} ${OY})`}>
            <g>
              <animateTransform attributeName="transform" type="translate" values={`0 0;${DX[0].toFixed(2)} ${DX[1].toFixed(2)}`} dur="1s" {...rep} />
              {stripes}
            </g>
          </g>
        </g>
        {/* the long URL ribbon, flowing into the cutter */}
        <polygon points={poly([[-0.2, 3.55, 1.3], [1.2, 3.55, 1.02], [1.2, 4.45, 1.02], [-0.2, 4.45, 1.3]])} fill={shade(p.ribbon, -0.1)} stroke={INK} strokeWidth="1" />
        <polygon points={poly([[1.2, 3.55, 1.02], [8.5, 3.55, 1.02], [8.5, 4.45, 1.02], [1.2, 4.45, 1.02]])} fill={p.ribbon} stroke={INK} strokeWidth="1" />
        <g clipPath="url(#lc-ribbon)" transform={`translate(${-OX} ${-OY})`}>
          <g transform={`translate(${OX} ${OY})`}>
            <g>
              <animateTransform attributeName="transform" type="translate" values={`0 0;${DX[0].toFixed(2)} ${DX[1].toFixed(2)}`} dur="1s" {...rep} />
              {dashes}
            </g>
          </g>
        </g>

        {/* ── Scan beam (inside the arch) ── */}
        <polygon points={poly([[4.75, 2.8, 1.05], [4.75, 5.2, 1.05], [4.75, 5.2, 3.2], [4.75, 2.8, 3.2]])} fill={p.pop} opacity="0.12" />
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${-2 * U};0 0`} dur="1s" {...rep} calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
          <polyline points={poly([[4.75, 2.8, 1.1], [4.75, 5.2, 1.1]])} stroke={p.pop} strokeWidth="3" filter="url(#lc-glow)" />
        </g>

        {/* ── Blade (between the cutter walls) ── */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 ${-1.15 * U};0 ${-1.15 * U};0 0;0 ${-1.15 * U};0 ${-1.15 * U}`} keyTimes={chopTimes} dur={`${LOOP}s`} {...rep} />
          <polygon points={poly([[8.5, 3.1, 1.05], [8.5, 4.9, 1.05], [8.5, 4.9, 2.3], [8.5, 3.1, 2.6]])} fill={shade(body, -0.05)} stroke={INK} strokeWidth="1.2" />
          <polyline points={poly([[8.5, 3.1, 1.08], [8.5, 4.9, 1.08]])} stroke="#ffffff" strokeWidth="2" />
        </g>

        {/* ── Short-link tags riding out (two per loop, 2 s apart) ── */}
        {[0, 1].map((k) => {
          const [lx, ly] = S([10.0, 4.0, 1.38]);
          return (
            <g key={k} opacity="0">
              <animateTransform attributeName="transform" type="translate" values={`0 0;${(DX[0] * 3.4).toFixed(2)} ${(DX[1] * 3.4).toFixed(2)}`} dur="2s" begin={`-${k}s`} {...rep} />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur="2s" begin={`-${k}s`} {...rep} />
              <IsoBox x={9.5} y={3.45} z={1.0} w={1.0} d={1.1} h={0.35} color={p.ribbon} u={U} ink={ink} />
              <polygon points={poly([[9.7, 3.6, 1.36], [10.0, 3.6, 1.36], [10.0, 3.9, 1.36], [9.7, 3.9, 1.36]])} fill={p.pop} />
              <g transform={`translate(${lx} ${ly}) matrix(${C30} 0.5 ${-C30} 0.5 0 0)`}>
                <text x="-6" y="3" fontFamily={FONTS.pressstart} fontSize="6" fill={shade(p.trim, -0.4)}>
                  {p.shortLink.slice(0, 14)}
                </text>
              </g>
            </g>
          );
        })}

        {/* ── front halves: scanner pillar + beam, cutter wall + roof ── */}
        <IsoBox x={4.5} y={5.2} z={0} w={0.5} d={0.5} h={3.2} color={body} u={U} ink={ink} />
        <IsoBox x={4.4} y={2.2} z={3.2} w={0.7} d={3.6} h={0.45} color={body} u={U} ink={ink} />

        {/* reject bin for blocked links, fed by a chute off the scanner */}
        <polygon points={poly([[4.4, 5.7, 1.0], [5.1, 5.7, 1.0], [5.1, 6.7, 0.9], [4.4, 6.7, 0.9]])} fill={shade(p.trim, -0.25)} stroke={INK} strokeWidth="1.1" />
        <IsoBox x={3.9} y={6.7} z={0} w={1.6} d={1.3} h={0.9} color={shade(p.trim, -0.35)} u={U} ink={ink} />
        <polygon points={poly([[4.05, 6.85, 0.91], [5.35, 6.85, 0.91], [5.35, 7.85, 0.91], [4.05, 7.85, 0.91]])} fill={shade(p.trim, -0.6)} />
        {/* a crumpled bad link sticking out */}
        <polygon points={poly([[4.4, 7.1, 0.9], [5.0, 7.3, 1.3], [4.7, 7.6, 1.15], [4.3, 7.4, 1.0]])} fill={p.ribbon} stroke={INK} strokeWidth="1" />
        <g transform={leftFace(3.9, 8.0, 0.75)}>
          <path d={`M${0.5 * U},${-0.3 * U} l${0.5 * U},${0.5 * U} m0,${-0.5 * U} l${-0.5 * U},${0.5 * U}`} stroke={p.line} strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* a rejected link drops in every 2 s */}
        <g opacity="0">
          <animateTransform attributeName="transform" type="translate" values={`0 0;${(-C30 * U * 1.1).toFixed(1)} ${(0.5 * U * 1.1 + 0.5 * U).toFixed(1)}`} dur="2s" begin="-0.8s" {...rep} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.7;0.8" dur="2s" begin="-0.8s" {...rep} />
          <polygon points={poly([[4.55, 5.75, 1.05], [4.95, 5.75, 1.05], [4.95, 6.15, 1.05], [4.55, 6.15, 1.05]])} fill={p.ribbon} stroke={INK} strokeWidth="1" />
        </g>
        {/* scanner status lamp: cyan while scanning, safety yellow on pass */}
        <circle cx={scanTopX} cy={scanTopY - 6} r="14" fill={p.pop} opacity="0.35" filter="url(#lc-blur)">
          <animate attributeName="opacity" values="0.1;0.1;0.6;0.6;0.1" keyTimes="0;0.3;0.36;0.9;1" dur={`${LOOP}s`} {...rep} />
        </circle>
        <circle cx={scanTopX} cy={scanTopY - 6} r="7" stroke={INK} strokeWidth="1.2">
          <animate attributeName="fill" values={`${p.trim};${p.trim};${p.pop};${p.pop};${p.trim}`} keyTimes="0;0.3;0.36;0.9;1" dur={`${LOOP}s`} {...rep} calcMode="discrete" />
        </circle>
        {/* scanner face label */}
        <g transform={rightFace(5.1, 2.5, 3.6)}>
          <text x="8" y="12" fontFamily={FONTS.pressstart} fontSize="8" fill={shade(p.trim, -0.45)}>
            SCAN
          </text>
        </g>

        <IsoBox x={7.5} y={5.1} z={0} w={2} d={0.6} h={2.6} color={body} u={U} ink={ink} />
        {/* gears on the cutter's front wall */}
        <g transform={leftFace(7.5, 5.7, 0)}>
          <g transform={`translate(${0.62 * U} ${-1.55 * U})`}>
            <Gear r={17} teeth={10} fill={p.trim} ink={INK} dur={2} />
          </g>
          <g transform={`translate(${1.36 * U} ${-1.05 * U})`}>
            <Gear r={12} teeth={8} fill={shade(p.trim, 0.25)} ink={INK} dur={1} reverse />
          </g>
          {/* status LEDs */}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={0.3 * U + i * 14} y={-0.55 * U} width="8" height="8" fill={i === 1 ? p.pop : p.trim} stroke={INK} strokeWidth="1">
              <Flicker dur={LOOP} seed={i + 3} low={0.25} />
            </rect>
          ))}
        </g>
        <IsoBox x={7.3} y={2.1} z={2.6} w={2.4} d={3.8} h={0.9} color={body} u={U} ink={ink} />
        <IsoBox x={7.8} y={2.6} z={3.5} w={1.4} d={2.8} h={0.25} color={p.trim} u={U} ink={ink} />
        {/* stats gauge on the roof's right face */}
        <g transform={rightFace(9.7, 2.6, 3.45)}>
          <rect x="0" y="4" width={U * 2.6} height={U * 0.75} fill={shade(p.paper, -0.1)} stroke={INK} strokeWidth="1.2" />
          <g transform={`translate(${U * 0.55} ${U * 0.7})`}>
            <path d={`M${-U * 0.38},0 A${U * 0.38},${U * 0.38} 0 0 1 ${U * 0.38},0`} fill="none" stroke={p.trim} strokeWidth="3" />
            <line x1="0" y1="0" x2="0" y2={-U * 0.32} stroke={p.pop} strokeWidth="2.5" strokeLinecap="round">
              <animateTransform attributeName="transform" type="rotate" values="-50;20;-10;45;-50" keyTimes="0;0.3;0.5;0.75;1" dur={`${LOOP}s`} {...rep} />
            </line>
          </g>
          {/* mini bar chart: private click stats */}
          {[0.3, 0.5, 0.42, 0.62].map((h, i) => (
            <rect key={i} x={U * (1.15 + i * 0.32)} y={U * (0.74 - h)} width={U * 0.2} height={U * h} fill={i === 3 ? p.pop : p.trim}>
              <animate attributeName="height" values={`${U * h};${U * h * 0.6};${U * h}`} dur="2s" begin={`-${i * 0.4}s`} {...rep} />
              <animate attributeName="y" values={`${U * (0.74 - h)};${U * (0.74 - h * 0.6)};${U * (0.74 - h)}`} dur="2s" begin={`-${i * 0.4}s`} {...rep} />
            </rect>
          ))}
        </g>

        {/* ── Spark + SNIP (the moment) ── */}
        <g transform={`translate(${bladeX} ${bladeY})`}>
          <circle r="0" fill="url(#lc-spark)">
            <animate attributeName="r" values="0;0;46;0;0" keyTimes={chopTimes} dur={`${LOOP}s`} {...rep} />
          </circle>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <line key={i} x1={Math.cos(a) * 10} y1={Math.sin(a) * 6} x2={Math.cos(a) * 34} y2={Math.sin(a) * 20} stroke={p.pop} strokeWidth="2.5" strokeLinecap="round" opacity="0">
                <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.49;0.5;0.58;1" dur={`${LOOP}s`} {...rep} />
              </line>
            );
          })}
        </g>
        <text x={bladeX + 46} y={bladeY - 74} fontFamily={FONTS.pressstart} fontSize="16" fill={p.pop} opacity="0" stroke={p.paper} strokeWidth="4" paintOrder="stroke">
          SNIP!
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.49;0.5;0.62;0.68;1" dur={`${LOOP}s`} {...rep} />
        </text>

        {/* ── Backup cabinet, front right ── */}
        <IsoBox x={10.5} y={6.6} z={0} w={2.2} d={1.6} h={2.7} color={body} u={U} ink={ink} />
        {drawers.map((z, i) => (
          <g key={i}>
            <polygon points={poly([[10.7, 8.2, z], [12.5, 8.2, z], [12.5, 8.2, z + 0.7], [10.7, 8.2, z + 0.7]])} fill={shade(body, -0.18)} stroke={INK} strokeWidth="1.1" />
            <polyline points={poly([[11.35, 8.2, z + 0.45], [11.85, 8.2, z + 0.45]])} stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
            <polygon points={poly([[12.0, 8.2, z + 0.15], [12.35, 8.2, z + 0.15], [12.35, 8.2, z + 0.35], [12.0, 8.2, z + 0.35]])} fill={i === 0 ? p.pop : p.trim}>
              {i === 0 && <animate attributeName="opacity" values="1;0.3;1" dur="1s" {...rep} />}
            </polygon>
          </g>
        ))}
        {/* slot + copy cards dropping in */}
        <polygon points={poly([[11.0, 7.1, 2.71], [12.2, 7.1, 2.71], [12.2, 7.5, 2.71], [11.0, 7.5, 2.71]])} fill={shade(body, -0.55)} />
        {[0, 1].map((k) => (
          <g key={k} opacity="0">
            <animateTransform attributeName="transform" type="translate" values={`0 ${-1.6 * U};0 ${-0.2 * U};0 ${0.25 * U}`} keyTimes="0;0.7;1" dur="2s" begin={`-${k + 0.5}s`} {...rep} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.75;0.9" dur="2s" begin={`-${k + 0.5}s`} {...rep} />
            <polygon points={poly([[11.15, 7.3, 2.7], [12.05, 7.3, 2.7], [12.05, 7.3, 3.35], [11.15, 7.3, 3.35]])} fill={p.ribbon} stroke={INK} strokeWidth="1" />
            <polyline points={poly([[11.3, 7.3, 3.15], [11.8, 7.3, 3.15]])} stroke={p.trim} strokeWidth="2" />
            <polyline points={poly([[11.3, 7.3, 2.95], [11.65, 7.3, 2.95]])} stroke={p.trim} strokeWidth="2" />
          </g>
        ))}
        <g transform={rightFace(12.7, 6.75, 2.45)}>
          <text x="4" y="10" fontFamily={FONTS.pressstart} fontSize="8" fill={shade(p.trim, -0.45)}>
            BACKUP 03:00
          </text>
        </g>
      </g>

      {/* ── Blueprint callouts ── */}
      <Callout n="1" label="SAFETY SCAN" at={[96, 170]} to={[OX + S([4.75, 3.2, 3.65])[0], OY + S([4.75, 3.2, 3.65])[1]]} p={p} />
      <Callout n="2" label="CUT TO SLUG" at={[640, 150]} to={[OX + S([8.4, 3, 3.9])[0], OY + S([8.4, 3, 3.9])[1]]} p={p} />
      <Callout n="3" label="NIGHTLY BACKUP" at={[900, 560]} to={[OX + S([12.7, 7.4, 2.2])[0], OY + S([12.7, 7.4, 2.2])[1]]} p={p} />
      <Callout n="4" label="PRIVATE STATS" at={[910, 290]} to={[OX + S([9.7, 3.4, 3.1])[0], OY + S([9.7, 3.4, 3.1])[1]]} p={p} />
      <Callout n="5" label="BLOCKED" at={[96, 640]} to={[OX + S([4.2, 7.6, 0.9])[0], OY + S([4.2, 7.6, 0.9])[1]]} p={p} />

      <rect width="1200" height="900" fill="url(#lc-vig)" pointerEvents="none" />
    </svg>
  );
}
