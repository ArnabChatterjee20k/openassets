import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Image Search',
  description: 'Project card for Magpie Image Search: a glossy white camera with a glowing lens ring, lit by beams seeded from the project name.',
  tags: ['card', 'image search', 'camera', 'photo', 'project'],
};

export const schema = beamSchema({ name: 'Image Search' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'photo-library': { name: 'Photo Library' },
  'screenshot-qa': { name: 'Screenshot QA' },
  vermilion: { lightMode: 'custom', light: '#D9381E' },
  matte: { finish: 'matte', glow: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F2EE' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ImageSearch(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const flash = useRef<THREE.MeshStandardMaterial>(null);
  const lens = useRef<THREE.Group>(null);

  // Idle: the lens ring breathes and the barrel focuses in and out; the flash
  // fires once per loop. Hover brightens the ring; a click fires the flash.
  useLoop((m) => {
    const pop = Math.abs(pressBounce(m.pressAge));
    if (ring.current) ring.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.7 + m.hover * 0.9;
    if (lens.current) lens.current.position.z = 0.36 + (wave(m.t, 1) * 0.5 + 0.5) * 0.06 + pop * 0.08;
    if (flash.current) flash.current.emissiveIntensity = 0.2 + blink(m.t, 0.7, 0.03) * 3 + pop * 4;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.16, -0.3, 0.04]} position={[0, -0.1, 0]} scale={1.22}>
        {/* body */}
        <RoundedBox args={[1.7, 1.08, 0.62]} radius={0.2} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* grip band */}
        <RoundedBox args={[1.72, 0.36, 0.64]} radius={0.12} smoothness={4} position={[0, -0.18, 0]}>
          <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} c="#2A2A2E" />
        </RoundedBox>
        {/* top plate: shutter button + flash */}
        <RoundedBox args={[0.6, 0.2, 0.42]} radius={0.08} smoothness={4} position={[-0.42, 0.6, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <mesh position={[0.5, 0.6, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.12, 32]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[-0.42, 0.62, 0.22]}>
          <boxGeometry args={[0.36, 0.1, 0.02]} />
          <meshStandardMaterial ref={flash} color="#ffffff" emissive="#ffffff" emissiveIntensity={0.2} />
        </mesh>
        {/* lens barrel */}
        <group ref={lens} position={[0.05, 0, 0.36]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.46, 0.3, 64]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing ring */}
          <mesh position={[0, 0, 0.16]}>
            <torusGeometry args={[0.36, 0.07, 24, 64]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
          {/* glass */}
          <mesh position={[0, 0, 0.15]}>
            <circleGeometry args={[0.3, 48]} />
            <meshPhysicalMaterial color="#14161C" roughness={0.05} clearcoat={1} metalness={0.4} />
          </mesh>
          <mesh position={[-0.1, 0.1, 0.16]}>
            <circleGeometry args={[0.06, 24]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.7} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
