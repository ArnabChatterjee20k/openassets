import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Session Search',
  description: 'Project card for Kiln Session Search: a glossy white magnifier with a glowing lens that sweeps as if scanning a year of transcripts.',
  tags: ['card', 'search', 'magnifier', 'kiln', 'project'],
};

export const schema = beamSchema({ name: 'Session Search' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  grep: { name: 'kiln grep' },
  recall: { name: 'Recall API' },
  amber: { lightMode: 'custom', light: '#FFB000' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.25} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SessionSearch(p: P) {
  const light = beamLight(p).color;
  const glass = useRef<THREE.Group>(null);
  const lens = useRef<THREE.MeshStandardMaterial>(null);
  const scan = useRef<THREE.Mesh>(null);

  // Idle: the magnifier sweeps in a small figure-8; a scan line passes over the lens.
  // Hover brightens the lens; click gives it a wobble.
  useLoop((m) => {
    if (glass.current) {
      glass.current.position.x = wave(m.t, 1) * 0.12;
      glass.current.position.y = wave(m.t, 2) * 0.05;
      glass.current.rotation.z = 0.7 + pressBounce(m.pressAge) * 0.5;
    }
    if (lens.current) lens.current.emissiveIntensity = 0.9 + (wave(m.t, 2) * 0.5 + 0.5) * 0.5 + m.hover * 0.9;
    if (scan.current) scan.current.position.y = wave(m.t, 1, 0.25) * 0.26;
  });

  return (
    <IconMotion seed={57}>
      <group ref={glass} position={[0, -0.05, 0]}>
        <group rotation={[0.15, -0.3, 0.7]} scale={1.3} position={[-0.15, 0.25, 0]}>
          {/* rim */}
          <mesh>
            <torusGeometry args={[0.52, 0.12, 32, 96]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing lens */}
          <mesh>
            <circleGeometry args={[0.46, 64]} />
            <meshStandardMaterial ref={lens} color={light} emissive={light} emissiveIntensity={1.1} transparent opacity={0.85} toneMapped={false} />
          </mesh>
          {/* scan line */}
          <mesh ref={scan} position={[0, 0, 0.01]}>
            <planeGeometry args={[0.8, 0.035]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.7} />
          </mesh>
          {/* collar + handle */}
          <mesh position={[0, -0.74, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.18, 32]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          <mesh position={[0, -1.12, 0]}>
            <capsuleGeometry args={[0.12, 0.58, 12, 32]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
