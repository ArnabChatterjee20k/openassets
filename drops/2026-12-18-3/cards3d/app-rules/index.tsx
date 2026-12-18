import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'App Rules',
  description: 'Project card for Waymark App Rules (one proxy per Mac app): a glossy white toggle switch whose knob glows in the card light.',
  tags: ['card', 'toggle', 'rules', 'settings', 'project'],
};

export const schema = beamSchema({ name: 'App Rules' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'per-app-proxy': { name: 'Per-App Proxy' },
  'split-tunnel': { name: 'Split Routing' },
  moss: { lightMode: 'custom', light: '#B5E550' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const TRACK_W = 1.5;
const TRAVEL = 0.38;

export default function AppRules(p: P) {
  const light = beamLight(p).color;
  const knob = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const groove = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the knob sits ON (right) and its glow breathes; once a loop it
  // nudges toward OFF and snaps back. Hover brightens; click flicks it fully.
  useLoop((m) => {
    const nudge = Math.max(0, wave(m.t, 1, 0.25)) ** 6 * 0.35; // brief tug, ends at rest
    const flick = m.pressAge < 0.7 ? Math.sin(ease.out(m.pressAge / 0.7) * Math.PI) : 0;
    const x = TRAVEL * (1 - 2 * Math.min(1, nudge + flick));
    if (knob.current) {
      knob.current.position.x = x;
      knob.current.rotation.z = -pressBounce(m.pressAge) * 0.3;
    }
    const on = (x + TRAVEL) / (2 * TRAVEL);
    if (glow.current) glow.current.emissiveIntensity = (0.6 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + m.hover * 0.8) * (0.25 + on * 0.75);
    if (groove.current) groove.current.emissiveIntensity = on * (0.5 + m.hover * 0.5);
  });

  return (
    <IconMotion seed={11}>
      <group rotation={[0.3, -0.22, 0.04]} position={[0, -0.1, 0]} scale={1.55}>
        {/* the switch body: a fat pill */}
        <RoundedBox args={[TRACK_W, 0.72, 0.42]} radius={0.2} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* lit groove the knob rides in */}
        <RoundedBox args={[TRACK_W - 0.24, 0.42, 0.06]} radius={0.03} smoothness={4} position={[0, 0, 0.2]}>
          <meshStandardMaterial ref={groove} color="#2A2E35" emissive={light} emissiveIntensity={0.5} roughness={0.4} />
        </RoundedBox>
        {/* the knob: white puck with a glowing cap */}
        <group ref={knob} position={[TRAVEL, 0, 0.25]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.08, 48]} />
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
          </mesh>
          <mesh position={[0, 0, 0.042]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.012, 48]} />
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.2} roughness={0.3} />
          </mesh>
        </group>
        {/* "off" marker dot at the far end of the groove */}
        <mesh position={[-TRAVEL, 0, 0.235]}>
          <torusGeometry args={[0.09, 0.018, 12, 32]} />
          <meshStandardMaterial color="#8A9099" roughness={0.4} />
        </mesh>
      </group>
    </IconMotion>
  );
}
