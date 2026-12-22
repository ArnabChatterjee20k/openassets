import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Time Zones',
  description: 'Project card for Overlap Time Zones: a glossy white globe on a stand with a glowing equator ring and a working-hours marker that orbits it.',
  tags: ['card', 'timezone', 'globe', 'remote', 'project'],
};

export const schema = beamSchema({ name: 'Time Zones' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'working-hours': { name: 'Working Hours' },
  'follow-the-sun': { name: 'Follow the Sun' },
  'riso-blue': { lightMode: 'custom', light: '#0078BF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E9EE" metalness={1} roughness={0.34} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3EF" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

// Four meridians = eight time-zone lines around the globe.
const MERIDIANS = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4];

export default function TimeZones(p: P) {
  const light = beamLight(p).color;
  const globe = useRef<THREE.Group>(null);
  const marker = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the globe turns once per loop, a working-hours pin orbits; hover speeds the ring glow; click spins it.
  useLoop((m) => {
    const spin = Number.isFinite(m.pressAge) ? (1 - Math.exp(-m.pressAge * 3)) * Math.PI * 2 : 0;
    if (globe.current) globe.current.rotation.y = cycle(m.t, 1) * Math.PI * 2 + spin;
    if (marker.current) marker.current.rotation.y = -cycle(m.t, 1) * Math.PI * 2;
    if (ring.current) ring.current.emissiveIntensity = 1.4 + (wave(m.t, 2) * 0.5 + 0.5) * 0.8 + m.hover * 0.9 + Math.abs(pressBounce(m.pressAge)) * 2;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.15, 0, 0]} position={[0, -0.15, 0]}>
        {/* Base and arm */}
        <mesh position={[0, -1.02, 0]}>
          <cylinderGeometry args={[0.42, 0.5, 0.12, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.88, 0]}>
          <cylinderGeometry args={[0.06, 0.09, 0.2, 24]} />
          <Shell finish={p.finish} />
        </mesh>
        <group rotation={[0, 0, 0.4]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.86, 0.035, 16, 64, Math.PI]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          {/* Globe, tilted on its axis */}
          <group ref={globe}>
            <mesh>
              <sphereGeometry args={[0.74, 64, 64]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* Meridians (time-zone lines) and parallels, slightly raised */}
            {MERIDIANS.map((a) => (
              <mesh key={a} rotation={[0, a, 0]}>
                <torusGeometry args={[0.745, 0.011, 8, 96]} />
                <meshStandardMaterial color="#A9ADB6" roughness={0.4} metalness={0.3} />
              </mesh>
            ))}
            {[-0.55, 0.55].map((lat) => (
              <mesh key={lat} position={[0, Math.sin(lat) * 0.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[Math.cos(lat) * 0.745, 0.011, 8, 96]} />
                <meshStandardMaterial color="#A9ADB6" roughness={0.4} metalness={0.3} />
              </mesh>
            ))}
          </group>
          {/* Equator ring: the glowing accent */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.82, 0.03, 16, 96]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.8} roughness={0.3} />
          </mesh>
          {/* Working-hours pin riding the ring */}
          <group ref={marker}>
            <mesh position={[0, 0, 0.84]}>
              <sphereGeometry args={[0.07, 20, 20]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2.4} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
