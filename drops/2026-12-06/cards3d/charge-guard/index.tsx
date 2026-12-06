import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Charge Guard',
  description: 'Project card for Lull Charge Guard (stops at 80% overnight to protect the battery): a glossy white battery with a glowing charge bar and a raised bolt, lit by beams seeded from the project name.',
  tags: ['card', 'battery', 'charging', 'power', 'project', 'lull'],
};

export const schema = beamSchema({ name: 'Charge Guard' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
  level: select(['80%', '50%', '100%'], 'Charge level').default('80%'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'always-on': { name: 'Always-On Display' },
  'battery-saver': { name: 'Battery Saver', level: '50%' },
  amber: { lightMode: 'custom', light: '#F7B32B', background: '#120808' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', level: '100%', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const W = 1.64; // inner cavity width

export default function ChargeGuard(p: P) {
  const light = beamLight(p).color;
  const level = parseInt(p.level, 10) / 100;
  const bar = useRef<THREE.Mesh>(null);
  const barMat = useRef<THREE.MeshStandardMaterial>(null);
  const sweep = useRef<THREE.Mesh>(null);

  const bolt = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.06, 0.34);
    s.lineTo(-0.16, -0.02);
    s.lineTo(-0.01, -0.02);
    s.lineTo(-0.08, -0.34);
    s.lineTo(0.17, 0.06);
    s.lineTo(0.02, 0.06);
    s.lineTo(0.1, 0.34);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.025, bevelSegments: 4 });
    g.center();
    return g;
  }, []);

  // Idle: the bar breathes and a bright sweep runs along it; hover brightens; a click tops it up for a moment.
  useLoop((m) => {
    const press = Math.abs(pressBounce(m.pressAge));
    const fill = Math.min(1, level + press * 0.4);
    if (bar.current) {
      bar.current.scale.x = fill;
      bar.current.position.x = -W / 2 + (W * fill) / 2;
    }
    if (barMat.current) barMat.current.emissiveIntensity = 1.4 + (wave(m.t, 1) * 0.5 + 0.5) * 0.6 + m.hover * 0.9 + press * 1.5;
    if (sweep.current) {
      const u = cycle(m.t, 2);
      sweep.current.position.x = -W / 2 + W * fill * u;
      (sweep.current.material as THREE.MeshBasicMaterial).opacity = Math.sin(Math.PI * u) * (0.7 + m.hover * 0.3);
    }
  });

  return (
    <IconMotion seed={58}>
      <group position={[0, -0.12, 0]} rotation={[0.2, -0.38, 0.05]} scale={1.2}>
        {/* body: a hollow shell drawn as a glossy frame around a dark well */}
        <RoundedBox args={[2.1, 1.0, 0.5]} radius={0.18} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <RoundedBox args={[0.16, 0.42, 0.34]} radius={0.06} smoothness={4} position={[1.1, 0, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <RoundedBox args={[W + 0.1, 0.62, 0.06]} radius={0.06} smoothness={4} position={[0, 0, 0.24]}>
          <meshPhysicalMaterial color="#1A1215" roughness={0.25} clearcoat={1} />
        </RoundedBox>
        {/* charge bar: the one glowing accent */}
        <mesh ref={bar} position={[0, 0, 0.285]}>
          <boxGeometry args={[W, 0.5, 0.03]} />
          <meshStandardMaterial ref={barMat} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} toneMapped={false} />
        </mesh>
        <mesh ref={sweep} position={[0, 0, 0.302]}>
          <planeGeometry args={[0.18, 0.5]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        {/* raised white bolt over the bar */}
        <mesh geometry={bolt} position={[0, 0, 0.34]} scale={1.05}>
          <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
