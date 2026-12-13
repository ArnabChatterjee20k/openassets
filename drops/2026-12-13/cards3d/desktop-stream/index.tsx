import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Desktop Stream',
  description: 'Project card for Farside Desktop Stream: a glossy white monitor whose screen glows in the beam colour, with a scanline rolling down it.',
  tags: ['card', 'monitor', 'stream', 'remote desktop', 'project'],
};

export const schema = beamSchema({ name: 'Desktop Stream' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'mac-mirror': { name: 'Mac Mirror' },
  'pc-relay': { name: 'PC Relay' },
  cola: { lightMode: 'custom', light: '#E3173E', background: '#12040A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function DesktopStream(p: P) {
  const light = beamLight(p).color;
  const screen = useRef<THREE.MeshStandardMaterial>(null);
  const scan = useRef<THREE.Mesh>(null);
  const cursor = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the screen breathes, a scanline rolls, the block cursor blinks; hover brightens; click flashes.
  useLoop((m) => {
    const press = Math.abs(pressBounce(m.pressAge));
    if (screen.current) screen.current.emissiveIntensity = 1.1 + (wave(m.t, 1) * 0.5 + 0.5) * 0.5 + m.hover * 0.7 + press * 1.5;
    if (scan.current) {
      const u = cycle(m.t, 2);
      scan.current.position.y = 0.32 - u * 0.64;
      (scan.current.material as THREE.MeshBasicMaterial).opacity = 0.35 * Math.sin(Math.PI * u);
    }
    if (cursor.current) cursor.current.emissiveIntensity = blink(m.t, 0.25, 0.12) + blink(m.t, 0.75, 0.12) > 0.5 ? 0.1 : 2;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.08, -0.45, 0]} position={[0, 0, 0]} scale={1.08}>
        {/* body */}
        <RoundedBox args={[1.6, 1.08, 0.12]} radius={0.06} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* glowing screen */}
        <mesh position={[0, 0.05, 0.062]}>
          <planeGeometry args={[1.44, 0.82]} />
          <meshStandardMaterial ref={screen} color={light} emissive={light} emissiveIntensity={1.3} roughness={0.4} />
        </mesh>
        {/* window + block cursor, dark ink on the light */}
        <mesh position={[-0.18, 0.1, 0.064]}>
          <planeGeometry args={[0.7, 0.44]} />
          <meshStandardMaterial color="#1A0A10" transparent opacity={0.35} />
        </mesh>
        {[0.18, 0.08, -0.02].map((y, i) => (
          <mesh key={y} position={[-0.26 + i * -0.03, y, 0.066]}>
            <planeGeometry args={[0.42 - i * 0.08, 0.03]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} />
          </mesh>
        ))}
        <mesh position={[0.02, -0.02, 0.067]}>
          <planeGeometry args={[0.05, 0.07]} />
          <meshStandardMaterial ref={cursor} color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={2} />
        </mesh>
        <mesh ref={scan} position={[0, 0.05, 0.07]}>
          <planeGeometry args={[1.44, 0.06]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />
        </mesh>
        {/* neck + foot */}
        <mesh position={[0, -0.72, -0.06]}>
          <boxGeometry args={[0.2, 0.42, 0.08]} />
          <Shell finish={p.finish} />
        </mesh>
        <RoundedBox args={[0.7, 0.06, 0.4]} radius={0.03} smoothness={4} position={[0, -0.94, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
      </group>
    </IconMotion>
  );
}
