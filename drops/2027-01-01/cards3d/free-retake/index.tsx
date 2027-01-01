import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Free Retake',
  description: 'Feature card for the free retake: a big arcade push button on a white housing, its dome glowing in the beam colour. It presses itself; click to slam it.',
  tags: ['card', 'button', 'arcade', 'retake', 'feature'],
};

export const schema = beamSchema({ name: 'Free Retake' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'one-more-go': { name: 'One More Go' },
  'start-button': { name: 'Start Button' },
  bubblegum: { lightMode: 'custom', light: '#FF6FAE' },
  chrome: { name: 'Buzz In', finish: 'chrome' },
  matte: { name: 'Big Red', finish: 'matte', lightMode: 'custom', light: '#FF5A4D', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function FreeRetake(p: P) {
  const light = beamLight(p).color;
  const cap = useRef<THREE.Group>(null);
  const dome = useRef<THREE.MeshPhysicalMaterial>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: one press per loop, lit as it bottoms out. Click: a hard slam.
  useLoop((m) => {
    const hit = blink(m.t, 0.3, 0.07);
    const slam = Math.abs(pressBounce(m.pressAge));
    if (cap.current) cap.current.position.y = 0.2 - Math.min(0.15, hit * 0.13 + slam * 0.2);
    if (dome.current) dome.current.emissiveIntensity = 0.55 + wave(m.t, 2) * 0.12 + hit * 0.9 + slam * 1.5 + m.hover * 0.35;
    if (ring.current) ring.current.emissiveIntensity = 1.2 + wave(m.t, 1, 0.3) * 0.4 + hit * 1.2;
  });

  return (
    <IconMotion seed={31} sway={0.12}>
      <group rotation={[0.48, 0.06, 0]} position={[0, -0.16, 0]} scale={1.5}>
        {/* Housing with a shadow gap above its base plate */}
        <RoundedBox args={[1.62, 0.44, 1.62]} radius={0.16} smoothness={8} position={[0, -0.32, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <RoundedBox args={[1.46, 0.1, 1.46]} radius={0.045} smoothness={4} position={[0, -0.58, 0]}>
          <meshStandardMaterial color="#23232B" roughness={0.6} />
        </RoundedBox>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
          <mesh key={i} position={[x * 0.64, -0.095, z * 0.64]}>
            <cylinderGeometry args={[0.05, 0.05, 0.03, 24]} />
            <meshStandardMaterial color="#B9BDC8" metalness={1} roughness={0.3} />
          </mesh>
        ))}
        {/* Collar and the lit gap inside it */}
        <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.6, 0.11, 28, 72]} />
          <Shell finish={p.finish === 'matte' ? 'glossy' : p.finish} />
        </mesh>
        <mesh position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.5, 0.03, 16, 72]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.4} />
        </mesh>
        {/* Dome */}
        <group ref={cap} position={[0, 0.2, 0]}>
          <mesh position={[0, -0.12, 0]}>
            <cylinderGeometry args={[0.46, 0.46, 0.28, 64]} />
            <meshPhysicalMaterial color={light} emissive={light} emissiveIntensity={0.3} roughness={0.2} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0.02, 0]} scale={[1, 0.6, 1]}>
            <sphereGeometry args={[0.46, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshPhysicalMaterial ref={dome} color={light} emissive={light} emissiveIntensity={0.6} roughness={0.12} clearcoat={1} clearcoatRoughness={0.04} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
