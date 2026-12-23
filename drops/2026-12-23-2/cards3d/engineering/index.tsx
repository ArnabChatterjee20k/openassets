import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Engineering',
  description: 'Hiring-track card for Pomelo Engineering (9 open roles): a glossy white rocket with a glowing porthole and exhaust, lit by beams seeded from the track name.',
  tags: ['card', 'engineering', 'rocket', 'hiring', 'careers'],
};

export const schema = beamSchema({ name: 'Engineering' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  platform: { name: 'Platform Team' },
  mobile: { name: 'Mobile Guild' },
  citrus: { lightMode: 'custom', light: '#FF7A00' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Engineering(p: P) {
  const light = beamLight(p).color;
  const port = useRef<THREE.MeshStandardMaterial>(null);
  const flame = useRef<THREE.Group>(null);
  const lift = useRef<THREE.Group>(null);

  // Rocket body as a lathe: rounded tail, fat belly, pointed nose.
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const y = -0.8 + t * 1.7;
      const r = 0.36 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.86)), 0.75) * (1 - Math.pow(t, 6) * 0.2);
      pts.push(new THREE.Vector2(Math.max(0.001, r), y));
    }
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const fin = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.25);
    s.quadraticCurveTo(0.28, 0.05, 0.34, -0.3);
    s.lineTo(0.3, -0.4);
    s.lineTo(0, -0.22);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4 });
    g.translate(0, 0, -0.02);
    return g;
  }, []);

  // Idle: exhaust flickers, porthole breathes; hover: bigger burn; click: a little launch hop.
  useLoop((m) => {
    if (flame.current) {
      const f = 1 + wave(m.t, 8) * 0.12 + wave(m.t, 12, 0.3) * 0.08 + m.hover * 0.35;
      flame.current.scale.set(1 + (f - 1) * 0.3, f, 1 + (f - 1) * 0.3);
    }
    if (port.current) port.current.emissiveIntensity = 1.3 + (wave(m.t, 1) * 0.5 + 0.5) * 0.9 + m.hover * 0.8;
    if (lift.current) lift.current.position.y = Math.abs(pressBounce(m.pressAge)) * 0.35;
  });

  return (
    <IconMotion seed={41}>
      <group ref={lift}>
        <group rotation={[0.15, 0, -0.62]} position={[0.1, -0.05, 0]} scale={1.45}>
          <mesh geometry={body}>
            <Shell finish={p.finish} />
          </mesh>
          {/* fins, 3 around */}
          {[0, 1, 2].map((i) => (
            <group key={i} rotation={[0, (i / 3) * Math.PI * 2 + Math.PI / 2, 0]}>
              <mesh geometry={fin} position={[0.28, -0.45, 0]}>
                <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
              </mesh>
            </group>
          ))}
          {/* porthole: metal rim + glowing glass */}
          <group position={[0, 0.2, 0.33]} rotation={[-0.12, 0, 0]}>
            <mesh>
              <torusGeometry args={[0.13, 0.035, 16, 48]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0, -0.01]}>
              <circleGeometry args={[0.12, 40]} />
              <meshStandardMaterial ref={port} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.2} />
            </mesh>
          </group>
          {/* nozzle */}
          <mesh position={[0, -0.84, 0]}>
            <cylinderGeometry args={[0.14, 0.2, 0.12, 40]} />
            <meshStandardMaterial color="#B9BDC6" metalness={1} roughness={0.3} />
          </mesh>
          {/* exhaust */}
          <group ref={flame} position={[0, -0.9, 0]}>
            {/* a rounded flame: sphere cap + cone tail */}
            <mesh position={[0, -0.02, 0]}>
              <sphereGeometry args={[0.15, 32, 16]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.6} />
            </mesh>
            <mesh position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.15, 0.36, 32]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.6} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
