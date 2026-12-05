import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Agent Passes',
  description: 'Project card for Deadbolt Agent Passes: a glossy white access keycard on a clip with a glowing chip and a draining time bar, lit by beams seeded from the project name. The card swings on click.',
  tags: ['card', 'agent', 'ai', 'keycard', 'access', 'project'],
};

export const schema = beamSchema({ name: 'Agent Passes' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'mcp-grants': { name: 'MCP Grants' },
  'team-share': { name: 'Team Share' },
  cyan: { lightMode: 'custom', light: '#00F0FF', background: '#0B0B0B' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function AgentPasses(p: P) {
  const light = beamLight(p).color;
  const card = useRef<THREE.Group>(null);
  const chip = useRef<THREE.MeshStandardMaterial>(null);
  const bar = useRef<THREE.Mesh>(null);

  useLoop((m) => {
    // The card swings gently on its clip; a click sets it swinging harder.
    if (card.current) card.current.rotation.z = wave(m.t, 1) * 0.06 + pressBounce(m.pressAge) * 0.5;
    if (chip.current) chip.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.9 + m.hover * 1.2;
    // The grant's time bar drains over the loop, then refills (a renewed grant).
    if (bar.current) {
      const u = cycle(m.t, 1);
      const left = u < 0.85 ? 1 - u / 0.85 : (u - 0.85) / 0.15;
      bar.current.scale.x = Math.max(0.02, left);
      bar.current.position.x = -0.36 + (0.72 * Math.max(0.02, left)) / 2;
    }
  });

  return (
    <IconMotion seed={91}>
      <group rotation={[0.16, -0.4, 0]} position={[0, -0.3, 0]} scale={1.45}>
        {/* clip */}
        <RoundedBox args={[0.3, 0.26, 0.12]} radius={0.05} smoothness={4} position={[0, 0.82, 0]}>
          <meshStandardMaterial color="#CDD1D8" metalness={1} roughness={0.22} />
        </RoundedBox>
        <group ref={card} position={[0, 0.72, 0]}>
          {/* strap loop */}
          <mesh position={[0, -0.06, 0]}>
            <torusGeometry args={[0.08, 0.025, 12, 32]} />
            <meshStandardMaterial color="#CDD1D8" metalness={1} roughness={0.22} />
          </mesh>
          <group position={[0, -0.78, 0]}>
            {/* card body, portrait */}
            <RoundedBox args={[0.98, 1.3, 0.08]} radius={0.04} smoothness={4}>
              <Shell finish={p.finish} />
            </RoundedBox>
            {/* slot hole */}
            <mesh position={[0, 0.5, 0.042]}>
              <planeGeometry args={[0.26, 0.05]} />
              <meshStandardMaterial color="#9EA3AD" />
            </mesh>
            {/* glowing chip */}
            <RoundedBox args={[0.3, 0.24, 0.03]} radius={0.03} smoothness={3} position={[-0.2, 0.18, 0.045]}>
              <meshStandardMaterial ref={chip} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} toneMapped={false} />
            </RoundedBox>
            {/* name lines */}
            <mesh position={[-0.08, -0.12, 0.042]}>
              <planeGeometry args={[0.56, 0.05]} />
              <meshStandardMaterial color="#9EA3AD" />
            </mesh>
            <mesh position={[-0.16, -0.22, 0.042]}>
              <planeGeometry args={[0.4, 0.04]} />
              <meshStandardMaterial color="#BFC3CA" />
            </mesh>
            {/* time-left bar: track + draining fill */}
            <mesh position={[0, -0.45, 0.042]}>
              <planeGeometry args={[0.72, 0.06]} />
              <meshStandardMaterial color="#D9DCE1" />
            </mesh>
            <mesh ref={bar} position={[0, -0.45, 0.044]}>
              <planeGeometry args={[0.72, 0.06]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
