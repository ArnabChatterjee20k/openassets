import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Auto-Sort',
  description: "Project card for Kempt's Auto-Sort rules: a glossy white funnel with a glowing ring that spins as mail is routed, lit by beams seeded from the project name.",
  tags: ['card', 'funnel', 'rules', 'sort', 'project'],
};

export const schema = beamSchema({ name: 'Auto-Sort' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  rules: { name: 'Smart Rules' },
  labels: { name: 'Auto Labels' },
  flamingo: { lightMode: 'custom', light: '#FF6F91' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0F2" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F5F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

export default function AutoSort(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.Mesh>(null);
  const ringMat = useRef<THREE.MeshStandardMaterial>(null);
  const drop = useRef<THREE.Mesh>(null);

  // Funnel profile (radius, height), lathed into a thick-walled shell.
  const funnel = useMemo(() => {
    const pts = [
      [0.1, -0.95],
      [0.13, -0.95],
      [0.13, -0.35],
      [0.82, 0.42],
      [0.86, 0.5],
      [0.78, 0.5],
      [0.07, -0.3],
      [0.07, -0.95],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 72);
  }, []);

  // Idle: the ring turns and breathes; a glowing drop falls out of the spout
  // once per loop. Hover brightens and speeds; click pops the ring.
  useLoop((m) => {
    const pop = pressBounce(m.pressAge);
    if (ring.current) {
      ring.current.rotation.z = (m.t / 4) * Math.PI * 2;
      ring.current.scale.setScalar(1 + Math.abs(pop) * 0.12 + m.hover * 0.03);
    }
    if (ringMat.current) ringMat.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.7 + m.hover * 1 + blink(m.t, 0.5, 0.05) * 1.2;
    if (drop.current) {
      const u = (m.t / 4) % 1;
      const fall = Math.min(1, Math.max(0, (u - 0.45) / 0.4));
      drop.current.position.y = -1.0 - fall * 0.35;
      drop.current.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * fall)));
    }
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.42, 0, 0.12]} position={[0, 0.02, 0]} scale={1.3}>
        <mesh geometry={funnel}>
          <Shell finish={p.finish} />
        </mesh>
        {/* glowing rim ring */}
        <mesh ref={ring} position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.82, 0.045, 24, 96]} />
          <meshStandardMaterial ref={ringMat} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
        {/* three rule notches on the cone */}
        {[0, 1, 2].map((i) => {
          const a = -0.5 + i * 0.5;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.52, 0.08, Math.cos(a) * 0.52]} rotation={[0.8, a, 0]}>
              <boxGeometry args={[0.16, 0.03, 0.03]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.7} />
            </mesh>
          );
        })}
        <mesh ref={drop} position={[0, -1.0, 0]}>
          <sphereGeometry args={[0.07, 24, 24]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.8} />
        </mesh>
      </group>
    </IconMotion>
  );
}
