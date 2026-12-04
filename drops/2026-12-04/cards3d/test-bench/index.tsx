import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Test Bench',
  description: 'Project card for Millrun Test Bench: a white-capped lab flask of glowing liquid with bubbles rising through it, lit by beams seeded from the project name.',
  tags: ['card', 'tests', 'flask', 'qa', 'project'],
};

export const schema = beamSchema({ name: 'Test Bench' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'regression-suite': { name: 'Regression Suite' },
  'e2e-runner': { name: 'E2E Runner' },
  lime: { lightMode: 'custom', light: '#2BB24C' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Erlenmeyer profile for a lathe: wide base, conical shoulder, neck, lip. */
function profile(scale = 1): THREE.Vector2[] {
  const pts: [number, number][] = [
    [0, 0],
    [0.5, 0],
    [0.56, 0.04],
    [0.58, 0.12],
    [0.2, 0.86],
    [0.17, 0.92],
    [0.17, 1.18],
    [0.21, 1.22],
    [0.21, 1.26],
  ];
  return pts.map(([x, y]) => new THREE.Vector2(x * scale, y));
}

export default function TestBench(p: P) {
  const light = beamLight(p).color;
  const glass = useMemo(() => new THREE.LatheGeometry(profile(1), 64), []);
  // Liquid: the same flask filled to ~45%, a hair inside the glass.
  const liquid = useMemo(() => {
    const pts = profile(0.93).filter((v) => v.y <= 0.45);
    pts.push(new THREE.Vector2(0.58 * 0.93 - (0.45 - 0.12) * ((0.58 - 0.2) / 0.74) * 0.93, 0.45), new THREE.Vector2(0, 0.45));
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  const liqMat = useRef<THREE.MeshStandardMaterial>(null);
  const bubbles = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: bubbles rise and the liquid glows; hover makes it fizz; click flashes a pass.
  useLoop((m) => {
    if (liqMat.current) liqMat.current.emissiveIntensity = 0.9 + (wave(m.t, 2) * 0.5 + 0.5) * 0.5 + m.hover * 0.6 + Math.abs(pressBounce(m.pressAge)) * 2.5;
    bubbles.current.forEach((b, i) => {
      if (!b) return;
      const u = cycle(m.t, 2, i / 5);
      const x0 = [-0.18, 0.12, 0.02, -0.06, 0.2][i];
      b.position.set(x0 * (1 - u * 0.75), 0.06 + u * 1.15, [0.05, -0.08, 0.12, 0, -0.05][i] * (1 - u));
      const s = (0.05 + (i % 3) * 0.016) * (1 + m.hover * 0.4) * Math.sin(Math.PI * Math.min(1, u * 1.1));
      b.scale.setScalar(Math.max(0.001, s));
    });
  });

  return (
    <IconMotion seed={58} float={0.05}>
      <group position={[0, -0.82, 0]} rotation={[0.12, 0, 0.08]} scale={1.05}>
        <mesh geometry={liquid}>
          <meshStandardMaterial ref={liqMat} color={light} emissive={light} emissiveIntensity={1.1} roughness={0.3} />
        </mesh>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} ref={(el) => void (bubbles.current[i] = el)}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.8} />
          </mesh>
        ))}
        <mesh geometry={glass}>
          <meshPhysicalMaterial color="#ffffff" roughness={0.05} transmission={1} thickness={0.25} ior={1.4} transparent opacity={0.4} depthWrite={false} side={THREE.DoubleSide} clearcoat={1} />
        </mesh>
        {/* white rubber stopper */}
        <mesh position={[0, 1.32, 0]}>
          <cylinderGeometry args={[0.2, 0.16, 0.18, 40]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* white base collar */}
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.6, 0.62, 0.08, 64]} />
          <Shell finish={p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
