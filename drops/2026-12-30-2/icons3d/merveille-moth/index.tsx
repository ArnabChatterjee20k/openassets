import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, mix, pressBounce, rand, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Merveille Moth',
  description: 'The hero object for the landing page: a lacquered moth with scalloped hems, raised bands, a fur collar and feathered antennae. It beats its wings on hover and flutters when clicked.',
  tags: ['3d', 'moth', 'insect', 'wings', 'nature', 'couture', 'hero'],
};

export const schema = z.object({
  material: select(['lacquer', 'velvet', 'metal', 'glass'], 'Wing material').default('lacquer'),
  fore: color('Forewings').default('#9CCB45'),
  hind: color('Hindwings').default('#FF9F43'),
  band: color('Bands').default('#16291D'),
  pale: color('Trim').default('#F4F6DF'),
  fur: color('Fur').default('#EEF2C8'),
  antennae: toggle('Antennae').default(true),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  brass: { material: 'metal', fore: '#D9B04E', hind: '#8C6A4A', band: '#3A2416', pale: '#FFF0B8', fur: '#C98A4A' },
  'peach-blossom': { material: 'velvet', fore: '#7A5341', hind: '#E9C9B6', band: '#33201A', pale: '#F9B4BE', fur: '#A97E6A' },
  glass: { material: 'glass', fore: '#A8E6CF', hind: '#CFC3F2', band: '#2B4A52', pale: '#FFFFFF', fur: '#E8F4F2' },
  tiger: { fore: '#F6EDD6', hind: '#F07F2D', band: '#5B2E1C', pale: '#C9561E', fur: '#8A4425' },
  calm: { mood: 'calm', material: 'velvet', fore: '#6E7FA8', hind: '#C6CEDF', band: '#1F2942', pale: '#F2F4FA', fur: '#DDE3EF' },
};

type P = z.infer<typeof schema>;
type Pt = [number, number];

// ---- wings ------------------------------------------------------------------
// Wing coordinates: s runs body to hem, t front edge to back, as in the kit's 2D moth.
interface Wing {
  front: Pt[];
  back: Pt[];
  bulge: number;
  lobes: number;
  depth: number;
}
const FORE: Wing = { front: [[0.05, 0.16], [0.35, 0.44], [0.78, 0.8], [1.28, 0.9]], back: [[0.05, -0.02], [0.4, -0.16], [0.74, -0.2], [1.04, -0.12]], bulge: 0.14, lobes: 5, depth: 0.045 };
const HIND: Wing = { front: [[0.05, 0.04], [0.35, -0.02], [0.66, -0.08], [0.94, -0.16]], back: [[0.05, -0.16], [0.1, -0.44], [0.22, -0.7], [0.42, -0.88]], bulge: 0.18, lobes: 4, depth: 0.05 };

const bez = (p: Pt[], u: number): Pt => {
  const v = 1 - u;
  const k = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
  return [0, 1].map((a) => p.reduce((sum, q, i) => sum + q[a] * k[i], 0)) as Pt;
};
function at(w: Wing, s: number, t: number): Pt {
  const a = bez(w.front, s);
  const b = bez(w.back, s);
  const [f, g] = [w.front[3], w.back[3]];
  const l = Math.hypot(g[0] - f[0], g[1] - f[1]);
  const n: Pt = [-(g[1] - f[1]) / l, (g[0] - f[0]) / l];
  const push = s ** 2.4 * (Math.sin(Math.PI * t) * w.bulge + (Math.abs(Math.sin(t * w.lobes * Math.PI)) - 0.5) * w.depth * s ** 6);
  return [a[0] + (b[0] - a[0]) * t + n[0] * push, a[1] + (b[1] - a[1]) * t + n[1] * push];
}
const seq = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);

// Wings are pillows, not slabs: thin at every edge, arched along their length and
// faintly ribbed, so highlights travel across them as they beat.
const HALF = 0.062;
const puff = (s: number, t: number) => Math.sqrt(Math.max(0, (1 - Math.abs(2 * t - 1) ** 5) * (1 - s ** 9)));
const camber = (s: number, t: number) => 0.15 * Math.sin(Math.PI * Math.min(1, s * 0.92)) - 0.05 * (2 * t - 1) ** 2 * s;
const topZ = (s: number, t: number) => camber(s, t) + puff(s, t) * (HALF + 0.007 * Math.cos(t * 7 * Math.PI * 2) * s);
const botZ = (s: number, t: number) => camber(s, t) - puff(s, t) * HALF;

