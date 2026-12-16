import { useMemo, useRef } from 'react';
import { MarchingCube, MarchingCubes } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Ottie the Agent',
  description:
    "Inkfish's hero mascot: a soft 3D octopus with glowing photophore spots, curling arms and a pencil whose tip lights up. Arms ripple, spots pulse in sequence and eyes blink; it tilts toward the cursor and squashes when clicked.",
  tags: ['mascot', 'octopus', 'ai agent', 'animation', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  body: color('Body').default('#2C8FBF'),
  glow: color('Photophores').default('#2EF2C4'),
  pencil: color('Pencil').default('#FF7A59'),
  eyes: color('Eye whites').default('#F2FFFC'),
  arms: num(5, 7, 1, 'Visible arms').default(7),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  coral: { body: '#FF8A6B', glow: '#2EF2C4', pencil: '#1B7FA6' },
  clay: { material: 'clay', body: '#7FE3CF', glow: '#FF7A59', pencil: '#FFD27F' },
  lilac: { body: '#9C8BFF', glow: '#FFD600', pencil: '#FF5C8A', mood: 'calm' },
  chrome: { material: 'metal', body: '#C9D3DC', glow: '#2EF2C4', pencil: '#FF7A59' },
  glass: { material: 'glass', body: '#BDF6EA', glow: '#2EF2C4', pencil: '#FF7A59', mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={1.1} ior={1.35} iridescence={0.35} attenuationColor={c} attenuationDistance={1.6} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.24} clearcoat={1} clearcoatRoughness={0.08} sheen={0.3} sheenColor="#ffffff" />;
  }
}

