import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Weekly Ladder',
  description: 'Feature card for the weekly leaderboard: a glossy white trophy cup with a glowing gem turning above its rim. The light is seeded by the feature name.',
  tags: ['card', 'trophy', 'leaderboard', 'ranking', 'game', 'feature'],
};

export const schema = beamSchema({ name: 'Weekly Ladder' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  achievements: { name: 'Achievements' },
  'season-one': { name: 'Season One' },
  'ghost-races': { name: 'Ghost Races' },
  candlelight: { lightMode: 'custom', light: '#F0A33C' },
  chrome: { finish: 'chrome', name: 'Friends Cup' },
  matte: { finish: 'matte', beams: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#DDE0E6" metalness={0.82} roughness={0.3} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

export default function WeeklyLadder(p: P) {
  const light = beamLight(p).color;
  const gem = useRef<THREE.Group>(null);
  const gemMat = useRef<THREE.MeshStandardMaterial>(null);

  const { cup, handle } = useMemo(() => {
    // Turned profile: foot, knot, bowl, rolled rim, then back down inside.
    const outer = [[0, -0.5], [0.3, -0.5], [0.31, -0.46], [0.16, -0.39], [0.09, -0.28], [0.09, -0.2], [0.15, -0.15], [0.15, -0.11], [0.12, -0.07], [0.28, 0.02], [0.44, 0.2], [0.52, 0.45], [0.55, 0.72], [0.59, 0.77], [0.59, 0.8], [0.55, 0.81], [0.5, 0.76], [0.47, 0.48], [0.38, 0.25], [0.2, 0.1], [0, 0.06]];
    const pts = new THREE.SplineCurve(outer.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(140).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
    const curve = new THREE.CatmullRomCurve3([[0.5, 0.62, 0], [0.74, 0.7, 0], [0.92, 0.56, 0], [0.86, 0.32, 0], [0.64, 0.16, 0], [0.38, 0.14, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    return { cup: new THREE.LatheGeometry(pts, 80), handle: new THREE.TubeGeometry(curve, 60, 0.055, 20) };
  }, []);

  // Idle: the gem turns a half-circle per second and glints; hover lifts it, a click spins it.
  useLoop((m) => {
    if (gem.current) {
      gem.current.rotation.y = (m.t / 4) * Math.PI * 2 + pressBounce(m.pressAge) * 3;
      gem.current.position.y = 1.02 + wave(m.t, 2) * 0.035 + m.hover * 0.12;
    }
    if (gemMat.current) gemMat.current.emissiveIntensity = 0.85 + blink(m.t, 0.3, 0.08) * 1.4 + blink(m.t, 0.8, 0.08) * 1.4 + m.hover * 0.6;
  });

  return (
    <IconMotion seed={0}>
      <group position={[0, -0.2, 0]} rotation={[-0.06, 0.3, 0]} scale={1.08}>
        <mesh geometry={cup}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh geometry={handle}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh geometry={handle} rotation={[0, Math.PI, 0]}>
          <Shell finish={p.finish} />
        </mesh>
        <RoundedBox args={[0.78, 0.26, 0.78]} radius={0.06} smoothness={6} position={[0, -0.63, 0]}>
          <Shell finish={p.finish} color="#E2E4E9" />
        </RoundedBox>
        <RoundedBox args={[0.98, 0.12, 0.98]} radius={0.05} smoothness={6} position={[0, -0.8, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* Gem over the rim: a brilliant cut from two cones */}
        <group ref={gem} position={[0, 1.02, 0]}>
          <mesh position={[0, -0.11, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.25, 0.3, 8]} />
            <meshStandardMaterial ref={gemMat} color="#151515" emissive={light} emissiveIntensity={0.85} roughness={0.15} flatShading />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.14, 0.25, 0.1, 8]} />
            <meshStandardMaterial color="#151515" emissive={light} emissiveIntensity={1.15} roughness={0.2} flatShading />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
