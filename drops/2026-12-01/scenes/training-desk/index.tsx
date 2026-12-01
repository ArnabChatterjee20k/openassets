import type { ReactNode } from 'react';
import { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Training Desk',
  description:
    'Landing-page hero for Tessel: a giant isometric iPad on a classroom desk. Example cards (a photo, a waveform, a sentence) drift down into the six-tile model picker, the loss curve draws, the progress bar fills, and when training finishes the screen flashes and a trained model cube pops out. Loops seamlessly.',
  tags: ['hero', 'isometric', 'ipad', 'machine learning', 'desk', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  wallTop: color('Wall top').default('#F2EBDD'),
  wallBottom: color('Wall bottom').default('#E9DFCB'),
  desk: color('Desk').default('#D9B98C'),
  device: color('Tablet body').default('#26241F'),
  screen: color('Screen').default('#F7F1E4'),
  tile: color('Tiles').default('#E4D9C4'),
  accent: color('Red').default('#D9381E'),
  accent2: color('Blue').default('#1D4E9E'),
  pop: color('Yellow').default('#F2B90F'),
  ink: color('Ink').default('#111111'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  evening: { wallTop: '#1E2030', wallBottom: '#3A3346', desk: '#8C6844', tile: '#E1D6C0' },
  riso: { wallTop: '#F4EFE6', wallBottom: '#EAE2D3', desk: '#F2C2D8', accent: '#FF48B0', accent2: '#0078BF', pop: '#FFE800', ink: '#1F2A6B' },
  blueprint: { wallTop: '#0F3B8C', wallBottom: '#134AA8', desk: '#5B7FC4', device: '#0B1B3F', accent: '#FF6B4A', accent2: '#7FB2FF', pop: '#FFDD00' },
  matcha: { wallTop: '#EEF1E6', wallBottom: '#DCE3CC', desk: '#B8A27A', accent: '#6A8D3A', accent2: '#C9A227', pop: '#E85D3F', ink: '#1E2A1A' },
};

type P = z.infer<typeof schema>;

const U = 52;
const K = U / 38; // scale for the few hand-placed pixel details
const LOOP = scene.loop;
const OX = 514;
const OY = 124;
const INK = 'rgba(20,16,10,0.6)';
const ink = { stroke: INK, strokeWidth: 1.2 };
const spline2 = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const quad = (x: number, y: number, w: number, d: number, z: number) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]);
/** A circle lying in the plane z (an ellipse on screen), as polygon points. */
const disc = (cx: number, cy: number, r: number, z: number, from = 0, to = 360, n = 28) => {
  const out: P3[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
  }
  return out;
};

const ZS = 0.36; // screen height above the desk

/** The six model glyphs, drawn flat in the screen plane inside a tile at (x, y) of size s. */
function TileGlyph({ i, x, y, s, p }: { i: number; x: number; y: number; s: number; p: P }) {
  const z = ZS + 0.01;
  const c = [x + s / 2, y + s / 2] as const;
  const fill = [p.accent, p.accent2, p.pop, p.ink, p.accent2, p.accent][i];
  switch (i) {
    case 0:
      return <polygon points={poly(disc(c[0], c[1], s * 0.3, z))} fill={fill} />;
    case 1:
      return <polygon points={quad(x + s * 0.22, y + s * 0.22, s * 0.56, s * 0.56, z)} fill={fill} />;
    case 2:
      return <polygon points={poly([[x + s * 0.2, y + s * 0.8, z], [x + s * 0.8, y + s * 0.8, z], [x + s * 0.2, y + s * 0.2, z]])} fill={fill} />;
    case 3:
      return <polygon points={poly(disc(c[0], c[1] + s * 0.12, s * 0.32, z, 180, 360))} fill={fill} />;
    case 4:
      return (
        <g fill={fill}>
          {[0, 1, 2].map((k) => (
            <polygon key={k} points={quad(x + s * (0.2 + k * 0.22), y + s * (0.62 - k * 0.18), s * 0.14, s * (0.18 + k * 0.18), z)} />
          ))}
        </g>
      );
    default:
      return <polygon points={poly([[x + s * 0.2, y + s * 0.8, z], ...disc(x + s * 0.2, y + s * 0.8, s * 0.6, z, 270, 360, 12)])} fill={fill} />;
  }
}

