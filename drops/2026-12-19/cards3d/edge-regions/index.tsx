import { useRef } from 'react';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Edge Regions',
  description: 'Project card for Punt Edge Regions: a glossy white globe with a glowing orbit ring, a satellite circling it and region pins that ping in the seeded light.',
  tags: ['card', 'globe', 'regions', 'edge', 'network', 'project'],
};

export const schema = beamSchema({ name: 'Edge Regions' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'fra-1': { name: 'fra-1 Frankfurt' },
  'status page': { name: 'Status Page' },
  'riso blue': { lightMode: 'custom', light: '#0078BF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F3F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

// Region pins as [lat, lon] in radians on the visible hemisphere.
const PINS: [number, number][] = [
  [0.55, -0.35],
  [0.25, 0.3],
  [-0.25, -0.05],
  [0.05, -0.75],
  [-0.5, 0.45],
];
const R = 0.66;

export default function EdgeRegions(p: P) {
  const light = beamLight(p).color;
  const globe = useRef<THREE.Group>(null);
  const sat = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const pinMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  useLoop((m) => {
    if (globe.current) globe.current.rotation.y = wave(m.t, 1) * 0.18 + pressBounce(m.pressAge) * 1.2;
    if (sat.current) sat.current.rotation.y = cycle(m.t, 1) * Math.PI * 2;
    if (ring.current) ring.current.emissiveIntensity = 1.2 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + m.hover * 0.8;
    pinMats.current.forEach((mat, i) => {
      if (!mat) return;
      const u = cycle(m.t, 1, i / PINS.length);
      mat.emissiveIntensity = 0.8 + Math.max(0, 1 - u * 5) * (2 + m.hover);
    });
  });

  return (
    <IconMotion seed={58}>
      <group position={[0, -0.1, 0]} scale={1.15}>
        <group ref={globe}>
          <mesh>
            <sphereGeometry args={[R, 64, 64]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* faint meridians and parallels as thin raised bands */}
          {[-0.35, 0, 0.35].map((lat) => (
            <mesh key={`p${lat}`} position={[0, Math.sin(lat) * R, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[Math.cos(lat) * R, 0.008, 8, 96]} />
              <meshStandardMaterial color="#B9BCC4" roughness={0.4} />
            </mesh>
          ))}
          {[0, Math.PI / 3, -Math.PI / 3].map((lon) => (
            <mesh key={`m${lon}`} rotation={[0, lon, 0]}>
              <torusGeometry args={[R + 0.001, 0.008, 8, 96]} />
              <meshStandardMaterial color="#B9BCC4" roughness={0.4} />
            </mesh>
          ))}
          {PINS.map(([lat, lon], i) => (
            <mesh key={i} position={[Math.cos(lat) * Math.sin(lon) * R, Math.sin(lat) * R, Math.cos(lat) * Math.cos(lon) * R]}>
              <sphereGeometry args={[0.055, 20, 20]} />
              <meshStandardMaterial ref={(el) => void (pinMats.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.2} toneMapped={false} />
            </mesh>
          ))}
        </group>
        {/* tilted orbit ring with a satellite */}
        <group rotation={[1.2, 0, 0.35]}>
          <mesh>
            <torusGeometry args={[0.98, 0.022, 16, 128]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
        </group>
        <group rotation={[1.2 - Math.PI / 2, 0, 0.35]}>
          <group ref={sat}>
            <mesh position={[0.98, 0, 0]}>
              <sphereGeometry args={[0.1, 24, 24]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
