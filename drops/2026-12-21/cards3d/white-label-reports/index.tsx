import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'White-label Reports',
  description: 'Project card for Rankfront White-label Reports: a glossy white report sheet whose bar chart glows and grows in the card light. Light is seeded from the project name.',
  tags: ['card', 'reports', 'agency', 'chart', 'project'],
};

export const schema = beamSchema({ name: 'White-label Reports' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'monthly-pdf': { name: 'Monthly PDF' },
  'client-portal': { name: 'Client Portal' },
  teal: { lightMode: 'custom', light: '#3FA7A0' },
  matte: { finish: 'matte', beams: 0.6 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const BARS = [0.32, 0.5, 0.42, 0.72];

export default function WhiteLabelReports(p: P) {
  const light = beamLight(p).color;
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  const sheet = useRef<THREE.Group>(null);

  // Idle: bars breathe up in a stagger like a live chart. Hover lifts them all; click re-draws them from zero.
  useLoop((m) => {
    const age = m.pressAge;
    const redraw = Number.isFinite(age) && age < 0.9 ? Math.min(1, age / 0.6) : 1;
    bars.current.forEach((b, i) => {
      if (!b) return;
      const h = BARS[i] * (1 + wave(m.t, 1, -i * 0.12) * 0.12 + m.hover * 0.15) * redraw;
      b.scale.y = Math.max(0.02, h);
      b.position.y = -0.42 + h / 2;
      (b.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.1 + m.hover * 0.8 + (1 - redraw) * 1.5;
    });
    if (sheet.current) sheet.current.rotation.z = -0.08 + pressBounce(age) * 0.08;
  });

  return (
    <IconMotion seed={88}>
      <group position={[0, -0.1, 0]} rotation={[0.1, -0.42, 0]} scale={1.45}>
        {/* back sheet, offset like a stack */}
        <RoundedBox args={[1.05, 1.4, 0.05]} radius={0.04} smoothness={4} position={[0.16, 0.08, -0.16]} rotation={[0, 0, 0.07]}>
          <Shell finish={p.finish} color="#E4E6EA" />
        </RoundedBox>
        <group ref={sheet} rotation={[0, 0, -0.08]}>
          <RoundedBox args={[1.05, 1.4, 0.07]} radius={0.04} smoothness={4}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* header: logo dot + title rule */}
          <mesh position={[-0.33, 0.52, 0.04]}>
            <circleGeometry args={[0.07, 32]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1} />
          </mesh>
          <mesh position={[0.05, 0.52, 0.04]}>
            <planeGeometry args={[0.5, 0.05]} />
            <meshStandardMaterial color="#9EA3AD" />
          </mesh>
          <mesh position={[-0.02, 0.4, 0.04]}>
            <planeGeometry args={[0.64, 0.035]} />
            <meshStandardMaterial color="#C3C7CE" />
          </mesh>
          {/* bar chart */}
          {BARS.map((h, i) => (
            <mesh key={i} ref={(el) => void (bars.current[i] = el)} position={[-0.3 + i * 0.2, -0.42 + h / 2, 0.06]} scale={[1, h, 1]}>
              <boxGeometry args={[0.13, 1, 0.05]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.1} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, -0.44, 0.04]}>
            <planeGeometry args={[0.8, 0.02]} />
            <meshStandardMaterial color="#9EA3AD" />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
