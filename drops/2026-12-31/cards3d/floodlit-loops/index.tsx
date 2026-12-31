import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Evening Mode',
  description: 'Project card for floodlit evening loops:a white trail floodlight on its yoke, eight glowing lamps in the face, nodding down at the snow.',
  tags: ['card', 'floodlight', 'night skiing', 'lighting', 'project'],
};

export const schema = beamSchema({ name: 'Evening Mode', light: '#FFD27F' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'floodlit-loops': { name: 'Floodlit Loops' },
  'lights-out-at-ten': { name: 'Lights Out at Ten' },
  sodium: { lightMode: 'custom', light: '#FFB347' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.8} roughness={0.3} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function FloodlitLoops(p: P) {
  const light = beamLight(p).color;
  const head = useRef<THREE.Group>(null);
  const lamps = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (head.current) head.current.rotation.x = 0.12 + wave(m.t, 1) * 0.16 + press * 0.4;
    lamps.current.forEach((mat, i) => {
      if (!mat) return;
      // Lamps breathe in a wave across the face, with one electric stutter per loop.
      const v = 1.25 + wave(m.t, 2, -(i % 4) * 0.09) * 0.45 - flicker(m.t, 0.7) * (i % 3 === 0 ? 0.9 : 0.2);
      mat.emissiveIntensity = v + m.hover * 0.8 + Math.abs(press) * 2;
    });
  });

  return (
    <IconMotion seed={27} float={0.03} sway={0.07}>
      <group position={[0, -0.12, 0]} rotation={[0.05, -0.12, 0]} scale={1.24}>
        {/* Foot and post */}
        <mesh position={[0, -0.98, 0]}>
          <cylinderGeometry args={[0.46, 0.52, 0.14, 56]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.8, 0]}>
          <cylinderGeometry args={[0.12, 0.15, 0.34, 36]} />
          <Shell finish={p.finish} c="#DADFE4" />
        </mesh>
        {/* Yoke */}
        <RoundedBox args={[2.02, 0.12, 0.24]} radius={0.05} smoothness={5} position={[0, -0.62, 0]}>
          <Shell finish={p.finish} c="#DADFE4" />
        </RoundedBox>
        {[-0.98, 0.98].map((x) => (
          <group key={x}>
            <RoundedBox args={[0.1, 0.86, 0.24]} radius={0.045} smoothness={5} position={[x, -0.22, 0]}>
              <Shell finish={p.finish} c="#DADFE4" />
            </RoundedBox>
            <mesh position={[x * 1.05, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.13, 0.13, 0.1, 8]} />
              <Shell finish={p.finish} />
            </mesh>
          </group>
        ))}
        {/* Head */}
        <group ref={head} position={[0, 0.1, 0]} rotation={[0.12, 0, 0]}>
          <RoundedBox args={[1.76, 1.02, 0.42]} radius={0.14} smoothness={7}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <RoundedBox args={[1.54, 0.8, 0.08]} radius={0.035} smoothness={4} position={[0, 0, 0.2]}>
            <meshPhysicalMaterial color="#1B2127" roughness={0.35} clearcoat={0.7} />
          </RoundedBox>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} position={[((i % 4) - 1.5) * 0.36, i < 4 ? 0.18 : -0.18, 0.245]} scale={[1, 1, 0.4]}>
              <sphereGeometry args={[0.135, 36, 24]} />
              <meshStandardMaterial ref={(el) => void (lamps.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.35} roughness={0.25} />
            </mesh>
          ))}
          {/* Visor and cooling fins */}
          <RoundedBox args={[1.76, 0.06, 0.4]} radius={0.028} smoothness={4} position={[0, 0.5, 0.3]} rotation={[0.16, 0, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {[-0.6, -0.36, -0.12, 0.12, 0.36, 0.6].map((x) => (
            <RoundedBox key={x} args={[0.07, 0.86, 0.22]} radius={0.03} smoothness={3} position={[x, 0, -0.28]}>
              <Shell finish={p.finish} c="#DADFE4" />
            </RoundedBox>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
