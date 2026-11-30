import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'SMTP Relay',
  description: "Project card for Tonerpost's SMTP relay: a glossy white envelope with a glowing wax seal, lit by beams seeded from the project name.",
  tags: ['card', 'email', 'envelope', 'smtp', 'relay', 'project'],
};

export const schema = beamSchema({ name: 'SMTP Relay' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'scan-to-email': { name: 'Scan to Email' },
  'app-alerts': { name: 'App Alerts' },
  dusk: { lightMode: 'custom', light: '#FF8E5E', background: '#140B15' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SmtpRelay(p: P) {
  const light = beamLight(p).color;
  const seal = useRef<THREE.MeshStandardMaterial>(null);
  const flapRef = useRef<THREE.Group>(null);

  const flap = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.78, 0);
    s.lineTo(0.78, 0);
    s.lineTo(0, -0.62);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 4 });
  }, []);

  // Idle: the seal pulses like a delivery heartbeat; hover lifts the flap; click pops it open.
  useLoop((m) => {
    if (seal.current) seal.current.emissiveIntensity = 0.6 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + m.hover * 0.6;
    if (flapRef.current) flapRef.current.rotation.x = -(wave(m.t, 1) * 0.5 + 0.5) * 0.08 - m.hover * 0.25 - Math.abs(pressBounce(m.pressAge)) * 0.9;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.12, -0.26, 0.1]} position={[0, -0.12, 0]} scale={1.3}>
        {/* Body */}
        <RoundedBox args={[1.66, 1.08, 0.16]} radius={0.07} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* Lower fold lines (two shallow wedges) */}
        {/* Flap, hinged at the top edge */}
        <group ref={flapRef} position={[0, 0.53, 0.08]}>
          <mesh geometry={flap}>
            <Shell finish={p.finish} />
          </mesh>
        </group>
        {/* Glowing wax seal at the flap's point */}
        <mesh position={[0, -0.08, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.06, 40]} />
          <meshStandardMaterial ref={seal} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.08, 0.19]}>
          <torusGeometry args={[0.1, 0.018, 12, 40]} />
          <meshStandardMaterial color="#ffffff" emissive={light} emissiveIntensity={0.6} roughness={0.2} />
        </mesh>
      </group>
    </IconMotion>
  );
}
