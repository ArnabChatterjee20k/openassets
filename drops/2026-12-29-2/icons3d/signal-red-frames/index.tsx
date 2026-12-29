import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, clamp, mix, pressBounce, softNoise, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Signal Red Frames',
  description: 'Hero object for an optician’s landing page: chunky acetate glasses in signal red. Light slides across the lenses, one lens winks dark, and hovering tints both like sunglasses.',
  tags: ['glasses', 'eyewear', 'frames', 'optician', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['acetate', 'tortoise', 'crystal', 'metal', 'clay'], 'Material').default('acetate'),
  shape: select(['round', 'square', 'cat-eye'], 'Frame shape').default('round'),
  frameColor: color('Frame').default('#E3000F'),
  lensColor: color('Lens').default('#CFE3EA'),
  tintColor: color('Lens when tinted').default('#16181C'),
  tint: num(0, 1, 0.05, 'Tint at rest').default(0),
  thickness: num(0.7, 1.3, 0.05, 'Rim thickness').default(1),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'no-7-tortoise': { material: 'tortoise', shape: 'square', frameColor: '#C9772B' },
  'no-9-cat-eye': { shape: 'cat-eye', frameColor: '#17171A', lensColor: '#E3000F', tintColor: '#5A0006', tint: 0.35 },
  'crystal-clear': { material: 'crystal', frameColor: '#E9DCCB', shape: 'round', lensColor: '#DCEBE6' },
  'polished-steel': { material: 'metal', frameColor: '#D5D9E0', shape: 'round', thickness: 0.7, tintColor: '#27405A', tint: 0.55 },
  'soft-clay': { material: 'clay', shape: 'square', frameColor: '#5E7F3A', lensColor: '#E9F0D8', mood: 'calm' },
};

type P = z.infer<typeof schema>;
type V2 = [number, number];

const CX = 0.73; // lens centre
const FRONT = 0.14; // half depth of the front, bevel included

/** A lens or rim outline around (0, 0) for the right-hand side (+x is outward). */
function lensOutline(shape: P['shape'], r: number, n = 144): V2[] {
  const e = shape === 'round' ? 2 : shape === 'square' ? 3.6 : 2.5;
  const [sx, sy] = shape === 'round' ? [1, 1] : shape === 'square' ? [1.02, 0.86] : [1.04, 0.78];
  return Array.from({ length: n }, (_, i): V2 => {
    const a = (i / n) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const k = (Math.abs(c) ** e + Math.abs(s) ** e) ** (-1 / e);
    let x = c * k * r * sx;
    let y = s * k * r * sy;
    if (shape === 'cat-eye') {
      // Pull the outer upper corner up and out.
      const pull = clamp((x / r + 0.2) / 1.2) ** 2 * clamp((y / r + 0.35) / 1.1);
      y += pull * r * 0.66;
      x += pull * r * 0.26;
    }
    return [x, y];
  });
}

/** Vertical extent of a closed polygon at x, or null outside it. */
function span(poly: V2[], x: number): V2 | null {
  let lo = Infinity;
  let hi = -Infinity;
  poly.forEach(([ax, ay], i) => {
    const [bx, by] = poly[(i + 1) % poly.length];
    if ((ax <= x) === (bx <= x)) return;
    const y = ay + ((by - ay) * (x - ax)) / (bx - ax);
    lo = Math.min(lo, y);
    hi = Math.max(hi, y);
  });
  return hi > lo ? [lo, hi] : null;
}

/** Even spacing plus averaging: rounds the inside corners where the bridge meets the rims. */
function soften(pts: V2[], step: number, rounds: number): V2[] {
  let out: V2[] = [];
  pts.forEach(([x, y], i) => {
    const [bx, by] = pts[(i + 1) % pts.length];
    const n = Math.max(1, Math.round(Math.hypot(bx - x, by - y) / step));
    for (let k = 0; k < n; k++) out.push([x + ((bx - x) * k) / n, y + ((by - y) * k) / n]);
  });
  for (let r = 0; r < rounds; r++)
    out = out.map(([x, y], i): V2 => {
      const a = out[(i - 1 + out.length) % out.length];
      const b = out[(i + 1) % out.length];
      return [(a[0] + 2 * x + b[0]) / 4, (a[1] + 2 * y + b[1]) / 4];
    });
  return out;
}

const toShape = (pts: V2[]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));

