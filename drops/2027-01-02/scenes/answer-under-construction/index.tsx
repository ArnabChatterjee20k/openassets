import type { ReactNode } from 'react';
import type { SVGProps } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Answer Under Construction',
  description:
    'Landing-page hero: an open notebook on a drafting desk is a building site. The question is drawn flat, a small crew has put up the answer in blocks, and a crane keeps bringing back the dot for the i. Loops seamlessly.',
  tags: ['hero', 'isometric', 'notes app', 'ai agent', 'construction', 'desk', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  title: text('Note title').default('Porto trip'),
  question: text('Question').default('When do we fly?'),
  answer: text('Answer (1 short word)').default('friday'),
  source: text('Source line').default('From: Call with Ines'),
  desk: color('Desk mat').default('#0B2E72'),
  page: color('Page').default('#1D5BC6'),
  ink: color('Lines and writing').default('#EAF2FF'),
  block: color('Answer blocks').default('#FFFFFF'),
  blockSide: color('Block sides').default('#7FB2FF'),
  dot: color('The dot').default('#FFDD00'),
  crane: color('Crane').default('#BBD5FF'),
  crew: color('Crew overalls').default('#4E8DF0'),
  light: color('Lamp light').default('#FFF3C2'),
  lamp: toggle('Lamp on').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  daylight: { lamp: false, desk: '#D9CBB0', page: '#FFFDF6', ink: '#1B1B1B', block: '#E4472B', blockSide: '#A62A14', dot: '#F2B90F', crane: '#1D4E9E', crew: '#1D4E9E', light: '#FFFFFF', title: 'Lease', question: 'Are pets allowed?', answer: 'small', source: 'From: Lease, page 6' },
  'green-room': { desk: '#0C1D15', page: '#23553B', ink: '#EAF2DC', block: '#D6F08A', blockSide: '#6FA348', dot: '#FF9F43', crane: '#9DC79A', crew: '#3E8F5C', light: '#FFE9B0', title: 'Garden log', question: 'When to sow peas?', answer: 'april', source: 'From: Last spring' },
  'late-shift': { desk: '#1E060B', page: '#6A1628', ink: '#FFE8E0', block: '#FFE8E0', blockSide: '#E0607A', dot: '#F7B32B', crane: '#F0A79A', crew: '#C22A48', light: '#FFD9A0', title: 'Bar stock', question: 'What ran out?', answer: 'limes', source: 'From: Saturday close' },
  lilac: { lamp: false, desk: '#C9BDE6', page: '#FAF7FF', ink: '#231942', block: '#6B57EA', blockSide: '#3E2EAE', dot: '#F49CBB', crane: '#7C6CC4', crew: '#F49CBB', light: '#FFFFFF', title: 'Team call', question: 'Who has the keys?', answer: 'mika', source: 'From: 9 December' },
};

type P = z.infer<typeof schema>;

const LOOP = scene.loop;
const U = 36;
const C30 = Math.cos(Math.PI / 6);
const OX = 500, OY = 318;
const PW = 16.4, PD = 11.4; // page
const S = (q: P3) => iso(q, U);
const poly = (ps: P3[]) => pts(ps, U);
const quad = (x: number, y: number, w: number, d: number, zz = 0) => poly([[x, y, zz], [x + w, y, zz], [x + w, y + d, zz], [x, y + d, zz]]);
/** Flat writing on the ground, reading along x. */
const flat = (x: number, y: number, zz = 0) => { const [a, b] = S([x, y, zz]); return `matrix(${C30} 0.5 ${-C30} 0.5 ${a} ${b})`; };

