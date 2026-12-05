import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Checklists',
  description: 'Project card for Recto Checklists (type "[ ]" to make a tickable line): a glossy white checkbox tile whose glowing tick draws itself in, lit by beams seeded from the name.',
  tags: ['card', 'checkbox', 'todo', 'list', 'project'],
};

export const schema = beamSchema({ name: 'Checklists' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'to-do': { name: 'To-Do Lines' },
  groceries: { name: 'Groceries' },
  'riso blue': { lightMode: 'custom', light: '#0078BF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E8EBF0" metalness={1} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Checklists(p: P) {
  const light = beamLight(p).color;
  const tickMat = useRef<THREE.MeshStandardMaterial>(null);
  const shortArm = useRef<THREE.Group>(null);
  const longArm = useRef<THREE.Group>(null);
  const tile = useRef<THREE.Group>(null);

  // Two arms of the tick as rounded bars that grow from the corner joint.
  const bar = useMemo(() => new THREE.CapsuleGeometry(0.075, 1, 6, 16).translate(0, 0.5, 0), []);

  // Idle: the tick draws itself (short arm, then long arm), holds, and the
  // glow breathes. Hover brightens; a click spins the tile once.
  useLoop((m) => {
    const u = cycle(m.t, 1, 0.75);
    const a = Math.min(1, u / 0.12);
    const b = Math.min(1, Math.max(0, (u - 0.12) / 0.2));
    const out = u > 0.92 ? 1 - (u - 0.92) / 0.08 : 1;
    if (shortArm.current) shortArm.current.scale.set(1, Math.max(0.001, a * out), 1);
    if (longArm.current) longArm.current.scale.set(1, Math.max(0.001, b * out), 1);
    if (tickMat.current) tickMat.current.emissiveIntensity = 1.6 + (wave(m.t, 2) * 0.5 + 0.5) * 0.7 + m.hover * 1.2;
    if (tile.current) {
      const age = m.pressAge;
      const spin = Number.isFinite(age) ? Math.min(1, age / 0.7) : 1;
      const eased = 1 - Math.pow(1 - spin, 3);
      tile.current.rotation.y = -0.32 + wave(m.t, 1) * 0.06 + (spin < 1 ? eased * Math.PI * 2 : 0);
      tile.current.position.y = Math.abs(pressBounce(age)) * 0.15;
    }
  });

  return (
    <IconMotion seed={58} float={0.05}>
      <group position={[0, -0.1, 0]} rotation={[0.12, 0, 0.04]} scale={1.3}>
        <group ref={tile}>
          <RoundedBox args={[1.5, 1.5, 0.34]} radius={0.22} smoothness={6}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* recessed well */}
          <RoundedBox args={[1.12, 1.12, 0.1]} radius={0.14} smoothness={4} position={[0, 0, 0.14]}>
            <meshPhysicalMaterial color="#E3E4EA" roughness={0.35} clearcoat={0.6} />
          </RoundedBox>
          {/* the tick: joint at bottom-left of centre */}
          <group position={[-0.12, -0.28, 0.24]}>
            <group rotation={[0, 0, 0.8]}>
              <group ref={shortArm} scale={[1, 1, 1]}>
                <mesh geometry={bar} scale={[1, 0.38, 1]}>
                  <meshStandardMaterial ref={tickMat} color={light} emissive={light} emissiveIntensity={2} toneMapped={false} />
                </mesh>
              </group>
            </group>
            <group rotation={[0, 0, -0.68]}>
              <group ref={longArm}>
                <mesh geometry={bar} scale={[1, 0.8, 1]}>
                  <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2} toneMapped={false} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
