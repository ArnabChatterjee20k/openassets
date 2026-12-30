import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Street Works',
  description: 'Service card for digs and diversions: a white traffic cone with one glowing band and a warning lamp on top.',
  tags: ['card', 'traffic cone', 'roadworks', 'closures', 'map', 'service'],
};

export const schema = beamSchema({ name: 'Street Works', light: '#FF5A14' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'road-closures': { name: 'Road Closures' },
  'line-2-planning': { name: 'Line 2 Planning' },
  'hotfoot-orange': { lightMode: 'custom', light: '#FF5A14' },
  chrome: { finish: 'chrome', name: 'Dig Permits' },
  matte: { finish: 'matte', glow: 0.5, lightMode: 'custom', light: '#FFB000' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.72} roughness={0.28} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const FOOT = -0.78;
/** Cone radius at height y above the foot. */
const rad = (y: number) => 0.56 - y * 0.29;

/** A sleeve that hugs the cone between two heights. */
function sleeve(a: number, b: number, out: number) {
  const pts = [
    new THREE.Vector2(rad(a) - 0.02, a),
    new THREE.Vector2(rad(a) + out, a + 0.015),
    new THREE.Vector2(rad(b) + out, b - 0.015),
    new THREE.Vector2(rad(b) - 0.02, b),
  ];
  return new THREE.LatheGeometry(pts, 72);
}

export default function StreetWorks(p: P) {
  const light = beamLight(p).color;
  const cone = useRef<THREE.Group>(null);
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const lamp = useRef<THREE.MeshStandardMaterial>(null);

  const [shell, lit, grey] = useMemo(() => {
    const pts = ([[0.62, 0], [0.62, 0.045], [0.6, 0.06], [rad(0.08), 0.08], [rad(1.36), 1.36], [rad(1.42) - 0.02, 1.42], [0.001, 1.42]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y));
    return [new THREE.LatheGeometry(pts, 72), sleeve(0.62, 0.94, 0.022), sleeve(0.26, 0.42, 0.018)];
  }, []);

  // Idle: the lamp blinks twice a loop and the cone rocks on its foot. Click knocks it.
  useLoop((m) => {
    if (cone.current) cone.current.rotation.z = wave(m.t, 1) * 0.05 + pressBounce(m.pressAge) * 0.35;
    const on = Math.max(0, wave(m.t, 2, 0.25));
    if (lamp.current) lamp.current.emissiveIntensity = 0.35 + on * 1.3 + m.hover * 0.5;
    if (band.current) band.current.emissiveIntensity = 0.95 + wave(m.t, 1, 0.1) * 0.22 + m.hover * 0.4;
  });

  return (
    <IconMotion seed={66} float={0.03}>
      <group rotation={[0.2, -0.45, 0]} position={[0, -0.04, 0]} scale={1.12}>
        <group position={[0, FOOT, 0]}>
          <RoundedBox args={[1.42, 0.14, 1.42]} radius={0.06} smoothness={5} position={[0, -0.05, 0]}>
            <Shell finish={p.finish} c="#DADBE1" />
          </RoundedBox>
          <group ref={cone}>
            <mesh geometry={shell}>
              <Shell finish={p.finish} />
            </mesh>
            <mesh geometry={grey}>
              <Shell finish={p.finish} c="#5C5F6B" />
            </mesh>
            <mesh geometry={lit}>
              <meshStandardMaterial ref={band} color="#000000" emissive={light} emissiveIntensity={1.3} side={THREE.DoubleSide} />
            </mesh>
            {/* Warning lamp */}
            <mesh position={[0, 1.47, 0]}>
              <cylinderGeometry args={[0.15, 0.17, 0.1, 40]} />
              <Shell finish={p.finish} c="#DADBE1" />
            </mesh>
            <mesh position={[0, 1.6, 0]} scale={[1, 0.9, 1]}>
              <sphereGeometry args={[0.145, 40, 32]} />
              <meshStandardMaterial ref={lamp} color="#000000" emissive={light} emissiveIntensity={1.2} roughness={0.2} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
