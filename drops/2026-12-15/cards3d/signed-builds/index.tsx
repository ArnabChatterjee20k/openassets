import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Signed Builds',
  description: 'Project card for Burnish Signed Builds: a glossy white shield with a glowing keyhole and an orbiting verification ring, lit by beams seeded from the project name.',
  tags: ['card', 'security', 'signing', 'shield', 'project'],
};

export const schema = beamSchema({ name: 'Signed Builds' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  provenance: { name: 'Provenance' },
  'secret-scan': { name: 'Secret Scan' },
  hotpink: { lightMode: 'custom', light: '#FF3DB4' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.9} roughness={0.38} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.78} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.06} />;
}

export default function SignedBuilds(p: P) {
  const light = beamLight(p).color;
  const hole = useRef<THREE.MeshStandardMaterial>(null);
  const ring = useRef<THREE.Group>(null);

  const shield = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.78);
    s.bezierCurveTo(0.28, 0.62, 0.5, 0.6, 0.66, 0.6);
    s.bezierCurveTo(0.66, 0.1, 0.6, -0.42, 0, -0.84);
    s.bezierCurveTo(-0.6, -0.42, -0.66, 0.1, -0.66, 0.6);
    s.bezierCurveTo(-0.5, 0.6, -0.28, 0.62, 0, 0.78);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 8, curveSegments: 32 });
    g.center();
    return g;
  }, []);

  const keyhole = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0.12, 0.15, 0, Math.PI * 2, false);
    const t = new THREE.Shape();
    t.moveTo(-0.07, 0.04);
    t.lineTo(0.07, 0.04);
    t.lineTo(0.12, -0.3);
    t.lineTo(-0.12, -0.3);
    t.closePath();
    const opts = { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 24 };
    return [new THREE.ExtrudeGeometry(s, opts), new THREE.ExtrudeGeometry(t, opts)];
  }, []);

  // Idle: the verification ring orbits once per loop and the keyhole "verifies" with a blink.
  // Hover brightens the keyhole; a click spins the ring faster for a beat.
  useLoop((m) => {
    if (hole.current) hole.current.emissiveIntensity = 1.3 + blink(m.t, 0.7, 0.08) * 2 + m.hover * 1 + Math.abs(pressBounce(m.pressAge)) * 3;
    if (ring.current) {
      ring.current.rotation.y = cycle(m.t, 1) * Math.PI * 2 + pressBounce(m.pressAge) * 1.5;
      ring.current.rotation.x = 1.25 + wave(m.t, 1) * 0.06;
    }
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[0.08, -0.3, 0]} position={[0, -0.05, 0]} scale={1.2}>
        <mesh geometry={shield}>
          <Shell finish={p.finish} />
        </mesh>
        <group position={[0, 0.06, 0.21]} scale={1.3}>
          {keyhole.map((g, i) => (
            <mesh key={i} geometry={g}>
              <meshStandardMaterial ref={i === 0 ? hole : undefined} color={light} emissive={light} emissiveIntensity={1.5} toneMapped={false} />
            </mesh>
          ))}
        </group>
        {/* verification ring orbiting the shield */}
        <group ref={ring} rotation={[1.25, 0, 0]}>
          <mesh>
            <torusGeometry args={[1.0, 0.025, 12, 96]} />
            <meshStandardMaterial color="#E6E9EF" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[1.0, 0, 0]}>
            <sphereGeometry args={[0.065, 20, 16]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
