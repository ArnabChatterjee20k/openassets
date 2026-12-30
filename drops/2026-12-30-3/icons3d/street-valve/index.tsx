import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Street Valve',
  description: 'The hero object for the landing page: a chunky street valve with a lit sight glass. On hover the handwheel eases round and heat runs through the window; a click gives it a spin.',
  tags: ['3d', 'valve', 'pipe', 'heating', 'handwheel', 'utility', 'infrastructure'],
};

export const schema = z.object({
  material: select(['enamel', 'glossy', 'metal', 'glass'], 'Body material').default('enamel'),
  body: color('Pipe and body').default('#FFD0A6'),
  wheel: color('Handwheel').default('#FF4D00'),
  bolts: color('Bolts and stem').default('#5A2415'),
  hot: color('Hot water').default('#FF6A00'),
  spark: color('Heat pulse').default('#FFD36B'),
  gauge: toggle('Pressure gauge').default(true),
  mood: select(['ticking over', 'full flow'], 'Mood').default('ticking over'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'cast-iron': { material: 'glossy', body: '#4A1D12', wheel: '#FF9500', bolts: '#FFE3CC', hot: '#FF4D00' },
  chrome: { material: 'metal', body: '#DCE1E8', wheel: '#FF2E63', bolts: '#8D95A3', hot: '#FF7A3D' },
  glass: { material: 'glass', body: '#FFD9BF', wheel: '#FF4D00', bolts: '#7A2A16', hot: '#FF5A00' },
  blueprint: { material: 'glossy', body: '#2B66C9', wheel: '#FFFFFF', bolts: '#0F3B8C', hot: '#FFDD00', spark: '#FFFBE0' },
  'full-flow': { mood: 'full flow', body: '#FF5A14', wheel: '#3A1710', bolts: '#FFD9BF', hot: '#FF9A00', spark: '#FFF3C4' },
};

type P = z.infer<typeof schema>;

function Shell({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />;
  if (kind === 'metal') return <meshStandardMaterial color={c} metalness={1} roughness={0.3} envMapIntensity={1.1} />;
  if (kind === 'glass') return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.9} thickness={0.7} ior={1.35} attenuationColor={c} attenuationDistance={1.6} />;
  return <meshPhysicalMaterial color={c} roughness={0.48} clearcoat={0.45} clearcoatRoughness={0.35} />;
}

const PIPE_Y = -0.58;
const R = 0.42; // pipe radius
const RIM = 0.74; // handwheel radius

/** Turned profile: a fat pipe body with rounded shoulders, spun round x. */
function lathe(points: [number, number][]) {
  const curve = points.map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(curve, 72);
}

/** A flange with softened edges, axis along y. */
const flangePts = (r: number, h: number, b = 0.045): [number, number][] => [
  [0.001, -h / 2], [r - b, -h / 2], [r - b * 0.3, -h / 2 + b * 0.3], [r, -h / 2 + b], [r, h / 2 - b], [r - b * 0.3, h / 2 - b * 0.3], [r - b, h / 2], [0.001, h / 2],
];

export default function StreetValve(p: P) {
  const fast = p.mood === 'full flow';
  const flange = useMemo(() => lathe(flangePts(0.6, 0.16)), []);
  const neckFlange = useMemo(() => lathe(flangePts(0.42, 0.12)), []);
  // Pipe wall with a rounded mouth, so the hollow end reads.
  const barrel = useMemo(() => lathe([[0.3, -1.22], [R - 0.05, -1.24], [R, -1.19], [R, 1.19], [R - 0.05, 1.24], [0.3, 1.22]]), []);
  const bonnet = useMemo(() => lathe([[0.44, -0.3], [0.42, -0.12], [0.34, 0.04], [0.26, 0.16], [0.24, 0.34]]), []);
  const chevron = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.065, 0.085);
    s.lineTo(-0.005, 0.085);
    s.lineTo(0.065, 0);
    s.lineTo(-0.005, -0.085);
    s.lineTo(-0.065, -0.085);
    s.lineTo(0.005, 0);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 });
  }, []);

  const wheel = useRef<THREE.Group>(null);
  const water = useRef<THREE.MeshStandardMaterial>(null);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const mouths = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const needle = useRef<THREE.Group>(null);

  useLoop((m) => {
    const press = Math.abs(pressBounce(m.pressAge));
    if (wheel.current) {
      // Five spokes, so a fifth of a turn looks like rest: the loop always closes.
      const u = cycle(m.t);
      const ease = u - Math.sin(u * Math.PI * 4) / (Math.PI * 4);
      const spin = Number.isFinite(m.pressAge) ? Math.PI * 2 * (1 - Math.exp(-m.pressAge * 2.2)) : 0;
      wheel.current.rotation.y = ease * ((Math.PI * 2) / 5) * (fast ? 5 : 2) + spin;
    }
    const heat = 0.95 + wave(m.t, 2) * 0.16 + m.hover * 0.4 + press * 1.2;
    if (water.current) water.current.emissiveIntensity = heat;
    mouths.current.forEach((mat) => mat && (mat.emissiveIntensity = heat * 0.95));
    pulses.current.forEach((d, i) => {
      if (!d) return;
      const u = cycle(m.t, fast ? 4 : 2, (i + 0.5) / 4);
      d.position.x = -0.41 + u * 0.82;
      d.scale.setScalar(Math.max(0.001, Math.min(1, Math.sin(Math.PI * u) * 1.9)));
    });
    if (needle.current) needle.current.rotation.z = -0.5 - wave(m.t, 2, 0) * 0.28 - m.hover * 0.5 - press * 0.7;
  });

  return (
    <IconMotion seed={31} float={0.05} sway={0.07}>
      <group position={[0, 0.02, 0]} scale={0.98}>
        {/* Pipe, lying along x */}
        <group position={[0, PIPE_Y, 0]}>
          <mesh geometry={barrel} rotation={[0, 0, Math.PI / 2]} castShadow>
            <Shell kind={p.material} c={p.body} />
          </mesh>
          {[-1, 1].map((s, i) => (
            <group key={s}>
              {/* Lit mouth of the pipe */}
              <mesh position={[s * 1.19, 0, 0]} rotation={[0, (s * Math.PI) / 2, 0]}>
                <circleGeometry args={[0.32, 48]} />
                <meshStandardMaterial ref={(el) => void (mouths.current[i] = el)} color="#000000" emissive={p.hot} emissiveIntensity={1} roughness={0.6} />
              </mesh>
              <mesh geometry={flange} position={[s * 0.98, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.wheel} />
              </mesh>
              {Array.from({ length: 8 }, (_, k) => {
                const a = ((k + 0.5) / 8) * Math.PI * 2;
                return (
                  <mesh key={k} position={[s * 1.08, Math.cos(a) * 0.5, Math.sin(a) * 0.5]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.052, 0.052, 0.07, 6]} />
                    <meshStandardMaterial color={p.bolts} roughness={0.35} metalness={0.4} />
                  </mesh>
                );
              })}
            </group>
          ))}

          {/* Sight glass: a framed window with the hot water showing */}
          <RoundedBox args={[1.12, 0.42, 0.2]} radius={0.1} smoothness={6} position={[0, 0, 0.38]}>
            <meshPhysicalMaterial color={p.bolts} roughness={0.35} clearcoat={0.6} />
          </RoundedBox>
          <RoundedBox args={[0.94, 0.25, 0.08]} radius={0.04} smoothness={5} position={[0, 0, 0.465]}>
            <meshStandardMaterial ref={water} color="#000000" emissive={p.hot} emissiveIntensity={0.95} roughness={0.5} />
          </RoundedBox>
          {/* Chevrons travel with the flow */}
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} ref={(el) => void (pulses.current[i] = el)} geometry={chevron} position={[-0.32 + i * 0.21, 0, 0.5]}>
              <meshStandardMaterial color="#000000" emissive={p.spark} emissiveIntensity={1} />
            </mesh>
          ))}
        </group>

        {/* Bonnet and stem */}
        <mesh geometry={bonnet} position={[0, PIPE_Y + 0.62, 0]} castShadow>
          <Shell kind={p.material} c={p.body} />
        </mesh>
        <mesh geometry={neckFlange} position={[0, PIPE_Y + 0.6, 0]}>
          <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.wheel} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.62, 32]} />
          <meshStandardMaterial color={p.bolts} metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Handwheel, tipped toward the viewer so its spokes read */}
        <group position={[0, 0.86, 0]} rotation={[0.62, 0, -0.1]}>
          <group ref={wheel}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[RIM, 0.115, 28, 96]} />
              <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.wheel} />
            </mesh>
            {Array.from({ length: 5 }, (_, k) => (
              <group key={k} rotation={[0, (k / 5) * Math.PI * 2, 0]}>
                <mesh position={[RIM / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <capsuleGeometry args={[0.068, RIM - 0.14, 10, 20]} />
                  <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.wheel} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.19, 0.21, 0.2, 40]} />
              <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.wheel} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.1, 6]} />
              <meshStandardMaterial color={p.bolts} metalness={0.5} roughness={0.3} />
            </mesh>
          </group>
        </group>

        {/* Pressure gauge on a short branch */}
        {p.gauge && (
          <group position={[0.68, PIPE_Y + 0.68, 0.22]}>
            <mesh position={[0, -0.24, -0.1]}>
              <cylinderGeometry args={[0.05, 0.05, 0.34, 20]} />
              <meshStandardMaterial color={p.bolts} metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.235, 0.235, 0.13, 48]} />
              <meshPhysicalMaterial color={p.bolts} roughness={0.3} clearcoat={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.068]}>
              <circleGeometry args={[0.19, 48]} />
              <meshStandardMaterial color="#FFF6EC" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.07]}>
              <ringGeometry args={[0.13, 0.165, 32, 1, -0.4, 1.3]} />
              <meshStandardMaterial color={p.hot} emissive={p.hot} emissiveIntensity={0.3} />
            </mesh>
            <group ref={needle} position={[0, 0, 0.076]} rotation={[0, 0, -0.5]}>
              <mesh position={[0, 0.055, 0]}>
                <boxGeometry args={[0.024, 0.15, 0.012]} />
                <meshStandardMaterial color="#2E120B" />
              </mesh>
            </group>
          </group>
        )}
      </group>
    </IconMotion>
  );
}