function extrude(s: THREE.Shape, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 12 });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** Rims, bridge and lugs as one outline, so there are no seams. */
function front(shape: P['shape'], rim: number) {
  const outer = lensOutline(shape, 0.5 + rim).map(([x, y]): V2 => [x + CX, y]);
  const lugY = shape === 'cat-eye' ? 0.45 : shape === 'square' ? 0.26 : 0.2;
  const edge = Math.max(...outer.map(([x]) => x));
  const top: V2[] = [];
  const bottom: V2[] = [];
  const end = edge + 0.08;
  for (let x = 0; x <= end; x += 0.008) {
    let lo = Infinity;
    let hi = -Infinity;
    const add = (r: V2 | null) => {
      if (!r) return;
      lo = Math.min(lo, r[0]);
      hi = Math.max(hi, r[1]);
    };
    add(span(outer, x));
    if (x < CX - 0.3) add([0.1 + 0.05 * Math.cos(x * 7), 0.29 + 0.03 * Math.cos(x * 7)]);
    if (x > edge - 0.22) add([lugY - 0.12, lugY + 0.12]);
    if (hi === -Infinity) continue;
    top.push([x, hi]);
    bottom.push([x, lo]);
  }
  const right = [...top, ...bottom.reverse()];
  const left = [...bottom].reverse().slice(1).map(([x, y]): V2 => [-x, y]);
  const upper = [...top].reverse().slice(0, -1).map(([x, y]): V2 => [-x, y]);
  const outline = soften([...right, ...left.reverse().reverse(), ...upper], 0.03, 5);
  const s = toShape(outline);
  for (const side of [1, -1]) {
    const hole = lensOutline(shape, 0.5).map(([x, y]) => new THREE.Vector2(side * (x + CX), y));
    s.holes.push(new THREE.Path(side > 0 ? hole.reverse() : hole));
  }
  return { geometry: extrude(s, 0.12, 0.08), end, lugY };
}

/** An arm as cut from sheet acetate: its side profile, drawn in (length, height). */
function arm(k: number) {
  const L = 1.95;
  const top: V2[] = [];
  const low: V2[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const drop = t < 0.68 ? 0 : ((t - 0.68) / 0.32) ** 1.7 * 0.42;
    const w = (0.115 - 0.035 * Math.sin(Math.min(1, t / 0.7) * Math.PI) + (t > 0.7 ? 0.02 : 0)) * k;
    top.push([t * L, w - drop]);
    low.push([t * L, -w - drop]);
  }
  const g = extrude(toShape(soften([...low, ...top.reverse()], 0.035, 5)), 0.03, 0.05);
  g.rotateY(Math.PI / 2); // length runs toward -z
  return g;
}

/** Amber and brown swirls, tinted by the frame colour. */
function tortoise(hex: string) {
  const n = 192;
  const base = new THREE.Color(hex);
  const light = base.clone().lerp(new THREE.Color('#FFD08A'), 0.35);
  const dark = base.clone().multiplyScalar(0.1);
  const data = new Uint8Array(n * n * 4);
  const c = new THREE.Color();
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u = (i / n) * 7;
      const v = (j / n) * 7;
      const warp = softNoise(u * 0.8, v * 0.8, 4) * 2.4;
      const a = clamp((softNoise(u + warp, v * 1.4 + warp, 9) - 0.43) / 0.16);
      c.copy(light).lerp(dark, a * a * (3 - 2 * a)).convertLinearToSRGB();
      data.set([c.r * 255, c.g * 255, c.b * 255, 255], (j * n + i) * 4);
    }
  const t = new THREE.DataTexture(data, n, n);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  t.repeat.set(0.5, 0.5);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** One soft white band with a thin one beside it, transparent everywhere else. */
function glintBand() {
  const n = 256;
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const bar = (at: number, w: number) => clamp((w - Math.abs(u - at)) / 0.006);
    data.set([255, 255, 255, 255 * Math.max(bar(0.5, 0.036) * 0.9, bar(0.565, 0.012) * 0.7)], i * 4);
  }
  const t = new THREE.DataTexture(data, n, 1);
  t.magFilter = THREE.LinearFilter;
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.rotation = 0.62;
  t.repeat.set(0.42, 0.42);
  t.needsUpdate = true;
  return t;
}

function Surface({ kind, c, map }: { kind: P['material']; c: string; map: THREE.Texture | null }) {
  switch (kind) {
    case 'tortoise':
      return <meshPhysicalMaterial key="t" map={map} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'crystal':
      return <meshPhysicalMaterial key="g" color={c} roughness={0.05} transparent opacity={0.5} clearcoat={1} envMapIntensity={1.8} />;
    case 'metal':
      return <meshStandardMaterial key="m" color={c} roughness={0.24} metalness={1} envMapIntensity={1.2} />;
    case 'clay':
      return <meshPhysicalMaterial key="c" color={c} roughness={0.75} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
    default:
      return <meshPhysicalMaterial key="a" color={c} roughness={0.24} clearcoat={1} clearcoatRoughness={0.07} />;
  }
}

