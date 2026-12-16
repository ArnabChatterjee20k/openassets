import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Voice Booth',
  description: "Project card for Inkfish's Voice Booth, which casts AI voices in 40 languages: glossy white studio headphones whose ear-cup rings pulse to the beat.",
  tags: ['card', 'voice', 'audio', 'headphones', 'project'],
};

export const schema = beamSchema({ name: 'Voice Booth', light: '#2EF2C4' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'lip-sync': { name: 'Lip-Sync' },
  'score-and-sfx': { name: 'Score & SFX' },
  coral: { lightMode: 'custom', light: '#FF7A59' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

function Cup({ side, finish, light, ringRef }: { side: 1 | -1; finish: P['finish']; light: string; ringRef: (el: THREE.Mesh | null) => void }) {
  return (
    <group position={[side * 0.78, -0.42, 0]} rotation={[0, 0, (side * Math.PI) / 2]}>
      {/* yoke */}
      <mesh position={[0, 0.02, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.42, 0.04, 12, 40, Math.PI]} />
        <meshStandardMaterial color="#C9D0D8" metalness={1} roughness={0.28} />
      </mesh>
      {/* cup shell + cushion */}
      <mesh position={[0, side * 0 + 0.0, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.38, 0.4, 0.26, 48]} />
        <Shell finish={finish} />
      </mesh>
      <mesh position={[0, -0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.09, 20, 48]} />
        <meshPhysicalMaterial color="#3A4148" roughness={0.85} sheen={0.6} sheenColor="#8899aa" />
      </mesh>
      {/* glowing ring on the outer face (the accent) */}
      <mesh ref={ringRef} position={[0, 0.135, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.035, 16, 48]} />
        <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

export default function VoiceBooth(p: P) {
  const light = beamLight(p).color;
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const band = useRef<THREE.Group>(null);

  // Idle: the rings pulse like a level meter (4 beats a loop), the band flexes.
  // Hover: louder. Click: a bass-drop bounce on both rings.
  useLoop((m) => {
    const k = Math.abs(pressBounce(m.pressAge));
    rings.current.forEach((r, i) => {
      if (!r) return;
      const beat = Math.pow(wave(m.t, 4, i * 0.12) * 0.5 + 0.5, 3);
      const s = 1 + beat * (0.12 + m.hover * 0.1) + k * 0.4;
      r.scale.set(s, s, 1);
      (r.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 + beat * 1.6 + m.hover + k * 3;
    });
    if (band.current) band.current.scale.x = 1 + wave(m.t, 2) * 0.015 + k * 0.06;
  });

  return (
    <IconMotion seed={47} float={0.05}>
      <group position={[0, 0.12, 0]} rotation={[0.12, -0.22, 0.05]} scale={1.3}>
        {/* headband: a rounded arch with a soft pad */}
        <group ref={band}>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.8, 0.075, 20, 64, Math.PI]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.0, 0]} rotation={[0, 0, Math.PI * 0.25]}>
            <torusGeometry args={[0.73, 0.06, 16, 48, Math.PI * 0.5]} />
            <meshPhysicalMaterial color="#3A4148" roughness={0.85} />
          </mesh>
        </group>
        <Cup side={-1} finish={p.finish} light={light} ringRef={(el) => void (rings.current[0] = el)} />
        <Cup side={1} finish={p.finish} light={light} ringRef={(el) => void (rings.current[1] = el)} />
      </group>
    </IconMotion>
  );
}
