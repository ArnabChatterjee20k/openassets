import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Script Sync',
  description: 'Project card for Eyeline Script Sync: a glossy white paper scroll unrolling between two rollers, a glowing reading line sweeping its sheet, lit by beams seeded from the name.',
  tags: ['card', 'script', 'scroll', 'sync', 'feature', 'eyeline'],
};

export const schema = beamSchema({ name: 'Script Sync' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'notion-import': { name: 'Notion Import' },
  'cue-cards': { name: 'Cue Cards' },
  tally: { lightMode: 'custom', light: '#E3000F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1EE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F1" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const SHEET_H = 1.1;

export default function ScriptSync(p: P) {
  const light = beamLight(p).color;
  const bar = useRef<THREE.Mesh>(null);
  const barMat = useRef<THREE.MeshStandardMaterial>(null);
  const rollers = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: a glowing reading line sweeps down the sheet twice per loop while the
  // rollers turn; hover brightens it; a click spins the rollers.
  useLoop((m) => {
    const u = cycle(m.t, 2);
    if (bar.current) bar.current.position.y = SHEET_H / 2 - 0.12 - u * (SHEET_H - 0.24);
    if (barMat.current) barMat.current.emissiveIntensity = 1.4 + Math.sin(u * Math.PI) * 0.8 + m.hover;
    const spin = (m.t / 4) * Math.PI * 4 + pressBounce(m.pressAge) * 3;
    rollers.current.forEach((r, i) => r && (r.rotation.x = i ? -spin : spin));
  });

  return (
    <IconMotion seed={88}>
      <group position={[0, -0.05, 0]} rotation={[0.15, -0.4, 0.08]} scale={1.4}>
        {/* Sheet with printed script lines */}
        <RoundedBox args={[1.2, SHEET_H, 0.03]} radius={0.012} smoothness={2}>
          <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
        </RoundedBox>
        {[0.34, 0.2, 0.06, -0.08, -0.22, -0.36].map((y, i) => (
          <mesh key={y} position={[-0.06 + (i % 2) * 0.04, y, 0.017]}>
            <planeGeometry args={[[0.86, 0.7, 0.9, 0.6, 0.82, 0.5][i], 0.04]} />
            <meshStandardMaterial color="#9EA3AD" />
          </mesh>
        ))}
        {/* Glowing reading line */}
        <mesh ref={bar} position={[0, 0, 0.022]}>
          <planeGeometry args={[1.16, 0.09]} />
          <meshStandardMaterial ref={barMat} color={light} emissive={light} emissiveIntensity={2} toneMapped={false} />
        </mesh>
        {/* Rollers, top and bottom, with end caps */}
        {[SHEET_H / 2 + 0.06, -SHEET_H / 2 - 0.06].map((y, i) => (
          <group key={y} position={[0, y, 0]}>
            <mesh ref={(el) => void (rollers.current[i] = el)} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.12, 0.12, 1.32, 40]} />
              <Shell finish={p.finish} />
            </mesh>
            {[-0.72, 0.72].map((x) => (
              <mesh key={x} position={[x, 0, 0]}>
                <sphereGeometry args={[0.1, 24, 24]} />
                <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
