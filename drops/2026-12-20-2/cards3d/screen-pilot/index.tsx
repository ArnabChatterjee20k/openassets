import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Screen Pilot',
  description: 'Project card for Mynah Screen Pilot, the part that clicks and types for you: a glossy white bevelled cursor arrow tapping a glowing click ring, lit by beams seeded from the project name.',
  tags: ['card', 'cursor', 'automation', 'agent', 'project'],
};

export const schema = beamSchema({ name: 'Screen Pilot' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'auto-click': { name: 'Auto Click' },
  'form-filler': { name: 'Form Filler' },
  'swiss-red': { lightMode: 'custom', light: '#E3000F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1EE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F1" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ScreenPilot(p: P) {
  const light = beamLight(p).color;
  const arrow = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const disc = useRef<THREE.MeshStandardMaterial>(null);

  // The classic pointer, tip at the origin, extruded with a soft bevel.
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const P: [number, number][] = [[0, 0], [0, -1.0], [0.24, -0.78], [0.42, -1.16], [0.58, -1.08], [0.4, -0.7], [0.72, -0.7]];
    s.moveTo(P[0][0], P[0][1]);
    P.slice(1).forEach(([x, y]) => s.lineTo(x, y));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 6, curveSegments: 4 });
    g.translate(0, 0, -0.07);
    return g;
  }, []);

  // Idle: the arrow taps twice a loop and each tap sends a ring out; hover taps harder; click = big press.
  useLoop((m) => {
    const u = cycle(m.t, 2);
    const tap = u < 0.12 ? Math.sin((u / 0.12) * Math.PI) : 0;
    const press = Math.abs(pressBounce(m.pressAge));
    if (arrow.current) {
      // Taps push the pointer into the screen (toward its tip, up-left and back).
      const k = tap * (0.08 + m.hover * 0.04) + press * 0.14;
      arrow.current.position.set(k * 0.6, -k * 0.6, -k);
    }
    rings.current.forEach((r, i) => {
      if (!r) return;
      const k = cycle(m.t, 2, -0.04 - i * 0.14);
      r.scale.setScalar(0.35 + k * 1.2);
      (r.material as THREE.MeshStandardMaterial).opacity = (1 - k) * 0.95;
    });
    if (disc.current) disc.current.emissiveIntensity = 1.4 + tap * 2 + press * 2 + m.hover * 0.6;
  });

  return (
    <IconMotion seed={58}>
      <group position={[-0.38, 0.62, 0]} rotation={[0.2, -0.25, 0.12]} scale={1.3}>
        {/* click ripple behind the tip: a glowing dot and two rings, in the screen plane */}
        <mesh position={[0, 0, -0.16]}>
          <circleGeometry args={[0.13, 48]} />
          <meshStandardMaterial ref={disc} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[0, 0, -0.17]}>
            <ringGeometry args={[0.34, 0.4, 64]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.6} transparent toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {/* the cursor, tip at the group origin */}
        <group ref={arrow}>
          <mesh geometry={geo} castShadow>
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