/** Mesh from a grid function; quads wound so that +z faces the viewer unless `flip`. */
function sheet(cols: number, rows: number, fn: (u: number, v: number) => [number, number, number], flip = false) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) pos.push(...fn(i / cols, j / rows));
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const a = i * (rows + 1) + j;
      const b = a + rows + 1;
      idx.push(...(flip ? [a, b, a + 1, b, b + 1, a + 1] : [a, a + 1, b, b, a + 1, b + 1]));
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// Samples bunch up at the edges, where the pillow turns over.
const ease2 = (u: number) => Math.sin((u * Math.PI) / 2);
const ease3 = (u: number) => 0.5 - 0.5 * Math.cos(u * Math.PI);
const wingSide = (w: Wing, z: (s: number, t: number) => number, flip: boolean) =>
  sheet(22, 64, (u, v) => {
    const [s, t] = [ease2(u), ease3(v)];
    return [...at(w, s, t), z(s, t)];
  }, flip);
/** A raised scalloped cord lying on the wing, tapered at both ends like a brush stroke. */
const cord = (w: Wing, s0: number, half: number, amp: number, n: number, lift: number, t0 = 0.05, t1 = 0.95) =>
  sheet(60, 8, (u, v) => {
    const t = mix(t0, t1, u);
    const h = half * (0.3 + 0.7 * Math.sin(Math.PI * u) ** 0.5);
    const k = v * 2 - 1;
    const s = s0 + amp * (Math.abs(Math.sin(t * n * Math.PI)) - 0.5) + k * h;
    return [...at(w, s, t), topZ(s, t) - 0.004 + lift * Math.sqrt(Math.max(0, 1 - k ** 4))];
  }, true);

function WingMaterial({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'velvet') return <meshPhysicalMaterial color={c} roughness={0.9} sheen={1} sheenRoughness={0.35} sheenColor="#ffffff" />;
  if (kind === 'metal') return <meshStandardMaterial color={c} metalness={0.9} roughness={0.34} envMapIntensity={1.3} />;
  // Glass is plain alpha with a hard coat: a transmission pass would redraw the whole scene every frame.
  if (kind === 'glass') return <meshPhysicalMaterial color={c} roughness={0.06} transparent opacity={0.58} clearcoat={1} clearcoatRoughness={0.03} iridescence={0.8} emissive={c} emissiveIntensity={0.12} />;
  return <meshPhysicalMaterial color={c} roughness={0.36} clearcoat={0.7} clearcoatRoughness={0.12} />;
}

function Ring({ w, s, t, r, p }: { w: Wing; s: number; t: number; r: number; p: P }) {
  const [x, y] = at(w, s, t);
  return (
    <group position={[x, y, topZ(s, t) + 0.008]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh scale={[1, 1, 1.18]}>
        <cylinderGeometry args={[r, r * 1.06, 0.04, 40]} />
        <WingMaterial kind={p.material === 'glass' ? 'lacquer' : p.material} c={p.band} />
      </mesh>
      <mesh position={[0, 0.012, 0]} scale={[1, 1, 1.18]}>
        <cylinderGeometry args={[r * 0.68, r * 0.72, 0.045, 40]} />
        <WingMaterial kind={p.material === 'glass' ? 'lacquer' : p.material} c={p.pale} />
      </mesh>
      <mesh position={[0, 0.034, 0]} scale={[1, 0.5, 1.18]}>
        <sphereGeometry args={[r * 0.36, 24, 16]} />
        <WingMaterial kind={p.material === 'glass' ? 'lacquer' : p.material} c={p.band} />
      </mesh>
    </group>
  );
}

/** Tapered tufts laid round the neck in rows; one instanced mesh. */
const TUFTS = 340;
function Collar({ c }: { c: string }) {
  const mesh = useMemo(() => {
    const g = new THREE.ConeGeometry(0.024, 0.17, 6);
    g.translate(0, 0.07, 0);
    const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.85 }), TUFTS);
    const o = new THREE.Object3D();
    const base = new THREE.Color(c);
    const tone = new THREE.Color();
    for (let i = 0; i < TUFTS; i++) {
      // Even spread over an egg, each tuft combed outward and down.
      const v = 1 - (2 * (i + 0.5)) / TUFTS;
      const a = i * 2.39996;
      const r = Math.sqrt(1 - v * v);
      const n = new THREE.Vector3(Math.cos(a) * r, v, Math.sin(a) * r);
      o.position.set(n.x * 0.165, n.y * 0.22, n.z * 0.15);
      const dir = n.clone().add(new THREE.Vector3((rand(i) - 0.5) * 0.4, -0.75, (rand(i + 50) - 0.5) * 0.4)).normalize();
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      o.scale.setScalar(0.8 + rand(i * 3.3) * 0.5);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, tone.copy(base).multiplyScalar(0.72 + rand(i * 1.7) * 0.4));
    }
    return m;
  }, [c]);
  return <primitive object={mesh} />;
}

