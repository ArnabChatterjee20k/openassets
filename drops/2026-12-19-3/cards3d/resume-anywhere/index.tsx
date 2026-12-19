import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Resume Anywhere',
  description: 'Project card for kiln resume: a small glossy terminal block with a glowing prompt chevron and blinking cursor, for picking up any archived session on any machine.',
  tags: ['card', 'terminal', 'cli', 'resume', 'kiln', 'project'],
};

export const schema = beamSchema({ name: 'Resume Anywhere' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  cli: { name: 'Kiln CLI' },
  handoff: { name: 'Team Handoff' },
  pink: { lightMode: 'custom', light: '#FF2E63' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.25} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ResumeAnywhere(p: P) {
  const light = beamLight(p).color;
  const cursor = useRef<THREE.Mesh>(null);
  const chev = useRef<THREE.MeshStandardMaterial>(null);
  const block = useRef<THREE.Group>(null);

  const chevron = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.2, 0.16);
    s.lineTo(0, 0.32);
    s.lineTo(-0.06, 0.26);
    s.lineTo(0.09, 0.16);
    s.lineTo(-0.06, 0.06);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
    g.center();
    return g;
  }, []);

  // Idle: cursor blinks twice a second, prompt breathes. Hover: brighter.
  // Click: the block hops like a pressed key.
  useLoop((m) => {
    if (cursor.current) cursor.current.visible = cycle(m.t, 4) < 0.55;
    if (chev.current) chev.current.emissiveIntensity = 1.3 + (wave(m.t, 1) * 0.5 + 0.5) * 0.6 + m.hover * 0.8;
    if (block.current) block.current.position.y = Math.max(0, pressBounce(m.pressAge)) * -0.12;
  });

  return (
    <IconMotion seed={83}>
      <group ref={block} rotation={[0.14, -0.32, 0]} position={[0, -0.15, 0]} scale={1.25}>
        {/* body */}
        <RoundedBox args={[1.7, 1.15, 0.5]} radius={0.14} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* dark screen inset */}
        <RoundedBox args={[1.42, 0.78, 0.05]} radius={0.06} smoothness={4} position={[0, -0.1, 0.24]}>
          <meshPhysicalMaterial color="#1A0F0C" roughness={0.15} clearcoat={1} />
        </RoundedBox>
        {/* window dots */}
        {[-0.62, -0.5, -0.38].map((x, i) => (
          <mesh key={i} position={[x, 0.42, 0.252]}>
            <circleGeometry args={[0.04, 24]} />
            <meshStandardMaterial color={i === 0 ? light : '#B9B3AF'} emissive={i === 0 ? light : '#000000'} emissiveIntensity={i === 0 ? 0.8 : 0} />
          </mesh>
        ))}
        {/* prompt chevron + cursor */}
        <mesh geometry={chevron} position={[-0.42, -0.1, 0.29]} scale={1.4}>
          <meshStandardMaterial ref={chev} color={light} emissive={light} emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
        <mesh ref={cursor} position={[-0.04, -0.27, 0.285]}>
          <boxGeometry args={[0.3, 0.07, 0.03]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      </group>
    </IconMotion>
  );
}
