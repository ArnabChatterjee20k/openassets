import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'API Keys',
  description: 'Project card for Deadbolt API Keys: a glossy white key with a glowing bow gem and a light that runs down the blade, lit by beams seeded from the project name. Click turns the key.',
  tags: ['card', 'api', 'key', 'developer', 'project'],
};

export const schema = beamSchema({ name: 'API Keys' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ssh-keys': { name: 'SSH Keys' },
  'env-sync': { name: 'Env Sync' },
  magenta: { lightMode: 'custom', light: '#FF00E5', background: '#0B0B0B' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ApiKeys(p: P) {
  const light = beamLight(p).color;
  const gem = useRef<THREE.MeshStandardMaterial>(null);
  const runner = useRef<THREE.Mesh>(null);
  const runMat = useRef<THREE.MeshStandardMaterial>(null);
  const key = useRef<THREE.Group>(null);

  // Blade with a bitting profile, extruded with soft bevels.
  const blade = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.1);
    s.lineTo(1.3, -0.1);
    s.lineTo(1.38, 0);
    s.lineTo(1.3, 0.1);
    s.lineTo(1.18, 0.1);
    s.lineTo(1.12, 0.24);
    s.lineTo(1.0, 0.24);
    s.lineTo(0.95, 0.1);
    s.lineTo(0.86, 0.1);
    s.lineTo(0.8, 0.2);
    s.lineTo(0.7, 0.2);
    s.lineTo(0.66, 0.1);
    s.lineTo(0, 0.1);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 5 });
    g.translate(0, 0, -0.07);
    return g;
  }, []);

  useLoop((m) => {
    if (gem.current) gem.current.emissiveIntensity = 1.4 + (wave(m.t, 1) * 0.5 + 0.5) * 0.8 + m.hover * 1.2;
    // A pulse of light runs down the blade twice per loop (the key being "read").
    if (runner.current && runMat.current) {
      const u = cycle(m.t, 2);
      runner.current.position.x = 0.62 + u * 1.15;
      runMat.current.opacity = Math.sin(Math.PI * u) * (0.8 + m.hover * 0.2);
    }
    // Click turns the key a quarter, as if in a lock.
    if (key.current) key.current.rotation.x = pressBounce(m.pressAge) * 1.2;
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[0.3, -0.3, 0.32]} position={[-0.85, -0.3, 0]} scale={1.45}>
        <group ref={key}>
          {/* bow: a thick ring around a glowing gem */}
          <mesh>
            <torusGeometry args={[0.36, 0.15, 32, 64]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.17, 40, 40]} />
            <meshStandardMaterial ref={gem} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.2} toneMapped={false} />
          </mesh>
          {/* collar between bow and blade */}
          <mesh position={[0.54, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.12, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh geometry={blade} position={[0.52, 0, 0]}>
            <Shell finish={p.finish} />
          </mesh>
          {/* light running along the groove */}
          <mesh ref={runner} position={[0.8, 0, 0.11]}>
            <boxGeometry args={[0.22, 0.035, 0.01]} />
            <meshStandardMaterial ref={runMat} color={light} emissive={light} emissiveIntensity={2.2} transparent opacity={0.8} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
