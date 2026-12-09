import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Rubber Stamp',
  description: 'Stampwell\'s hero object: a lathe-turned rubber stamp with an acid-ink face. It taps out a glowing seal on a loop, rises when hovered and slams down when clicked.',
  tags: ['stamp', 'incorporation', 'filed', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  handleColor: color('Handle').default('#FF2BD6'),
  bodyColor: color('Block').default('#F0FFE0'),
  inkColor: color('Ink').default('#C6FF00'),
  mood: select(['calm', 'eager'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', handleColor: '#C6FF00', bodyColor: '#1A1A1A', inkColor: '#FF00E5' },
  metal: { material: 'metal', handleColor: '#D8DCE3', bodyColor: '#2A2A2E', inkColor: '#00F0FF' },
  glass: { material: 'glass', handleColor: '#FF9CF0', bodyColor: '#E9FFD0' },
  riso: { material: 'clay', handleColor: '#FF48B0', bodyColor: '#F4EFE6', inkColor: '#0078BF', mood: 'eager' },
  notary: { material: 'glossy', handleColor: '#1C1C20', bodyColor: '#C9A45C', inkColor: '#E3173E' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={1.1} ior={1.4} iridescence={0.35} attenuationColor={c} attenuationDistance={1.6} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
  }
}

/** Turned handle profile (radius, height), knob included: one seamless lathe. */
// Ordered bottom → top so the lathe's normals face outward.
const PROFILE: [number, number][] = [
  [0.4, 0.0], [0.4, 0.1], [0.37, 0.17], [0.29, 0.24], [0.21, 0.33], [0.17, 0.46], [0.16, 0.66], [0.18, 0.84],
  [0.24, 0.95], [0.31, 1.05], [0.33, 1.17], [0.3, 1.29], [0.23, 1.37], [0.12, 1.415], [0.0, 1.43],
];

export default function RubberStamp(p: P) {
  const handle = useMemo(() => new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 64), []);
  const stamp = useRef<THREE.Group>(null);
  const face = useRef<THREE.MeshStandardMaterial>(null);
  const print = useRef<THREE.Mesh>(null);
  const eager = p.mood === 'eager';

  // Idle: the stamp taps a seal onto the floor (once per loop, twice when eager).
  // Hover lifts it and brightens the ink; a click slams it down with a flash.
  useLoop((m) => {
    const tap = Math.max(blink(m.t, 0.55, 0.06), eager ? blink(m.t, 0.15, 0.06) : 0);
    const slam = Math.abs(pressBounce(m.pressAge));
    const down = Math.max(tap, Math.min(1, slam * 1.6));
    if (stamp.current) {
      stamp.current.position.y = m.hover * 0.16 - down * 0.2 + wave(m.t, 2) * 0.01;
      stamp.current.rotation.z = m.hover * 0.08 * wave(m.t, 1);
      const sq = down * 0.06;
      stamp.current.scale.set(1 + sq, 1 - sq, 1 + sq);
    }
    if (face.current) face.current.emissiveIntensity = 0.12 + m.hover * 0.5 + down * 1.4;
    if (print.current) {
      const mat = print.current.material as THREE.MeshBasicMaterial;
      // The impression appears at contact and fades out before the next tap.
      const after = Math.max(blink(m.t, 0.66, 0.14), eager ? blink(m.t, 0.26, 0.14) : 0);
      mat.opacity = Math.min(0.9, after * 0.7 + slam * 0.8);
      print.current.scale.setScalar(1 + (1 - Math.min(1, after + slam)) * 0.25);
    }
  });

  return (
    <IconMotion seed={41} float={0.05}>
      <group position={[0, -0.2, 0]} rotation={[0.08, -0.5, 0]}>
        {/* the seal it leaves behind, on the floor */}
        <mesh ref={print} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.64, 0]}>
          <ringGeometry args={[0.42, 0.58, 64]} />
          <meshBasicMaterial color={p.inkColor} transparent opacity={0} toneMapped={false} depthWrite={false} />
        </mesh>
        <group ref={stamp}>
          {/* rubber face (the ink) */}
          <RoundedBox args={[1.38, 0.12, 0.98]} radius={0.04} smoothness={4} position={[0, -0.53, 0]}>
            <meshStandardMaterial ref={face} color={p.inkColor} emissive={p.inkColor} emissiveIntensity={0.12} roughness={0.5} />
          </RoundedBox>
          {/* mount block */}
          <RoundedBox args={[1.5, 0.36, 1.1]} radius={0.1} smoothness={5} position={[0, -0.28, 0]}>
            <Surface kind={p.material} c={p.bodyColor} />
          </RoundedBox>
          {/* ferrule ring */}
          <mesh position={[0, -0.06, 0]}>
            <cylinderGeometry args={[0.46, 0.5, 0.1, 48]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          {/* turned handle */}
          <mesh geometry={handle} position={[0, -0.01, 0]} scale={[1, 0.82, 1]}>
            <Surface kind={p.material} c={p.handleColor} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