const G: Record<string, string> = {
  a: '    /    /### /   #/ ###/#  #/ ###', b: '#   /#   /### /#  #/#  #/#  #/### ', c: '   /   / ##/#  /#  /#  / ##', d: '   #/   #/ ###/#  #/#  #/#  #/ ###',
  e: '    /    / ## /#  #/####/#   / ###', f: ' ##/#  /###/#  /#  /#  /#  ', g: '    / ###/#  #/#  #/ ###/   #/### ', h: '#   /#   /### /#  #/#  #/#  #/#  #',
  i: '@/ /#/#/#/#/#', j: '  @/   /  #/  #/  #/# #/ # ', k: '#   /#   /#  #/# # /##  /# # /#  #', l: '#/#/#/#/#/#/#', m: '     /     /#### /# # #/# # #/# # #/# # #',
  n: '    /    /### /#  #/#  #/#  #/#  #', o: '    /    / ## /#  #/#  #/#  #/ ## ', p: '    /### /#  #/#  #/### /#   /#   ', q: '    / ###/#  #/#  #/ ###/   #/   #',
  r: '   /   /# #/## /#  /#  /#  ', s: '    /    / ###/#   / ## /   #/### ', t: ' # / # /###/ # / # / # / ##', u: '    /    /#  #/#  #/#  #/#  #/ ###', v: '   /   /# #/# #/# #/# #/ # ',
  w: '     /     /# # #/# # #/# # #/# # #/ # # ', x: '   /   /# #/# #/ # /# #/# #', y: '#  #/#  #/#  #/ ###/   #/   #/### ', z: '    /    /####/  # / #  /#   /####',
  '0': ' ## /#  #/#  #/#  #/#  #/#  #/ ## ', '1': ' # /## / # / # / # / # /###', '2': ' ## /#  #/   #/  # / #  /#   /####', '3': '### /   #/   #/ ## /   #/   #/### ', '4': '#  #/#  #/#  #/####/   #/   #/   #',
  '5': '####/#   /### /   #/   #/#  #/ ## ', '6': ' ## /#   /#   /### /#  #/#  #/ ## ', '7': '####/   #/   #/  # / #  / #  / #  ', '8': ' ## /#  #/#  #/ ## /#  #/#  #/ ## ', '9': ' ## /#  #/#  #/ ###/   #/   #/ ## ',
  '.': ' / / / / / /#', ':': ' / / /#/ / /#', '-': '   /   /   /   /###/   /   ', '!': '#/#/#/#/#/ /#', '€': '  ##/ #  /####/ #  /####/ #  /  ##', '%': '#  #/   #/  # / ## / #  /#   /#  #',
};
function spell(word: string) {
  const cells: { c: number; r: number }[] = [];
  let x = 0;
  let dot: { c: number; r: number } | null = null;
  for (const ch of word.toLowerCase()) {
    const rows = G[ch]?.split('/');
    if (!rows) { x += 3; continue; }
    rows.forEach((row, j) => [...row].forEach((m, c) => {
      if (m === '@' && !dot) dot = { c: x + c, r: 6 - j };
      else if (m !== ' ') cells.push({ c: x + c, r: 6 - j });
    }));
    x += rows[0].length + 1;
  }
  return { cells: cells.sort((a, b) => a.c - b.c || a.r - b.r), width: Math.max(1, x - 1), dot: dot ?? { c: x, r: 0 } };
}

function Cube({ x, y, zz, w, d, h, front, side, top, line }: { x: number; y: number; zz: number; w: number; d: number; h: number; front: string; side: string; top: string; line?: string }) {
  const X = x + w, Y = y + d, Z = zz + h;
  // Without a line colour each plane gets only a faint seam of its own colour.
  const s = (c: string) => ({ fill: c, stroke: line ?? shade(c, -0.09), strokeWidth: 0.9, strokeLinejoin: 'round' as const });
  return (
    <>
      <polygon points={poly([[x, Y, zz], [X, Y, zz], [X, Y, Z], [x, Y, Z]])} {...s(front)} />
      <polygon points={poly([[X, y, zz], [X, Y, zz], [X, Y, Z], [X, y, Z]])} {...s(side)} />
      <polygon points={poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]])} {...s(top)} />
    </>
  );
}

