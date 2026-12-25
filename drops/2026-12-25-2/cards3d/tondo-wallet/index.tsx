import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Tondo Wallet',
  description: 'Project card for the wallet itself: a plump white wallet with a glowing clasp and two tokens that rise out of the pocket.',
  tags: ['card', 'wallet', 'crypto', 'self-custody', 'project'],
};

export const schema = beamSchema({ name: 'Tondo Wallet' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'team-vault': { name: 'Team Vault' },
  'mint-pass': { name: 'Mint Pass' },
  red: { lightMode: 'custom', light: '#FF4A2B' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', beams: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshPhysicalMaterial color="#C9CED8" metalness={0.72} roughness={0.3} clearcoat={1} clearcoatRoughness={0.12} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function TondoWallet(p: P) {
  const light = beamLight(p).color;
  const clasp = useRef<THREE.MeshStandardMaterial>(null);
  const strap = useRef<THREE.Group>(null);
  const coins = useRef<(THREE.Group | null)[]>([]);

  // The clasp breathes, the tokens take turns peeking out; a click pops them up.
  useLoop((m) => {
    if (clasp.current) clasp.current.emissiveIntensity = 1.4 + wave(m.t, 2) * 0.5 + m.hover * 0.8;
    if (strap.current) strap.current.rotation.y = -m.hover * 0.12 - Math.abs(pressBounce(m.pressAge)) * 0.4;
    coins.current.forEach((g, i) => {
      if (!g) return;
      const up = Math.max(0, wave(m.t, 1, i * 0.5));
      g.position.y = 0.42 + i * -0.05 + up * 0.17 + m.hover * 0.08 + Math.abs(pressBounce(m.pressAge)) * 0.35;
      g.rotation.z = up * (i ? -0.5 : 0.5);
    });
  });

  return (
    <IconMotion seed={12}>
      <group position={[0, -0.28, 0]} rotation={[0.1, -0.3, 0]} scale={1.24}>
        {/* back leaf */}
        <RoundedBox args={[1.86, 1.2, 0.16]} radius={0.075} smoothness={6} position={[0, 0.05, -0.2]}><Shell finish={p.finish} color="#DCDDE2" /></RoundedBox>
        {/* tokens in the pocket */}
        {[-0.42, 0.22].map((x, i) => (
          <group key={x} ref={(el) => void (coins.current[i] = el)} position={[x, 0.42 - i * 0.05, -0.03]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.36, 0.36, 0.09, 64]} /><Shell finish={p.finish} color={i ? '#9EA3AD' : '#FFFFFF'} /></mesh>
            <mesh position={[0, 0, 0.05]}><torusGeometry args={[0.27, 0.018, 12, 64]} /><Shell finish={p.finish} color="#B9BDC6" /></mesh>
            <mesh position={[0, 0, 0.048]}><circleGeometry args={[0.25, 48, Math.PI * 0.55, Math.PI]} /><Shell finish={p.finish} color="#4A4D55" /></mesh>
            <mesh position={[0.11, 0.1, 0.048]}><circleGeometry args={[0.06, 32]} /><Shell finish={p.finish} color="#4A4D55" /></mesh>
          </group>
        ))}
        {/* front body */}
        <RoundedBox args={[1.9, 1.1, 0.34]} radius={0.15} smoothness={8} position={[0, -0.05, 0.16]}><Shell finish={p.finish} /></RoundedBox>
        {/* stitched seam */}
        {Array.from({ length: 13 }, (_, i) => (
          <mesh key={i} position={[-0.78 + i * 0.13, 0.36, 0.332]}><boxGeometry args={[0.07, 0.018, 0.012]} /><meshStandardMaterial color="#8E929C" roughness={0.5} /></mesh>
        ))}
        {/* strap with the glowing clasp */}
        <group ref={strap} position={[0.98, -0.06, 0.3]}>
          <RoundedBox args={[0.78, 0.4, 0.2]} radius={0.095} smoothness={8} position={[-0.3, 0, 0.06]}><Shell finish={p.finish} color="#E6E7EB" /></RoundedBox>
          <mesh position={[-0.46, 0, 0.165]}><torusGeometry args={[0.115, 0.026, 16, 48]} /><Shell finish={p.finish} color="#B9BDC6" /></mesh>
          <mesh position={[-0.46, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.05, 48]} />
            <meshStandardMaterial ref={clasp} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
