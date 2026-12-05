import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Password Vault',
  description: 'Project card for Deadbolt Passwords: a glossy white padlock with a glowing keyhole and seam, lit by beams seeded from the project name. The shackle pops on click.',
  tags: ['card', 'password', 'padlock', 'security', 'project'],
};

export const schema = beamSchema({ name: 'Password Vault' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  passkeys: { name: 'Passkeys' },
  'family-vault': { name: 'Family Vault' },
  acid: { lightMode: 'custom', light: '#C6FF00', background: '#0B0B0B' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function PasswordVault(p: P) {
  const light = beamLight(p).color;
  const glow = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const shackle = useRef<THREE.Group>(null);

  // A U-shaped shackle (two legs + a half circle) as one seamless tube.
  const tube = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector3(-0.36, -0.1 + (0.38 * i) / 8, 0));
    for (let i = 1; i <= 24; i++) {
      const a = Math.PI - (Math.PI * i) / 24;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.36, 0.28 + Math.sin(a) * 0.36, 0));
    }
    for (let i = 1; i <= 8; i++) pts.push(new THREE.Vector3(0.36, 0.28 - (0.38 * i) / 8, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.085, 20, false);
  }, []);

  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    // Keyhole breathes, blinks once per loop (a "verified" ping); hover brightens.
    const g = 1.3 + (wave(m.t, 1) * 0.5 + 0.5) * 0.7 + blink(m.t, 0.75, 0.04) * 2 + m.hover * 1 + Math.abs(press) * 4;
    glow.current.forEach((mat) => {
      if (mat) mat.emissiveIntensity = g;
    });
    // Shackle lifts a touch on hover and pops open on click.
    if (shackle.current) shackle.current.position.y = 0.42 + m.hover * 0.08 + Math.max(0, press) * 0.25 + (wave(m.t, 2) * 0.5 + 0.5) * 0.015;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.18, -0.42, 0.06]} position={[0, -0.42, 0]} scale={1.4}>
        <group ref={shackle} position={[0, 0.42, 0]}>
          <mesh geometry={tube}>
            <meshStandardMaterial color="#CDD1D8" metalness={1} roughness={0.22} />
          </mesh>
        </group>
        {/* body */}
        <RoundedBox args={[1.12, 0.92, 0.46]} radius={0.16} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* glowing seam around the face */}
        <mesh position={[0, 0.25, 0.235]}>
          <boxGeometry args={[0.86, 0.035, 0.01]} />
          <meshStandardMaterial ref={(el) => void (glow.current[0] = el)} color={light} emissive={light} emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
        {/* keyhole */}
        <mesh position={[0, -0.02, 0.236]}>
          <circleGeometry args={[0.11, 32]} />
          <meshStandardMaterial ref={(el) => void (glow.current[1] = el)} color={light} emissive={light} emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.14, 0.236]}>
          <planeGeometry args={[0.09, 0.24]} />
          <meshStandardMaterial ref={(el) => void (glow.current[2] = el)} color={light} emissive={light} emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      </group>
    </IconMotion>
  );
}