/** An example card that drifts down into the screen, fades as it lands, and repeats. */
function FallingCard({ x, y, kind, begin, p }: { x: number; y: number; kind: 'photo' | 'wave' | 'text'; begin: number; p: P }) {
  const z = ZS + 0.05;
  const w = 1.3;
  const d = 1.0;
  const b = `-${begin.toFixed(2)}s`;
  let content: ReactNode = null;
  if (kind === 'photo') {
    content = (
      <g>
        <polygon points={quad(x + 0.12, y + 0.12, w - 0.24, d - 0.24, z)} fill={shade(p.accent2, 0.45)} />
        <polygon points={poly([[x + 0.15, y + d - 0.15, z], [x + 0.55, y + 0.35, z], [x + 0.85, y + d - 0.15, z]])} fill={shade(p.accent2, -0.1)} />
        <polygon points={poly(disc(x + 0.95, y + 0.35, 0.12, z, 0, 360, 12))} fill={p.pop} />
      </g>
    );
  } else if (kind === 'wave') {
    content = (
      <g fill={p.accent}>
        {[0.25, 0.5, 0.8, 0.45, 0.7, 0.3].map((h, k) => (
          <polygon key={k} points={quad(x + 0.15 + k * 0.17, y + 0.5 - h * 0.35, 0.09, h * 0.7, z)} />
        ))}
      </g>
    );
  } else {
    content = (
      <g fill={shade(p.ink, 0.3)}>
        {[0.9, 0.7, 0.8].map((l, k) => (
          <polygon key={k} points={quad(x + 0.15, y + 0.22 + k * 0.24, l * (w - 0.3), 0.09, z)} />
        ))}
      </g>
    );
  }
  return (
    <g opacity="0">
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.12;0.6;0.75;1" dur="4s" begin={b} repeatCount="indefinite" />
      <animateTransform attributeName="transform" type="translate" values="-24 -150;0 0;0 0" keyTimes="0;0.7;1" dur="4s" begin={b} repeatCount="indefinite" calcMode="spline" keySplines="0.2 0.7 0.3 1;0 0 1 1" />
      <polygon points={quad(x + 0.08, y + 0.08, w, d, z - 0.02)} fill="#000" opacity="0.18" />
      <polygon points={quad(x, y, w, d, z)} fill="#FFFDF7" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      {content}
    </g>
  );
}

