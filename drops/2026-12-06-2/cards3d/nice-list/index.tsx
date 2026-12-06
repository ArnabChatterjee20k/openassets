import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Nice List',
  description: 'Project card for the Nice List certificate add-on: a glossy rolled scroll with list rows and a glowing wax seal, lit by beams seeded from the project name.',
  tags: ['card', 'certificate', 'scroll', 'nice list', 'project'],
};

export const schema = beamSchema({ name: 'Nice List' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  certificates: { name: 'Certificates' },
  'good-deeds': { name: 'Good Deeds' },
  gold: { lightMode: 'custom', light: '#FFB627' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F3F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3EF" roughness={0.2} clearcoat={1} clearcoatRoughness={0.1} />;
}

const ROWS = [0.32, 0.14, -0.04, -0.22];

export default function NiceList(p: P) {
  const light = beamLight(p).color;
  const seal = useRef<THREE.Group>(null);
  const sealMat = useRef<THREE.MeshStandardMaterial>(null);
  const ticks = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Idle: names get ticked one by one (a tick lights per beat), the seal breathes.
  // Hover: brighter. Click: the seal spins like a stamped coin.
  useLoop((m) => {
    if (sealMat.current) sealMat.current.emissiveIntensity = 1.1 + (wave(m.t, 1) * 0.5 + 0.5) * 0.9 + m.hover * 0.9;
    ticks.current.forEach((t, i) => {
      if (t) t.emissiveIntensity = 0.3 + blink(m.t, 0.15 + i * 0.2, 0.06) * 2.5 + m.hover * 0.5;
    });
    if (seal.current) seal.current.rotation.y = pressBounce(m.pressAge) * 2.5;
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[0.15, -0.45, 0.12]} position={[0, 0, 0]} scale={1.35}>
        {/* the sheet */}
        <RoundedBox args={[1.25, 1.2, 0.04]} radius={0.02} smoothness={3}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* rolls top and bottom */}
        {[0.66, -0.66].map((y) => (
          <mesh key={y} position={[0, y, 0.03]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 1.38, 40]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {[0.66, -0.66].flatMap((y) =>
          [-0.72, 0.72].map((x) => (
            <mesh key={`${x}${y}`} position={[x, y, 0.03]}>
              <sphereGeometry args={[0.065, 24, 24]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
            </mesh>
          )),
        )}
        {/* list rows: a tick and a name line */}
        {ROWS.map((y, i) => (
          <group key={y} position={[0, y, 0.025]}>
            <mesh position={[-0.42, 0, 0]}>
              <boxGeometry args={[0.09, 0.09, 0.02]} />
              <meshStandardMaterial ref={(el) => void (ticks.current[i] = el)} color={light} emissive={light} emissiveIntensity={0.3} />
            </mesh>
            <mesh position={[-0.05 - (i % 2) * 0.06, 0, 0]}>
              <boxGeometry args={[0.52 - (i % 2) * 0.12, 0.04, 0.012]} />
              <meshStandardMaterial color="#A8A3AB" roughness={0.6} />
            </mesh>
          </group>
        ))}
        {/* wax seal with ribbon tails */}
        <group position={[0.36, -0.36, 0.06]}>
          <RoundedBox args={[0.07, 0.34, 0.02]} radius={0.01} position={[-0.06, -0.18, -0.01]} rotation={[0, 0, 0.3]}>
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.5} />
          </RoundedBox>
          <RoundedBox args={[0.07, 0.34, 0.02]} radius={0.01} position={[0.06, -0.18, -0.01]} rotation={[0, 0, -0.3]}>
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.5} />
          </RoundedBox>
          <group ref={seal}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.17, 0.18, 0.06, 12]} />
              <meshStandardMaterial ref={sealMat} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <torusGeometry args={[0.11, 0.015, 10, 40]} />
              <Shell finish={p.finish} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