export default function SignalRedFrames(p: P) {
  const rim = 0.17 * p.thickness;
  const f = useMemo(() => front(p.shape, rim), [p.shape, rim]);
  const armGeo = useMemo(() => arm(Math.min(1.1, p.thickness)), [p.thickness]);
  const lens = useMemo(() => new THREE.ShapeGeometry(toShape(lensOutline(p.shape, 0.53))), [p.shape]);
  const map = useMemo(() => (p.material === 'tortoise' ? tortoise(p.frameColor) : null), [p.material, p.frameColor]);
  const bands = useMemo(() => [glintBand(), glintBand()], []);
  const colors = useMemo(() => ({ clear: new THREE.Color(p.lensColor), dark: new THREE.Color(p.tintColor) }), [p.lensColor, p.tintColor]);

  const arms = useRef<(THREE.Group | null)[]>([]);
  const lenses = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const lively = p.mood === 'lively';

  // Idle: a band of light crosses each lens in turn, the arms flex, one lens winks.
  // Hover tints both lenses. A click hops and flashes them.
  useLoop((m) => {
    const jolt = pressBounce(m.pressAge);
    arms.current.forEach((g, i) => {
      if (g) g.rotation.y = (i ? 1 : -1) * (0.03 + (0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 2)) * (lively ? 0.16 : 0.07) + jolt * 0.4);
    });
    const wink = lively ? blink(m.t, 0.56, 0.12) : 0;
    lenses.current.forEach((mat, i) => {
      if (!mat) return;
      const k = clamp(Math.max(p.tint, m.hover * 0.9, i === 0 ? wink * 0.95 : 0) + Math.abs(jolt) * 0.6);
      mat.color.copy(colors.clear).lerp(colors.dark, k);
      mat.opacity = mix(0.2, 0.92, k);
    });
    bands.forEach((b, i) => {
      // Whole sweeps per loop; at rest the band sits across the upper lens.
      const u = (((m.t / 4 - i * 0.06 + 0.5) % 1) + 1) % 1;
      const s = mix(u, u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2, 0.3);
      b.offset.x = 0.5 - (s - 0.5) * 1.5 + wave(m.t, 1) * 0.02;
    });
  });

  return (
    <IconMotion seed={41} sway={0.12}>
      <group position={[-0.1, 0.06, 0.5]} rotation={[0.1, -0.22, 0]} scale={0.8}>
        <mesh geometry={f.geometry} castShadow>
          <Surface kind={p.material} c={p.frameColor} map={map} />
        </mesh>
        {[1, -1].map((side, i) => (
          <group key={side}>
            <mesh geometry={lens} position={[side * CX, 0, 0.01]} scale={[side, 1, 1]}>
              <meshStandardMaterial ref={(el) => void (lenses.current[i] = el)} color={p.lensColor} transparent opacity={mix(0.2, 0.92, p.tint)} roughness={0.04} side={THREE.DoubleSide} forceSinglePass depthWrite={false} />
            </mesh>
            <mesh geometry={lens} position={[side * CX, 0, 0.03]} scale={[side, 1, 1]} renderOrder={2}>
              <meshBasicMaterial map={bands[i]} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
            {/* two steel rivets on each lug, and the hinge behind it */}
            {[-0.035, 0.035].map((dy) => (
              <mesh key={dy} position={[side * (f.end - 0.09), f.lugY + dy, FRONT - 0.002]} scale={[1, 1, 0.5]}>
                <sphereGeometry args={[0.02, 20, 16]} />
                <meshStandardMaterial color="#E6E8EC" metalness={1} roughness={0.2} />
              </mesh>
            ))}
            <mesh position={[side * (f.end - 0.1), f.lugY, -0.17]}>
              <cylinderGeometry args={[0.035, 0.035, 0.15, 20]} />
              <meshStandardMaterial color="#C9CDD4" metalness={1} roughness={0.25} />
            </mesh>
            <group ref={(el) => void (arms.current[i] = el)} position={[side * (f.end - 0.075), f.lugY, -0.16]}>
              <mesh geometry={armGeo} castShadow>
                <Surface kind={p.material} c={p.frameColor} map={map} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