function Dust() {
  const out: ReactNode[] = [];
  for (let i = 0; i < 22; i++) {
    const x = 120 + rand(i * 3.3) * 960;
    const y = 160 + rand(i * 5.1) * 560;
    const dur = [4, 8][i % 2];
    out.push(
      <circle key={i} cx={x} cy={y} r={1.2 + rand(i * 1.7) * 2} fill="#FFF6DA">
        <animate attributeName="cy" values={`${y};${y - 60}`} dur={`${dur}s`} begin={`-${(rand(i * 9.1) * dur).toFixed(2)}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0.8;0" dur={`${dur}s`} begin={`-${(rand(i * 9.1) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

export default function TrainingDesk(p: P) {
  const night = parseInt(p.wallTop.slice(1, 3), 16) < 0x60;

  // iPad lying on the desk
  const ix = 3, iy = 2.4, iw = 9.2, id = 6.6;
  const sx = ix + 0.45, sy = iy + 0.45, sw = iw - 0.9, sd = id - 0.9;
  // tiles
  const ts = 1.35, tg = 0.2;
  const tx0 = sx + 0.35, ty0 = sy + 0.75;
  const tile = (i: number) => [tx0 + (i % 3) * (ts + tg), ty0 + Math.floor(i / 3) * (ts + tg)] as const;
  // chart panel on the right of the screen
  const cx0 = tx0 + 3 * (ts + tg) + 0.15, cy0 = ty0, cw = sx + sw - 0.35 - cx0, cd = ts * 2 + tg;
  // progress bar
  const px0 = tx0, py0 = ty0 + cd + 0.4, pw = sx + sw - 0.35 - tx0, pd = 0.32;
  const prog = (f: number) => quad(px0, py0, pw * f, pd, ZS + 0.02);
  const progVals = [0.06, 0.32, 0.55, 0.8, 1, 1, 0.06].map(prog).join(';');
  const curve: P3[] = Array.from({ length: 12 }, (_, k) => {
    const t = k / 11;
    return [cx0 + 0.2 + t * (cw - 0.4), cy0 + cd - 0.3 - (1 - Math.exp(-t * 3.2)) * (cd - 0.7) - Math.sin(k * 2.1) * 0.06, ZS + 0.02];
  });
  // Training completes just past the loop's midpoint; the trained cube then hovers until the loop restarts.
  const moment = '0;0.52;0.55;0.58;0.62;0.92;1';

  const [cubeX, cubeY] = S([tx0 + 2.2, ty0 + 1.5, ZS]);
  const [mugX, mugY] = S([14.1, 8.2, 1.25]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="td-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.wallTop} />
          <stop offset="1" stopColor={p.wallBottom} />
        </linearGradient>
        <radialGradient id="td-lamp">
          <stop offset="0" stopColor="#FFF3C9" stopOpacity={night ? 0.55 : 0.4} />
          <stop offset="1" stopColor="#FFF3C9" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="td-flash">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.9" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <filter id="td-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="td-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Wall with a Bauhaus classroom poster ── */}
      <rect width="1200" height="900" fill="url(#td-wall)" />
      <g opacity={night ? 0.55 : 0.9}>
        {/* poster on the open wall between the plant and the pinwheel */}
        <rect x="640" y="26" width="220" height="140" fill={shade(p.wallTop, 0.35)} stroke={p.ink} strokeWidth="3" />
        <circle cx="700" cy="92" r="44" fill={p.accent} />
        <rect x="742" y="48" width="58" height="58" fill={p.accent2} />
        <polygon points="760,156 800,96 840,156" fill={p.pop} />
        <line x1="656" y1="148" x2="740" y2="148" stroke={p.ink} strokeWidth="4" />
        <g transform="translate(1010 150)">
          <animateTransform attributeName="transform" type="rotate" values="0;360" dur="8s" repeatCount="indefinite" additive="sum" />
          <path d="M0 0 L0 -90 A90 90 0 0 1 90 0 Z" fill={p.accent2} />
          <path d="M0 0 L0 90 A90 90 0 0 1 -90 0 Z" fill={p.accent} />
        </g>
      </g>
      {night && (
        <g fill="#FFF6DA">
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={560 + rand(i * 2.7) * 320} cy={60 + rand(i * 4.3) * 200} r={1 + rand(i) * 1.4}>
              <animate attributeName="opacity" values="0.2;1;0.2" dur={`${[2, 4][i % 2]}s`} begin={`-${rand(i * 7.7) * 2}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      )}

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Desk ── */}
        <IsoBox x={-1} y={-1} z={-0.7} w={16} d={12} h={0.7} color={p.desk} u={U} ink={ink} />
        <g stroke={shade(p.desk, -0.18)} strokeWidth="1" opacity="0.5">
          {Array.from({ length: 8 }, (_, k) => (
            <polyline key={k} fill="none" points={poly([[-1, -1 + k * 1.5, 0.005], [15, -1 + k * 1.5 + 0.3, 0.005]])} />
          ))}
        </g>
        <ellipse cx={S([8, 5, 0])[0]} cy={S([8, 5, 0])[1]} rx="420" ry="220" fill="url(#td-lamp)" />

        {/* back props: notebook stack + plant */}
        <polygon points={quad(11.4, -0.4, 3, 2.2, 0.01)} fill="#000" opacity="0.18" filter="url(#td-blur)" />
        <IsoBox x={11.1} y={-0.8} w={2.8} d={2} h={0.3} color={p.accent2} u={U} ink={ink} />
        <IsoBox x={11.2} y={-0.7} z={0.3} w={2.6} d={1.9} h={0.28} color={p.pop} u={U} ink={ink} />
        <IsoBox x={11} y={-0.9} z={0.58} w={2.9} d={2.1} h={0.3} color={p.accent} u={U} ink={ink} />

        <IsoCylinder x={0.9} y={1} r={0.7} h={1.1} color={p.accent} u={U} ink={ink} />
        {(() => {
          const [bx, by] = S([0.9, 1, 1.1]);
          return (
            <g>
              {[-38, -12, 14, 40].map((a, k) => (
                <g key={k} transform={`translate(${bx} ${by})`}>
                  <g>
                    <animateTransform attributeName="transform" type="rotate" values={`${a};${a + (k % 2 ? 5 : -5)};${a}`} dur="4s" begin={`-${k}s`} repeatCount="indefinite" {...spline2} />
                    <ellipse cx="0" cy={-42 * K} rx={13 * K} ry={40 * K} fill={shade('#4F7A3A', k % 2 ? 0.1 : -0.05)} stroke={INK} strokeWidth="1.1" />
                    <line x1="0" y1={-6 * K} x2="0" y2={-72 * K} stroke={shade('#4F7A3A', -0.35)} strokeWidth="1" />
                  </g>
                </g>
              ))}
            </g>
          );
        })()}

        {/* ── Tablet ── */}
        <polygon points={quad(ix + 0.5, iy + 0.6, iw, id, 0.01)} fill="#000" opacity="0.25" filter="url(#td-blur)" />
        <IsoBox x={ix} y={iy} w={iw} d={id} h={ZS} color={p.device} u={U} ink={ink} />
        <polygon points={quad(sx, sy, sw, sd, ZS + 0.001)} fill={p.screen} />
        {/* app bar */}
        <polygon points={quad(sx + 0.35, sy + 0.25, 2.2, 0.22, ZS + 0.01)} fill={p.ink} />
        <polygon points={quad(sx + sw - 1.6, sy + 0.25, 1.25, 0.22, ZS + 0.01)} fill={shade(p.screen, -0.2)} />
        {/* six-tile picker */}
        {Array.from({ length: 6 }, (_, i) => {
          const [x, y] = tile(i);
          return (
            <g key={i}>
              <polygon points={quad(x, y, ts, ts, ZS + 0.005)} fill={i === 0 ? shade(p.pop, 0.55) : p.tile} stroke={i === 0 ? p.ink : 'none'} strokeWidth="2" />
              <TileGlyph i={i} x={x} y={y} s={ts} p={p} />
            </g>
          );
        })}
        {/* loss / accuracy chart */}
        <polygon points={quad(cx0, cy0, cw, cd, ZS + 0.005)} fill={p.tile} />
        {[0.25, 0.5, 0.75].map((f) => (
          <polyline key={f} fill="none" stroke={shade(p.tile, -0.15)} strokeWidth="1" points={poly([[cx0 + 0.15, cy0 + cd * f, ZS + 0.01], [cx0 + cw - 0.15, cy0 + cd * f, ZS + 0.01]])} />
        ))}
        <polyline points={poly(curve)} fill="none" stroke={p.accent2} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1">
          <animate attributeName="stroke-dashoffset" values="0.9;0;0;0.9" keyTimes="0;0.53;0.97;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </polyline>
        {/* progress bar + blinking cursor */}
        <polygon points={quad(px0, py0, pw, pd, ZS + 0.01)} fill={p.tile} />
        <polygon points={prog(0.06)} fill={p.accent}>
          <animate attributeName="points" values={progVals} keyTimes="0;0.16;0.32;0.46;0.53;0.97;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </polygon>
        <polygon points={quad(sx + 2.7, sy + 0.24, 0.07, 0.25, ZS + 0.01)} fill={p.accent}>
          <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1s" repeatCount="indefinite" />
        </polygon>
        {/* camera dot + status LED */}
        <polygon points={poly(disc(ix + iw - 0.22, iy + id / 2, 0.07, ZS + 0.001, 0, 360, 10))} fill="#55524A" />
        <polygon points={poly(disc(ix + 0.22, iy + id / 2, 0.06, ZS + 0.001, 0, 360, 10))} fill={p.pop} filter="url(#td-glow)">
          <Flicker dur={2} seed={3} low={0.4} />
        </polygon>

        {/* examples drifting into the picker */}
        <FallingCard x={tile(0)[0] + 0.02} y={tile(0)[1] + 0.18} kind="photo" begin={0} p={p} />
        <FallingCard x={tile(2)[0] + 0.02} y={tile(2)[1] + 0.18} kind="wave" begin={1.33} p={p} />
        <FallingCard x={tile(4)[0] + 0.02} y={tile(4)[1] + 0.18} kind="text" begin={2.67} p={p} />

        {/* ── The moment: training complete → flash + a model cube pops out ── */}
        <polygon points={quad(sx, sy, sw, sd, ZS + 0.02)} fill={p.pop} opacity="0">
          <animate attributeName="opacity" values="0;0;0.55;0.1;0.35;0;0" keyTimes={moment} dur={`${LOOP}s`} repeatCount="indefinite" />
        </polygon>
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;1;1;0" keyTimes={moment} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 40;0 40;0 -50;0 -72;0 -80;0 -92;0 40" keyTimes={moment} dur={`${LOOP}s`} repeatCount="indefinite" />
          <ellipse cx={cubeX} cy={cubeY - 40 * K} rx={110 * K} ry={110 * K} fill="url(#td-flash)">
            <animate attributeName="opacity" values="0;0;1;0.6;0.4;0.3;0" keyTimes={moment} dur={`${LOOP}s`} repeatCount="indefinite" />
          </ellipse>
          <IsoBox x={tx0 + 1.7} y={ty0 + 1} z={ZS + 0.6} w={1.1} d={1.1} h={1.1} color={p.accent2} u={U} ink={ink} />
          <polygon points={poly(disc(tx0 + 2.25, ty0 + 1.55, 0.32, ZS + 1.71, 0, 360, 16))} fill={p.accent} />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <line
              key={a}
              x1={cubeX + Math.cos((a * Math.PI) / 180) * 70 * K}
              y1={cubeY - 60 * K + Math.sin((a * Math.PI) / 180) * 46 * K}
              x2={cubeX + Math.cos((a * Math.PI) / 180) * 98 * K}
              y2={cubeY - 60 * K + Math.sin((a * Math.PI) / 180) * 64 * K}
              stroke={p.pop}
              strokeWidth={5 * K}
              strokeLinecap="round"
            >
              <animate attributeName="opacity" values="0;0;1;1;0;0;0" keyTimes={moment} dur={`${LOOP}s`} repeatCount="indefinite" />
            </line>
          ))}
        </g>

        {/* ── Front props: stylus, sticky note, pencil cup, mug ── */}
        <polygon points={quad(3.6, 9.7, 7.2, 0.4, 0.01)} fill="#000" opacity="0.18" filter="url(#td-blur)" />
        <IsoBox x={3.4} y={9.4} w={6.8} d={0.24} h={0.24} color="#F4EFE4" u={U} ink={ink} />
        <polygon points={poly([[10.2, 9.4, 0], [10.7, 9.52, 0.12], [10.2, 9.64, 0.24], [10.2, 9.4, 0.24]])} fill="#5B574E" stroke={INK} strokeWidth="1" />

        <polygon points={quad(0.4, 9.6, 2.1, 2.1, 0.01)} fill={p.pop} stroke={INK} strokeWidth="1" />
        {[0.5, 0.9, 1.3].map((o, k) => (
          <polyline key={k} fill="none" stroke={p.ink} strokeWidth="2" strokeLinecap="round" points={poly([[0.7, 9.6 + o, 0.02], [0.7 + 0.5, 9.6 + o - 0.1, 0.02], [0.7 + 1.0, 9.6 + o + 0.05, 0.02], [0.7 + 1.5, 9.6 + o - 0.05, 0.02]])} />
        ))}

        <IsoCylinder x={0.2} y={6.8} r={0.55} h={1.2} color={p.accent2} u={U} ink={ink} />
        {(() => {
          const [cx, cy] = S([0.2, 6.8, 1.2]);
          return (
            <g strokeLinecap="round">
              <line x1={cx - 8 * K} y1={cy} x2={cx - 22 * K} y2={cy - 58 * K} stroke={p.pop} strokeWidth={6 * K} />
              <line x1={cx + 2 * K} y1={cy} x2={cx + 4 * K} y2={cy - 66 * K} stroke={p.accent} strokeWidth={6 * K} />
              <line x1={cx + 10 * K} y1={cy} x2={cx + 26 * K} y2={cy - 52 * K} stroke="#F4EFE4" strokeWidth={6 * K} />
            </g>
          );
        })()}

        <IsoCylinder x={14.1} y={8.2} r={0.62} h={1.25} color="#F4EFE4" u={U} ink={ink} />
        <ellipse cx={mugX} cy={mugY + 2} rx={0.62 * U * 1.0} ry={0.62 * U * 0.55} fill="#6B4528" />
        <path d={`M${mugX + 32} ${mugY + 18} q 30 5 25 30 q -5 19 -27 16`} fill="none" stroke="#F4EFE4" strokeWidth={8} />
        <g filter="url(#td-blur)">
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${mugX - 10 + k * 10} ${mugY - 8} q -13 -24 0 -48 q 13 -24 0 -48`} fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0">
              <animate attributeName="opacity" values="0;0.7;0" dur="2s" begin={`-${(k * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -26" dur="2s" begin={`-${(k * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
            </path>
          ))}
        </g>
      </g>

      <Dust />
      {/* soft lamp glow from the top right */}
      <ellipse cx="1050" cy="-40" rx="380" ry="240" fill="#FFF3C9" opacity={night ? 0.18 : 0.25} filter="url(#td-blur)">
        <animate attributeName="opacity" values={night ? '0.14;0.22;0.14' : '0.2;0.28;0.2'} dur="4s" repeatCount="indefinite" {...spline2} />
      </ellipse>
    </svg>
  );
}
