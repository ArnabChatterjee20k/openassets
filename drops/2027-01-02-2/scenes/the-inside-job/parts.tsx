// Building blocks for the scene: rounded clay volumes, small computers, people, plants.
import type { ReactNode } from 'react';
import { iso, pts, rand, shade, type P3 } from '@/kit';

export const U = 44; // pixels per world unit
export const INK = 'rgba(46,20,12,0.72)';
export const C30 = Math.cos(Math.PI / 6);
export const S = (p: P3) => iso(p, U);
export const poly = (ps: P3[]) => pts(ps, U);
const f1 = (v: number) => v.toFixed(1);

/** Group whose local axes lie in a wall: `y` plane faces down-left, `x` plane faces down-right. 1 local px = 1 px. */
export function Wall({ at, plane, children }: { at: P3; plane: 'x' | 'y'; children: ReactNode }) {
  const [a, b] = S(at);
  return <g transform={`translate(${f1(a)} ${f1(b)}) matrix(${C30.toFixed(4)},${plane === 'y' ? 0.5 : -0.5},0,1,0,0)`}>{children}</g>;
}

/** Round-shouldered clay box, sun from the lower left. Children sit on its front (y+) face, origin top-left. */
export function Clay({ x, y, z, w, d, h, r, color, steps = 7, sw = 2, children }: { x: number; y: number; z: number; w: number; d: number; h: number; r: number; color: string; steps?: number; sw?: number; children?: ReactNode }) {
  const W = w * U, H = h * U, D = d * U, R = r * U;
  const arc = (cx: number, cy: number, a0: number, a1: number, n: number) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
      return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) };
    });
  // The edge the side surface springs from: top-left tangent, over the top, down the right.
  const edge = [...arc(R, R, 225, 270, Math.ceil(steps / 2)), ...arc(W - R, R, 270, 360, steps), ...arc(W - R, H - R, 0, 45, Math.ceil(steps / 2))];
  const rest = [...arc(W - R, H - R, 45, 90, 4), ...arc(R, H - R, 90, 180, 6), ...arc(R, R, 180, 225, 4)];
  const P = (q: { x: number; y: number }, k = 0) => `${f1(q.x + k)},${f1(q.y - k)}`;
  const silhouette = `M${rest.map((q) => P(q)).join('L')}L${edge.map((q) => P(q, D)).join('L')}Z`;
  return (
    <Wall at={[x, y + d, z + h]} plane="y">
      <path d={silhouette} fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {edge.slice(1).map((b, i) => {
        const a = edge[i];
        const nx = (a.nx + b.nx) / 2, ny = (a.ny + b.ny) / 2;
        const t = Math.max(0, -ny) * 0.24 - Math.max(0, nx) * 0.24 - Math.max(0, ny) * 0.2;
        const c = shade(color, Math.max(-0.5, Math.min(0.5, t)));
        return <path key={i} d={`M${P(a)}L${P(b)}L${P(b, D)}L${P(a, D)}Z`} fill={c} stroke={c} strokeWidth="0.8" />;
      })}
      <rect width={W} height={H} rx={R} fill={color} />
      <rect x="1" y="1" width={W - 2} height={H - 2} rx={R} fill="none" stroke="#FFF6E8" strokeOpacity="0.45" strokeWidth={Math.max(1, sw * 0.9)} />
      {children}
    </Wall>
  );
}

/** Looped clay handle standing in the plane y = const. */
export function Handle({ cx, y, z, half, rise, width, color, children }: { cx: number; y: number; z: number; half: number; rise: number; width: number; color: string; children?: (d: string) => ReactNode }) {
  const n = 22;
  const p = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI - (Math.PI * i) / n;
    return S([cx + half * Math.cos(a), y, z + rise * 0.38 + rise * 0.62 * Math.sin(a)]);
  });
  const all = [S([cx - half, y, z]), ...p, S([cx + half, y, z])];
  const d = `M${all.map(([a, b]) => `${f1(a)},${f1(b)}`).join('L')}`;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={width + 3} />
      <path d={d} stroke={shade(color, -0.24)} strokeWidth={width} />
      <path d={d} stroke={color} strokeWidth={width * 0.74} transform={`translate(${-width * 0.1} ${-width * 0.06})`} />
      <path d={d} stroke={shade(color, 0.4)} strokeWidth={width * 0.14} transform={`translate(${-width * 0.28} ${-width * 0.2})`} opacity="0.8" />
      {children?.(d)}
    </g>
  );
}

