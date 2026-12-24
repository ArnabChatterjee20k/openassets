import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Weekender Suitcase',
  description: 'A two-tone 1950s hard-shell suitcase with brass latches and a swinging luggage tag, circled by a little jet. Hover pops the latches; a click makes it hop.',
  tags: ['travel', 'suitcase', 'luggage', 'trip planner', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('clay'),
  shell: color('Shell').default('#D96C3D'),
  band: color('Centre band').default('#F4E9D8'),
  trim: color('Trim').default('#2C7873'),
  brass: color('Hardware').default('#E9B44C'),
  jet: toggle('Circling jet').default(true),
  mood: select(['calm', 'eager'], 'Mood').default('eager'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'glossy-teal': { material: 'glossy', shell: '#2C7873', band: '#F4E9D8', trim: '#D96C3D' },
  'brushed-metal': { material: 'metal', shell: '#C9CED6', band: '#8C96A3', trim: '#3A4048', brass: '#D8A84A' },
  'smoked-glass': { material: 'glass', shell: '#9FD6CC', band: '#F2BE55', trim: '#17524C', brass: '#E9B44C' },
  rosewater: { shell: '#F09BA8', band: '#FFF3E4', trim: '#8C2F4C', brass: '#E9B44C', mood: 'calm' },
  'carry-on-only': { shell: '#E9B44C', band: '#2E2A24', trim: '#2E2A24', brass: '#F4E9D8', jet: false },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.34} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.12} transmission={0.85} thickness={0.8} ior={1.3} attenuationColor={c} attenuationDistance={1.6} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.66} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}
const Brass = ({ c }: { c: string }) => <meshPhysicalMaterial color={c} metalness={0.55} roughness={0.28} clearcoat={0.6} />;

/** Rounded-rectangle slab facing z, with soft bevels. */
function slab(w: number, h: number, r: number, depth: number, bevel: number) {
  const s = new THREE.Shape();
  const x = w / 2 - bevel;
  const y = h / 2 - bevel;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 8, curveSegments: 16 });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g;
}

/** Eight-spoke atomic starburst. */
function starburst(R: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const r = i % 2 ? R * 0.24 : i % 4 === 0 ? R : R * 0.62;
    if (i) s.lineTo(Math.sin(a) * r, Math.cos(a) * r);
    else s.moveTo(0, r);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.015, bevelSegments: 3 });
}

/** Swept wing or tail plane, flat in the xz plane. Nose points to +x. */
function wing(root: number, tip: number, span: number, sweep: number) {
  const s = new THREE.Shape();
  s.moveTo(root / 2, 0);
  s.lineTo(root / 2 - sweep, span);
  s.lineTo(root / 2 - sweep - tip, span);
  s.lineTo(-root / 2, 0);
  s.lineTo(root / 2 - sweep - tip, -span);
  s.lineTo(root / 2 - sweep, -span);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
  g.rotateX(-Math.PI / 2);
  return g;
}

const W = 1.86;
const H = 1.34;
const D = 0.6;

