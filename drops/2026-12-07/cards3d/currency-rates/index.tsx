import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Currency Rates',
  description: 'Project card for Sumline\'s live currency engine (160 rates, refreshed every minute): a glossy white coin with a glowing dollar and rim, lit by beams seeded from the project name.',
  tags: ['card', 'currency', 'coin', 'money', 'project'],
};

export const schema = beamSchema({ name: 'Currency Rates' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'fx-api': { name: 'FX API' },
  'travel-mode': { name: 'Travel Mode' },
  uv: { lightMode: 'custom', light: '#B026FF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEF4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** A dollar sign from two torus arcs and a bar, sitting on the coin face. */
function Dollar({ mat }: { mat: THREE.Material }) {
  const r = 0.13;
  const t = 0.035;
  return (
    <group>
      {/* upper bowl opens to the right, lower bowl opens to the left */}
      <mesh position={[0, r, 0]} rotation={[0, 0, Math.PI * 0.2]} material={mat}>
        <torusGeometry args={[r, t, 16, 48, Math.PI * 1.35]} />
      </mesh>
      <mesh position={[0, -r, 0]} rotation={[0, 0, Math.PI * 1.2]} material={mat}>
        <torusGeometry args={[r, t, 16, 48, Math.PI * 1.35]} />
      </mesh>
      <mesh material={mat}>
        <boxGeometry args={[0.045, 0.72, 0.05]} />
      </mesh>
    </group>
  );
}

export default function CurrencyRates(p: P) {
  const light = beamLight(p).color;
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: light, emissive: light, emissiveIntensity: 1.4, toneMapped: false }), [light]);
  const glow = useRef(mat);
  glow.current = mat;
  const coin = useRef<THREE.Group>(null);
  const back = useRef<THREE.Group>(null);

  // Idle: the coin rocks like it's about to flip and the glow ticks once per
  // loop (a rate refresh). Hover brightens; a click flips the coin.
  useLoop((m) => {
    if (glow.current) glow.current.emissiveIntensity = 1.4 + blink(m.t, 0.5, 0.06) * 1.6 + m.hover * 0.9;
    if (coin.current) coin.current.rotation.y = -0.35 + wave(m.t, 1) * 0.22 + pressBounce(m.pressAge) * 2.4;
    if (back.current) back.current.rotation.z = 0.5 + wave(m.t, 1, 0.3) * 0.08;
  });

  return (
    <IconMotion seed={23} float={0.05}>
      <group position={[-0.1, -0.12, 0]} scale={1.22}>
        {/* a second coin leaning behind, for depth */}
        <group ref={back} position={[0.62, -0.28, -0.5]} rotation={[0, -0.6, 0.5]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.46, 0.46, 0.12, 64]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        <group ref={coin} rotation={[0.08, -0.35, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.72, 0.72, 0.16, 96]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* raised rim on both faces */}
          {[0.08, -0.08].map((z) => (
            <mesh key={z} position={[0, 0, z]}>
              <torusGeometry args={[0.64, 0.035, 16, 96]} />
              <Shell finish={p.finish} />
            </mesh>
          ))}
          {/* glowing inner ring + dollar */}
          <mesh position={[0, 0, 0.085]} material={mat}>
            <torusGeometry args={[0.54, 0.022, 16, 96]} />
          </mesh>
          <group position={[0, 0, 0.1]}>
            <Dollar mat={mat} />
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