/** A computer small enough to carry. (x, y) is the middle of its base. */
export function Pip({ x = 0, y = 0, z = 0, s = 1, color, glaze, live, app = 0 }: { x?: number; y?: number; z?: number; s?: number; color: string; glaze: string; live: string; app?: number }) {
  const w = 0.82 * s, d = 0.46 * s, h = 0.66 * s;
  const W = w * U, H = h * U;
  return (
    <g>
      <Handle cx={x} y={y} z={z + h * 0.96} half={0.22 * s} rise={0.42 * s} width={4.6 * s} color={color} />
      <Clay x={x - w / 2} y={y - d / 2} z={z} w={w} d={d} h={h} r={0.15 * s} color={color} steps={4} sw={1.3}>
        <rect x={W * 0.1} y={H * 0.11} width={W * 0.8} height={H * 0.64} rx={4 * s} fill={glaze} />
        <rect x={W * 0.17} y={H * 0.19} width={W * 0.66} height={H * 0.48} rx={2.6 * s} fill="#2E1710" />
        {app === 0 && [0.28, 0.42, 0.56].map((t, i) => <rect key={t} x={W * 0.24} y={H * t - 1} width={W * (i === 1 ? 0.5 : 0.36)} height={2.4 * s} fill={i === 1 ? live : '#FFF6E8'} />)}
        {app === 1 && <circle cx={W / 2} cy={H * 0.43} r={4.6 * s} fill={live} stroke="#FFF6E8" strokeWidth={1.6 * s} strokeDasharray={`${3 * s} ${2 * s}`} />}
        {app === 2 && <path d={`M${W * 0.28} ${H * 0.55}L${W * 0.42} ${H * 0.36}L${W * 0.56} ${H * 0.5}L${W * 0.72} ${H * 0.3}`} fill="none" stroke={live} strokeWidth={2.4 * s} />}
        {[0.24, 0.42, 0.6, 0.78].map((t) => <circle key={t} cx={W * t} cy={H * 0.87} r={1.3 * s} fill={shade(color, -0.35)} />)}
      </Clay>
    </g>
  );
}

export interface Arm { a: number; to?: number; dur?: number; keyTimes?: string; values?: string }

