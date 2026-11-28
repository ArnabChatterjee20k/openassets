import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Time-Travel Debugger',
  description: 'Project card for the Coldrun Time-Travel Debugger: a white hourglass whose glowing sand falls in a loop and flips back when clicked, lit by beams seeded from the project name.',
  tags: ['card', 'time', 'replay', 'debugger', 'hourglass', 'project'],
};

export const schema = beamSchema({ name: 'Time-Travel Debugger' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  replay: { name: 'Replay' },
  'step-through': { name: 'Step Through' },
  glacier: { lightMode: 'custom', light: '#4FB3D9' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F3F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F6F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const H = 0.62; // half height of the glass

export default function TimeTravelDebugger(p: P) {
  const light = beamLight(p).color;
  const glassGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) {
      const y = -H + (i / 40) * 2 * H;
      const k = Math.abs(y) / H;
      pts.push(new THREE.Vector2(0.06 + 0.32 * Math.pow(k, 1.6) * (1 - 0.15 * k * k), y));
    }
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const top = useRef<THREE.Mesh>(null);
  const bottom = useRef<THREE.Mesh>(null);
  const stream = useRef<THREE.MeshStandardMaterial>(null);
  const body = useRef<THREE.Group>(null);

  // Idle: sand drains from top to bottom over the loop, then resets (a run replayed).
  // Hover: the stream brightens. Click: the hourglass flips with a bounce.
  useLoop((m) => {
    const u = 0.25 + cycle(m.t, 1) * 0.5; // keep both piles visible at rest
    if (top.current) top.current.scale.set(1, Math.max(0.05, 1 - u), 1);
    if (bottom.current) bottom.current.scale.set(1, Math.max(0.05, u), 1);
    if (stream.current) stream.current.emissiveIntensity = 1.4 + (wave(m.t, 8) * 0.5 + 0.5) * 0.6 + m.hover;
    if (body.current) body.current.rotation.z = pressBounce(m.pressAge) * 1.2;
  });

  const sandMat = <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.3} toneMapped={false} />;
  return (
    <IconMotion seed={88}>
      <group ref={body} position={[0, -0.12, 0]} rotation={[0.18, 0, 0]} scale={1.35}>
        {/* caps */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, s * (H + 0.07), 0]}>
            <cylinderGeometry args={[0.52, 0.52, 0.14, 48]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* posts */}
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2 + 0.5;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.43, 0, Math.sin(a) * 0.43]}>
              <cylinderGeometry args={[0.04, 0.04, H * 2, 16]} />
              <Shell finish={p.finish} />
            </mesh>
          );
        })}
        {/* sand piles: cones that scale as sand moves */}
        {/* top pile is a funnel draining to the neck (apex down) */}
        <mesh ref={top} position={[0, 0.24, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.27, 0.4, 32]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.3} toneMapped={false} />
        </mesh>
        <group position={[0, -H + 0.01, 0]}>
          <mesh ref={bottom} position={[0, 0, 0]}>
            <coneGeometry args={[0.3, 0.36, 32]} />
            {sandMat}
          </mesh>
        </group>
        <mesh>
          <cylinderGeometry args={[0.012, 0.012, H * 1.1, 8]} />
          <meshStandardMaterial ref={stream} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        {/* glass */}
        <mesh geometry={glassGeo}>
          <meshPhysicalMaterial color="#EEF6FA" roughness={0.03} clearcoat={1} transparent opacity={0.24} depthWrite={false} side={THREE.DoubleSide} envMapIntensity={1.6} />
        </mesh>
      </group>
    </IconMotion>
  );
}
