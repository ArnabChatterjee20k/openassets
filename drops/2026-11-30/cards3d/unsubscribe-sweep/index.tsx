import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Unsubscribe Sweep',
  description: "Project card for Kempt's Unsubscribe Sweep: a glossy white broom with a glowing binding band that sweeps side to side, lit by beams seeded from the project name.",
  tags: ['card', 'broom', 'unsubscribe', 'cleanup', 'project'],
};

export const schema = beamSchema({ name: 'Unsubscribe Sweep' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  tidy: { name: 'Tidy Now' },
  cleanup: { name: 'Inbox Cleanup' },
  sun: { lightMode: 'custom', light: '#FFC93C' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0F2" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function UnsubscribeSweep(p: P) {
  const light = beamLight(p).color;
  const broom = useRef<THREE.Group>(null);
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const motes = useRef<(THREE.Mesh | null)[]>([]);

  // Flared bristle head: a trapezoid extruded with soft bevels.
  const head = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.3, 0);
    s.lineTo(0.3, 0);
    s.lineTo(0.5, -0.72);
    s.quadraticCurveTo(0, -0.8, -0.5, -0.72);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5, curveSegments: 12 });
    g.translate(0, 0, -0.11);
    return g;
  }, []);

  // Idle: sweeps side to side twice per loop and kicks up glowing motes.
  // Hover sweeps harder; click gives a big flick.
  useLoop((m) => {
    const pop = pressBounce(m.pressAge);
    if (broom.current) broom.current.rotation.z = -0.42 + wave(m.t, 2) * (0.1 + m.hover * 0.06) + pop * 0.4;
    if (band.current) band.current.emissiveIntensity = 1.3 + Math.abs(wave(m.t, 2)) * 0.8 + m.hover * 0.8;
    motes.current.forEach((d, i) => {
      if (!d) return;
      const u = (((m.t / 4) * 2 + i * 0.33) % 1 + 1) % 1;
      d.position.set(0.35 + u * 0.55 + i * 0.08, -0.95 + Math.sin(u * Math.PI) * 0.35, 0.2);
      d.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * u)));
    });
  });

  return (
    <IconMotion seed={88}>
      <group position={[-0.1, -0.12, 0]} rotation={[0.1, -0.3, 0]} scale={1.3}>
        <group ref={broom} rotation={[0, 0, -0.42]} position={[0, 0.2, 0]}>
          {/* handle with a rounded cap */}
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.055, 0.06, 1.3, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <sphereGeometry args={[0.075, 24, 24]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing binding band */}
          <RoundedBox args={[0.7, 0.14, 0.34]} radius={0.06} smoothness={4} position={[0, -0.08, 0]}>
            <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
          </RoundedBox>
          <mesh geometry={head} position={[0, -0.14, 0]}>
            <Shell finish={p.finish} />
          </mesh>
          {/* bristle grooves */}
          {[-0.28, -0.1, 0.1, 0.28].map((x) => (
            <mesh key={x} position={[x * 1.15, -0.52, 0.17]} rotation={[0, 0, -x * 0.5]}>
              <boxGeometry args={[0.025, 0.5, 0.02]} />
              <meshPhysicalMaterial color="#D9D8DE" roughness={0.4} />
            </mesh>
          ))}
        </group>
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => void (motes.current[i] = el)}>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.8} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