/** A small neighbour, feet at the origin, about 58 px tall. */
export function Person({ at, shirt, trousers, skin, hair, hairStyle = 'short', pose = 'stand', left = { a: 8 }, right = { a: -8 }, flip, s = 1, held, behind }: {
  at?: P3; shirt: string; trousers: string; skin: string; hair: string; hairStyle?: 'short' | 'bun' | 'hat' | 'long'; pose?: 'stand' | 'walk' | 'sit'; left?: Arm; right?: Arm; flip?: boolean; s?: number; held?: ReactNode; behind?: ReactNode;
}) {
  const [px, py] = at ? S(at) : [0, 0];
  const limb = (d: string, c: string, w: number) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 2} />
      <path d={d} stroke={c} strokeWidth={w} />
    </g>
  );
  const leg = (k: number) => (
    <g key={k} transform={`translate(${k * 3.4} -25)`}>
      {pose === 'sit' ? (
        <g>{limb('M0 0L-8 7L-9 22', trousers, 5.6)}<path d="M-15 24h9v-4h-6q-3 1-3 4Z" fill="#3B1F14" /></g>
      ) : (
        <g>
          {limb('M0 0L0 20', trousers, 5.8)}
          <path d="M-6.5 25.5h10v-5h-6q-4 1-4 5Z" fill="#3B1F14" />
          {pose === 'walk' && <animateTransform attributeName="transform" type="rotate" values={k > 0 ? '24;-24;24' : '-24;24;-24'} dur="1s" repeatCount="indefinite" />}
        </g>
      )}
    </g>
  );
  const arm = (k: number, m: Arm, extra?: ReactNode) => (
    <g transform={`translate(${k * 6.6} -40)`}>
      <g transform={`rotate(${m.a})`}>
        {limb('M0 0L0 15', shirt, 4.8)}
        <circle cx="0" cy="18" r="3.2" fill={skin} stroke={INK} strokeWidth="1" />
        {extra}
        {(m.to !== undefined || m.values) && <animateTransform attributeName="transform" type="rotate" values={m.values ?? `${m.a};${m.to};${m.a}`} keyTimes={m.keyTimes} dur={`${m.dur ?? 2}s`} repeatCount="indefinite" />}
      </g>
    </g>
  );
  return (
    <g transform={`translate(${f1(px)} ${f1(py)}) scale(${flip ? -s : s} ${s})`}>
      {pose !== 'sit' && <ellipse cx="6" cy="-1" rx="15" ry="6" fill="#2E1710" opacity="0.22" />}
      {behind}
      {arm(1, right)}
      {leg(1)}
      {leg(-1)}
      <path d="M-9-23L-8-39Q-7-45 0-45Q7-45 8-39L9-23Q0-19-9-23Z" fill={shirt} stroke={INK} strokeWidth="1.3" />
      <path d="M3-44.500Q7-44 8-39L9-23Q6-21.500 2-21.200Z" fill="#2E1710" opacity="0.16" />
      {hairStyle === 'long' && <path d="M-7-54Q-9-42-5-40H8Q11-46 8-55Z" fill={hair} />}
      {hairStyle === 'bun' && <circle cx="5" cy="-63" r="4.6" fill={hair} stroke={INK} strokeWidth="1" />}
      <circle cx="0" cy="-53" r="8" fill={skin} stroke={INK} strokeWidth="1.3" />
      <circle cx="-4.600" cy="-52" r="1.1" fill="#2E1710" />
      <circle cx="0.400" cy="-51.400" r="1.1" fill="#2E1710" />
      {hairStyle === 'hat' ? (
        <g><ellipse cx="0" cy="-57" rx="13" ry="3.800" fill={hair} stroke={INK} strokeWidth="1.1" /><path d="M-7-58Q-6-67 0-67Q6-67 7-58Z" fill={hair} stroke={INK} strokeWidth="1.1" /></g>
      ) : (
        <path d="M-8-54Q-8-62 0-62Q9-62 8.400-52Q7-49 6-50Q5-56-1-57Q-5-57-8-54Z" fill={hair} />
      )}
      {arm(-1, left, held)}
    </g>
  );
}

