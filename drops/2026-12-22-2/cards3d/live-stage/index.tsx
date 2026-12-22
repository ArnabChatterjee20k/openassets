import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Live Stage',
  description: 'Project card for Sala Live Stage: a glossy white studio microphone on a desk stand with a glowing on-air band, lit by beams seeded from the project name.',
  tags: ['card', 'microphone', 'live', 'webinar', 'project'],
};

export const schema = beamSchema({ name: 'Live Stage' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  greenroom: { name: 'Green Room' },
  keynote: { name: 'Keynote' },
  lilac: { lightMode: 'custom', light: '#8F7CFF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function LiveStage(p: P) {
  const light = beamLight(p).color;
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const head = useRef<THREE.Group>(null);

  // Grille: a lathe profile gives a capsule head with a slight waist.
  const capsule = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI / 2 + (i / 24) * Math.PI;
      const y = Math.sin(a) * 0.42 + (a > 0 ? 0.18 : -0.18);
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * 0.32), y));
    }
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  useLoop((m) => {
    // On-air band: steady glow with a double "tally" blink, brighter on hover; click flashes it.
    const tally = Math.max(blink(m.t, 0.3, 0.04), blink(m.t, 0.4, 0.04));
    if (band.current) band.current.emissiveIntensity = 1.3 + tally * 1.6 + m.hover * 1 + Math.abs(pressBounce(m.pressAge)) * 3;
    // The head nods gently on its swivel, like someone leaning in to talk.
    if (head.current) head.current.rotation.z = 0.22 + wave(m.t, 1) * 0.05 + pressBounce(m.pressAge) * 0.2;
  });

  return (
    <IconMotion seed={23}>
      <group position={[0, 0.02, 0]} rotation={[0.1, -0.4, 0]} scale={1.2}>
        {/* weighted round base */}
        <mesh position={[0, -0.82, 0]}>
          <cylinderGeometry args={[0.46, 0.52, 0.12, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* stem */}
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.66, 16]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        {/* swivel + mic */}
        <group ref={head} position={[0, -0.1, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38, 0.04, 12, 48, Math.PI]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          <mesh geometry={capsule} position={[0, 0.22, 0]}>
            <Shell finish={p.finish} />
          </mesh>
          {/* grille rings */}
          {[-0.05, 0.12, 0.29, 0.46].map((y, i) => (
            <mesh key={i} position={[0, 0.22 + y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.322, 0.008, 8, 48]} />
              <meshStandardMaterial color="#B9BCC6" roughness={0.4} />
            </mesh>
          ))}
          {/* the glowing on-air band */}
          <mesh position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.335, 0.07, 16, 64]} />
            <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
