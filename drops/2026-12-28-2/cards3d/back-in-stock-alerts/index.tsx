import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Back-in-Stock Alerts',
  description: 'Project card for restock notifications: a glossy white bell with a glowing clapper and band. Swings on its loop and rings when clicked.',
  tags: ['card', 'bell', 'notifications', 'restock', 'holiday', 'project'],
};

export const schema = beamSchema({ name: 'Back-in-Stock Alerts', light: '#8FC1F5' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'order-by-reminders': { name: 'Order-By Reminders' },
  'early-access': { name: 'Early Access' },
  'ice-blue': { lightMode: 'custom', light: '#6FB4FF' },
  matte: { name: 'Price Drop Pings', finish: 'matte' },
  chrome: { name: 'Doorbell Cam', finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.24} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

/** Bell profile, crown to lip and back up inside, as one lathe so the rim has real thickness. */
function bell() {
  const outer = new THREE.SplineCurve([
    new THREE.Vector2(0.001, 0.78),
    new THREE.Vector2(0.26, 0.74),
    new THREE.Vector2(0.44, 0.56),
    new THREE.Vector2(0.5, 0.26),
    new THREE.Vector2(0.55, -0.08),
    new THREE.Vector2(0.67, -0.36),
    new THREE.Vector2(0.86, -0.56),
    new THREE.Vector2(0.88, -0.64),
    new THREE.Vector2(0.82, -0.68),
    new THREE.Vector2(0.72, -0.6),
    new THREE.Vector2(0.56, -0.34),
    new THREE.Vector2(0.44, 0.0),
    new THREE.Vector2(0.36, 0.46),
    new THREE.Vector2(0.001, 0.62),
  ]);
  return new THREE.LatheGeometry(outer.getPoints(120), 96);
}

export default function BackInStockAlerts(p: P) {
  const light = beamLight(p).color;
  const geo = useMemo(bell, []);
  const swing = useRef<THREE.Group>(null);
  const clapper = useRef<THREE.Group>(null);
  const glow = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.3 }), []);
  glow.color.set(light);
  glow.emissive.set(light);
  glow.emissiveIntensity = 1.2;

  // Idle: the bell swings and the clapper lags behind it. Hover swings wider; a click rings it.
  useLoop((m) => {
    const ring = pressBounce(m.pressAge);
    const amp = 0.13 + m.hover * 0.12;
    if (swing.current) swing.current.rotation.z = -0.2 + wave(m.t, 2) * amp + ring * 0.6;
    if (clapper.current) clapper.current.rotation.z = wave(m.t, 2, -0.16) * amp * 1.7 - ring * 0.9;
    glow.emissiveIntensity = 0.7 + Math.abs(wave(m.t, 2)) * 0.6 + m.hover * 0.5 + Math.abs(ring) * 2;
  });

  return (
    <IconMotion seed={39} float={0.04}>
      <group position={[0, 0.72, 0]} rotation={[-0.32, 0, 0]} scale={1}>
        <group ref={swing} rotation={[0, 0, -0.2]}>
          <group position={[0, -0.92, 0]}>
            <mesh geometry={geo} castShadow>
              <Shell finish={p.finish} />
            </mesh>
            {/* Glowing band just above the flare. */}
            <mesh position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]} material={glow}>
              <torusGeometry args={[0.562, 0.035, 20, 96]} />
            </mesh>
            {/* Hanging loop */}
            <mesh position={[0, 0.9, 0]}>
              <torusGeometry args={[0.13, 0.05, 20, 48]} />
              <Shell finish={p.finish} />
            </mesh>
            <group ref={clapper} position={[0, 0.3, 0]}>
              <mesh position={[0, -1.19, 0]} material={glow}>
                <sphereGeometry args={[0.2, 40, 32]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
