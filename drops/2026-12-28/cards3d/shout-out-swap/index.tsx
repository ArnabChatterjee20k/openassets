import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Shout-out Swap',
  description: 'Project card for newsletter cross-promotion: a glossy megaphone with a glowing mouth and rings of sound, lit by beams seeded from the project name.',
  tags: ['card', 'megaphone', 'cross-promotion', 'referral', 'announcement', 'newsletter'],
};

export const schema = beamSchema({ name: 'Shout-out Swap' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'reader-referrals': { name: 'Reader Referrals' },
  'launch-list': { name: 'Launch List' },
  scarlet: { lightMode: 'custom', light: '#FF6A45' },
  chrome: { finish: 'chrome', name: 'Partner Picks' },
  matte: { finish: 'matte', name: 'Sponsor Desk', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6EAF0" metalness={0.72} roughness={0.36} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

export default function ShoutOutSwap(p: P) {
  const light = beamLight(p).color;
  const horn = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);

  // Horn profile, spun round the y axis: narrow throat flaring to a rolled lip.
  const cone = useMemo(() => {
    const outer = [[0.2, 0], [0.22, 0.2], [0.28, 0.44], [0.4, 0.68], [0.58, 0.86], [0.66, 0.91], [0.68, 0.95], [0.65, 0.98], [0.6, 0.95]];
    const inner = [[0.5, 0.84], [0.33, 0.66], [0.2, 0.42], [0.1, 0.3], [0.001, 0.28]];
    return new THREE.LatheGeometry(new THREE.SplineCurve([...outer, ...inner].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(90), 72);
  }, []);

  // Idle: rings of sound leave the mouth, twice a loop. Hover brightens; a click honks.
  useLoop((m) => {
    if (horn.current) {
      const k = pressBounce(m.pressAge);
      horn.current.scale.setScalar(1 + wave(m.t, 2) * 0.018 + k * 0.12);
      horn.current.rotation.z = wave(m.t, 2) * 0.035 - k * 0.2;
    }
    if (glow.current) glow.current.emissiveIntensity = 1.5 + wave(m.t, 2) * 0.6 + m.hover;
    rings.current.forEach((r, i) => {
      if (!r) return;
      const u = cycle(m.t, 2, i / 2 + 0.3);
      r.position.x = 0.98 + u * 0.72;
      r.scale.setScalar(0.62 + u * 0.5);
      (r.material as THREE.MeshBasicMaterial).opacity = Math.sin(Math.PI * Math.min(1, u * 1.05 + 0.05)) * 0.95;
    });
  });

  return (
    <IconMotion seed={58} float={0.05}>
      <group rotation={[0.08, -0.36, 0.24]} position={[-0.34, -0.04, 0]} scale={1.16}>
        <group ref={horn}>
          <mesh geometry={cone} rotation={[0, 0, -Math.PI / 2]} position={[-0.3, 0, 0]} scale={[0.94, 1.2, 0.94]}>
            <Shell finish={p.finish} />
          </mesh>
          {/* Glowing mouth: a ring just inside the lip and the driver at the throat. */}
          <mesh position={[0.72, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.49, 0.042, 20, 80]} />
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
          </mesh>
          <mesh position={[0.34, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <sphereGeometry args={[0.13, 32, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* Motor housing and grip. */}
          <mesh position={[-0.46, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.25, 0.3, 12, 40]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[-0.27, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.245, 0.03, 16, 64]} />
            <meshStandardMaterial color="#5B5E66" roughness={0.45} />
          </mesh>
          <RoundedBox args={[0.2, 0.56, 0.2]} radius={0.085} smoothness={6} position={[-0.44, -0.44, 0]} rotation={[0, 0, -0.16]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <RoundedBox args={[0.07, 0.17, 0.1]} radius={0.03} smoothness={4} position={[-0.31, -0.36, 0]} rotation={[0, 0, -0.16]}>
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.7} />
          </RoundedBox>
        </group>
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[1.2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.6, 0.02, 12, 80]} />
            <meshBasicMaterial color={light} transparent opacity={0.6} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
