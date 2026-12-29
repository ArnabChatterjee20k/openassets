// Outline of the kit's ice pop, with any number of scalloped bites taken out of it.
// Origin: top centre. Bites are fractions of the pop's width.
import { mix } from '@/kit';

type V2 = [number, number];
export type Bite = [number, number, number];

function outline(w: number, h: number): V2[] {
  const R = w / 2;
  const r = w * 0.13;
  const pts: V2[] = [];
  const arc = (x: number, y: number, rad: number, a0: number, a1: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
    }
  };
  arc(-R + r, h - r, r, Math.PI / 2, Math.PI, 8);
  for (let i = 1; i < 60; i++) pts.push([-R, mix(h - r, R, i / 60)]);
  arc(0, R, R, Math.PI, Math.PI * 2, 120);
  for (let i = 1; i < 60; i++) pts.push([R, mix(R, h - r, i / 60)]);
  arc(R - r, h - r, r, 0, Math.PI / 2, 8);
  return pts;
}

function bitten(pts: V2[], cx: number, cy: number, R: number, tooth: number): V2[] {
  if (R <= tooth) return pts;
  const hit = pts.map(([x, y]) => Math.hypot(x - cx, y - cy) < R);
  const first = hit.indexOf(true);
  if (first < 0) return pts;
  const last = hit.lastIndexOf(true);
  const angle = ([x, y]: V2) => Math.atan2(y - cy, x - cx);
  const a0 = angle(pts[first]);
  let a1 = angle(pts[last]);
  // The outline runs clockwise, so the cut runs anticlockwise through the pop.
  if (a1 > a0) a1 -= Math.PI * 2;
  const teeth = Math.max(2, Math.round((Math.abs(a1 - a0) * R) / (tooth * 2.8)));
  const n = teeth * 10;
  const cut = Array.from({ length: n + 1 }, (_, i): V2 => {
    const t = i / n;
    const a = mix(a0, a1, t);
    const r = R + tooth * Math.abs(Math.sin(t * teeth * Math.PI));
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  return [...pts.slice(0, first), ...cut, ...pts.slice(last + 1)];
}

export function popPath(w: number, h: number, bites: Bite[] = [], trim = 0) {
  const pts = bites.reduce((p, [x, y, r]) => bitten(p, x * w, y * w, (r - trim) * w, w * 0.05), outline(w, h));
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}
