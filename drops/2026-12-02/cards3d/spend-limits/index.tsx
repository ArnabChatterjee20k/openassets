import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Spend Limits',
  description: 'Project card for Doorlist Spend Limits, per-agent budgets that stop a runaway agent before it overspends: a glossy white dial with a glowing needle and limit arc, lit by beams seeded from the project name.',
  tags: ['card', 'budget', 'limits', 'payments', 'project'],
};

export const schema = beamSchema({ name: 'Spend Limits' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'rate-limits': { name: 'Rate Limits' },
  'agent-budgets': { name: 'Agent Budgets' },
  'door-lamp': { lightMode: 'custom', light: '#FFD600' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E7EE" metalness={0.85} roughness={0.32} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

// Dial sweep: from -135° (empty) to +135° (limit); angles measured from straight up, clockwise.
const SWEEP = (135 * Math.PI) / 180;

export default function SpendLimits(p: P) {
  const light = beamLight(p).color;
  const needle = useRef<THREE.Group>(null);
  const arcMat = useRef<THREE.MeshStandardMaterial>(null);

  const geo = useMemo(() => {
    // Limit arc: the last third of the sweep, a glowing band.
    const arc = new THREE.TorusGeometry(0.7, 0.045, 16, 80, SWEEP * 0.62);
    // Needle: a tapered blade.
    const n = new THREE.Shape();
    n.moveTo(-0.05, 0);
    n.lineTo(0, 0.62);
    n.lineTo(0.05, 0);
    n.lineTo(0, -0.12);
    n.closePath();
    const needleG = new THREE.ExtrudeGeometry(n, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
    return { arc, needleG };
  }, []);

  // Idle: the needle creeps up toward the limit and is held back (hits the arc, springs back).
  // Hover makes the arc flare; a click makes the needle slam to the limit.
  useLoop((m) => {
    const base = -0.7 + (wave(m.t, 1, -0.25) * 0.5 + 0.5) * 1.35; // radians from up, 0 at rest = -0.7
    const slam = Math.max(0, pressBounce(m.pressAge)) * 1.2;
    if (needle.current) needle.current.rotation.z = -Math.min(SWEEP * 0.95, base + slam);
    if (arcMat.current) arcMat.current.emissiveIntensity = 1.1 + Math.max(0, base - 0.4) * 1.2 + m.hover * 1.2 + slam;
  });

  // Tick marks around the sweep.
  const ticks = Array.from({ length: 11 }, (_, i) => -SWEEP + (i / 10) * SWEEP * 2);

  return (
    <IconMotion seed={91}>
      <group rotation={[0.18, -0.38, 0]} position={[0, -0.2, 0]} scale={1.22}>
        {/* body: a thick rounded puck */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.95, 0.95, 0.28, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0, 0.14]}>
          <torusGeometry args={[0.92, 0.05, 20, 120]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0, -0.14]}>
          <torusGeometry args={[0.92, 0.05, 20, 120]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* face plate */}
        <mesh position={[0, 0, 0.145]}>
          <circleGeometry args={[0.86, 96]} />
          <meshPhysicalMaterial color="#2A2733" roughness={0.35} clearcoat={1} clearcoatRoughness={0.1} />
        </mesh>
        {ticks.map((a, i) => (
          <mesh key={i} position={[Math.sin(a) * 0.72, Math.cos(a) * 0.72, 0.16]} rotation={[0, 0, -a]}>
            <boxGeometry args={[0.025, i % 5 === 0 ? 0.14 : 0.08, 0.01]} />
            <meshStandardMaterial color="#CFCBD8" roughness={0.5} />
          </mesh>
        ))}
        {/* glowing limit arc: from 36% of the sweep to the end (torus arcs start at +x, CCW) */}
        <mesh geometry={geo.arc} position={[0, 0, 0.165]} rotation={[0, 0, Math.PI / 2 - SWEEP]}>
          <meshStandardMaterial ref={arcMat} color={light} emissive={light} emissiveIntensity={1.3} roughness={0.3} toneMapped={false} />
        </mesh>
        {/* needle + hub */}
        <group ref={needle} position={[0, 0, 0.17]} rotation={[0, 0, 0.7]}>
          <mesh geometry={geo.needleG}>
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.06, 32]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.9} />
        </mesh>
      </group>
    </IconMotion>
  );
}
