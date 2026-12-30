import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Heat Meter',
  description: 'Service card for readings and bills: a thick white dial with a glowing needle and scale, seated on its pipe union.',
  tags: ['card', 'meter', 'gauge', 'billing', 'usage', 'heating'],
};

export const schema = beamSchema({ name: 'Heat Meter', light: '#FF5A14' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'fair-billing': { name: 'Fair Billing' },
  'usage-api': { name: 'Usage API' },
  'hotfoot-orange': { lightMode: 'custom', light: '#FF5A14' },
  chrome: { finish: 'chrome', name: 'Live Readings' },
  matte: { finish: 'matte', glow: 0.5, lightMode: 'custom', light: '#FF2E63' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.72} roughness={0.28} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const REST = 0.62; // needle angle at rest, radians left of vertical

export default function HeatMeter(p: P) {
  const light = beamLight(p).color;
  const needle = useRef<THREE.Group>(null);
  const glow = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Case: a turned, soft-edged puck with a raised bezel.
  const body = useMemo(() => {
    const pts = ([[0.001, -0.22], [0.66, -0.22], [0.76, -0.17], [0.8, -0.08], [0.8, 0.1], [0.77, 0.19], [0.7, 0.23], [0.63, 0.2], [0.6, 0.12], [0.001, 0.12]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(pts, 96);
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  // Idle: the needle hunts, as real ones do. Hover pushes it up the scale; a click makes it kick.
  useLoop((m) => {
    if (needle.current) needle.current.rotation.z = REST - m.hover * 0.7 - wave(m.t, 1) * 0.42 - wave(m.t, 3) * 0.07 + pressBounce(m.pressAge) * 1.2;
    glow.current.forEach((g, i) => g && (g.emissiveIntensity = (i ? 0.9 : 1.2) + wave(m.t, 2, i * 0.2) * 0.2 + m.hover * 0.4));
  });

  return (
    <IconMotion seed={58} float={0.04}>
      <group rotation={[-0.1, 0.02, 0.05]} position={[0, 0.06, 0]} scale={1.16}>
        <mesh geometry={body}>
          <Shell finish={p.finish} />
        </mesh>
        {/* Dial face */}
        <mesh position={[0, 0, 0.125]}>
          <circleGeometry args={[0.6, 64]} />
          <meshStandardMaterial color="#17171B" roughness={0.45} />
        </mesh>
        {/* Scale: ticks, and the lit working range */}
        {Array.from({ length: 13 }, (_, i) => {
          const a = Math.PI * (1.2 - (i / 12) * 1.4);
          const big = i % 3 === 0;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.135]} rotation={[0, 0, a]}>
              <boxGeometry args={[big ? 0.12 : 0.07, big ? 0.032 : 0.018, 0.01]} />
              <meshStandardMaterial color="#EDEEF2" emissive="#EDEEF2" emissiveIntensity={0.25} />
            </mesh>
          );
        })}
        <mesh position={[0, 0, 0.135]}>
          <ringGeometry args={[0.5, 0.56, 64, 1, -Math.PI * 0.2, Math.PI * 0.85]} />
          <meshStandardMaterial ref={(el) => void (glow.current[1] = el)} color="#000000" emissive={light} emissiveIntensity={1} />
        </mesh>
        <group ref={needle} position={[0, 0, 0.17]} rotation={[0, 0, REST]}>
          <mesh position={[0, 0.19, 0]}>
            <capsuleGeometry args={[0.032, 0.44, 8, 16]} />
            <meshStandardMaterial ref={(el) => void (glow.current[0] = el)} color="#000000" emissive={light} emissiveIntensity={1.7} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.09, 40]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        {/* Union below, with a hex nut */}
        <mesh position={[0, -0.86, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.16, 6]} />
          <Shell finish={p.finish} c="#DADBE1" />
        </mesh>
        <mesh position={[0, -1.02, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.22, 40]} />
          <Shell finish={p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
