import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Triage',
  description: "Project card for Chasen Triage, which reads every incoming ticket and tags it bug, billing or how-to: a glossy white magnifier with a glowing lens ring that scans the card, lit by beams seeded from the name.",
  tags: ['card', 'triage', 'search', 'support', 'project'],
};

export const schema = beamSchema({ name: 'Triage' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ticket-inbox': { name: 'Ticket Inbox' },
  'auto-tagging': { name: 'Auto-tagging' },
  matcha: { lightMode: 'custom', light: '#8FC04A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F2EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Triage(p: P) {
  const light = beamLight(p).color;
  const scan = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const lens = useRef<THREE.MeshPhysicalMaterial>(null);

  // Idle: the magnifier scans left-right like it's reading a queue; the lens ring
  // pings once per sweep when it "finds" something. Hover speeds the glow; click flashes.
  useLoop((m) => {
    if (scan.current) {
      scan.current.position.x = wave(m.t, 1) * 0.16;
      scan.current.rotation.z = -0.62 + wave(m.t, 1, 0.25) * 0.07;
    }
    const ping = Math.max(blink(m.t, 0.25, 0.05), blink(m.t, 0.75, 0.05));
    const press = Math.abs(pressBounce(m.pressAge));
    if (ring.current) ring.current.emissiveIntensity = 1.3 + ping * 1.4 + m.hover * 0.8 + press * 2;
    if (lens.current) lens.current.emissiveIntensity = 0.06 + ping * 0.25 + press * 0.4;
  });

  return (
    <IconMotion seed={23}>
      <group position={[0, -0.1, 0]} rotation={[0.2, -0.3, 0]} scale={1.3}>
        <group ref={scan} rotation={[0, 0, -0.62]}>
          <group position={[0, 0.32, 0]}>
            {/* rim */}
            <mesh>
              <torusGeometry args={[0.52, 0.11, 32, 72]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* glowing inner ring */}
            <mesh position={[0, 0, 0.06]}>
              <torusGeometry args={[0.42, 0.03, 16, 72]} />
              <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
            </mesh>
            {/* lens */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.44, 0.44, 0.05, 64]} />
              <meshPhysicalMaterial ref={lens} color="#3A4048" transmission={0.6} roughness={0.05} thickness={0.3} ior={1.45} clearcoat={1} emissive={light} emissiveIntensity={0.06} />
            </mesh>
          </group>
          {/* collar + handle */}
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.16, 32]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.72, 0]}>
            <capsuleGeometry args={[0.13, 0.6, 12, 32]} />
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