function Antenna({ p }: { p: P }) {
  const [stem, barbs] = useMemo(() => {
    const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(0.05, 0.03, 0.03), new THREE.Vector3(0.12, 0.26, 0.1), new THREE.Vector3(0.26, 0.44, 0.12), new THREE.Vector3(0.5, 0.52, 0.06));
    const tube = new THREE.TubeGeometry(curve, 32, 0.017, 10);
    const n = 15;
    const g = new THREE.CapsuleGeometry(0.0095, 1, 4, 8);
    g.translate(0, 0.5, 0);
    const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: p.fur, roughness: 0.55 }), n * 2);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const u = 0.16 + (0.82 * i) / (n - 1);
      const q = curve.getPoint(u);
      const tan = curve.getTangent(u);
      for (const k of [0, 1]) {
        const d = tan.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), (k ? 1 : -1) * 0.95);
        o.position.copy(q);
        o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        o.scale.set(1, 0.125 * Math.sin(Math.PI * (0.14 + 0.8 * u)), 1);
        o.updateMatrix();
        m.setMatrixAt(i * 2 + k, o.matrix);
      }
    }
    return [tube, m];
  }, [p.fur]);
  return (
    <>
      <mesh geometry={stem}>
        <meshPhysicalMaterial color={p.band} roughness={0.35} clearcoat={0.6} />
      </mesh>
      <primitive object={barbs} />
    </>
  );
}

