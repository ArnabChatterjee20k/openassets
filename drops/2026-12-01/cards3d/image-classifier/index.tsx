import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Image Classifier',
  description: 'Project card for Tessel’s Image Classifier: a glossy white camera with a glowing lens ring, lit by beams seeded from the project name.',
  tags: ['card', 'camera', 'vision', 'image classifier', 'project'],
};

export const schema = beamSchema({ name: 'Image Classifier' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'object-detector': { name: 'Object Detector' },
  'plant-id': { name: 'Plant ID · Class 7B' },
  vermilion: { lightMode: 'custom', light: '#FF4A2A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3EF" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ImageClassifierCard(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const flash = useRef<THREE.MeshStandardMaterial>(null);
  const lens = useRef<THREE.Group>(null);

  // Idle: lens ring breathes, the focus ring turns a little, the flash winks once per loop.
  useLoop((m) => {
    if (ring.current) ring.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.7 + m.hover * 0.9;
    if (lens.current) lens.current.rotation.z = wave(m.t, 1) * 0.25 + m.hover * 0.4;
    if (flash.current) flash.current.emissiveIntensity = 0.2 + blink(m.t, 0.8, 0.04) * 3 + Math.abs(pressBounce(m.pressAge)) * 5;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.12, -0.28, 0.02]} position={[0, -0.12, 0]} scale={1.3}>
        {/* body */}
        <RoundedBox args={[1.5, 0.95, 0.55]} radius={0.16} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* top hump + shutter button */}
        <RoundedBox args={[0.5, 0.22, 0.4]} radius={0.08} smoothness={4} position={[-0.32, 0.52, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <mesh position={[0.45, 0.52, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.1, 32]} />
          <Shell finish={p.finish === 'chrome' ? 'glossy' : 'chrome'} />
        </mesh>
        {/* flash window */}
        <mesh position={[0.5, 0.28, 0.28]}>
          <boxGeometry args={[0.22, 0.12, 0.02]} />
          <meshStandardMaterial ref={flash} color="#FFF6E0" emissive="#FFF6E0" emissiveIntensity={0.2} />
        </mesh>
        {/* lens barrel */}
        <group ref={lens} position={[0, -0.04, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.36, 0.38, 0.24, 48]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* focus ring groove */}
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.385, 0.385, 0.05, 48]} />
            <meshStandardMaterial color="#BDB9B1" roughness={0.45} />
          </mesh>
        </group>
        {/* glowing ring + glass */}
        <mesh position={[0, -0.04, 0.56]}>
          <torusGeometry args={[0.28, 0.05, 20, 64]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.04, 0.535]}>
          <circleGeometry args={[0.27, 48]} />
          <meshPhysicalMaterial color="#141820" roughness={0.05} clearcoat={1} metalness={0.3} />
        </mesh>
        <mesh position={[0, -0.04, 0.54]}>
          <circleGeometry args={[0.1, 32]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.35} roughness={0.2} />
        </mesh>
        <mesh position={[-0.09, 0.05, 0.545]}>
          <circleGeometry args={[0.05, 24]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
        </mesh>
      </group>
    </IconMotion>
  );
}