/** A tube along `pts` that tapers from r0 at the root to r1 at the tip. Points are relative to the root. */
function taperedArm(pts: [number, number, number][], r0: number, r1: number) {
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
  const seg = 56;
  const rad = 14;
  const g = new THREE.TubeGeometry(curve, seg, 1, rad, false);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const c = curve.getPointAt(u);
    // ease the taper so the arm stays plump, then thins quickly at the curl
    const r = r1 + (r0 - r1) * Math.pow(1 - u, 1.4);
    for (let j = 0; j <= rad; j++) {
      const k = i * (rad + 1) + j;
      v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  // a rounded cap at the tip
  return { geo: g, tip: curve.getPointAt(1), tipR: r1 };
}

const HEAD_Y = 0.32;
const HEAD_R = 0.6;

/** Arm roots sit under the mantle; `a` is the angle around the body (0 = facing the camera). */
function armPath(a: number, i: number): [number, number, number][] {
  const out = (r: number, y: number, twist = 0): [number, number, number] => [Math.sin(a + twist) * r, y, Math.cos(a + twist) * r];
  const curl = i % 2 ? 0.5 : -0.5;
  return [out(0, 0), out(0.3, -0.32), out(0.62, -0.62), out(0.9, -0.62, curl * 0.2), out(1.0, -0.42, curl * 0.45), out(0.88, -0.32, curl * 0.7)];
}

export default function OttieTheAgent(p: P) {
  const lively = p.mood === 'lively';
  const angles = useMemo(() => {
    const n = p.arms;
    // spread the visible arms across the front ~260°, leaving the pencil arm's slot free on the right
    return Array.from({ length: n }, (_, i) => -2.2 + (i / Math.max(1, n - 1)) * 3.7);
  }, [p.arms]);
  const arms = useMemo(() => angles.map((a, i) => taperedArm(armPath(a, i), 0.17, 0.045)), [angles]);
  const pencilArm = useMemo(
    () =>
      taperedArm(
        [
          [0, 0, 0],
          [0.22, -0.1, 0.04],
          [0.48, -0.08, 0.1],
          [0.64, 0.12, 0.12],
          [0.68, 0.4, 0.1],
        ],
        0.16,
        0.07,
      ),
    [],
  );

  const armRefs = useRef<(THREE.Group | null)[]>([]);
  const penArm = useRef<THREE.Group>(null);
  const pencil = useRef<THREE.Group>(null);
  const tipMat = useRef<THREE.MeshStandardMaterial>(null);
  const spotMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const eyesRef = useRef<THREE.Group>(null);
  const mantle = useRef<THREE.Group>(null);

  const spots = useMemo(
    () =>
      [-0.46, -0.24, 0, 0.24, 0.46].map((x, i) => {
        // a crown of lights across the forehead, just proud of the mantle surface
        const d = new THREE.Vector3(x, 0.62 - Math.abs(x) * 0.3, 0.72).normalize().multiplyScalar(HEAD_R * 1.16);
        return { pos: [d.x, HEAD_Y + d.y, d.z] as [number, number, number], r: i === 2 ? 0.075 : 0.058 };
      }),
    [],
  );

  // Idle life: arms ripple (a travelling wave), spots pulse front-to-back, eyes blink,
  // the mantle breathes. Hover lifts the arms and brightens the glow; a click squashes
  // (IconMotion), flicks the pencil and flashes its tip.
  useLoop((m) => {
    const speed = lively ? 2 : 1;
    const amp = (lively ? 0.16 : 0.09) * (1 + m.hover * 0.6);
    const kick = pressBounce(m.pressAge);
    armRefs.current.forEach((g, i) => {
      if (!g) return;
      const a = angles[i];
      const w = wave(m.t, speed, i * 0.14);
      // rotate about the tangent axis so each arm lifts and dips in its own plane
      g.rotation.set(Math.cos(a) * (w * amp - m.hover * 0.18), 0, -Math.sin(a) * (w * amp - m.hover * 0.18));
    });
    if (penArm.current) penArm.current.rotation.z = wave(m.t, 1, 0.3) * 0.08 + m.hover * 0.12 + kick * 0.35;
    if (pencil.current) pencil.current.rotation.z = -0.55 + wave(m.t, 2, 0.1) * 0.12 - kick * 0.8;
    if (tipMat.current) tipMat.current.emissiveIntensity = 1.4 + (wave(m.t, 2) * 0.5 + 0.5) * 0.8 + m.hover * 1.2 + Math.abs(kick) * 5;
    const seq = cycle(m.t, lively ? 2 : 1);
    spotMats.current.forEach((mat, i) => {
      if (!mat) return;
      const d = Math.abs(seq - i / 5);
      const bump = Math.max(0, 1 - Math.min(d, 1 - d) * 5);
      mat.emissiveIntensity = 0.9 + bump * 2.2 + m.hover * 1.4;
    });
    if (eyesRef.current) {
      const b = Math.max(blink(m.t, 0.42, 0.03), blink(m.t, 0.86, 0.03));
      eyesRef.current.scale.y = 1 - b * 0.88;
    }
    if (mantle.current) {
      const s = 1 + wave(m.t, 2) * 0.02;
      mantle.current.scale.set(s, 1 + wave(m.t, 2, 0.25) * 0.03, s);
    }
  });

  return (
    <IconMotion seed={31}>
      <group position={[-0.08, 0.02, 0]} rotation={[0.12, 0, 0]}>
        {/* mantle: one seamless metaball surface (head + skirt) */}
        <group ref={mantle}>
          <MarchingCubes resolution={64} maxPolyCount={40000} enableUvs={false} enableColors={false} scale={1.9}>
            <MarchingCube strength={1.15} subtract={12} position={[0, 0.17, 0]} />
            <MarchingCube strength={0.32} subtract={12} position={[0, 0.25, -0.08]} />
            <MarchingCube strength={0.7} subtract={12} position={[0, -0.03, 0.02]} />
            <Surface kind={p.material} c={p.body} />
          </MarchingCubes>
        </group>

        {/* arms */}
        {arms.map((arm, i) => (
          <group key={i} ref={(el) => void (armRefs.current[i] = el)} position={[0, -0.22, 0]}>
            <mesh geometry={arm.geo}>
              <Surface kind={p.material} c={p.body} />
            </mesh>
            <mesh position={arm.tip}>
              <sphereGeometry args={[arm.tipR, 16, 16]} />
              <Surface kind={p.material} c={p.body} />
            </mesh>
          </group>
        ))}

        {/* the pencil arm, raised on the right */}
        <group ref={penArm} position={[0.32, -0.1, 0.2]}>
          <mesh geometry={pencilArm.geo}>
            <Surface kind={p.material} c={p.body} />
          </mesh>
          <group ref={pencil} position={[0.7, 0.46, 0.1]} rotation={[0, 0, -0.55]}>
            {/* hexagonal body, wood cone, glowing lead */}
            <mesh>
              <cylinderGeometry args={[0.075, 0.075, 0.62, 6]} />
              <meshPhysicalMaterial color={p.pencil} roughness={0.35} clearcoat={0.8} />
            </mesh>
            <mesh position={[0, -0.34, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.08, 24]} />
              <meshStandardMaterial color="#C9D2D8" metalness={1} roughness={0.28} />
            </mesh>
            <mesh position={[0, -0.42, 0]}>
              <capsuleGeometry args={[0.072, 0.06, 6, 16]} />
              <meshPhysicalMaterial color="#F6B3C2" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.39, 0]}>
              <coneGeometry args={[0.075, 0.16, 6]} />
              <meshPhysicalMaterial color="#F2D7AE" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.48, 0]}>
              <sphereGeometry args={[0.05, 16, 16]} />
              <meshStandardMaterial ref={tipMat} color={p.glow} emissive={p.glow} emissiveIntensity={1.6} roughness={0.3} />
            </mesh>
          </group>
        </group>

        {/* eyes */}
        <group ref={eyesRef} position={[0, HEAD_Y + 0.0, 0]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.22, 0, 0.5]}>
              <mesh scale={[1, 1.15, 0.7]}>
                <sphereGeometry args={[0.13, 32, 32]} />
                <meshPhysicalMaterial color={p.eyes} roughness={0.15} clearcoat={1} />
              </mesh>
              <mesh position={[s * -0.015, -0.01, 0.08]} scale={[1, 1.15, 0.6]}>
                <sphereGeometry args={[0.075, 32, 32]} />
                <meshPhysicalMaterial color="#0A1E28" roughness={0.1} clearcoat={1} />
              </mesh>
              <mesh position={[s * -0.04, 0.035, 0.125]}>
                <sphereGeometry args={[0.02, 12, 12]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>

        {/* photophore spots across the crown */}
        {spots.map((s, i) => (
          <mesh key={i} position={s.pos}>
            <sphereGeometry args={[s.r, 20, 20]} />
            <meshStandardMaterial ref={(el) => void (spotMats.current[i] = el)} color={p.glow} emissive={p.glow} emissiveIntensity={1.2} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
