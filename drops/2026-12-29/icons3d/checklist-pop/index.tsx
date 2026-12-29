import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, clamp, cycle, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Checklist Pop',
  description: 'Hero object for the landing page and app store: an ice pop that is also a to-do list. Two rows ticked, a bite gone, and the last tick lands on hover while a drip falls.',
  tags: ['checklist', 'to-do', 'ice pop', 'productivity', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['frozen', 'clay', 'metal', 'glass']).default('frozen'),
  popColor: color('Pop').default('#F8244C'),
  coreColor: color('Inside the bite').default('#FFC9C4'),
  rowColor: color('Rows').default('#FFEDE1'),
  tickColor: color('Ticks').default('#FFAA0A'),
  stickColor: color('Stick').default('#E9B87C'),
  done: num(0, 3, 1, 'Rows ticked').default(2),
  bitten: toggle('Bite').default(true),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blackcurrant: { popColor: '#7B2CBF', coreColor: '#D9B8F5', tickColor: '#FFB627' },
  'mango-clay': { material: 'clay', popColor: '#FFB627', coreColor: '#FFE6B0', rowColor: '#FFF8EC', tickColor: '#FF4F6D', done: 1 },
  silver: { material: 'metal', popColor: '#D9DCE4', coreColor: '#B9BECB', rowColor: '#F6F7FA', tickColor: '#FF4F6D', stickColor: '#C9A45C' },
  'clear-ice': { material: 'glass', popColor: '#BFE9F5', coreColor: '#EAFBFF', rowColor: '#FFFFFF', tickColor: '#7B2CBF' },
  'fresh-day': { done: 0, bitten: false, mood: 'calm', popColor: '#7CC7A2', coreColor: '#DDF3E4', tickColor: '#FFB627' },
};

type P = z.infer<typeof schema>;
type V2 = [number, number];

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.12} transmission={0.92} thickness={0.9} ior={1.31} attenuationColor={c} attenuationDistance={1.6} clearcoat={1} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.38} clearcoat={0.8} clearcoatRoughness={0.14} />;
  }
}

/** Round-shouldered pop, clockwise from the bottom left, inset by `g`. */
function outline(g = 0): V2[] {
  const w = 0.78 - g;
  const bottom = -0.92 + g;
  const cy = 0.42;
  const r = Math.max(0.05, 0.2 - g);
  const pts: V2[] = [];
  const arc = (x: number, y: number, rad: number, a0: number, a1: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
    }
  };
  arc(-w + r, bottom + r, r, -Math.PI / 2, -Math.PI, 8);
  arc(0, cy, w, Math.PI, 0, 80);
  for (let i = 1; i < 20; i++) pts.push([w, cy + ((bottom + r - cy) * i) / 20]);
  arc(w - r, bottom + r, r, 0, -Math.PI / 2, 8);
  return pts;
}