export default function WeekenderSuitcase(p: P) {
  const geo = useMemo(
    () => ({
      half: slab(W, H, 0.24, D / 2 - 0.02, 0.07),
      rim: slab(W + 0.05, H + 0.05, 0.27, 0.07, 0.025),
      star: starburst(0.27),
      wings: wing(0.17, 0.08, 0.3, 0.17),
      tail: wing(0.09, 0.05, 0.12, 0.08),
      handle: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([[-0.32, 0, 0], [-0.31, 0.15, 0], [-0.22, 0.23, 0], [0, 0.25, 0], [0.22, 0.23, 0], [0.31, 0.15, 0], [0.32, 0, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z))),
        48, 0.055, 16,
      ),
    }),
    [],
  );
  const body = useRef<THREE.Group>(null);
  const front = useRef<THREE.Group>(null);
  const tag = useRef<THREE.Group>(null);
  const star = useRef<THREE.Mesh>(null);
  const orbit = useRef<THREE.Group>(null);
  const latches = useRef<(THREE.Group | null)[]>([]);
  const eager = p.mood === 'eager' ? 1 : 0.35;

  // Idle: the case leans and settles twice a loop as if keen to leave, the tag
  // swings, the jet circles once and the star turns an eighth (it looks the same).
  // Hover opens the latches and the shell a crack; a click makes it hop.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const pop = Math.max(m.hover, blink(m.t, 0.62, 0.07) * eager, Math.min(1, Math.abs(press) * 2));
    if (body.current) {
      const lean = wave(m.t, 2) * 0.035 * eager;
      body.current.rotation.z = lean;
      body.current.position.y = Math.abs(lean) * 0.8 + Math.abs(press) * 0.28;
    }
    if (front.current) front.current.position.z = D / 4 + pop * 0.05;
    latches.current.forEach((l) => l && (l.rotation.x = -pop * 0.9));
    if (tag.current) tag.current.rotation.z = -0.12 + wave(m.t, 2, 0.15) * 0.2 * eager + press * 0.8;
    if (star.current) star.current.rotation.z = (m.t / 4) * (Math.PI / 2);
    if (orbit.current) orbit.current.rotation.y = (m.t / 4) * Math.PI * 2;
  });

  return (
    <IconMotion seed={25} float={0.05}>
      <group position={[0, -0.16, 0]} scale={1.16}>
        <group ref={body}>
          {/* Two shells meeting at a trim rim */}
          <mesh geometry={geo.half} position={[0, 0, -D / 4]} castShadow>
            <Surface kind={p.material} c={p.shell} />
          </mesh>
          <mesh geometry={geo.rim}>
            <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.trim} />
          </mesh>
          <group ref={front} position={[0, 0, D / 4]}>
            <mesh geometry={geo.half} castShadow>
              <Surface kind={p.material} c={p.shell} />
            </mesh>
            {/* Raised centre band with piping, and the starburst badge */}
            <RoundedBox args={[0.74, H - 0.02, 0.05]} radius={0.024} smoothness={4} position={[0, 0, 0.135]}>
              <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.band} />
            </RoundedBox>
            {[-0.37, 0.37].map((x) => (
              <mesh key={x} position={[x, 0, 0.15]}>
                <capsuleGeometry args={[0.026, H - 0.12, 8, 16]} />
                <Brass c={p.brass} />
              </mesh>
            ))}
            <mesh ref={star} geometry={geo.star} position={[0, -0.04, 0.17]}>
              <Surface kind={p.material === 'metal' ? 'metal' : 'glossy'} c={p.trim} />
            </mesh>
            <mesh position={[0, -0.04, 0.215]}>
              <sphereGeometry args={[0.06, 24, 24]} />
              <Brass c={p.brass} />
            </mesh>
          </group>

          {/* Handle on two mounts */}
          <group position={[0, H / 2 + 0.03, 0]}>
            <mesh geometry={geo.handle}>
              <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.trim} />
            </mesh>
            {[-0.32, 0.32].map((x) => (
              <mesh key={x} position={[x, 0.01, 0]}>
                <cylinderGeometry args={[0.09, 0.1, 0.07, 32]} />
                <Brass c={p.brass} />
              </mesh>
            ))}
          </group>

          {/* Latches wrap over the top edge and flip open */}
          {[-0.62, 0.62].map((x, i) => (
            <group key={x} position={[x, H / 2 - 0.02, D / 2 - 0.02]}>
              <group ref={(el) => void (latches.current[i] = el)}>
                <RoundedBox args={[0.2, 0.3, 0.06]} radius={0.028} smoothness={4} position={[0, -0.11, 0.03]}>
                  <Brass c={p.brass} />
                </RoundedBox>
                <mesh position={[0, -0.18, 0.065]}>
                  <sphereGeometry args={[0.035, 20, 20]} />
                  <Surface kind="glossy" c={p.trim} />
                </mesh>
              </group>
            </group>
          ))}

          {/* Feet */}
          {[-0.62, 0.62].map((x) => (
            <mesh key={x} position={[x, -H / 2 - 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.055, 0.3, 8, 16]} />
              <Surface kind="clay" c={p.trim} />
            </mesh>
          ))}

          {/* Luggage tag hangs from the handle mount, in front of the shell */}
          <group ref={tag} position={[-0.3, H / 2 + 0.14, D / 2 + 0.08]}>
            <mesh position={[0, -0.13, -0.04]}>
              <capsuleGeometry args={[0.014, 0.26, 6, 12]} />
              <Surface kind="clay" c={p.trim} />
            </mesh>
            <RoundedBox args={[0.27, 0.42, 0.05]} radius={0.024} smoothness={4} position={[0, -0.46, 0]}>
              <Surface kind={p.material === 'metal' ? 'metal' : 'glossy'} c={p.trim} />
            </RoundedBox>
            <RoundedBox args={[0.19, 0.2, 0.02]} radius={0.009} smoothness={3} position={[0, -0.51, 0.026]}>
              <Surface kind="clay" c={p.band} />
            </RoundedBox>
            <mesh position={[0, -0.32, 0.02]}>
              <torusGeometry args={[0.032, 0.013, 12, 24]} />
              <Brass c={p.brass} />
            </mesh>
          </group>
        </group>

        {/* Jet on a tilted orbit */}
        {p.jet && (
          <group rotation={[0.16, 0, -0.2]} position={[0, 0.34, 0]}>
            <group ref={orbit}>
              <group position={[0.84, 0, 0.84]} rotation={[0, Math.PI / 4, 0]} scale={1.08}>
                {/* The nose points along the orbit; the roll banks it into the turn */}
                <group rotation={[0.3, 0, 0]}>
                  <mesh rotation={[0, 0, Math.PI / 2]}>
                    <capsuleGeometry args={[0.052, 0.36, 12, 24]} />
                    <Surface kind="glossy" c={p.band} />
                  </mesh>
                  <mesh geometry={geo.wings} position={[0.03, -0.01, 0]}>
                    <Surface kind="glossy" c={p.trim} />
                  </mesh>
                  <mesh geometry={geo.tail} position={[-0.19, 0.02, 0]}>
                    <Surface kind="glossy" c={p.trim} />
                  </mesh>
                  <mesh position={[-0.2, 0.08, 0]} rotation={[0, 0, 0.5]}>
                    <boxGeometry args={[0.06, 0.15, 0.02]} />
                    <Surface kind="glossy" c={p.brass} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        )}
      </group>
    </IconMotion>
  );
}
