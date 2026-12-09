import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Eye Contact',
  description: 'Project card for Eyeline Eye Contact: a glossy white webcam with a deep lens and a glowing tally LED that blinks, lit by beams seeded from the name.',
  tags: ['card', 'webcam', 'camera', 'feature', 'eyeline'],
};

export const schema = beamSchema({ name: 'Eye Contact' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'camera-dock': { name: 'Camera Dock' },
  'on-air': { name: 'On Air' },
  tally: { lightMode: 'custom', light: '#E3000F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1EE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F1" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function EyeContact(p: P) {
  const light = beamLight(p).color;
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const iris = useRef<THREE.MeshStandardMaterial>(null);
  const cam = useRef<THREE.Group>(null);

  // Idle: the LED breathes and blinks once per loop, the lens iris glints;
  // hover makes the camera look at you; a click "takes a photo" (flash).
  useLoop((m) => {
    const b = blink(m.t, 0.7, 0.05);
    const press = Math.abs(pressBounce(m.pressAge));
    if (led.current) led.current.emissiveIntensity = 1.6 + (wave(m.t, 2) * 0.5 + 0.5) * 1.2 - b * 1.5 + press * 3;
    if (iris.current) iris.current.emissiveIntensity = 0.5 + b * 1.5 + m.hover * 0.6 + press * 2;
    if (cam.current) cam.current.rotation.y = -0.35 * (1 - m.hover) + wave(m.t, 1) * 0.08;
  });

  return (
    <IconMotion seed={59}>
      <group position={[0, -0.05, 0]} scale={1.35}>
        {/* Clip foot */}
        <RoundedBox args={[0.5, 0.14, 0.4]} radius={0.05} smoothness={4} position={[0, -0.78, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <mesh position={[0, -0.55, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 0.36, 16]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        <group ref={cam} position={[0, 0.05, 0]}>
          {/* Body: a soft rounded capsule lying sideways */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.42, 0.7, 12, 40]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* Lens: dark barrel, glass, glowing iris ring */}
          <mesh position={[0, 0, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.27, 0.29, 0.14, 48]} />
            <meshStandardMaterial color="#14161B" roughness={0.3} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.435]}>
            <torusGeometry args={[0.18, 0.025, 16, 48]} />
            <meshStandardMaterial ref={iris} color={light} emissive={light} emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.43]}>
            <sphereGeometry args={[0.15, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshPhysicalMaterial color="#1E2A44" roughness={0.05} clearcoat={1} metalness={0.3} />
          </mesh>
          {/* Tally LED, top right of the lens */}
          <mesh position={[0.52, 0.12, 0.33]}>
            <sphereGeometry args={[0.07, 20, 20]} />
            <meshStandardMaterial ref={led} color={light} emissive={light} emissiveIntensity={2} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