/** Eased multi-stop SMIL values shared by everything the crane moves. */
const stops = (ts: number[]) => ({ keyTimes: ts.join(';'), calcMode: 'spline' as const, keySplines: ts.slice(1).map(() => '0.45 0 0.55 1').join(';'), dur: `${LOOP}s`, repeatCount: 'indefinite' });
const swing = (dur: number, values: string, extra: SVGProps<SVGAnimateTransformElement> = {}) => <animateTransform attributeName="transform" type="rotate" values={values} dur={`${dur}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" {...extra} />;

/** A crew member about one unit tall, feet at (x, y, z). `arm` draws whatever the hands do. */
function Crew({ x, y, zz = 0, p, children, flip }: { x: number; y: number; zz?: number; p: P; children?: ReactNode; flip?: boolean }) {
  const [a, b] = S([x, y, zz]);
  const line = shade(p.desk, -0.55);
  const s = { stroke: line, strokeWidth: 1.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <g transform={`translate(${a} ${b}) scale(${flip ? -1.15 : 1.15} 1.15)`}>
      <ellipse cx="-4" cy="2" rx="14" ry="6" fill="#000" opacity="0.28" />
      <path d="M-6 0v-15h5v15zM1 1v-16h5v16z" fill={shade(p.crew, -0.35)} {...s} />
      <path d="M-8 -13c0 -14 2 -18 8 -18s8 4 8 18z" fill={p.crew} {...s} />
      <circle cx="0" cy="-37" r="7" fill="#E9B896" {...s} />
      <path d="M-9 -38c0 -12 18 -12 18 0zM-11 -38h22" fill={p.block} {...s} />
      {children}
    </g>
  );
}

export default function AnswerUnderConstruction(p: P) {
  const line = shade(p.desk, -0.55);
  const soft = { stroke: line, strokeWidth: 1.2 };
  const word = spell(p.answer);
  const b = Math.min(0.6, 14.2 / (word.width + 1));
  const wx = 1, wy = 7.9, wd = 0.6; // the word's back-left foot
  const dotAt: P3 = [wx + word.dot.c * b, wy, word.dot.r * b];
  const endX = wx + word.width * b;

  // Pale blocks take their tops from the side colour, so the fronts stay the brightest plane and spell the word.
  const pale = [1, 3, 5].reduce((n, i) => n + parseInt(p.block.slice(i, i + 2), 16), 0) > 560;
  const top = pale ? shade(p.blockSide, 0.32) : shade(p.block, 0.32);
  const side = pale ? shade(p.blockSide, -0.16) : p.blockSide;
  const lastTop = Math.max(0, ...word.cells.filter((k) => k.c === word.width - 1).map((k) => k.r + 1));
  const dot = { front: p.dot, side: shade(p.dot, -0.24), top: shade(p.dot, 0.45) };

  // ---- crane choreography, in world units relative to the dot's home ----
  // Rests on the i, hops off to the far end, gets caught and carried back, lands (t = 0.55).
  const JIB = 9.3;
  const far = Math.min(7.4, 15.2 - dotAt[0]);
  const move = (dx: number, dz: number) => `${(dx * C30 * U).toFixed(1)} ${((dx / 2 - dz) * U).toFixed(1)}`;
  const capTop = dotAt[2] + b; // top of the cube at home
  const gap = (dz: number) => JIB - capTop - dz; // cable length when the hook holds the cube at dz
  const hold = Math.max(1, 5.6 - capTop); // height it is carried at
  const cubeT = [0, 0.14, 0.17, 0.2, 0.23, 0.26, 0.33, 0.45, 0.545, 0.56, 0.575, 1];
  const cubeV = [[0, 0], [0, 0], [far * 0.25, hold + 0.5], [far * 0.5, hold + 1.1], [far * 0.78, hold + 0.7], [far, 1.2], [far, hold], [0, hold], [0, 0], [0, 0.14], [0, 0], [0, 0]];
  const trolleyT = [0, 0.26, 0.33, 0.45, 0.62, 0.72, 0.92, 1];
  const trolleyV = [far, far, far, 0, 0, 0, far, far].map((d) => move(d, 0));
  const cableT = [0, 0.26, 0.33, 0.45, 0.545, 0.6, 0.72, 0.92, 1];
  const cableV = [gap(1.2), gap(1.2), gap(hold), gap(hold), gap(0), gap(0), gap(hold), gap(1.2), gap(1.2)].map((g) => (g * U).toFixed(1));
  const jib = S([dotAt[0] + b / 2, wy + wd / 2, JIB]);
  const mast: P3 = [-0.9, wy + wd / 2, 0];
  const LAND = '0;0.544;0.55;0.6;0.8;1';

  const bar = (q: P3[], w = 3, c = p.crane) => <polyline points={poly(q)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  const truss = (from: number, to: number) => {
    const y = mast[1], out: ReactNode[] = [];
    for (let x = from, k = 0; x < to - 0.01; x += 0.8, k++) out.push(<g key={k}>{bar([[x, y, JIB], [x + 0.4, y, JIB + 0.75], [x + 0.8, y, JIB]], 2)}</g>);
    return <>{bar([[from, y, JIB], [to, y, JIB]], 4.5)}{bar([[from, y, JIB + 0.75], [to, y, JIB + 0.75]], 3)}{out}</>;
  };
  const writing = (x: number, y: number, size: number, s: string, room: number, rest: SVGProps<SVGTextElement> = {}) => (
    <text transform={flat(x, y)} fontFamily="'Rubik Mono One','Arial Black',sans-serif" fontSize={Math.min(size, (room * U) / (s.length * 0.83))} letterSpacing="-0.02em" fill={p.ink} {...rest}>{s}</text>
  );

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="ac-pool" cx="0.54" cy="0.5" r="0.62">
          <stop offset="0" stopColor={p.light} stopOpacity={p.lamp ? 0.4 : 0.5} />
          <stop offset="0.5" stopColor={p.light} stopOpacity={p.lamp ? 0.12 : 0.22} />
          <stop offset="1" stopColor={p.light} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ac-edge" cx="0.52" cy="0.5" r="0.78">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={p.lamp ? 0.5 : 0.14} />
        </radialGradient>
        <radialGradient id="ac-halo">
          <stop offset="0" stopColor={p.dot} stopOpacity="0.7" />
          <stop offset="1" stopColor={p.dot} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ac-cone" x1="0.6" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={p.light} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.light} stopOpacity="0" />
        </linearGradient>
        <filter id="ac-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
        <filter id="ac-haze" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="20" /></filter>
        <filter id="ac-near" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>

      {/* ── Drafting mat, edge to edge ── */}
      <rect width="1200" height="900" fill={p.desk} />
      <g transform={`translate(${OX} ${OY})`}>
        <g stroke={p.ink} fill="none">
          {Array.from({ length: 61 }, (_, i) => i - 26).map((i) => (
            <g key={i} opacity={i % 5 ? 0.07 : 0.2} strokeWidth={i % 5 ? 1 : 1.6}>
              <polyline points={poly([[i, -26, 0], [i, 30, 0]])} />
              <polyline points={poly([[-26, i, 0], [34, i, 0]])} />
            </g>
          ))}
        </g>
      </g>
      <rect width="1200" height="900" fill="url(#ac-pool)">
        {p.lamp && <animate attributeName="opacity" values="1;0.86;1" dur="4s" repeatCount="indefinite" />}
      </rect>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Older notebooks, top left ── */}
        <g transform={`translate(${S([-3.2, 1.8, 0]).join(' ')})`}>
        <polygon points={quad(-8.4, 0.9, 5.4, 6.3)} fill="#000" opacity="0.35" filter="url(#ac-blur)" />
        {[0, 1, 2, 3].map((k) => {
          const c = [p.blockSide, shade(p.page, -0.25), p.block, p.crew][k];
          const x = -8.2 + [0, 0.3, -0.1, 0.25][k], y = 0.6 + [0, -0.2, 0.15, 0.1][k];
          return (
            <g key={k}>
              <IsoBox x={x} y={y} z={k * 0.62} w={4.9} d={5.6} h={0.56} color={c} u={U} ink={soft} />
              <polygon points={poly([[x + 0.3, y + 5.6, k * 0.62 + 0.13], [x + 4.9, y + 5.6, k * 0.62 + 0.13], [x + 4.9, y + 5.6, k * 0.62 + 0.43], [x + 0.3, y + 5.6, k * 0.62 + 0.43]])} fill={shade(p.ink, 0.5)} opacity="0.8" />
            </g>
          );
        })}
        <polygon points={quad(-7.3, 1.9, 2.9, 1.5, 2.43)} fill={p.ink} {...soft} />
        <path d="M6 20h62M6 36h40" transform={flat(-7.2, 1.9, 2.43)} stroke={p.page} strokeWidth="6" />
        </g>

        {/* ── Desk lamp, back right ── */}
        {(() => {
          const base: P3 = [14.6, -4.4, 0], elbow: P3 = [16.6, -4.4, 6.2], head: P3 = [12.2, -3.4, 8.3];
          const [hx, hy] = S(head);
          return (
            <g>
              <ellipse cx={S(base)[0] - 14} cy={S(base)[1] + 10} rx="86" ry="40" fill="#000" opacity="0.35" filter="url(#ac-blur)" />
              <IsoCylinder x={base[0]} y={base[1]} r={1.3} h={0.35} color={p.crane} u={U} ink={soft} />
              <polyline points={poly([[base[0], base[1], 0.35], elbow, head])} fill="none" stroke={line} strokeWidth="13" strokeLinejoin="round" strokeLinecap="round" />
              <polyline points={poly([[base[0], base[1], 0.35], elbow, head])} fill="none" stroke={p.crane} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
              <circle cx={S(elbow)[0]} cy={S(elbow)[1]} r="10" fill={p.blockSide} {...soft} />
              {p.lamp && (
                <g opacity="0.42" filter="url(#ac-haze)">
                  <polygon points={`${hx - 52},${hy + 40} ${hx + 18},${hy + 50} ${hx + 20},${hy + 400} ${hx - 500},${hy + 320}`} fill="url(#ac-cone)">
                    <Flicker dur={LOOP} seed={4} low={0.86} />
                  </polygon>
                </g>
              )}
              <g transform={`translate(${hx} ${hy}) rotate(14)`}>
                <ellipse cx="-16" cy="38" rx="50" ry="18" fill={p.lamp ? p.light : shade(p.crane, -0.5)} {...soft} />
                <path d="M-66 38C-62 -4 -36 -24 -8 -24s46 22 42 62c-12 -24 -86 -24 -100 0z" fill={p.crane} {...soft} />
                <path d="M-54 20C-48 -2 -32 -14 -16 -16" fill="none" stroke={shade(p.crane, 0.6)} strokeWidth="5" strokeLinecap="round" />
              </g>
            </g>
          );
        })()}

        {/* ── Notebook ── */}
        <polygon points={quad(0.6, 0.9, PW + 0.9, PD + 0.9)} fill="#000" opacity="0.5" filter="url(#ac-blur)" />
        <IsoBox x={-0.3} y={-0.3} z={-0.05} w={PW + 0.6} d={PD + 0.6} h={0.05} color={shade(p.page, -0.45)} u={U} ink={soft} />
        {[0, 1, 2, 3].map((k) => <IsoBox key={k} x={k * 0.03} y={k * 0.02} z={-0.0 - (3 - k) * 0.02} w={PW} d={PD} h={0.02} color={p.page} u={U} ink={{ stroke: shade(p.page, -0.45), strokeWidth: 0.8 }} />)}
        <polygon points={quad(0, 0, PW, PD)} fill={p.page} {...soft} />
        <polygon points={quad(0, 0, PW, PD)} fill="url(#ac-pool)" opacity="0.7" />
        <g stroke={p.ink} fill="none" strokeWidth="1" opacity="0.16">
          {Array.from({ length: 16 }, (_, i) => <polyline key={i} points={poly([[i + 1, 0, 0], [i + 1, PD, 0]])} />)}
          {Array.from({ length: 11 }, (_, i) => <polyline key={`h${i}`} points={poly([[0, i + 1, 0], [PW, i + 1, 0]])} />)}
        </g>
        {/* wire binding along the back edge */}
        {Array.from({ length: 20 }, (_, i) => {
          const [a, c] = S([0.5 + i * 0.81, 0.22, 0]);
          return (
            <g key={i}>
              <ellipse cx={a} cy={c} rx="3.4" ry="2.2" fill={line} />
              <path d={`M${a} ${c}c2 -20 22 -22 20 -8`} fill="none" stroke={line} strokeWidth="5" strokeLinecap="round" />
              <path d={`M${a} ${c}c2 -20 22 -22 20 -8`} fill="none" stroke={p.crane} strokeWidth="2.8" strokeLinecap="round" />
            </g>
          );
        })}
        {writing(1, 1.45, 26, p.title, 9)}
        {/* the question: a plan, outlines only */}
        {writing(1, 2.95, 50, p.question, 14.6, { fill: 'none', stroke: p.ink, strokeWidth: 2.2 })}
        {writing(1, 10.75, 24, p.source, 11, { opacity: 0.9 })}

        {/* footprint and dimension line for the answer */}
        <polygon points={quad(wx - 0.4, wy - 0.4, word.width * b + 0.8, wd + 0.8)} fill="none" stroke={p.ink} strokeWidth="2" strokeDasharray="9 6" opacity="0.75" />
        <polyline points={poly([[wx - 0.4, wy + 1.75, 0], [endX + 0.4, wy + 1.75, 0]])} fill="none" stroke={p.ink} strokeWidth="1.8" opacity="0.7" />
        {[wx - 0.4, endX + 0.4].map((x) => <polyline key={x} points={poly([[x, wy + 1.5, 0], [x, wy + 2, 0]])} stroke={p.ink} strokeWidth="1.8" opacity="0.7" />)}

        {/* light the answer throws on the page once its dot is on */}
        <polygon points={quad(wx - 0.6, wy + wd, word.width * b + 1.2, 2.4)} fill={p.dot} filter="url(#ac-blur)" opacity="0.22">
          <animate attributeName="opacity" values="0.22;0.22;0.05;0.05;0.6;0.26;0.22" keyTimes="0;0.14;0.18;0.544;0.56;0.7;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </polygon>
        <polygon points={poly([[wx, wy + wd, 0], [endX, wy + wd, 0], [endX - 0.4, wy + wd + 1.5, 0], [wx - 0.5, wy + wd + 1.5, 0]])} fill="#000" opacity="0.3" filter="url(#ac-near)" />

        {/* ── Crane mast ── */}
        <IsoBox x={mast[0] - 0.75} y={mast[1] - 0.75} w={1.5} d={1.5} h={0.35} color={shade(p.crane, -0.3)} u={U} ink={soft} />
        {(() => {
          const r = 0.27, [x, y] = mast, out: ReactNode[] = [];
          for (let h = 0.35, k = 0; h < JIB - 0.1; h += 0.75, k++) {
            const t = Math.min(JIB, h + 0.75);
            out.push(<g key={k}>{bar([[x - r, y + r, k % 2 ? t : h], [x + r, y + r, k % 2 ? h : t]], 2)}{bar([[x + r, y + r, k % 2 ? t : h], [x + r, y - r, k % 2 ? h : t]], 2, shade(p.crane, -0.25))}</g>);
          }
          return <>{bar([[x + r, y - r, 0.35], [x + r, y - r, JIB]], 3.5, shade(p.crane, -0.25))}{out}{bar([[x - r, y + r, 0.35], [x - r, y + r, JIB]], 4)}{bar([[x + r, y + r, 0.35], [x + r, y + r, JIB]], 4)}</>;
        })()}

        {/* ── A foreman on the page, behind the word ── */}
        <Crew x={15.2} y={5.4} p={p} flip>
          <path d="M6 -26l9 8" stroke={line} strokeWidth="5" strokeLinecap="round" />
          <rect x="11" y="-27" width="15" height="19" rx="1.5" fill={p.ink} stroke={line} strokeWidth="1.3" transform="rotate(-12 18 -18)" />
        </Crew>

        {/* ── The answer ── */}
        {word.cells.map((k) => (
          <g key={`${k.c}.${k.r}`}>
            <Cube x={wx + k.c * b} y={wy} zz={k.r * b} w={b} d={wd} h={b} front={p.block} side={side} top={top} />
          </g>
        ))}
        {/* the whole word lights up as the dot lands */}
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;0.85;0.3;0;0" keyTimes={LAND} dur={`${LOOP}s`} repeatCount="indefinite" />
          {word.cells.map((k) => <polygon key={`${k.c}.${k.r}`} points={poly([[wx + k.c * b, wy + wd, k.r * b], [wx + (k.c + 1) * b, wy + wd, k.r * b], [wx + (k.c + 1) * b, wy + wd, (k.r + 1) * b], [wx + k.c * b, wy + wd, (k.r + 1) * b]])} fill={shade(p.dot, 0.35)} />)}
        </g>

        {/* ── Ladder against the end of the word, with someone on it. Left out when the dot rests there. ── */}
        {word.dot.r > 0 && (() => {
          const y = wy + 0.04, h = b * lastTop + 0.12;
          const at = (t: number) => endX + 1.25 * (1 - t) + 0.03;
          return (
            <g>
              {[0, 0.52].map((d) => <g key={d}>{bar([[at(0), y + d, 0], [at(1), y + d, h]], 4, p.crane)}</g>)}
              {Array.from({ length: 8 }, (_, i) => (i + 0.7) / 8.4).map((t) => <g key={t}>{bar([[at(t), y, h * t], [at(t), y + 0.52, h * t]], 3, p.crane)}</g>)}
              <g>
                <animateTransform attributeName="transform" type="translate" values={`0 0;${move(0, 0.55)};0 0`} dur="4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
                <Crew x={at(0.3) + 0.15} y={y + 0.3} zz={h * 0.3} p={p} flip>
                  <path d="M-6 -25l-4 -14M7 -25l3 -12" stroke={line} strokeWidth="5" strokeLinecap="round" />
                </Crew>
              </g>
            </g>
          );
        })()}

        {/* ── Ground crew in front ── */}
        {/* hammering a peg at the corner of the plan */}
        <Crew x={2.1} y={10} p={p}>
          <g transform="translate(6 -25)">
            <g>
              {swing(1, '-34;26;-34')}
              <path d="M0 0l17 4" stroke={line} strokeWidth="5" strokeLinecap="round" />
              <path d="M16 -7v20" stroke={shade(p.crane, -0.35)} strokeWidth="3.4" />
              <rect x="10" y="-13" width="13" height="8" rx="1.5" fill={p.crane} stroke={line} strokeWidth="1.2" />
            </g>
          </g>
        </Crew>
        {/* waving the crane in */}
        <Crew x={dotAt[0] > 8 ? dotAt[0] - 3 : dotAt[0] + 2.1} y={10.2} p={p} flip>
          {[-7, 7].map((x, i) => (
            <g key={x} transform={`translate(${x} -27)`}>
              <g>
                {swing(1, i ? '-20;28;-20' : '20;-28;20')}
                <path d={`M0 0l${i ? 9 : -9} -14`} stroke={line} strokeWidth="5" strokeLinecap="round" />
                <rect x={i ? 6 : -12} y="-27" width="6" height="14" rx="2" fill={p.dot} stroke={line} strokeWidth="1.1" />
              </g>
            </g>
          ))}
        </Crew>
        {/* barrow going back and forth with one more block */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;${move(4.2, 0)};${move(4.2, 0)};0 0;0 0`} keyTimes="0;0.4;0.5;0.9;1" calcMode="spline" keySplines="0.45 0 0.55 1;0 0 1 1;0.45 0 0.55 1;0 0 1 1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <Crew x={9.1} y={12.6} p={p}>
            <path d="M6 -24l14 9" stroke={line} strokeWidth="5" strokeLinecap="round" />
            <path d="M16 -14l34 13M26 -4v8" stroke={shade(p.crane, -0.35)} strokeWidth="3.4" strokeLinecap="round" />
            <path d="M27 -18l34 10 -7 13 -22 -7z" fill={p.crane} stroke={line} strokeWidth="1.3" strokeLinejoin="round" />
            <g transform="translate(43 -19)">
              <path d="M-9 -3v-11l10 5v11z" fill={p.block} stroke={line} strokeWidth="1" />
              <path d="M1 2v-11l9 -5v11z" fill={p.blockSide} stroke={line} strokeWidth="1" />
              <path d="M-9 -14l9 -5 10 5 -9 5z" fill={top} stroke={line} strokeWidth="1" />
            </g>
            <circle cx="56" cy="8" r="6" fill={shade(p.desk, -0.3)} stroke={p.crane} strokeWidth="2.4" />
          </Crew>
        </g>

        {/* ── Pencil, front left ── */}
        <g>
          <polygon points={quad(-3.4, 15.2, 12, 0.7)} fill="#000" opacity="0.4" filter="url(#ac-near)" />
          <IsoBox x={-3.9} y={14.6} w={0.9} d={0.62} h={0.5} color={p.crew} u={U} ink={soft} />
          <IsoBox x={-3} y={14.6} w={0.5} d={0.62} h={0.5} color={p.block} u={U} ink={soft} />
          <IsoBox x={-2.5} y={14.6} w={8.6} d={0.62} h={0.5} color={p.crane} u={U} ink={soft} />
          <polygon points={poly([[6.1, 14.6, 0.5], [6.1, 15.22, 0.5], [6.1, 15.22, 0], [7.7, 14.91, 0.22]])} fill="#F0D3A4" {...soft} />
          <polygon points={poly([[7.25, 14.83, 0.3], [7.25, 15, 0.14], [7.7, 14.91, 0.22]])} fill={line} />
        </g>

        {/* ── Mug, right ── */}
        {(() => {
          const m: P3 = [19.4, 2.5, 0];
          const [mx, my] = S([m[0], m[1], 2.5]);
          const rx = 1.35 * U * 1.2247, ry = 1.35 * U * 0.7071;
          return (
            <g>
              <ellipse cx={mx - 20} cy={my + 2.5 * U + 12} rx={rx * 1.25} ry={ry * 1.15} fill="#000" opacity="0.4" filter="url(#ac-blur)" />
              <path d={`M${mx + rx - 6} ${my + 24}c44 -12 50 46 -6 48`} fill="none" stroke={line} strokeWidth="17" />
              <path d={`M${mx + rx - 6} ${my + 24}c44 -12 50 46 -6 48`} fill="none" stroke={p.block} strokeWidth="13" />
              <IsoCylinder x={m[0]} y={m[1]} r={1.35} h={2.5} color={p.block} u={U} ink={soft} />
              <ellipse cx={mx} cy={my} rx={rx - 7} ry={ry - 5} fill={shade(p.page, -0.45)} {...soft} />
              <ellipse cx={mx} cy={my + 4} rx={rx - 13} ry={ry - 10} fill="#4A2A1A" />
              <rect x={mx - 31} y={my + 52} width="20" height="20" fill={p.dot} transform={`skewY(9) translate(0 ${-(mx - 20) * 0.158})`} />
              {[0, 1, 2].map((k) => (
                <path key={k} d={`M${mx - 18 + k * 17} ${my - 2}c-12 -18 12 -28 0 -48`} fill="none" stroke={p.ink} strokeWidth="5" strokeLinecap="round" opacity="0">
                  <animate attributeName="opacity" values="0;0.5;0" dur="4s" begin={`-${k * 1.3}s`} repeatCount="indefinite" />
                  <animateTransform attributeName="transform" type="translate" values="0 8;0 -34" dur="4s" begin={`-${k * 1.3}s`} repeatCount="indefinite" />
                </path>
              ))}
            </g>
          );
        })()}

        {/* ── Corner of the keyboard; Return lights up when the answer is done ── */}
        <g>
          <polygon points={quad(18.4, 8.6, 14, 7)} fill="#000" opacity="0.4" filter="url(#ac-blur)" />
          <IsoBox x={18.4} y={7.6} w={14} d={7} h={0.35} color={p.crane} u={U} ink={soft} />
          {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4].map((c) => {
            const wide = r === 1 && c === 0;
            const x = 18.8 + c * 1.5, y = 8 + r * 1.55;
            return (
              <g key={`${r}.${c}`}>
                <IsoBox x={x} y={y} z={0.35} w={1.25} d={1.3} h={0.28} color={p.block} u={U} ink={soft} />
                {wide && (
                  <g>
                    <polygon points={quad(x, y, 1.25, 1.3, 0.63)} fill={p.dot}>
                      <animate attributeName="opacity" values="0.35;0.35;1;0.5;0.35;0.35" keyTimes={LAND} dur={`${LOOP}s`} repeatCount="indefinite" />
                    </polygon>
                    <path d="M33 11v14H12M19 18l-7 7 7 7" transform={flat(x, y, 0.63)} fill="none" stroke={line} strokeWidth="4" />
                  </g>
                )}
              </g>
            );
          }))}
        </g>

        {/* ── Crane jib, trolley, cable, hook ── */}
        {truss(mast[0] - 3, 16)}
        {bar([[mast[0], mast[1], JIB + 0.75], [mast[0], mast[1], JIB + 2.1], [9, mast[1], JIB + 0.75]], 2.2)}
        {bar([[mast[0], mast[1], JIB + 2.1], [mast[0] - 2.8, mast[1], JIB + 0.75]], 2.2)}
        <IsoBox x={mast[0] - 3} y={mast[1] - 0.45} z={JIB - 1} w={1.1} d={0.9} h={1} color={p.crew} u={U} ink={soft} />
        <IsoBox x={mast[0] + 0.3} y={mast[1] - 0.1} z={JIB - 1.25} w={0.95} d={0.8} h={1.15} color={p.block} u={U} ink={soft} />
        <polygon points={poly([[mast[0] + 0.42, mast[1] + 0.7, JIB - 0.85], [mast[0] + 1.13, mast[1] + 0.7, JIB - 0.85], [mast[0] + 1.13, mast[1] + 0.7, JIB - 0.25], [mast[0] + 0.42, mast[1] + 0.7, JIB - 0.25]])} fill={p.light} {...soft}><Flicker dur={4} seed={9} low={0.7} /></polygon>
        <circle cx={S([16, mast[1], JIB + 0.95])[0]} cy={S([16, mast[1], JIB + 0.95])[1]} r="5" fill={p.dot}>
          <animate attributeName="opacity" values="1;0.15;1" dur="2s" repeatCount="indefinite" />
        </circle>
        <g transform={`translate(${jib[0]} ${jib[1]})`}>
          <g transform={`translate(${trolleyV[0]})`}>
            <animateTransform attributeName="transform" type="translate" values={trolleyV.join(';')} {...stops(trolleyT)} />
            <path d="M-11 -5l22 12v9l-22 -12z" fill={p.crew} {...soft} />
            <line x1="0" y1="8" x2="0" y2={cableV[0]} stroke={p.ink} strokeWidth="2.4">
              <animate attributeName="y2" values={cableV.join(';')} {...stops(cableT)} />
            </line>
            <g transform={`translate(0 ${cableV[0]})`}>
              <animateTransform attributeName="transform" type="translate" values={cableV.map((c) => `0 ${c}`).join(';')} {...stops(cableT)} />
              <rect x="-6" y="-15" width="12" height="11" rx="2" fill={p.crane} {...soft} />
              <path d="M0 -4v5" stroke={line} strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* ── Landing: ring and dust ── */}
        {(() => {
          const [cx, cy] = S([dotAt[0] + b / 2, wy + wd, dotAt[2] + b / 2]);
          return (
            <g transform={`translate(${cx} ${cy})`}>
              <circle r="90" fill="url(#ac-halo)" opacity="0.5">
                <animate attributeName="opacity" values="0.5;0.5;0;0;1;0.5;0.5" keyTimes="0;0.14;0.16;0.544;0.556;0.66;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              </circle>
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2 + 0.3, r = 62 + rand(i) * 40;
                return (
                  <rect key={i} x="-4" y="-4" width="8" height="8" fill={i % 2 ? p.dot : p.block} opacity="0">
                    <animate attributeName="opacity" values="0;0;1;0;0;0" keyTimes={LAND} dur={`${LOOP}s`} repeatCount="indefinite" />
                    <animateTransform attributeName="transform" type="translate" values={`0 0;${Math.cos(a) * 16} ${Math.sin(a) * 12};${Math.cos(a) * 34} ${Math.sin(a) * 26};${Math.cos(a) * r} ${Math.sin(a) * r * 0.8 + 12};0 0;0 0`} keyTimes={LAND} dur={`${LOOP}s`} repeatCount="indefinite" />
                  </rect>
                );
              })}
            </g>
          );
        })()}

        {/* ── The dot ── */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={cubeV.map(([x, y]) => move(x, y)).join(';')} {...stops(cubeT)} calcMode="linear" />
          <Cube x={dotAt[0]} y={dotAt[1]} zz={dotAt[2]} w={b} d={wd} h={b} {...dot} line={shade(p.dot, -0.45)} />
          {/* two eyes on its front face */}
          {[0.3, 0.64].map((e) => {
            const [a, c] = S([dotAt[0] + b * e, wy + wd, dotAt[2] + b * 0.58]);
            return (
              <ellipse key={e} cx={a} cy={c} rx="1.7" ry="2.9" fill={line}>
                <animate attributeName="ry" values="2.9;2.9;0.4;2.9;2.9" keyTimes="0;0.44;0.47;0.5;1" dur="4s" repeatCount="indefinite" />
              </ellipse>
            );
          })}
        </g>
      </g>

      {/* ── Paper plane drifting over the desk, with its shadow ── */}
      <g opacity="0.3">
        <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" begin="-1s" path="M-80 420 C260 300 620 420 1290 190" rotate="auto" />
        <path d="M-26 -8L26 0L-26 10L-16 1Z" fill="#000" filter="url(#ac-near)" />
      </g>
      <g>
        <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" begin="-1s" path="M-80 250 C260 130 620 200 1290 20" rotate="auto" />
        <path d="M-30 -13L32 0L-22 4Z" fill={p.block} stroke={line} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M-22 4L32 0L-26 16Z" fill={p.blockSide} stroke={line} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M-22 4L32 0L-16 10Z" fill={shade(p.blockSide, -0.35)} stroke={line} strokeWidth="1" strokeLinejoin="round" />
      </g>
      <rect width="1200" height="900" fill="url(#ac-edge)" />
    </svg>
  );
}
