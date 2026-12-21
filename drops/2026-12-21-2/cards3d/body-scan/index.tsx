import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Body Scan',
  description: 'Project card for Plinth Body Scan: a glossy white phone whose screen runs a glowing scan bar over a body grid, lit by beams seeded from the project name.',
  tags: ['card', 'scan', 'phone', 'fitness', 'project'],
};

export const schema = beamSchema({ name: 'Body Scan' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'scan-api': { name: 'Scan API' },
  'plinth-pro': { name: 'Plinth Pro' },
  pink: { lightMode: 'custom', light: '#FF5C8A' },
  matte: { finish: 'matte', beams: 0.6 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const SCREEN_H = 1.3;

export default function BodyScan(p: P) {
  const light = beamLight(p).color;
  const bar = useRef<THREE.Mesh>(null);
  const barMat = useRef<THREE.MeshStandardMaterial>(null);
  const dot = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the scan bar sweeps down the screen twice per loop; hover brightens
  // it, a click flashes it. The REC dot blinks once per loop.
  useLoop((m) => {
    const u = cycle(m.t, 2);
    if (bar.current) bar.current.position.y = SCREEN_H / 2 - 0.08 - u * (SCREEN_H - 0.16);
    if (barMat.current) barMat.current.emissiveIntensity = 2 + m.hover * 1.5 + Math.abs(pressBounce(m.pressAge)) * 5;
    if (dot.current) dot.current.emissiveIntensity = 0.6 + (1 - blink(m.t, 0.5, 0.12)) * 2;
  });

  return (
    <IconMotion seed={61}>
      <group rotation={[0.08, -0.4, 0.1]} position={[0, -0.02, 0]} scale={1.35}>
        <RoundedBox args={[0.82, 1.6, 0.1]} radius={0.05} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* screen */}
        <mesh position={[0, 0, 0.052]}>
          <planeGeometry args={[0.7, SCREEN_H]} />
          <meshStandardMaterial color="#0B0B10" roughness={0.25} />
        </mesh>
        {/* faint body-grid lines on the screen */}
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[0, -SCREEN_H / 2 + 0.12 + i * 0.135, 0.054]}>
            <planeGeometry args={[0.18 + Math.sin((i / 8) * Math.PI) * 0.22, 0.008]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.5} transparent opacity={0.55} />
          </mesh>
        ))}
        {/* the scan bar */}
        <mesh ref={bar} position={[0, 0.3, 0.056]}>
          <planeGeometry args={[0.66, 0.035]} />
          <meshStandardMaterial ref={barMat} color={light} emissive={light} emissiveIntensity={2} toneMapped={false} />
        </mesh>
        {/* REC dot + notch */}
        <mesh position={[0.25, 0.58, 0.055]}>
          <circleGeometry args={[0.025, 24]} />
          <meshStandardMaterial ref={dot} color={light} emissive={light} emissiveIntensity={1.5} />
        </mesh>
        <RoundedBox args={[0.2, 0.05, 0.02]} radius={0.02} smoothness={4} position={[0, 0.74, 0.055]}>
          <meshStandardMaterial color="#0B0B10" />
        </RoundedBox>
      </group>
    </IconMotion>
  );
}
