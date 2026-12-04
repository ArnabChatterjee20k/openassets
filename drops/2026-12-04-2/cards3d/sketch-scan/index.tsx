import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Sketch Scan',
  description: 'Project card for Napkin Sketch Scan: a glossy white instant camera with a glowing lens ring that fires its flash, lit by beams seeded from the project name.',
  tags: ['card', 'camera', 'scan', 'capture', 'project'],
};

export const schema = beamSchema({ name: 'Sketch Scan' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'photo-intake': { name: 'Photo Intake' },
  'napkin-cam': { name: 'Napkin Cam' },
  bubblegum: { lightMode: 'custom', light: '#FF7EB6' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFF4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F7" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SketchScan(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const flash = useRef<THREE.MeshStandardMaterial>(null);
  const lens = useRef<THREE.Group>(null);

  // Idle: the lens ring breathes and the flash fires once per loop; hover focuses (lens extends); click snaps.
  useLoop((m) => {
    const press = Math.abs(pressBounce(m.pressAge));
    const fire = Math.max(blink(m.t, 0.3, 0.04), press);
    if (ring.current) ring.current.emissiveIntensity = 1.3 + (wave(m.t, 1) * 0.5 + 0.5) * 0.9 + m.hover * 0.8 + fire;
    if (flash.current) flash.current.emissiveIntensity = 0.15 + fire * 4;
    if (lens.current) lens.current.position.z = 0.36 + m.hover * 0.08 + wave(m.t, 2) * 0.012;
  });

  return (
    <IconMotion seed={11}>
      <group rotation={[0.12, -0.42, 0.04]} position={[0, -0.05, 0]} scale={1.15}>
        <RoundedBox args={[1.7, 1.1, 0.6]} radius={0.16} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* top hump with viewfinder */}
        <RoundedBox args={[0.6, 0.22, 0.42]} radius={0.08} smoothness={4} position={[-0.32, 0.6, -0.04]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* shutter button */}
        <mesh position={[0.52, 0.6, 0]}>
          <cylinderGeometry args={[0.1, 0.11, 0.1, 32]} />
          <meshPhysicalMaterial color="#3A1F4A" roughness={0.3} clearcoat={1} />
        </mesh>
        {/* flash window */}
        <RoundedBox args={[0.34, 0.16, 0.04]} radius={0.03} smoothness={3} position={[0.52, 0.33, 0.3]}>
          <meshStandardMaterial ref={flash} color="#ffffff" emissive="#ffffff" emissiveIntensity={0.15} roughness={0.2} />
        </RoundedBox>
        {/* lens barrel + glowing ring + glass */}
        <group ref={lens} position={[0, -0.04, 0.36]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.38, 0.42, 0.22, 48]} />
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
          </mesh>
          <mesh position={[0, 0, 0.11]}>
            <torusGeometry args={[0.3, 0.04, 20, 64]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.04, 48]} />
            <meshPhysicalMaterial color="#2A1838" roughness={0.05} clearcoat={1} metalness={0.2} />
          </mesh>
          <mesh position={[-0.08, 0.08, 0.125]}>
            <circleGeometry args={[0.05, 24]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.7} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
