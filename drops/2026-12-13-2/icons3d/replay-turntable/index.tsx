import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Replay Turntable',
  description:
    'Backspin landing hero: a clay turntable spinning a record whose grooves are your listening years, outer ring for 2026. The tonearm rides the groove; hover spins it up, click drops the needle.',
  tags: ['music', 'turntable', 'vinyl', 'replay', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  body: color('Plinth').default('#E5CDB2'),
  record: color('Record').default('#3B1F14'),
  year: color('2026 ring + label').default('#C8553D'),
  past: color('Past-year rings').default('#4F6D58'),
  light: color('Power light').default('#F2A541'),
  mood: select(['calm', 'party'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#C8553D', year: '#F2A541', past: '#F1E4D3', light: '#F1E4D3' },
  sage: { body: '#9DB4A2', record: '#24372B', year: '#F2A541', past: '#F1E4D3', light: '#C8553D' },
  copper: { material: 'metal', body: '#E0A47C', year: '#F2A541', past: '#F1E4D3', light: '#F2A541' },
  glass: { material: 'glass', body: '#F3E6D6', record: '#5A2A1C' },
  party: { mood: 'party', body: '#2B1B2E', record: '#120A14', year: '#FF8E5E', past: '#E5487A', light: '#FFD27F' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.32} metalness={1} />;
    case 'glass':
      // Frosted acrylic: blurs what's behind instead of mirroring it.
      return <meshPhysicalMaterial color={c} roughness={0.35} transmission={0.85} thickness={1.2} ior={1.4} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

// Year rings on the record, outermost = this year.
const RINGS = [0.66, 0.58, 0.5, 0.42, 0.35];
// Tonearm swing (radians about y) that puts the needle on the outer, 2026 groove.
const ARM_REST = -0.72;

export default function ReplayTurntable(p: P) {
  const disc = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const party = p.mood === 'party';

  // Idle: the record turns (integer turns per loop), the tonearm rides the
  // groove with a small wobble, the power light blinks. Hover spins it up and
  // lifts the 2026 ring's glow; a click drops the needle with a bounce.
  useLoop((m) => {
    if (disc.current) {
      const turns = party ? 3 : 1;
      const extra = m.hover > 0.01 ? cycle(m.t, 2) * Math.PI * 2 * m.hover : 0;
      disc.current.rotation.y = -cycle(m.t, turns) * Math.PI * 2 - extra;
    }
    if (arm.current) {
      const drop = pressBounce(m.pressAge);
      arm.current.rotation.y = ARM_REST + wave(m.t, 1) * 0.03 - m.hover * 0.05;
      arm.current.rotation.z = drop * 0.12 - m.hover * 0.05;
    }
    if (led.current) led.current.emissiveIntensity = 1.2 + blink(m.t, 0.4, 0.06) * 2.5 + (party ? (wave(m.t, 4) * 0.5 + 0.5) * 1.5 : 0);
    if (ring.current) ring.current.emissiveIntensity = 0.15 + m.hover * 0.9 + Math.abs(pressBounce(m.pressAge)) * 1.5 + (party ? (wave(m.t, 2) * 0.5 + 0.5) * 0.5 : 0);
  });

  const top = 0.17; // plinth top surface
  return (
    <IconMotion seed={41} float={0.05}>
      <group rotation={[0.62, -0.5, 0]} position={[0, -0.05, 0]} scale={1.08}>
        {/* plinth */}
        <RoundedBox args={[2.5, 0.34, 1.95]} radius={0.1} smoothness={5}>
          <Surface kind={p.material} c={p.body} />
        </RoundedBox>
        {/* feet */}
        {[
          [-1.05, -0.8],
          [1.05, -0.8],
          [-1.05, 0.8],
          [1.05, 0.8],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, -0.22, z]}>
            <cylinderGeometry args={[0.13, 0.15, 0.1, 24]} />
            <meshStandardMaterial color="#2A1A12" roughness={0.6} />
          </mesh>
        ))}

        {/* platter + record */}
        <group position={[-0.3, top, 0]}>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.8, 0.8, 0.08, 72]} />
            <meshStandardMaterial color="#B9B2A8" metalness={1} roughness={0.28} />
          </mesh>
          <group ref={disc} position={[0, 0.095, 0]}>
            <mesh>
              <cylinderGeometry args={[0.76, 0.76, 0.03, 96]} />
              <meshPhysicalMaterial color={p.record} roughness={0.35} clearcoat={0.8} clearcoatRoughness={0.25} />
            </mesh>
            {RINGS.map((r, i) => (
              <mesh key={r} position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[r - (i === 0 ? 0.035 : 0.012), r, 96]} />
                {i === 0 ? (
                  <meshStandardMaterial ref={ring} color={p.year} emissive={p.year} emissiveIntensity={0.15} roughness={0.4} />
                ) : (
                  <meshStandardMaterial color={p.past} roughness={0.5} transparent opacity={1 - i * 0.14} />
                )}
              </mesh>
            ))}
            {/* label with a saffron sector so the spin reads */}
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 0.012, 64]} />
              <meshPhysicalMaterial color={p.year} roughness={0.45} clearcoat={0.4} />
            </mesh>
            <mesh position={[0, 0.0275, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.06, 0.24, 48, 1, 0, Math.PI * 0.5]} />
              <meshStandardMaterial color={p.light} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.1, 16]} />
              <meshStandardMaterial color="#D9D4CC" metalness={1} roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* tonearm: pivot at the back-right, arm swings over the record */}
        <group position={[0.82, top, -0.6]}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.15, 0.17, 0.16, 32]} />
            <meshStandardMaterial color="#CFC7BC" metalness={1} roughness={0.3} />
          </mesh>
          <group ref={arm} position={[0, 0.2, 0]} rotation={[0, ARM_REST, 0]}>
            {/* counterweight */}
            <mesh position={[0, 0, -0.24]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.14, 24]} />
              <meshStandardMaterial color="#3B2A20" metalness={0.6} roughness={0.35} />
            </mesh>
            {/* arm tube */}
            <mesh position={[0, 0, 0.44]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.96, 16]} />
              <meshStandardMaterial color="#E6E1DA" metalness={1} roughness={0.2} />
            </mesh>
            {/* headshell */}
            <RoundedBox args={[0.14, 0.06, 0.22]} radius={0.025} smoothness={3} position={[-0.03, -0.05, 0.98]} rotation={[0, 0.35, 0]}>
              <meshStandardMaterial color="#2A1A12" roughness={0.5} />
            </RoundedBox>
          </group>
        </group>

        {/* speed knob + power light, front right */}
        <mesh position={[0.9, top + 0.04, 0.62]}>
          <cylinderGeometry args={[0.14, 0.14, 0.08, 32]} />
          <meshPhysicalMaterial color="#EDE6DC" roughness={0.35} clearcoat={0.6} />
        </mesh>
        <mesh position={[0.55, top + 0.02, 0.72]}>
          <sphereGeometry args={[0.05, 24, 16]} />
          <meshStandardMaterial ref={led} color={p.light} emissive={p.light} emissiveIntensity={1.2} />
        </mesh>
      </group>
    </IconMotion>
  );
}
