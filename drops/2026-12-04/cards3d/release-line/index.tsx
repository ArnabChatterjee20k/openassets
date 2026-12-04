import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Release Line',
  description: 'Project card for Millrun Release Line: a glossy white rocket with a glowing porthole and flickering exhaust, ready to ship, lit by beams seeded from the project name.',
  tags: ['card', 'deploy', 'rocket', 'release', 'project'],
};

export const schema = beamSchema({ name: 'Release Line' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'preview-deploys': { name: 'Preview Deploys' },
  rollbacks: { name: 'Rollbacks' },
  grapefruit: { lightMode: 'custom', light: '#FF3D7F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ReleaseLine(p: P) {
  const light = beamLight(p).color;
  // Body: an ogive nose flowing into a slightly tapered tail.
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24; // 0 = tail, 1 = nose tip
      const y = -0.7 + t * 1.6;
      const r = t < 0.55 ? 0.28 + Math.sin((t / 0.55) * Math.PI * 0.5) * 0.06 : 0.34 * Math.sqrt(Math.max(0, 1 - ((t - 0.55) / 0.45) ** 2));
      pts.push(new THREE.Vector2(Math.max(0.001, r), y));
    }
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  const fin = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.3);
    s.quadraticCurveTo(0.3, 0.1, 0.32, -0.28);
    s.lineTo(0.06, -0.12);
    s.lineTo(0, -0.12);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4 });
    g.translate(0, 0, -0.025);
    return g;
  }, []);
  const port = useRef<THREE.MeshStandardMaterial>(null);
  const flame = useRef<THREE.Mesh>(null);
  const flameMat = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the exhaust flickers and the porthole blinks; hover throttles up; click = a short lift-off kick.
  useLoop((m) => {
    const kick = Math.max(0, pressBounce(m.pressAge));
    if (flame.current) {
      const f = 0.75 + (wave(m.t, 8) * 0.5 + 0.5) * 0.25 + m.hover * 0.45 + kick * 0.8;
      flame.current.scale.set(1, f, 1);
      flame.current.position.y = -0.8 - 0.3 * f;
    }
    if (flameMat.current) flameMat.current.emissiveIntensity = 1.6 + m.hover * 1.2;
    if (port.current) port.current.emissiveIntensity = 1.4 + blink(m.t, 0.4, 0.05) * 2 + m.hover * 0.6;
  });

  return (
    <IconMotion seed={91} float={0.08}>
      <group rotation={[0.1, 0.3, -0.55]} position={[0.1, 0, 0]} scale={1.15}>
        <mesh geometry={body}>
          <Shell finish={p.finish} />
        </mesh>
        {/* porthole: dark rim + glowing glass */}
        <mesh position={[0, 0.12, 0.345]}>
          <torusGeometry args={[0.12, 0.032, 16, 40]} />
          <meshStandardMaterial color="#2A2C33" roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.12, 0.35]}>
          <circleGeometry args={[0.115, 40]} />
          <meshStandardMaterial ref={port} color={light} emissive={light} emissiveIntensity={1.6} />
        </mesh>
        {/* a band under the nose */}
        <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.322, 0.018, 12, 64]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
        </mesh>
        {/* three fins */}
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i / 3) * Math.PI * 2 + Math.PI / 2, 0]}>
            <mesh geometry={fin} position={[0.26, -0.5, 0]}>
              <Shell finish={p.finish} />
            </mesh>
          </group>
        ))}
        {/* nozzle */}
        <mesh position={[0, -0.75, 0]}>
          <cylinderGeometry args={[0.17, 0.22, 0.12, 40]} />
          <meshStandardMaterial color="#2A2C33" roughness={0.35} metalness={0.5} />
        </mesh>
        {/* exhaust flame */}
        <mesh ref={flame} position={[0, -1, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.17, 0.6, 32]} />
          <meshStandardMaterial ref={flameMat} color={light} emissive={light} emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
      </group>
    </IconMotion>
  );
}
