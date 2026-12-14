import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Instant Transfers',
  description: 'Project card for Pinch Instant Transfers: a glossy white paper plane trailing glowing speed lines, lit by beams seeded from the project name.',
  tags: ['card', 'transfers', 'payments', 'send money', 'project'],
};

export const schema = beamSchema({ name: 'Instant Transfers' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'pay-links': { name: 'Pay Links' },
  'split-bills': { name: 'Split Bills' },
  coral: { lightMode: 'custom', light: '#FF6F91' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EF" metalness={0.75} roughness={0.3} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

const extrude = (pts: [number, number][]) => {
  const s = new THREE.Shape();
  s.moveTo(...pts[0]);
  pts.slice(1).forEach((p) => s.lineTo(...p));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 4 });
  g.translate(0, 0, -0.015);
  return g;
};

export default function InstantTransfers(p: P) {
  const light = beamLight(p).color;
  // Wings: flat triangles from the nose (+x) back to the tail; the keel hangs below.
  const wing = useMemo(() => extrude([[1, 0], [-0.75, 0.62], [-0.58, 0.02]]), []);
  const keel = useMemo(() => extrude([[0.95, 0], [-0.62, 0], [-0.7, -0.3]]), []);
  const plane = useRef<THREE.Group>(null);
  const lines = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: speed lines stream off the tail; the plane banks gently.
  // Hover lengthens the trail; click darts the plane forward.
  useLoop((m) => {
    lines.current.forEach((l, i) => {
      if (!l) return;
      const u = cycle(m.t, 2, i * 0.33);
      l.position.x = -0.85 - u * 0.7;
      const s = Math.sin(Math.PI * u);
      l.scale.set(0.6 + s * (0.8 + m.hover * 0.8), 1, 1);
      (l.material as THREE.MeshStandardMaterial).opacity = s * 0.95;
    });
    if (plane.current) {
      plane.current.rotation.x = wave(m.t, 1) * 0.08;
      plane.current.position.x = Math.max(0, pressBounce(m.pressAge)) * 0.35;
    }
  });

  return (
    <IconMotion seed={29}>
      <group rotation={[0.95, -0.35, 0.3]} position={[0.15, -0.1, 0]} scale={1.45}>
        <group ref={plane}>
          {/* right wing folds up from the keel, left wing mirrors it */}
          <mesh geometry={wing} rotation={[-Math.PI / 2 + 0.32, 0, 0]}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh geometry={wing} rotation={[Math.PI / 2 - 0.32, 0, 0]}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh geometry={keel}>
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing seam along the fold */}
          <mesh position={[0.18, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.022, 1.45, 6, 12]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2.2} />
          </mesh>
        </group>
        {[0.16, -0.02, -0.2].map((y, i) => (
          <mesh key={y} ref={(el) => void (lines.current[i] = el)} position={[-1.1, y, [0.2, -0.15, 0.05][i]]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.04, 0.55, 6, 12]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2} transparent opacity={0.9} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