export default function MerveilleMoth(p: P) {
  const g = useMemo(
    () => ({
      fore: [wingSide(FORE, topZ, false), wingSide(FORE, botZ, true)],
      hind: [wingSide(HIND, topZ, false), wingSide(HIND, botZ, true)],
      trims: [cord(FORE, 0.4, 0.052, 0.08, 3, 0.02), cord(FORE, 0.8, 0.056, 0.07, 5, 0.02)],
      bands: [cord(FORE, 0.4, 0.028, 0.08, 3, 0.036, 0.08, 0.92), cord(FORE, 0.8, 0.032, 0.07, 5, 0.036, 0.08, 0.92)],
      hem: cord(HIND, 0.77, 0.045, 0.08, 4, 0.026),
      abdomen: new THREE.LatheGeometry(seq(30).map((u) => new THREE.Vector2(Math.max(0.001, 0.125 * Math.sin(Math.PI * (0.08 + u * 0.92)) ** 0.62 * (1 - u * 0.25) + 0.006 * Math.cos(u * Math.PI * 14)), 0.05 - u * 0.86)), 36),
    }),
    [],
  );
  const right = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const rightHind = useRef<THREE.Group>(null);
  const leftHind = useRef<THREE.Group>(null);
  const feelers = useRef<(THREE.Group | null)[]>([]);
  const tail = useRef<THREE.Group>(null);
  const lively = p.mood === 'lively';

  useLoop((m) => {
    // One slow beat, then a quick double beat; both return to the open rest pose.
    const slow = (1 - Math.cos(((m.t % 4) / 4) * Math.PI * 4)) / 2;
    const quick = Math.max(blink(m.t, 0.72, 0.06), blink(m.t, 0.86, 0.06));
    const press = Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 3) * Math.abs(Math.sin(m.pressAge * 16)) : 0;
    const beat = Math.min(1.12, slow * (lively ? 0.42 : 0.24) + quick * (lively ? 0.6 : 0) + m.hover * 0.16 * (0.5 + 0.5 * wave(m.t, 8)) + press * 0.9);
    // Wings fold towards the viewer around the body.
    const fold = 0.16 + beat * 0.95;
    if (right.current && left.current) {
      right.current.rotation.y = -fold;
      left.current.rotation.y = fold;
    }
    if (rightHind.current && leftHind.current) {
      rightHind.current.rotation.y = -fold * 0.86 + 0.03;
      leftHind.current.rotation.y = fold * 0.86 - 0.03;
    }
    feelers.current.forEach((a, i) => {
      if (a) a.rotation.set(0.12 * wave(m.t, 2, i * 0.3), 0, (i ? -1 : 1) * (0.07 * wave(m.t, 1, 0.1) + pressBounce(m.pressAge) * 0.3));
    });
    if (tail.current) tail.current.rotation.x = 0.1 + 0.08 * wave(m.t, 2) + beat * 0.12;
  });

  const wing = (kind: 'fore' | 'hind') => (
    <>
      {g[kind].map((side, i) => (
        <mesh key={i} geometry={side}>
          <WingMaterial kind={p.material} c={p[kind]} />
        </mesh>
      ))}
      {kind === 'fore' ? (
        <>
          {g.trims.map((x, i) => <mesh key={i} geometry={x}><WingMaterial kind={p.material === 'glass' ? 'lacquer' : p.material} c={p.pale} /></mesh>)}
          {g.bands.map((x, i) => <mesh key={i} geometry={x}><WingMaterial kind={p.material === 'glass' ? 'lacquer' : p.material} c={p.band} /></mesh>)}
          <Ring w={FORE} s={0.605} t={0.42} r={0.105} p={p} />
        </>
      ) : (
        <>
          <mesh geometry={g.hem}><WingMaterial kind={p.material === 'glass' ? 'lacquer' : p.material} c={p.band} /></mesh>
          <Ring w={HIND} s={0.5} t={0.42} r={0.07} p={p} />
        </>
      )}
    </>
  );

  return (
    <IconMotion seed={25} float={0.06} sway={0.09}>
      <group position={[0, 0.02, 0]} rotation={[-0.12, 0, 0]} scale={0.98}>
        <group ref={rightHind} rotation={[0, -0.12, 0]} position={[0.03, 0, -0.05]}>{wing('hind')}</group>
        <group ref={leftHind} rotation={[0, 0.12, 0]} position={[-0.03, 0, -0.05]}><group scale={[-1, 1, 1]}>{wing('hind')}</group></group>
        <group ref={right} rotation={[0, -0.16, 0]} position={[0.03, 0.04, 0.05]}>{wing('fore')}</group>
        <group ref={left} rotation={[0, 0.16, 0]} position={[-0.03, 0.04, 0.05]}><group scale={[-1, 1, 1]}>{wing('fore')}</group></group>

        <group ref={tail} position={[0, -0.08, 0.12]} rotation={[0.1, 0, 0]}>
          <mesh geometry={g.abdomen} castShadow>
            <meshPhysicalMaterial color={p.hind} roughness={0.6} sheen={0.7} sheenColor="#ffffff" />
          </mesh>
        </group>
        <group position={[0, 0.08, 0.13]}><Collar c={p.fur} /></group>
        <group position={[0, 0.36, 0.17]}>
          <mesh castShadow>
            <sphereGeometry args={[0.115, 32, 24]} />
            <meshPhysicalMaterial color={p.band} roughness={0.7} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.078, 0.02, 0.066]}>
              <sphereGeometry args={[0.046, 24, 20]} />
              <meshPhysicalMaterial color="#0B0F0C" roughness={0.05} clearcoat={1} />
            </mesh>
          ))}
          {p.antennae &&
            [1, -1].map((s, i) => (
              <group key={s} ref={(el) => void (feelers.current[i] = el)} position={[0, 0.05, 0]}>
                <group scale={[s, 1, 1]}><Antenna p={p} /></group>
              </group>
            ))}
        </group>
      </group>
    </IconMotion>
  );
}
