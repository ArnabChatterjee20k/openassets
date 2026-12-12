import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Streaks',
  description: 'Project card for Housecall Streaks (weekly clean-together streaks with friends): a glossy white trophy cup holding a glowing, spinning star.',
  tags: ['card', 'streak', 'trophy', 'rewards', 'project'],
};

export const schema = beamSchema({ name: 'Streaks' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'house-points': { name: 'House Points' },
  'clean-club': { name: 'Clean Club' },
  mustard: { lightMode: 'custom', light: '#E9B44C' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEE8" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F6F3EE" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

export default function Streaks(p: P) {
  const light = beamLight(p).color;
  const star = useRef<THREE.Group>(null);
  const starMat = useRef<THREE.MeshStandardMaterial>(null);

  const cup = useMemo(() => {
    const prof = [
      [0.0, 0.0],
      [0.22, 0.02],
      [0.42, 0.18],
      [0.55, 0.45],
      [0.6, 0.72],
      [0.62, 0.8],
      [0.57, 0.8],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(36), 64);
  }, []);

  const starGeo = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? 0.13 : 0.3;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 });
    g.center();
    return g;
  }, []);

  // Idle: the star turns once per loop and bobs; glow breathes; hover brightens;
  // click spins it an extra turn.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (star.current) {
      star.current.rotation.y = cycle(m.t) * Math.PI * 2 + press * 2.5;
      star.current.position.y = 1.5 + wave(m.t, 2) * 0.05;
    }
    if (starMat.current) starMat.current.emissiveIntensity = 1.3 + (wave(m.t, 2, 0.25) * 0.5 + 0.5) * 0.8 + m.hover * 1 + Math.abs(press) * 2;
  });

  return (
    <IconMotion seed={88}>
      <group position={[0, -0.95, 0]} rotation={[0.1, -0.2, 0]} scale={0.95}>
        {/* plinth */}
        <RoundedBox args={[0.8, 0.2, 0.6]} radius={0.06} smoothness={4} position={[0, 0.1, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* glowing streak band on the plinth */}
        <mesh position={[0, 0.1, 0.302]}>
          <planeGeometry args={[0.5, 0.05]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
        </mesh>
        {/* stem with a knot */}
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.06, 0.15, 0.36, 32]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0.5, 0]} scale={[1, 0.6, 1]}>
          <sphereGeometry args={[0.1, 24, 16]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* cup */}
        <mesh geometry={cup} position={[0, 0.54, 0]} scale={[0.9, 0.85, 0.9]}>
          <Shell finish={p.finish} />
        </mesh>
        {/* handles, outside the rim */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.6, 0.92, 0]} rotation={[0, 0, s === 1 ? -0.6 * Math.PI : 0.4 * Math.PI]}>
            <torusGeometry args={[0.17, 0.045, 16, 40, Math.PI * 1.2]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* star floating above the cup */}
        <group ref={star} position={[0, 1.5, 0]} scale={1.35}>
          <mesh geometry={starGeo}>
            <meshStandardMaterial ref={starMat} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
