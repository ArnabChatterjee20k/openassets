import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Phone Copies',
  description: 'Feature card for saving shots to your phone: a white flip phone with a glowing screen, a winking face on it and a charm on a strap. It nods shut and open on a loop.',
  tags: ['card', 'phone', 'flip phone', 'download', 'feature'],
};

export const schema = beamSchema({ name: 'Phone Copies' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'text-alerts': { name: 'Text Alerts' },
  'photo-album': { name: 'Photo Album' },
  mint: { lightMode: 'custom', light: '#3EDFC4' },
  chrome: { name: 'Call Me', finish: 'chrome' },
  matte: { name: 'Group Chat', finish: 'matte' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

// Winking bitmap face, one block per pixel: [column, row].
const FACE: [number, number][] = [
  [1, 1], [1, 2], [1, 3],
  [6, 2], [7, 1], [8, 2],
  [2, 6], [3, 7], [4, 7], [5, 7], [6, 7], [7, 6],
];

export default function PhoneCopies(p: P) {
  const light = beamLight(p).color;
  const lid = useRef<THREE.Group>(null);
  const screen = useRef<THREE.MeshStandardMaterial>(null);
  const charm = useRef<THREE.Group>(null);

  useLoop((m) => {
    const ping = blink(m.t, 0.4, 0.05) + blink(m.t, 0.52, 0.05);
    // The lid nods; a click snaps it nearly shut and back.
    if (lid.current) lid.current.rotation.x = -0.34 + wave(m.t, 1, 0.25) * 0.09 - 0.09 + Math.abs(pressBounce(m.pressAge)) * 1.3;
    if (screen.current) screen.current.emissiveIntensity = 0.95 + wave(m.t, 2) * 0.1 + ping * 0.7 + m.hover * 0.3;
    if (charm.current) charm.current.rotation.z = wave(m.t, 2) * 0.22 + pressBounce(m.pressAge) * 0.7;
  });

  return (
    <IconMotion seed={58} sway={0.1}>
      <group rotation={[0.18, 0.02, 0.12]} position={[0, -0.1, 0]} scale={1.22}>
        {/* Lower half leans back so the keys face the camera */}
        <group rotation={[-0.62, 0, 0]}>
          <RoundedBox args={[1.02, 1.0, 0.2]} radius={0.095} smoothness={8} position={[0, -0.56, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* Navigation pad, then the number keys */}
          <mesh position={[0, -0.3, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.16, 0.05, 48]} />
            <meshStandardMaterial color="#C4C8D2" metalness={0.9} roughness={0.28} />
          </mesh>
          <mesh position={[0, -0.3, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 32]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.9} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => (
            <RoundedBox key={i} args={[0.23, 0.105, 0.05]} radius={0.022} smoothness={4} position={[((i % 3) - 1) * 0.28, -0.58 - Math.floor(i / 3) * 0.15, 0.105]}>
              <meshStandardMaterial color="#33333D" roughness={0.45} />
            </RoundedBox>
          ))}
        </group>
        {/* Hinge */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.96, 40]} />
          <meshStandardMaterial color="#C4C8D2" metalness={0.95} roughness={0.26} />
        </mesh>
        {/* Lid with the lit screen */}
        <group ref={lid} rotation={[-0.34, 0, 0]}>
          <RoundedBox args={[1.02, 1.08, 0.16]} radius={0.075} smoothness={8} position={[0, 0.6, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <RoundedBox args={[0.84, 0.84, 0.03]} radius={0.014} smoothness={4} position={[0, 0.62, 0.08]}>
            <meshStandardMaterial color="#17171D" roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0.62, 0.097]}>
            <planeGeometry args={[0.74, 0.74]} />
            <meshStandardMaterial ref={screen} color={light} emissive={light} emissiveIntensity={0.95} />
          </mesh>
          {FACE.map(([x, y], i) => (
            <mesh key={i} position={[(x - 4.5) * 0.066, 0.62 - (y - 4) * 0.066, 0.1]}>
              <planeGeometry args={[0.066, 0.066]} />
              <meshBasicMaterial color="#17171D" />
            </mesh>
          ))}
          {/* Strap and charm off the top corner */}
          <group ref={charm} position={[0.5, 1.02, 0]}>
            <mesh position={[0.07, -0.15, 0]} rotation={[0, 0, 0.42]}>
              <cylinderGeometry args={[0.014, 0.014, 0.34, 12]} />
              <meshStandardMaterial color="#C4C8D2" metalness={0.9} roughness={0.3} />
            </mesh>
            <mesh position={[0.15, -0.4, 0]}>
              <sphereGeometry args={[0.12, 36, 28]} />
              <Shell finish={p.finish === 'matte' ? 'glossy' : p.finish} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
