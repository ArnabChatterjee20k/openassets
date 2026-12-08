import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Nightly Backups',
  description: 'Project card for Kerf Nightly Backups: a chunky white retro floppy disk with a glowing label strip and a sliding metal shutter, lit by beams seeded from the name.',
  tags: ['card', 'backup', 'floppy', 'export', 'project'],
};

export const schema = beamSchema({ name: 'Backups' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  archive: { name: 'Archive' },
  'restore-points': { name: 'Restore Points' },
  safety: { lightMode: 'custom', light: '#FFDD00' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5, background: '#081A3D' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#EEF1F6" metalness={0.85} roughness={0.32} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F2F6" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function NightlyBackups(p: P) {
  const light = beamLight(p).color;
  const label = useRef<THREE.MeshStandardMaterial>(null);
  const shutter = useRef<THREE.Group>(null);
  const lines = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: the label glows like a write in progress, lines light up one by one.
  // Hover: brighter. Click: the shutter slides open and snaps back.
  useLoop((m) => {
    if (label.current) label.current.emissiveIntensity = 0.35 + (wave(m.t, 1) * 0.5 + 0.5) * 0.35 + m.hover * 0.5;
    lines.current.forEach((l, i) => {
      if (!l) return;
      const mat = l.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.3 + Math.max(0, wave(m.t, 2, -i * 0.12)) * 1.4;
    });
    if (shutter.current) shutter.current.position.x = 0.08 + Math.abs(pressBounce(m.pressAge)) * 0.28 + m.hover * 0.06;
  });

  return (
    <IconMotion seed={91}>
      <group rotation={[0.12, -0.5, 0.06]} position={[0, -0.05, 0]} scale={1.2}>
        {/* body */}
        <RoundedBox args={[1.5, 1.5, 0.16]} radius={0.06} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* glowing label area */}
        <RoundedBox args={[1.1, 0.72, 0.03]} radius={0.03} smoothness={3} position={[0, -0.3, 0.085]}>
          <meshStandardMaterial ref={label} color={light} emissive={light} emissiveIntensity={1.1} roughness={0.35} />
        </RoundedBox>
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => void (lines.current[i] = el)} position={[-0.08 + (i === 2 ? -0.16 : 0), -0.14 - i * 0.16, 0.104]}>
            <planeGeometry args={[i === 2 ? 0.6 : 0.92, 0.05]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} transparent opacity={0.85} />
          </mesh>
        ))}
        {/* metal shutter + window */}
        <RoundedBox args={[0.5, 0.42, 0.04]} radius={0.02} smoothness={3} position={[0.12, 0.5, 0.075]}>
          <meshStandardMaterial color="#5A6070" roughness={0.6} />
        </RoundedBox>
        <group ref={shutter} position={[0.08, 0.5, 0.1]}>
          <RoundedBox args={[0.82, 0.5, 0.03]} radius={0.02} smoothness={3}>
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.28} />
          </RoundedBox>
        </group>
        {/* write-protect notch */}
        <mesh position={[-0.62, -0.66, 0.085]}>
          <boxGeometry args={[0.1, 0.1, 0.02]} />
          <meshStandardMaterial color="#2A2F3A" />
        </mesh>
      </group>
    </IconMotion>
  );
}
