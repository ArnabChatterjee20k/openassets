import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'App Actions',
  description: 'Project card for Sotto App Actions: a chunky glossy pointer clicking into a glowing click ring, lit by beams seeded from the project name.',
  tags: ['card', 'cursor', 'click', 'automation', 'project'],
};

export const schema = beamSchema({ name: 'App Actions' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  autopilot: { name: 'Autopilot' },
  'click-through': { name: 'Click-Through' },
  blush: { lightMode: 'custom', light: '#F49CBB' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F3F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function AppActions(p: P) {
  const light = beamLight(p).color;
  const cursor = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const core = useRef<THREE.MeshStandardMaterial>(null);

  const arrow = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0, -1.2);
    s.lineTo(0.3, -0.92);
    s.lineTo(0.52, -1.38);
    s.lineTo(0.72, -1.28);
    s.lineTo(0.5, -0.84);
    s.lineTo(0.88, -0.84);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 6 });
    g.translate(0, 0, -0.11);
    return g;
  }, []);

  // Idle: the pointer taps the floor twice a loop and each tap sends out a ring.
  useLoop((m) => {
    const u = cycle(m.t, 2);
    const tap = u < 0.15 ? Math.sin((u / 0.15) * Math.PI) : 0;
    const press = Math.abs(pressBounce(m.pressAge));
    if (cursor.current) {
      cursor.current.position.z = 0.1 - tap * 0.2 - press * 0.3 + m.hover * 0.08;
      cursor.current.position.y = wave(m.t, 1, 0.2) * 0.03;
      cursor.current.rotation.y = 0.35 + wave(m.t, 1) * 0.12;
    }
    rings.current.forEach((r, i) => {
      if (!r) return;
      const k = (u + i * 0.5) % 1;
      r.scale.setScalar(0.6 + k * 1.1);
      (r.material as THREE.MeshStandardMaterial).opacity = (1 - k) * 0.9;
    });
    if (core.current) core.current.emissiveIntensity = 1.4 + tap * 2 + press * 3 + m.hover;
  });

  return (
    <IconMotion seed={58}>
      {/* The click happens in the screen plane: rings ripple out around the pointer's tip. */}
      <group position={[-0.3, 0.45, 0]} scale={1.05}>
        <mesh position={[0, 0, -0.2]}>
          <circleGeometry args={[0.12, 40]} />
          <meshStandardMaterial ref={core} color={light} emissive={light} emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[0, 0, -0.2]}>
            <torusGeometry args={[0.38, 0.03, 12, 64]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.8} transparent opacity={0.6} toneMapped={false} />
          </mesh>
        ))}
        {/* pointer in its natural pose, tip at the origin */}
        <group ref={cursor} rotation={[0, 0.35, 0]}>
          <mesh geometry={arrow} rotation={[0, 0, 0.12]}>
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
