import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Garden Jobs',
  description: 'Project card for Dab Hand\'s garden job pack: a glossy white watering can sprinkling glowing drops. The light is seeded by the project name.',
  tags: ['card', 'garden', 'watering can', 'job pack', 'project'],
};

export const schema = beamSchema({ name: 'Garden Jobs', light: '#3FA7A0' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'water-the-ferns': { name: 'Water the Ferns' },
  'greenhouse-pilot': { name: 'Greenhouse Pilot' },
  patina: { lightMode: 'custom', light: '#35D6C6' },
  chrome: { name: 'Repotting Bench', finish: 'chrome' },
  matte: { name: 'Window Boxes', finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, both = false }: { finish: P['finish']; both?: boolean }) {
  const side = both ? THREE.DoubleSide : THREE.FrontSide;
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} side={side} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={side} />;
  return <meshPhysicalMaterial color="#F5F5F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={side} />;
}

const tube = (pts: [number, number][], r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))), 64, r, 28, false);
const ROSE: [number, number] = [1.2, 0.5];
const DROPS = 22;

export default function GardenJobs(p: P) {
  const light = beamLight(p).color;
  const can = useRef<THREE.Group>(null);
  const water = useRef<THREE.MeshStandardMaterial>(null);
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const drops = useRef<(THREE.Mesh | null)[]>([]);

  const body = useMemo(() => {
    const pts = [[0.0001, -0.6], [0.56, -0.6], [0.6, -0.56], [0.57, 0.2], [0.55, 0.28], [0.57, 0.32], [0.545, 0.34], [0.52, 0.3], [0.52, 0.1]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 96);
  }, []);
  const spout = useMemo(() => tube([[0.45, -0.42], [0.72, -0.28], [0.95, 0.16], [1.12, 0.42]], 0.085), []);
  const handle = useMemo(() => tube([[-0.5, -0.3], [-0.95, -0.12], [-1.02, 0.36], [-0.62, 0.72], [-0.1, 0.72], [0.34, 0.3]], 0.07), []);

  // Idle: the can tips and sprinkles. Hover pours faster; a click jolts it.
  useLoop((m) => {
    if (can.current) can.current.rotation.z = -0.1 - (0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 2)) * 0.16 - m.hover * 0.1 + pressBounce(m.pressAge) * 0.2;
    const g = 1.3 + wave(m.t, 2) * 0.5 + m.hover * 0.8;
    if (water.current) water.current.emissiveIntensity = g;
    if (band.current) band.current.emissiveIntensity = g;
    drops.current.forEach((d, i) => {
      if (!d) return;
      const u = cycle(m.t, 3, i / DROPS);
      const e = (((i * 0.618) % 1) - 0.5) * 0.42; // where on the rose it leaves from
      // Start at the rose, wherever the tipping can has carried it.
      const a = can.current?.rotation.z ?? 0;
      const rx = (ROSE[0] + 0.1) * Math.cos(a) - ROSE[1] * Math.sin(a), ry = (ROSE[0] + 0.1) * Math.sin(a) + ROSE[1] * Math.cos(a);
      d.position.set(rx + 0.8 * e + u * (0.42 + e * 0.5), ry + 0.06 - 0.58 * e - u * 0.12 - u * u * 1.2, (((i * 0.382) % 1) - 0.5) * 0.3);
      const s = Math.min(1, u * 7) * Math.min(1, (1 - u) * 5);
      d.scale.set(Math.max(0.001, s), Math.max(0.001, s * 1.5), Math.max(0.001, s));
    });
  });

  return (
    <IconMotion seed={88}>
      <group position={[-0.16, -0.1, 0]} rotation={[0.3, -0.3, 0]} scale={1.3}>
        <group ref={can} rotation={[0, 0, -0.1]}>
          <mesh geometry={body}>
            <Shell finish={p.finish} both />
          </mesh>
          <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.53, 64]} />
            <meshStandardMaterial ref={water} color={light} emissive={light} emissiveIntensity={1.3} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.592, 0.022, 16, 96]} />
            <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.3} roughness={0.3} />
          </mesh>
          <mesh geometry={spout}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh geometry={handle}>
            <Shell finish={p.finish} />
          </mesh>
          {/* rose */}
          <group position={[ROSE[0] - 0.03, ROSE[1], 0]} rotation={[0, 0, -0.62]}>
            <mesh>
              <cylinderGeometry args={[0.23, 0.085, 0.2, 48]} />
              <Shell finish={p.finish} />
            </mesh>
            <mesh position={[0, 0.1, 0]} scale={[1, 0.25, 1]}>
              <sphereGeometry args={[0.228, 40, 24]} />
              <Shell finish={p.finish} />
            </mesh>
          </group>
        </group>
        {Array.from({ length: DROPS }, (_, i) => (
          <mesh key={i} ref={(el) => void (drops.current[i] = el)}>
            <sphereGeometry args={[0.038, 20, 20]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
