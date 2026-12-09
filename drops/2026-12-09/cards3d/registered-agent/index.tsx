import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Registered Agent',
  description: 'Project card for Stampwell Registered Agent: a glossy white mailbox whose glowing flag pops up when state mail arrives, lit by beams seeded from the project name.',
  tags: ['card', 'registered agent', 'mailbox', 'mail', 'project'],
};

export const schema = beamSchema({ name: 'Registered Agent' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  mailroom: { name: 'Mailroom' },
  compliance: { name: 'Annual Reports' },
  magenta: { lightMode: 'custom', light: '#FF00E5' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function RegisteredAgent(p: P) {
  const light = beamLight(p).color;
  // Mailbox body: a rounded-top profile (box + half-cylinder), extruded along z and bevelled.
  const body = useMemo(() => {
    const w = 0.55, h = 0.45;
    const s = new THREE.Shape();
    s.moveTo(-w, -h);
    s.lineTo(w, -h);
    s.lineTo(w, 0.1);
    s.absarc(0, 0.1, w, 0, Math.PI, false);
    s.lineTo(-w, -h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5, curveSegments: 40 });
    g.translate(0, 0, -0.65);
    return g;
  }, []);
  const flag = useRef<THREE.Group>(null);
  const flagMat = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: mail arrives once per loop and the flag swings up; hover raises it; click snaps it with a wobble.
  useLoop((m) => {
    const up = Math.max(blink(m.t, 0.55, 0.22) * 1.1, m.hover);
    const kick = pressBounce(m.pressAge);
    if (flag.current) flag.current.rotation.z = -Math.min(1, up) * (Math.PI / 2) * 0.95 + kick * 0.5 - (Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 2) * 1.2 : 0);
    if (flagMat.current) flagMat.current.emissiveIntensity = 0.5 + Math.min(1, up) * 0.9;
  });

  return (
    <IconMotion seed={53}>
      <group rotation={[0.2, -0.45, 0]} position={[-0.05, 0.05, 0]} scale={1.0}>
        {/* post */}
        <RoundedBox args={[0.22, 0.9, 0.22]} radius={0.05} smoothness={4} position={[0, -0.9, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <mesh geometry={body} rotation={[0, Math.PI / 2, 0]}>
          <Shell finish={p.finish} />
        </mesh>
        {/* door, inset on the front end */}
        <mesh position={[0.71, -0.05, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.36, 0.025, 12, 48, Math.PI]} />
          <meshStandardMaterial color="#B9BDC6" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.72, 0.18, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.08, 16]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.6} />
        </mesh>
        {/* flag on the side: pivots at its base */}
        <group ref={flag} position={[0.25, -0.05, 0.72]}>
          <RoundedBox args={[0.1, 0.78, 0.05]} radius={0.02} smoothness={3} position={[0, 0.39, 0]}>
            <meshStandardMaterial ref={flagMat} color={light} emissive={light} emissiveIntensity={0.6} roughness={0.3} />
          </RoundedBox>
          <RoundedBox args={[0.36, 0.24, 0.05]} radius={0.03} smoothness={3} position={[-0.16, 0.66, 0]}>
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.8} roughness={0.3} />
          </RoundedBox>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.06, 20]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
