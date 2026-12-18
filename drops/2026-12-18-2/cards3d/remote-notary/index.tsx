import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Remote Notary',
  description: 'Project card for Sigil Remote Notary: a glossy white webcam on a little stand, its lens ring glowing in the beam colour, with a blinking live LED.',
  tags: ['card', 'video', 'webcam', 'notary', 'project'],
};

export const schema = beamSchema({ name: 'Remote Notary' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'live-sessions': { name: 'Live Sessions' },
  'witness-calls': { name: 'Witness Calls' },
  teal: { lightMode: 'custom', light: '#3FA7A0' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EE" metalness={0.9} roughness={0.32} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F3F2" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F6F5" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function RemoteNotary(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const iris = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);

  // Idle: the lens ring breathes, the iris turns, the LED blinks. Hover: the camera looks at you; click: a nod.
  useLoop((m) => {
    if (ring.current) ring.current.emissiveIntensity = 1.2 + (wave(m.t, 2) * 0.5 + 0.5) * 0.9 + m.hover * 0.8;
    if (led.current) led.current.emissiveIntensity = 0.4 + (1 - blink(m.t, 0.25, 0.12)) * 2.2 * (wave(m.t, 4) > -0.3 ? 1 : 0.4);
    if (iris.current) iris.current.rotation.z = cycle(m.t, 1) * Math.PI * 2;
    if (head.current) head.current.rotation.x = -0.08 + pressBounce(m.pressAge) * 0.3 + wave(m.t, 1, 0.3) * 0.03;
  });

  return (
    <IconMotion seed={57}>
      <group position={[0, -0.12, 0]} rotation={[0.12, -0.38, 0]} scale={1.12}>
        {/* stand: base puck + neck */}
        <mesh position={[0, -0.72, 0]}>
          <cylinderGeometry args={[0.42, 0.46, 0.1, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 0.48, 24]} />
          <Shell finish={p.finish} />
        </mesh>
        <group ref={head} position={[0, 0.05, 0]}>
          <RoundedBox args={[1.25, 0.72, 0.62]} radius={0.3} smoothness={6}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* lens: glowing ring, dark glass, turning iris blades */}
          <mesh position={[0, 0, 0.31]}>
            <torusGeometry args={[0.2, 0.04, 20, 64]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.04, 48]} />
            <meshPhysicalMaterial color="#0B1214" roughness={0.05} clearcoat={1} />
          </mesh>
          <group ref={iris} position={[0, 0, 0.325]}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <mesh key={i} rotation={[0, 0, (i * Math.PI) / 3]} position={[Math.cos((i * Math.PI) / 3) * 0.07, Math.sin((i * Math.PI) / 3) * 0.07, 0]}>
                <planeGeometry args={[0.09, 0.012]} />
                <meshBasicMaterial color={light} transparent opacity={0.6} toneMapped={false} />
              </mesh>
            ))}
          </group>
          <mesh position={[0.05, 0.06, 0.33]}>
            <circleGeometry args={[0.035, 24]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
          </mesh>
          {/* live LED */}
          <mesh position={[0.42, 0.17, 0.3]}>
            <sphereGeometry args={[0.035, 16, 16]} />
            <meshStandardMaterial ref={led} color="#FF5A36" emissive="#FF5A36" emissiveIntensity={2} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
