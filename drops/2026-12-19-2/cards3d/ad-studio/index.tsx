import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Ad Studio',
  description: 'Project card for Hunch Ad Studio, where AI drafts your creatives: a glossy white megaphone whose bell glows in the light seeded from the project name.',
  tags: ['card', 'megaphone', 'campaign', 'creative', 'project'],
};

export const schema = beamSchema({ name: 'Ad Studio' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  campaigns: { name: 'Campaigns' },
  'launch-week': { name: 'Launch Week' },
  sorbet: { lightMode: 'custom', light: '#FF4F6D' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F1" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function AdStudio(p: P) {
  const light = beamLight(p).color;
  // Cone profile, lathed around y then turned to point right.
  const cone = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.75),
      new THREE.Vector2(0.17, -0.75),
      new THREE.Vector2(0.2, -0.6),
      new THREE.Vector2(0.24, -0.4),
      new THREE.Vector2(0.62, 0.55),
      new THREE.Vector2(0.66, 0.62),
      new THREE.Vector2(0.6, 0.64),
      new THREE.Vector2(0.55, 0.6),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const waves = useRef<(THREE.Mesh | null)[]>([]);
  const body = useRef<THREE.Group>(null);

  // Idle: sound rings pulse out of the bell; hover makes it louder; click kicks it back.
  useLoop((m) => {
    if (ring.current) ring.current.emissiveIntensity = 1.4 + (wave(m.t, 2) * 0.5 + 0.5) * 0.8 + m.hover * 1;
    waves.current.forEach((w, i) => {
      if (!w) return;
      const u = ((m.t / 4) * 2 + i * 0.5) % 1;
      w.position.x = 0.75 + u * 0.55;
      w.scale.setScalar(0.7 + u * 0.7);
      (w.material as THREE.MeshStandardMaterial).opacity = Math.sin(Math.PI * u) * (0.55 + m.hover * 0.4);
    });
    if (body.current) body.current.position.x = -pressBounce(m.pressAge) * 0.12;
  });

  return (
    <IconMotion seed={41}>
      <group rotation={[0.08, 0.45, 0.16]} position={[-0.2, -0.05, 0]} scale={1.3}>
        <group ref={body}>
          <mesh geometry={cone} rotation={[0, 0, -Math.PI / 2]}>
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing bell mouth */}
          <mesh position={[0.61, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.6, 0.045, 20, 64]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
          {/* handle */}
          <mesh position={[-0.28, -0.32, 0]} rotation={[0, 0, 0.12]}>
            <capsuleGeometry args={[0.09, 0.32, 8, 20]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* trigger band */}
          <mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.27, 0.27, 0.12, 40]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
        </group>
        {/* sound rings */}
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (waves.current[i] = el)} position={[0.9, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.55, 0.018, 12, 64]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.6} transparent opacity={0.5} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
