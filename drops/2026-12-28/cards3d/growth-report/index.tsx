import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Growth Report',
  description: 'Project card for the weekly growth report: four glossy bars step up under a glowing trend arrow, lit by beams seeded from the project name.',
  tags: ['card', 'chart', 'growth', 'analytics', 'subscribers', 'report'],
};

export const schema = beamSchema({ name: 'Growth Report' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'open-rates': { name: 'Open Rates' },
  'weekly-digest': { name: 'Weekly Digest' },
  leaf: { lightMode: 'custom', light: '#8FD14F' },
  chrome: { finish: 'chrome', name: 'Audience Insights' },
  matte: { finish: 'matte', name: 'Sponsor Stats', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6EAF0" metalness={0.72} roughness={0.36} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const BARS = [0.36, 0.56, 0.8, 1.1];
const FLOOR = -0.72;

export default function GrowthReport(p: P) {
  const light = beamLight(p).color;
  const bars = useRef<(THREE.Group | null)[]>([]);
  const arrow = useRef<THREE.Group>(null);
  const glow = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const line = useMemo(() => {
    const path = new THREE.CatmullRomCurve3([[-0.86, -0.1, 0], [-0.52, 0.12, 0], [-0.2, 0.16, 0], [0.1, 0.44, 0], [0.42, 0.56, 0], [0.7, 0.86, 0]].map(([x, y, zz]) => new THREE.Vector3(x, y, zz)));
    const dir = path.getTangentAt(1);
    return { tube: new THREE.TubeGeometry(path, 80, 0.066, 16), tip: path.getPointAt(1), angle: Math.atan2(dir.y, dir.x) - Math.PI / 2, tail: path.getPointAt(0) };
  }, []);

  // Idle: a ripple runs up the bars and the arrow breathes; hover brightens; a click makes them jump.
  useLoop((m) => {
    bars.current.forEach((b, i) => {
      if (b) b.scale.y = 1 + (wave(m.t, 1, -i * 0.12) - wave(0, 1, -i * 0.12)) * 0.09 + pressBounce(Math.max(0, m.pressAge - i * 0.06)) * 0.25 + m.hover * 0.03 * i;
    });
    if (arrow.current) arrow.current.position.y = wave(m.t, 1) * 0.045 + m.hover * 0.06;
    for (const g of glow.current) if (g) g.emissiveIntensity = 1.3 + wave(m.t, 2) * 0.45 + m.hover * 0.9;
  });

  const Lit = ({ i }: { i: number }) => <meshStandardMaterial ref={(el) => void (glow.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.3} roughness={0.3} />;

  return (
    <IconMotion seed={12} float={0.05}>
      <group rotation={[0.06, -0.32, 0]} position={[0.02, -0.06, 0]} scale={1.24}>
        <RoundedBox args={[1.86, 0.13, 0.66]} radius={0.06} smoothness={5} position={[0, FLOOR - 0.06, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {BARS.map((h, i) => (
          <group key={i} ref={(el) => void (bars.current[i] = el)} position={[-0.63 + i * 0.42, FLOOR, 0]}>
            <RoundedBox args={[0.32, h, 0.36]} radius={0.075} smoothness={6} position={[0, h / 2, 0]} castShadow>
              <Shell finish={p.finish} />
            </RoundedBox>
          </group>
        ))}
        <group ref={arrow}>
          <group position={[0, 0.06, 0.05]}>
            <mesh geometry={line.tube}>
              <Lit i={0} />
            </mesh>
            <mesh position={line.tail}>
              <sphereGeometry args={[0.066, 20, 20]} />
              <Lit i={1} />
            </mesh>
            <mesh position={line.tip} rotation={[0, 0, line.angle]}>
              <coneGeometry args={[0.16, 0.27, 32]} />
              <Lit i={2} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