/** Terracotta plant pot with a leafy or flowering head. */
export function Plant({ x, y, r = 0.3, pot, leaf, bloom, seed = 1, tall = 1 }: { x: number; y: number; r?: number; pot: string; leaf: string; bloom?: string; seed?: number; tall?: number }) {
  const [cx, cy] = S([x, y, 0]);
  const R = r * U;
  const top = cy - R * 1.7;
  return (
    <g>
      <ellipse cx={cx + R * 0.8} cy={cy} rx={R * 1.9} ry={R * 0.7} fill="#2E1710" opacity="0.2" />
      <path d={`M${cx - R * 1.15} ${top}L${cx - R * 0.8} ${cy}A${R * 0.8} ${R * 0.42} 0 0 0 ${cx + R * 0.8} ${cy}L${cx + R * 1.15} ${top}Z`} fill={pot} stroke={INK} strokeWidth="1.4" />
      <path d={`M${cx + R * 0.35} ${top + 4}L${cx + R * 0.25} ${cy + R * 0.38}Q${cx + R * 0.7} ${cy + R * 0.3} ${cx + R * 0.8} ${cy}L${cx + R * 1.15} ${top}Z`} fill="#2E1710" opacity="0.18" />
      <ellipse cx={cx} cy={top} rx={R * 1.28} ry={R * 0.6} fill={shade(pot, 0.14)} stroke={INK} strokeWidth="1.4" />
      <ellipse cx={cx} cy={top} rx={R * 0.98} ry={R * 0.42} fill="#3B1F14" />
      <g>
        {Array.from({ length: 17 }, (_, i) => {
          const a = -90 + (i - 8) * 13 + (rand(seed * 7 + i) - 0.5) * 10;
          const len = R * (1.9 + rand(seed * 3 + i * 2.1) * 1.3) * tall;
          return <path key={i} d={`M0 0Q${R * 0.42} ${-len * 0.55} 0 ${-len}Q${-R * 0.42} ${-len * 0.55} 0 0Z`} transform={`translate(${f1(cx)} ${f1(top)}) rotate(${f1(a + 90)})`} fill={shade(leaf, (i % 3) * 0.14 - 0.2)} stroke={INK} strokeWidth="0.7" />;
        })}
        {bloom && Array.from({ length: 11 }, (_, i) => (
          <circle key={i} cx={f1(cx + (rand(seed + i * 3.3) - 0.5) * R * 3.8)} cy={f1(top - R * (1.1 + rand(seed + i * 5.1) * 1.9) * tall)} r={f1(3 + rand(i) * 2.4)} fill={i % 3 ? bloom : shade(bloom, 0.3)} stroke={INK} strokeWidth="0.7" />
        ))}
        <animateTransform attributeName="transform" type="rotate" values={`-1.2 ${f1(cx)} ${f1(top)};1.2 ${f1(cx)} ${f1(top)};-1.2 ${f1(cx)} ${f1(top)}`} dur="4s" begin={`-${seed % 4}s`} repeatCount="indefinite" />
      </g>
    </g>
  );
}

/** Olive tree: twisted trunk, silvery clumps. */
export function Olive({ x, y, leaf, s = 1 }: { x: number; y: number; leaf: string; s?: number }) {
  const [cx, cy] = S([x, y, 0]);
  const blobs: [number, number, number][] = [[-52, -118, 30], [46, -124, 32], [-20, -150, 36], [26, -160, 31], [0, -112, 30], [64, -98, 20], [-66, -96, 19]];
  return (
    <g transform={`translate(${f1(cx)} ${f1(cy)}) scale(${s})`}>
      <path d="M-9 0Q-4-34-16-62Q-26-84-44-96M8 0Q2-40 18-66Q30-84 42-100M0-10Q2-60 4-110" fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" />
      <path d="M-9 0Q-4-34-16-62Q-26-84-44-96M8 0Q2-40 18-66Q30-84 42-100M0-10Q2-60 4-110" fill="none" stroke="#8A6A52" strokeWidth="12" strokeLinecap="round" />
      <path d="M-7-4Q-3-34-14-60" fill="none" stroke="#B89578" strokeWidth="3" strokeLinecap="round" />
      <g>
        {blobs.map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={shade(leaf, -0.28)} stroke={INK} strokeWidth="1.4" />)}
        {blobs.map(([a, b, r], i) => <circle key={`h${i}`} cx={a - r * 0.16} cy={b - r * 0.16} r={r * 0.8} fill={shade(leaf, -0.06)} />)}
        {Array.from({ length: 90 }, (_, i) => {
          const [a, b, r] = blobs[i % blobs.length];
          const t = rand(i * 2.7) * 6.28, q = Math.sqrt(rand(i * 5.3)) * r * 0.95;
          return <ellipse key={`l${i}`} cx={f1(a + Math.cos(t) * q)} cy={f1(b + Math.sin(t) * q)} rx="5.400" ry="2" transform={`rotate(${f1(rand(i * 9.1) * 180)} ${f1(a + Math.cos(t) * q)} ${f1(b + Math.sin(t) * q)})`} fill={shade(leaf, i % 3 === 0 ? 0.42 : i % 3 === 1 ? 0.18 : -0.24)} />;
        })}
        <animateTransform attributeName="transform" type="rotate" values="-1;1;-1" dur="6s" repeatCount="indefinite" />
      </g>
    </g>
  );
}
