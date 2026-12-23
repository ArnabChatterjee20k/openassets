// A tiny software 3D renderer: one closed mesh that morphs from a cube to a ball
// to an inflated star, drawn as grey wireframe, as liquid chrome, or both with a
// render line between them. Pure canvas, deterministic, no WebGL.
import { useLayoutEffect, useRef, type CSSProperties } from 'react';

type V3 = [number, number, number];

export interface SoftMeshProps {
  /** CSS size of the square canvas, and its backing resolution. */
  size: number;
  res?: number;
  /** 0 = hard cube, 1 = ball. */
  round: number;
  /** 0 = cube/ball, 1 = puffy five-point star. */
  star: number;
  yaw: number;
  pitch: number;
  roll?: number;
  zoom?: number;
  /** Where the render line sits: -1.2 = all chrome, 1.2 = all wireframe. */
  wipe: number;
  /** Lean of the render line, radians. */
  lean?: number;
  /** Wire density: grid lines per cube side. */
  wires?: number;
  wireColor: string;
  matte: string;
  chrome: { light: string; mid: string; dark: string; bounce: string; pop: string };
  line: string;
  style?: CSSProperties;
}

const N = 36; // quads along each cube edge
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const sat = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const step = (a: number, b: number, v: number) => {
  const t = sat((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rgb = (hex: string): V3 => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Surface point for a direction. */
function surface(x: number, y: number, z: number, round: number, star: number): V3 {
  const p = 2 + 16 * (1 - round) ** 2.2;
  const k = (Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p) ** (-1 / p);
  const s = mix(0.72, 0.92, round);
  const a: V3 = [x * k * s, y * k * s, z * k * s];
  if (star <= 0) return a;
  const l = Math.hypot(x, y, z);
  const th = Math.atan2(y, x) - Math.PI / 2;
  const R = 0.57 + 0.55 * (0.5 + 0.5 * Math.cos(th * 5)) ** 1.15;
  const b: V3 = [(x / l) * R, (y / l) * R, (z / l) * 0.5];
  return [mix(a[0], b[0], star), mix(a[1], b[1], star), mix(a[2], b[2], star)];
}

const FACES: [V3, V3, V3][] = [
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
  [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
];

function draw(ctx: CanvasRenderingContext2D, S: number, q: SoftMeshProps) {
  const { round, star, yaw, pitch, roll = 0, zoom = 1, wipe, lean = 0.35, wires = 6 } = q;
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  const turn = ([x, y, z]: V3): V3 => {
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2];
  };
  const M = N + 1;
  const total = FACES.length * M * M;
  const P = new Float32Array(total * 3); // screen x, y, depth
  const Q = new Float32Array(total * 3); // normals
  const unit = S * 0.4 * zoom;
  FACES.forEach(([n, u, v], f) => {
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        // tan spacing keeps cells even once the cube becomes a ball
        const a = Math.tan(((i / N) * 2 - 1) * (Math.PI / 4));
        const b = Math.tan(((j / N) * 2 - 1) * (Math.PI / 4));
        const d: V3 = [n[0] + u[0] * a + v[0] * b, n[1] + u[1] * a + v[1] * b, n[2] + u[2] * a + v[2] * b];
        const e = 0.012;
        const o = surface(d[0], d[1], d[2], round, star);
        const pu = surface(d[0] + u[0] * e, d[1] + u[1] * e, d[2] + u[2] * e, round, star);
        const pv = surface(d[0] + v[0] * e, d[1] + v[1] * e, d[2] + v[2] * e, round, star);
        const [ax, ay, az] = [pu[0] - o[0], pu[1] - o[1], pu[2] - o[2]];
        const [bx, by, bz] = [pv[0] - o[0], pv[1] - o[1], pv[2] - o[2]];
        const nn = turn([ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]);
        const l = Math.hypot(...nn) || 1;
        const w = turn(o);
        const persp = 5.2 / (5.2 - w[2]);
        const k = (f * M * M + j * M + i) * 3;
        P[k] = S / 2 + w[0] * unit * persp;
        P[k + 1] = S / 2 - w[1] * unit * persp;
        P[k + 2] = w[2];
        Q[k] = nn[0] / l;
        Q[k + 1] = nn[1] / l;
        Q[k + 2] = nn[2] / l;
      }
  });

  const img = ctx.createImageData(S, S);
  const px = img.data;
  const depth = new Float32Array(S * S).fill(-1e9);
  const c = { light: rgb(q.chrome.light), mid: rgb(q.chrome.mid), dark: rgb(q.chrome.dark), bounce: rgb(q.chrome.bounce), pop: rgb(q.chrome.pop) };
  const matte = rgb(q.matte);
  const glow = rgb(q.line);
  const [lx, ly] = [Math.cos(lean), Math.sin(lean)];
  /** Signed distance to the render line: negative = chrome side. */
  const side = (x: number, y: number) => ((x - S / 2) * lx + (y - S / 2) * ly) / (unit * 1.12) + wipe;

  const shadeAt = (o: number, x: number, y: number, nx: number, ny: number, nz: number) => {
    const d = side(x, y);
    let r: number, g: number, b: number;
    if (d > 0) {
      const lam = 0.5 + 0.5 * (nx * -0.42 + ny * 0.72 + nz * 0.55);
      const k = 0.56 + 0.5 * lam;
      [r, g, b] = [matte[0] * k, matte[1] * k, matte[2] * k];
    } else {
      // Mirror a studio: pale sky, a hard dark horizon, coloured floor, two softboxes.
      const rx = 2 * nz * nx;
      const ry = 2 * nz * ny;
      const sky = step(0.12, 0.95, ry);
      const floor = step(-0.18, -0.92, ry);
      const up = step(-0.05, 0.05, ry);
      const col = (i: number) => {
        const top = mix(c.light[i], c.mid[i], sky);
        const low = mix(c.dark[i], c.bounce[i], floor);
        let v = mix(low, top, up);
        const box = step(0.3, 0.36, ry) * (1 - step(0.62, 0.7, ry)) * step(-0.78, -0.7, rx) * (1 - step(0.08, 0.18, rx));
        v = mix(v, 255, box * 0.92);
        const strip = step(0.62, 0.68, rx) * (1 - step(0.8, 0.88, rx)) * step(-0.62, -0.5, ry) * (1 - step(0.42, 0.56, ry));
        v = mix(v, 255, strip * 0.75);
        const spark = step(-0.35, -0.62, ry) * step(0.25, 0.6, rx);
        v = mix(v, c.pop[i], spark * 0.7);
        const rimlight = (1 - Math.max(0, nz)) ** 3;
        return mix(v, c.light[i], rimlight * 0.55);
      };
      [r, g, b] = [col(0), col(1), col(2)];
    }
    const w = Math.exp(-((d / 0.028) ** 2));
    px[o] = mix(r, glow[0], w);
    px[o + 1] = mix(g, glow[1], w);
    px[o + 2] = mix(b, glow[2], w);
    px[o + 3] = 255;
  };

  const tri = (a: number, b: number, d: number) => {
    const [x0, y0, x1, y1, x2, y2] = [P[a], P[a + 1], P[b], P[b + 1], P[d], P[d + 1]];
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (area >= 0) return; // facing away
    const inv = 1 / area;
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1, y2)));
    for (let y = minY; y <= maxY; y++)
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) * inv;
        const w2 = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) * inv;
        const w0 = 1 - w1 - w2;
        if (w0 < -0.001 || w1 < -0.001 || w2 < -0.001) continue;
        const z = P[a + 2] * w0 + P[b + 2] * w1 + P[d + 2] * w2;
        const at = y * S + x;
        if (z <= depth[at]) continue;
        depth[at] = z;
        const nx = Q[a] * w0 + Q[b] * w1 + Q[d] * w2;
        const ny = Q[a + 1] * w0 + Q[b + 1] * w1 + Q[d + 1] * w2;
        const nz = Q[a + 2] * w0 + Q[b + 2] * w1 + Q[d + 2] * w2;
        const l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        shadeAt(at * 4, x, y, nx * l, ny * l, nz * l);
      }
  };
  for (let f = 0; f < FACES.length; f++)
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const k = f * M * M + j * M + i;
        tri(k * 3, (k + 1) * 3, (k + M) * 3);
        tri((k + 1) * 3, (k + M + 1) * 3, (k + M) * 3);
      }
  ctx.putImageData(img, 0, 0);

  // Wireframe over the matte side only, hidden lines removed with the depth buffer.
  if (wipe <= -1.2) return;
  const every = Math.max(1, Math.round(N / wires));
  ctx.strokeStyle = q.wireColor;
  ctx.lineWidth = S / 300;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const seg = (a: number, b: number) => {
    const mx = (P[a] + P[b]) / 2;
    const my = (P[a + 1] + P[b + 1]) / 2;
    if (side(mx, my) < 0.02 || Q[a + 2] + Q[b + 2] < 0.02) return;
    const at = Math.round(my) * S + Math.round(mx);
    if (depth[at] > (P[a + 2] + P[b + 2]) / 2 + 0.06) return;
    ctx.moveTo(P[a], P[a + 1]);
    ctx.lineTo(P[b], P[b + 1]);
  };
  for (let f = 0; f < FACES.length; f++)
    for (let j = 0; j <= N; j += every)
      for (let i = 0; i < N; i++) {
        const base = f * M * M;
        seg((base + j * M + i) * 3, (base + j * M + i + 1) * 3);
        seg((base + i * M + j) * 3, (base + (i + 1) * M + j) * 3);
      }
  ctx.stroke();
}

export function SoftMesh(q: SoftMeshProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const S = Math.round(q.res ?? q.size * 1.5);
  const { style, ...look } = q;
  const key = JSON.stringify(look);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, S, S);
      draw(ctx, S, q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, S]);
  return <canvas ref={ref} width={S} height={S} style={{ display: 'block', width: q.size, height: q.size, ...style }} />;
}
