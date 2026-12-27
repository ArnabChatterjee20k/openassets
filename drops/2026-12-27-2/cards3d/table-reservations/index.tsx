import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Table Reservations',
  description: 'Project card for Big Spoon\'s booking page: a glossy counter bell with a glowing button that rings itself, lit by beams seeded from the project name.',
  tags: ['card', 'restaurant', 'reservations', 'service bell', 'booking'],
};

export const schema = beamSchema({ name: 'Table Reservations', light: '#FF6BAE' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'private-dining': { name: 'Private Dining' },
  'waitlist': { name: 'Waitlist' },
  'big-spoon-pink': { lightMode: 'custom', light: '#FF6BAE' },
  chrome: { finish: 'chrome' },
  matte: { name: 'Walk-ins', finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshPhysicalMaterial color="#DCE0E8" metalness={0.72} roughness={0.2} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.5} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F2EFF4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F6F3F8" roughness={0.16} clearcoat={1} clearcoatRoughness={0.07} side={THREE.DoubleSide} />;
}

const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96);

export default function TableReservations(p: P) {
  const light = beamLight(p).color;
  const bell = useRef<THREE.Group>(null);
  const button = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.MeshStandardMaterial>(null);

  // A bell flares at the lip; the base is a stepped foot.
  const dome = useMemo(() => {
    const pts: [number, number][] = [[1.0, 0], [1.02, 0.03], [0.98, 0.09]];
    for (let i = 1; i <= 28; i++) {
      const a = (i / 28) * (Math.PI / 2);
      pts.push([Math.cos(a) * 0.95 + 1e-4, 0.09 + Math.sin(a) * 0.68]);
    }
    return lathe(pts);
  }, []);
  const foot = useMemo(() => lathe([[0, 0], [1.0, 0], [1.08, 0.03], [1.1, 0.09], [1.06, 0.15], [0.9, 0.18], [0, 0.18]]), []);

  useLoop((m) => {
    // Ding: the button is tapped once per loop and the dome shivers after it.
    const tap = Math.max(blink(m.t, 0.4, 0.05), Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 9) : 0);
    const since = cycle(m.t) - 0.4;
    const ring = (since > 0 ? Math.exp(-since * 9) * Math.sin(since * 150) : 0) + pressBounce(m.pressAge) * 1.2;
    if (button.current) button.current.position.y = 0.98 - tap * 0.09;
    if (bell.current) {
      bell.current.rotation.z = ring * 0.05;
      bell.current.rotation.x = ring * 0.03;
    }
    // The accent stays saturated: near-black base colour, moderate emission.
    const glow = 0.95 + (wave(m.t, 1) * 0.5 + 0.5) * 0.2 + tap * 0.9 + m.hover * 0.4;
    if (lamp.current) lamp.current.emissiveIntensity = glow;
    if (halo.current) halo.current.emissiveIntensity = glow + Math.abs(ring) * 0.8;
  });

  return (
    <IconMotion seed={12} float={0.03} sway={0.12}>
      <group position={[0, -0.78, 0]} scale={1.2}>
        <mesh geometry={foot}>
          <Shell finish={p.finish} />
        </mesh>
        {/* Light leaking out under the lip */}
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.99, 0.99, 0.16, 96, 1, true]} />
          <meshStandardMaterial ref={halo} color="#120814" emissive={light} emissiveIntensity={1} side={THREE.DoubleSide} />
        </mesh>
        <group position={[0, 0.32, 0]}>
          <group ref={bell}>
            <mesh geometry={dome}>
              <Shell finish={p.finish} />
            </mesh>
          </group>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.13, 0.19, 0.1, 48]} />
            <Shell finish={p.finish === 'matte' ? 'matte' : 'chrome'} />
          </mesh>
          <group ref={button} position={[0, 0.98, 0]}>
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.2, 32]} />
              <Shell finish="chrome" />
            </mesh>
            <mesh scale={[1, 0.72, 1]}>
              <sphereGeometry args={[0.21, 40, 40]} />
              <meshStandardMaterial ref={lamp} color="#120814" emissive={light} emissiveIntensity={1} roughness={0.25} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
