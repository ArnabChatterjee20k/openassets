import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Budget Guard',
  description: 'Project card for Hunch Budget Guard, which keeps low-scoring ads from spending: a glossy white piggy bank with a glowing coin dropping into its slot.',
  tags: ['card', 'piggy bank', 'budget', 'savings', 'project'],
};

export const schema = beamSchema({ name: 'Budget Guard' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'spend-caps': { name: 'Spend Caps' },
  billing: { name: 'Billing' },
  marigold: { lightMode: 'custom', light: '#FFB627' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F1" roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function BudgetGuard(p: P) {
  const light = beamLight(p).color;
  const coin = useRef<THREE.Group>(null);
  const slot = useRef<THREE.MeshStandardMaterial>(null);
  const tail = useRef<THREE.Mesh>(null);

  // Idle: once per loop a coin drops into the glowing slot, which flashes as it
  // goes in; the tail wiggles. Hover brightens; a click pops a coin up.
  // At t = 0 the coin is hidden so the rest pose is just the pig.
  useLoop((m) => {
    const u = cycle(m.t, 1, 0.75); // 0.75 at t = 0
    const fall = Math.min(1, u / 0.45);
    if (coin.current) {
      coin.current.position.y = 1.05 - fall * fall * 0.5;
      coin.current.rotation.y = Math.sin(u * Math.PI * 2) * 0.5;
      const press = Math.abs(pressBounce(m.pressAge));
      coin.current.scale.setScalar(Math.max(0.001, (u < 0.45 ? 1 : 0) + press * 0.8));
    }
    if (slot.current) slot.current.emissiveIntensity = 1.1 + blink(m.t, 0.7, 0.05) * 2.2 + m.hover * 0.8;
    if (tail.current) tail.current.rotation.x = wave(m.t, 4) * 0.5;
  });

  return (
    <IconMotion seed={66}>
      <group rotation={[0.12, -0.45, 0]} position={[-0.05, -0.12, 0]} scale={1.15}>
        {/* body: one smooth ellipsoid */}
        <mesh scale={[1.18, 0.92, 0.92]}>
          <sphereGeometry args={[0.6, 64, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* snout */}
        <mesh position={[0.72, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.19, 0.21, 0.14, 40]} />
          <Shell finish={p.finish} />
        </mesh>
        {[0.07, -0.07].map((z) => (
          <mesh key={z} position={[0.795, 0.02, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, 0.02, 16]} />
            <meshStandardMaterial color="#B8B2AE" roughness={0.6} />
          </mesh>
        ))}
        {/* ears: flattened, tipped forward */}
        {[0.24, -0.24].map((z) => (
          <mesh key={z} position={[0.38, 0.5, z]} rotation={[0, 0, -0.5]} scale={[1, 1, 0.45]}>
            <coneGeometry args={[0.13, 0.24, 32]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* eyes */}
        {[0.2, -0.2].map((z) => (
          <mesh key={z} position={[0.6, 0.22, z]}>
            <sphereGeometry args={[0.04, 16, 16]} />
            <meshStandardMaterial color="#2A1E24" roughness={0.3} />
          </mesh>
        ))}
        {/* stubby legs */}
        {[
          [0.36, 0.26],
          [0.36, -0.26],
          [-0.36, 0.26],
          [-0.36, -0.26],
        ].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, -0.5, z]}>
            <capsuleGeometry args={[0.11, 0.08, 8, 20]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* curly tail */}
        <mesh ref={tail} position={[-0.72, 0.12, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.07, 0.025, 12, 32, Math.PI * 1.6]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* glowing coin slot on the back */}
        <RoundedBox args={[0.36, 0.05, 0.09]} radius={0.02} smoothness={3} position={[-0.02, 0.55, 0]}>
          <meshStandardMaterial ref={slot} color={light} emissive={light} emissiveIntensity={1.3} />
        </RoundedBox>
        {/* coin */}
        <group ref={coin} position={[-0.02, 1.05, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.045, 40]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.9} metalness={0.4} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