/** Even spacing, then a few rounds of averaging: rounds every corner enough for the bevel to fit. */
function soften(pts: V2[], step = 0.025, rounds = 12): V2[] {
  let out: V2[] = [];
  pts.forEach(([x, y], i) => {
    const [bx, by] = pts[(i + 1) % pts.length];
    const n = Math.round(Math.hypot(bx - x, by - y) / step);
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

/** Takes a scalloped bite of radius R out of an outline. */
function bite(pts: V2[], cx: number, cy: number, R: number, teeth = 3, depth = 0.13): V2[] {
  const inside = pts.map(([x, y]) => Math.hypot(x - cx, y - cy) < R);
  const first = inside.indexOf(true);
  if (first < 0) return pts;
  const last = inside.lastIndexOf(true);
  const a0 = Math.atan2(pts[first][1] - cy, pts[first][0] - cx);
  let a1 = Math.atan2(pts[last][1] - cy, pts[last][0] - cx);
  if (a1 < a0) a1 += Math.PI * 2;
  const n = teeth * 14;
  const cut: V2[] = Array.from({ length: n + 1 }, (_, i): V2 => {
    const t = i / n;
    const a = a0 + (a1 - a0) * t;
    const r = R + depth * Math.abs(Math.sin(t * teeth * Math.PI));
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  return soften([...pts.slice(0, first), ...cut, ...pts.slice(last + 1)]);
}

function extrude(pts: V2[], depth: number, bevel: number, segments = 10) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: segments, curveSegments: 12 });
  g.translate(0, 0, -depth / 2);
  return g;
}

const ROWS = [0.34, -0.16, -0.66];
const FRONT = 0.31; // where the front face sits

export default function ChecklistPop(p: P) {
  const geo = useMemo(() => {
    const B = [0.86, 1.12] as const;
    const body = p.bitten ? bite(outline(), B[0], B[1], 0.56) : outline();
    const core = p.bitten ? bite(outline(0.13), B[0], B[1], 0.51) : outline(0.13);
    const stick: V2[] = [];
    for (let i = 0; i <= 16; i++) stick.push([Math.cos(Math.PI + (i / 16) * Math.PI) * 0.17, -1.62 + Math.sin(Math.PI + (i / 16) * Math.PI) * 0.17]);
    stick.push([0.17, -0.7], [-0.17, -0.7]);
    const tick: V2[] = [[-0.21, 0.01], [-0.1, 0.12], [-0.03, 0.04], [0.17, 0.27], [0.28, 0.17], [-0.02, -0.18]];
    return {
      body: extrude(body, 0.42, 0.1),
      core: extrude(core, 0.36, 0.05, 5),
      stick: extrude(stick, 0.06, 0.045, 5),
      tick: extrude(tick, 0.05, 0.035, 5),
    };
  }, [p.bitten]);

  const ticks = useRef<(THREE.Group | null)[]>([]);
  const drip = useRef<THREE.Group>(null);
  const lively = p.mood === 'lively';

  // Idle: the next tick lands, holds and lifts off again; a drip swells and falls.
  // Hover swells the ticks. A click squashes the pop and jolts every tick.
  useLoop((m) => {
    const u = cycle(m.t);
    const land = ease.backOut(clamp((u - 0.14) / 0.12)) * (1 - ease.in(clamp((u - 0.84) / 0.1)));
    ticks.current.forEach((g, i) => {
      if (!g) return;
      const on = i < p.done ? 1 : i === p.done ? land : 0;
      const beat = 1 + Math.max(0, wave(m.t, lively ? 2 : 1, -i * 0.12)) * 0.07 + m.hover * 0.12 + Math.abs(pressBounce(m.pressAge)) * 0.35;
      g.scale.setScalar(Math.max(0.0001, on * beat));
      g.rotation.z = (1 - on) * -0.7 + pressBounce(m.pressAge) * 0.3;
    });
    if (drip.current) {
      const v = cycle(m.t, lively ? 2 : 1);
      const fall = clamp((v - 0.5) / 0.3);
      drip.current.position.y = -0.98 - fall * fall * 0.75;
      const size = v < 0.5 ? 0.62 + v * 0.76 : v < 0.8 ? 1 - Math.max(0, fall - 0.7) * 3.3 : ((v - 0.8) / 0.2) * 0.62;
      drip.current.scale.set(size, size * (1 + fall * 0.35), size);
    }
  });

  return (
    <IconMotion seed={29}>
      <group position={[0, 0.2, 0]} rotation={[0, 0.06, -0.1]} scale={0.86}>
        <mesh geometry={geo.stick} castShadow>
          <meshPhysicalMaterial color={p.stickColor} roughness={0.68} metalness={p.material === 'metal' ? 0.8 : 0} />
        </mesh>
        <mesh geometry={geo.body} castShadow>
          <Surface kind={p.material} c={p.popColor} />
        </mesh>
        {p.bitten && (
          <mesh geometry={geo.core}>
            <meshPhysicalMaterial color={p.coreColor} roughness={0.6} transparent={p.material === 'glass'} opacity={p.material === 'glass' ? 0.35 : 1} />
          </mesh>
        )}

        {ROWS.map((y, i) => (
          <group key={y} position={[0, y, FRONT]}>
            {/* the box: a soft ring that stays put whether or not it is ticked */}
            <mesh position={[-0.42, 0, 0]}>
              <torusGeometry args={[0.155, 0.036, 20, 48]} />
              <meshPhysicalMaterial color={p.rowColor} roughness={0.35} clearcoat={0.6} />
            </mesh>
            <mesh position={[[0.08, 0.2, 0.14][i], 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.7]}>
              <capsuleGeometry args={[0.058, [0.28, 0.56, 0.42][i], 10, 24]} />
              <meshPhysicalMaterial color={p.rowColor} roughness={0.35} clearcoat={0.6} />
            </mesh>
            <group ref={(el) => void (ticks.current[i] = el)} position={[-0.41, -0.01, 0.07]} scale={i < p.done ? 1 : 0.0001}>
              <mesh geometry={geo.tick} castShadow scale={1.12}>
                <meshPhysicalMaterial color={p.tickColor} roughness={0.25} clearcoat={1} emissive={p.tickColor} emissiveIntensity={0.12} />
              </mesh>
            </group>
          </group>
        ))}

        <group ref={drip} position={[-0.46, -0.98, 0.04]} scale={0.62}>
          <mesh>
            <sphereGeometry args={[0.1, 32, 24]} />
            <Surface kind={p.material} c={p.popColor} />
          </mesh>
          <mesh position={[0, 0.105, 0]}>
            <coneGeometry args={[0.083, 0.19, 32]} />
            <Surface kind={p.material} c={p.popColor} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
