import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Site Connector',
  description: "Project card for Tonerpost's on-prem Site Connector: a little white relay box with two antennas and a glowing status ring, lit by beams seeded from the project name.",
  tags: ['card', 'connector', 'hardware', 'network', 'relay', 'project'],
};

export const schema = beamSchema({ name: 'Site Connector' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'branch-office': { name: 'Branch Office' },
  'device-fleet': { name: 'Device Fleet' },
  gold: { lightMode: 'custom', light: '#FFD27F', background: '#140B15' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SiteConnector(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const leds = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const ant = useRef<(THREE.Group | null)[]>([]);

  // Idle: a chase runs across the port LEDs, the ring breathes, antennas sway;
  // hover speeds the glow up; click makes the antennas twang.
  useLoop((m) => {
    if (ring.current) ring.current.emissiveIntensity = 0.7 + (wave(m.t, 2) * 0.5 + 0.5) * 0.7 + m.hover * 0.7;
    const head = cycle(m.t, 2) * 4;
    leds.current.forEach((l, i) => {
      if (!l) return;
      const d = Math.min(Math.abs(head - i), Math.abs(head - i - 4), Math.abs(head - i + 4));
      l.emissiveIntensity = 0.2 + Math.max(0, 1 - d) * 2;
    });
    const tw = pressBounce(m.pressAge);
    ant.current.forEach((a, i) => {
      if (a) a.rotation.z = (i ? -0.22 : 0.22) + wave(m.t, 1, i * 0.5) * 0.04 + tw * 0.5 * (i ? -1 : 1);
    });
  });

  return (
    <IconMotion seed={88}>
      <group rotation={[0.32, -0.55, 0]} position={[0, -0.3, 0]} scale={1.28}>
        {/* Body */}
        <RoundedBox args={[1.5, 0.42, 0.95]} radius={0.14} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* Status ring on top */}
        <mesh position={[0, 0.215, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.22, 0.035, 16, 48]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.212, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.18, 40]} />
          <meshPhysicalMaterial color="#E9E6E4" roughness={0.3} clearcoat={1} />
        </mesh>
        {/* Front port LEDs */}
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-0.42 + i * 0.18, -0.04, 0.48]}>
            <boxGeometry args={[0.1, 0.05, 0.02]} />
            <meshStandardMaterial ref={(el) => void (leds.current[i] = el)} color={light} emissive={light} emissiveIntensity={0.4} />
          </mesh>
        ))}
        {/* Antennas */}
        {[-0.58, 0.58].map((x, i) => (
          <group key={x} ref={(el) => void (ant.current[i] = el)} position={[x, 0.15, -0.3]} rotation={[0, 0, i ? -0.22 : 0.22]}>
            <mesh position={[0, 0.42, 0]}>
              <capsuleGeometry args={[0.045, 0.75, 8, 16]} />
              <Shell finish={p.finish} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.08, 0.09, 0.08, 24]} />
              <meshStandardMaterial color="#BDB6B3" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
