import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Terminal',
  description: 'Project card for Torque\'s GPU terminal: a glossy white console with a glowing prompt and blinking cursor, lit by beams seeded from the project name.',
  tags: ['card', 'terminal', 'shell', 'console', 'project'],
};

export const schema = beamSchema({ name: 'Terminal' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'remote-ssh': { name: 'Remote SSH' },
  tasks: { name: 'Task Runner' },
  cyan: { lightMode: 'custom', light: '#00F0FF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Terminal(p: P) {
  const light = beamLight(p).color;
  const prompt = useRef<THREE.MeshStandardMaterial>(null);
  const caret = useRef<THREE.Mesh>(null);
  const body = useRef<THREE.Group>(null);

  // Extruded ">" chevron for the prompt.
  const chevron = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.2, 0.15);
    s.lineTo(0, 0.3);
    s.lineTo(0, 0.22);
    s.lineTo(0.1, 0.15);
    s.lineTo(0, 0.08);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
    g.center();
    return g;
  }, []);

  // Idle: the caret blinks on the beat and the prompt glows; hover keeps it lit; click "runs" it with a flash and hop.
  useLoop((m) => {
    const b = pressBounce(m.pressAge);
    const on = cycle(m.t, 4) < 0.55 || m.hover > 0.5 ? 1 : 0;
    if (caret.current) caret.current.visible = on === 1;
    if (prompt.current) prompt.current.emissiveIntensity = 1.2 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + m.hover * 0.8 + Math.abs(b) * 3;
    if (body.current) body.current.position.y = Math.abs(b) * 0.18;
  });

  return (
    <IconMotion seed={88}>
      <group position={[0, -0.15, 0]} rotation={[0.18, -0.5, 0]} scale={1.75}>
        <group ref={body}>
          <RoundedBox args={[1.5, 1.0, 0.42]} radius={0.12} smoothness={5}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* screen bezel: inset, slightly darker neutral */}
          <RoundedBox args={[1.24, 0.74, 0.04]} radius={0.06} smoothness={4} position={[0, 0.02, 0.2]}>
            <meshPhysicalMaterial color="#2A2A2E" roughness={0.25} clearcoat={1} />
          </RoundedBox>
          {/* the one glowing accent: prompt + caret */}
          <mesh geometry={chevron} position={[-0.36, 0.06, 0.24]} scale={1.45}>
            <meshStandardMaterial ref={prompt} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
          </mesh>
          <mesh ref={caret} position={[0.0, -0.1, 0.24]}>
            <boxGeometry args={[0.28, 0.08, 0.03]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
          {/* feet */}
          {[-0.5, 0.5].map((x) => (
            <RoundedBox key={x} args={[0.24, 0.08, 0.3]} radius={0.03} smoothness={3} position={[x, -0.53, 0]}>
              <Shell finish={p.finish} />
            </RoundedBox>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
