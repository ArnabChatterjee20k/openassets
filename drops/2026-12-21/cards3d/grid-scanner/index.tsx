import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Grid Scanner',
  description: 'Project card for Rankfront Grid Scanner: a glossy white radar dish whose feed tip glows and pings in the card light as it sweeps. Light is seeded from the project name.',
  tags: ['card', 'scanner', 'radar', 'local seo', 'project'],
};

export const schema = beamSchema({ name: 'Grid Scanner' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'rank-api': { name: 'Rank API' },
  'geo-grid': { name: 'Geo Grid v2' },
  chartreuse: { lightMode: 'custom', light: '#D4FF3A' },
  matte: { finish: 'matte', beams: 0.6 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

export default function GridScanner(p: P) {
  const light = beamLight(p).color;
  const head = useRef<THREE.Group>(null);
  const tip = useRef<THREE.MeshStandardMaterial>(null);
  const ping = useRef<THREE.Mesh>(null);

  // Shallow parabolic dish with a rolled rim.
  const dish = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const r = 0.02 + (i / 24) * 0.78;
      pts.push(new THREE.Vector2(r, r * r * 0.55));
    }
    return new THREE.LatheGeometry(pts, 72);
  }, []);

  // Idle: the dish sweeps side to side and the feed pings twice a loop. Hover spins it faster; click pings hard.
  useLoop((m) => {
    const press = Math.abs(pressBounce(m.pressAge));
    if (head.current) head.current.rotation.y = wave(m.t, 1) * (0.5 + m.hover * 0.3) + press * 0.3;
    const pingV = Math.max(blink(m.t, 0.25, 0.06), blink(m.t, 0.75, 0.06));
    if (tip.current) tip.current.emissiveIntensity = 1.6 + pingV * 2.2 + m.hover * 0.8 + press * 3;
    if (ping.current) {
      const k = ((m.t % 2) / 2);
      ping.current.scale.setScalar(0.3 + k * 2.2);
      (ping.current.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.5 * (0.6 + m.hover * 0.6);
    }
  });

  return (
    <IconMotion seed={31}>
      <group position={[0, -0.25, 0]} scale={1.4}>
        {/* base + mast */}
        <mesh position={[0, -0.55, 0]}>
          <cylinderGeometry args={[0.42, 0.52, 0.18, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.08, 0.1, 0.5, 24]} />
          <Shell finish={p.finish} color="#E3E5EA" />
        </mesh>
        <group ref={head} position={[0, 0.05, 0]}>
          {/* yoke */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 0.34, 24]} />
            <Shell finish={p.finish} color="#E3E5EA" />
          </mesh>
          <group rotation={[0.85, 0, -0.25]} position={[0, 0.12, 0.05]}>
            <mesh geometry={dish}>
              <Shell finish={p.finish} />
            </mesh>
            <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.8, 0.035, 16, 72]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* feed arm + glowing tip */}
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.025, 0.035, 0.84, 16]} />
              <Shell finish={p.finish} color="#DADDE3" />
            </mesh>
            <mesh position={[0, 0.86, 0]}>
              <sphereGeometry args={[0.14, 32, 24]} />
              <meshStandardMaterial ref={tip} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
            </mesh>
            {/* ping ring leaving the tip */}
            <mesh ref={ping} position={[0, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.14, 0.17, 48]} />
              <meshBasicMaterial color={light} transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
