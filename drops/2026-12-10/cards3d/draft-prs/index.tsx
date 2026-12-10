import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Draft PRs',
  description: 'Project card for Chasen Draft PRs, which opens a pull request for every confirmed bug: a glossy white git branch whose head commit glows, with a light running down the fix branch, lit by beams seeded from the name.',
  tags: ['card', 'git', 'pull request', 'branch', 'project'],
};

export const schema = beamSchema({ name: 'Draft PRs' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'fix-branches': { name: 'Fix Branches' },
  'code-review': { name: 'Code Review' },
  hojicha: { lightMode: 'custom', light: '#E0B533' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F2EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function DraftPrs(p: P) {
  const light = beamLight(p).color;
  const { main, fix, mainTube, fixTube } = useMemo(() => {
    const main = new THREE.LineCurve3(new THREE.Vector3(-0.55, -0.62, 0), new THREE.Vector3(-0.55, 0.78, 0));
    const fix = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.55, -0.3, 0),
      new THREE.Vector3(-0.2, -0.12, 0.05),
      new THREE.Vector3(0.45, -0.02, 0.1),
      new THREE.Vector3(0.62, 0.5, 0.1),
    ]);
    return { main, fix, mainTube: new THREE.TubeGeometry(main, 8, 0.1, 24, false), fixTube: new THREE.TubeGeometry(fix, 64, 0.1, 24, false) };
  }, []);

  const head = useRef<THREE.MeshStandardMaterial>(null);
  const runner = useRef<THREE.Mesh>(null);

  // Idle: a commit light travels up the fix branch and the head node flares when it
  // arrives. Hover brightens; click pops the head.
  useLoop((m) => {
    const u = cycle(m.t, 1);
    if (runner.current) {
      runner.current.position.copy(fix.getPoint(Math.min(1, u * 1.2)));
      runner.current.scale.setScalar(u > 0.83 ? 0.001 : 1);
    }
    const arrive = blink(m.t, 0.86, 0.07);
    const press = Math.abs(pressBounce(m.pressAge));
    if (head.current) head.current.emissiveIntensity = 1.3 + arrive * 1.6 + m.hover * 0.8 + press * 2;
  });

  const nodes: THREE.Vector3[] = [main.getPoint(0), main.getPoint(1)];

  return (
    <IconMotion seed={58}>
      <group position={[0, -0.12, 0]} rotation={[0.15, -0.35, -0.08]} scale={1.35}>
        <mesh geometry={mainTube}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh geometry={fixTube}>
          <Shell finish={p.finish} />
        </mesh>
        {nodes.map((v, i) => (
          <mesh key={i} position={v}>
            <sphereGeometry args={[0.19, 40, 40]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* head commit of the draft PR: the one glowing accent */}
        <mesh position={fix.getPoint(1)}>
          <sphereGeometry args={[0.24, 40, 40]} />
          <meshStandardMaterial ref={head} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.25} />
        </mesh>
        <mesh ref={runner}>
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2.2} />
        </mesh>
      </group>
    </IconMotion>
  );
}
