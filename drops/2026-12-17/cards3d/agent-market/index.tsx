import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Agent Market',
  description: 'Project card for the Frostvale Agent Market: a short stack of glossy white coins with one coin spinning on top, its rim glowing in the seeded light.',
  tags: ['card', 'market', 'trade', 'coins', 'project'],
};

export const schema = beamSchema({ name: 'Agent Market' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'swap desk': { name: 'Swap Desk' },
  bounties: { name: 'Bounties' },
  gold: { lightMode: 'custom', light: '#F2B84B' },
  'cabin lamp': { lightMode: 'custom', light: '#E4572E' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.32} envMapIntensity={2.2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F3F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F6F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const R = 0.5;
const H = 0.13;

export default function AgentMarket(p: P) {
  const light = beamLight(p).color;
  const spinner = useRef<THREE.Group>(null);
  const rim = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the top coin turns slowly once per loop and its rim breathes; hover spins it faster; click flips it up.
  useLoop((m) => {
    const turns = m.hover > 0.5 ? 2 : 1;
    const kick = pressBounce(m.pressAge);
    if (spinner.current) {
      spinner.current.rotation.y = cycle(m.t, turns) * Math.PI * 2;
      spinner.current.position.y = 0.62 + Math.abs(kick) * 0.35 + wave(m.t, 2) * 0.02;
    }
    if (rim.current) rim.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.9 + m.hover * 0.7 + Math.abs(kick) * 2;
  });

  const Coin = ({ y, rot = 0, x = 0 }: { y: number; rot?: number; x?: number }) => (
    <group position={[x, y, 0]} rotation={[0, rot, 0]}>
      <mesh>
        <cylinderGeometry args={[R, R, H, 64]} />
        <Shell finish={p.finish} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[R, 0.022, 12, 64]} />
        <Shell finish={p.finish} />
      </mesh>
    </group>
  );

  return (
    <IconMotion seed={58}>
      <group rotation={[0.32, -0.3, 0]} position={[0, -0.62, 0]} scale={1.55}>
        <Coin y={0} x={-0.04} />
        <Coin y={H + 0.01} x={0.05} />
        <Coin y={(H + 0.01) * 2} x={-0.02} />
        {/* the spinning coin, standing on its edge */}
        <group ref={spinner} position={[0, 0.62, 0]}>
          <group rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[R * 0.82, R * 0.82, H, 64]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* glowing rim on both faces */}
            {[1, -1].map((s) => (
              <mesh key={s} position={[0, (s * H) / 2 + s * 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[R * 0.6, 0.03, 12, 64]} />
                <meshStandardMaterial ref={s === 1 ? rim : undefined} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
              </mesh>
            ))}
            {/* inset snowflake-diamond stamp */}
            {[1, -1].map((s) => (
              <mesh key={`g${s}`} position={[0, (s * H) / 2, 0]} rotation={[0, Math.PI / 4, 0]}>
                <boxGeometry args={[0.2, 0.02, 0.2]} />
                <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
