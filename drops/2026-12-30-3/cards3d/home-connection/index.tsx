import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Home Connection',
  description: 'Service card for joining the network: a glossy white house with a glowing window and door, and a pipe that plugs into its side.',
  tags: ['card', 'home', 'house', 'connection', 'heating', 'service'],
};

export const schema = beamSchema({ name: 'Home Connection', light: '#FF5A14' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'flats-and-estates': { name: 'Flats & Estates' },
  'landlord-portal': { name: 'Landlord Portal' },
  'hotfoot-orange': { lightMode: 'custom', light: '#FF5A14' },
  chrome: { finish: 'chrome', name: 'Schools' },
  matte: { finish: 'matte', glow: 0.5, lightMode: 'custom', light: '#FFB000' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.72} roughness={0.28} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function HomeConnection(p: P) {
  const light = beamLight(p).color;
  const glow = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const plug = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.Mesh>(null);

  const [walls, roof] = useMemo(() => {
    // House front as one bevelled extrusion.
    const s = new THREE.Shape();
    s.moveTo(-0.58, -0.6);
    s.lineTo(0.58, -0.6);
    s.lineTo(0.58, 0.16);
    s.lineTo(0, 0.68);
    s.lineTo(-0.58, 0.16);
    s.closePath();
    const w = new THREE.ExtrudeGeometry(s, { depth: 0.84, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 6 });
    w.translate(0, 0, -0.42);
    // Roof: a thick chevron that overhangs.
    const r = new THREE.Shape();
    r.moveTo(0, 0.96);
    r.lineTo(0.9, 0.16);
    r.lineTo(0.76, 0.0);
    r.lineTo(0, 0.68);
    r.lineTo(-0.76, 0.0);
    r.lineTo(-0.9, 0.16);
    r.closePath();
    const g = new THREE.ExtrudeGeometry(r, { depth: 1.02, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 5 });
    g.translate(0, 0, -0.51);
    return [w, g];
  }, []);

  // Idle: the windows breathe and a bead of heat runs up the pipe. Hover brightens; a click re-seats the plug.
  useLoop((m) => {
    const press = Math.abs(pressBounce(m.pressAge));
    glow.current.forEach((g, i) => g && (g.emissiveIntensity = 1 + wave(m.t, 1, i * 0.12) * 0.25 + m.hover * 0.5 + press * 1.5));
    if (plug.current) plug.current.position.x = pressBounce(m.pressAge) * 0.14 + m.hover * 0.02;
    if (pulse.current) {
      const u = cycle(m.t, 2);
      pulse.current.position.x = 1.38 - u * 0.62;
      pulse.current.scale.setScalar(Math.max(0.001, Math.sin(u * Math.PI)));
    }
  });

  return (
    <IconMotion seed={42} float={0.04}>
      <group rotation={[-0.08, 0.02, 0]} position={[-0.28, -0.12, 0]} scale={1.22}>
        <mesh geometry={walls}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh geometry={roof}>
          <Shell finish={p.finish} c="#DADBE1" />
        </mesh>
        <RoundedBox args={[0.2, 0.42, 0.2]} radius={0.04} smoothness={4} position={[-0.42, 0.74, -0.18]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* Door and window: the only glow */}
        <RoundedBox args={[0.3, 0.56, 0.06]} radius={0.028} smoothness={4} position={[0.2, -0.32, 0.47]}>
          <meshStandardMaterial ref={(el) => void (glow.current[0] = el)} color="#000000" emissive={light} emissiveIntensity={1.4} />
        </RoundedBox>
        <RoundedBox args={[0.34, 0.32, 0.06]} radius={0.028} smoothness={4} position={[-0.26, -0.16, 0.47]}>
          <meshStandardMaterial ref={(el) => void (glow.current[1] = el)} color="#000000" emissive={light} emissiveIntensity={1.4} />
        </RoundedBox>
        <mesh position={[-0.26, -0.16, 0.51]}>
          <boxGeometry args={[0.035, 0.34, 0.02]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[-0.26, -0.16, 0.51]}>
          <boxGeometry args={[0.36, 0.035, 0.02]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* Pipe plugging into the side wall */}
        <group ref={plug}>
          <mesh position={[0.72, -0.34, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.13, 40]} />
            <Shell finish={p.finish} c="#DADBE1" />
          </mesh>
          <mesh position={[1.1, -0.34, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.15, 0.15, 0.66, 40]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[1.42, -0.34, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.21, 0.21, 0.1, 40]} />
            <Shell finish={p.finish} c="#DADBE1" />
          </mesh>
          <mesh ref={pulse} position={[1.1, -0.34, 0.15]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.04, 0.14, 8, 16]} />
            <meshStandardMaterial color="#000000" emissive={light} emissiveIntensity={1.8} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
