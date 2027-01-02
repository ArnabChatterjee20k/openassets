import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Van Rota',
  description: 'Project card for a shared-van booking app: a stubby glossy van with glowing headlights, a roof rack and turning wheels. The light is seeded by the app name.',
  tags: ['card', 'van', 'booking', 'rota', 'small apps', 'project'],
};

export const schema = beamSchema({ name: 'Van Rota', light: '#F2A541' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'school-run': { name: 'School Run' },
  'band-gear': { name: 'Band Gear' },
  'egg-yolk': { lightMode: 'custom', light: '#F2A541' },
  chrome: { name: 'Lift Share', finish: 'chrome' },
  matte: { name: 'Market Day', finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F6F3EF' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E2DC" metalness={0.72} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const WHEELS: [number, number][] = [[0.5, 0.46], [-0.52, 0.46], [0.5, -0.46], [-0.52, -0.46]];

export default function VanRota(p: P) {
  const light = beamLight(p).color;
  const body = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const lamps = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const geo = useMemo(() => {
    // Side profile, nose to the right: flat back, tall roof, raked screen, short nose.
    const s = new THREE.Shape();
    s.moveTo(-0.95, -0.34);
    s.lineTo(0.92, -0.34);
    s.quadraticCurveTo(1.02, -0.34, 1.02, -0.22);
    s.lineTo(1.0, 0.02);
    s.quadraticCurveTo(0.99, 0.12, 0.9, 0.15);
    s.lineTo(0.6, 0.55);
    s.quadraticCurveTo(0.54, 0.64, 0.42, 0.64);
    s.lineTo(-0.86, 0.64);
    s.quadraticCurveTo(-1.0, 0.64, -1.0, 0.5);
    s.lineTo(-1.0, -0.26);
    s.quadraticCurveTo(-1.0, -0.34, -0.95, -0.34);
    const hull = new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 8, curveSegments: 12 });
    hull.translate(0, 0, -0.4);
    const w = new THREE.Shape();
    w.moveTo(0.24, 0.16);
    w.lineTo(0.72, 0.16);
    w.lineTo(0.5, 0.48);
    w.lineTo(0.24, 0.48);
    w.closePath();
    const cab = new THREE.ExtrudeGeometry(w, { depth: 0.02, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.01, bevelSegments: 4 });
    return { hull, cab };
  }, []);

  // Idle: engine shiver and turning wheels, a headlight flash once a loop.
  useLoop((m) => {
    const hit = Math.abs(pressBounce(m.pressAge));
    if (body.current) body.current.position.y = wave(m.t, 8) * 0.008 + hit * 0.12;
    wheels.current.forEach((g) => g && (g.rotation.z = -(m.t / 4) * Math.PI * 2 * 2));
    const flash = Math.max(blink(m.t, 0.55, 0.04), blink(m.t, 0.66, 0.04));
    lamps.current.forEach((l) => l && (l.emissiveIntensity = 1.2 + flash * 2.4 + m.hover * 0.9 + hit * 3));
  });

  const glass = <meshPhysicalMaterial color="#1B1512" roughness={0.1} clearcoat={1} />;
  return (
    <IconMotion seed={12} sway={0.06}>
      <group position={[0, -0.34, 0]} rotation={[0, -0.42, 0]} scale={1.34}>
        <group ref={body}>
          <mesh geometry={geo.hull}>
            <Shell finish={p.finish} />
          </mesh>
          {/* Side windows and sliding door line */}
          {[1, -1].map((side) => (
            <group key={side} scale={[1, 1, side]}>
              <mesh geometry={geo.cab} position={[0, 0, 0.475]}>{glass}</mesh>
              <mesh position={[0.14, 0.1, 0.483]}>
                <boxGeometry args={[0.014, 0.72, 0.01]} />
                <meshStandardMaterial color="#A59C92" />
              </mesh>
              <mesh position={[-0.02, 0.06, 0.492]}>
                <boxGeometry args={[0.16, 0.035, 0.03]} />
                <meshStandardMaterial color="#8E857B" metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[-0.02, -0.16, 0.485]}>
                <boxGeometry args={[1.8, 0.05, 0.02]} />
                <meshStandardMaterial color="#CFC7BD" />
              </mesh>
            </group>
          ))}
          {/* Windscreen */}
          <group position={[0.805, 0.392, 0]} rotation={[0, 0, 0.6435]}>
            <RoundedBox args={[0.03, 0.4, 0.74]} radius={0.014} smoothness={4}>{glass}</RoundedBox>
          </group>
          {/* Headlights, grille, bumper */}
          {[0.3, -0.3].map((z, i) => (
            <group key={z} position={[1.08, -0.06, z]} rotation={[0, 0, -Math.PI / 2]}>
              <mesh>
                <cylinderGeometry args={[0.165, 0.175, 0.06, 36]} />
                <Shell finish={p.finish} color="#DDD6CC" />
              </mesh>
              <mesh position={[0, 0.035, 0]}>
                <sphereGeometry args={[0.135, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial ref={(el) => void (lamps.current[i] = el)} color="#120C0A" emissive={light} emissiveIntensity={1.2} roughness={0.25} />
              </mesh>
            </group>
          ))}
          <RoundedBox args={[0.1, 0.1, 1.0]} radius={0.045} smoothness={4} position={[1.08, -0.31, 0]}>
            <meshStandardMaterial color="#BDB4A9" metalness={0.7} roughness={0.3} />
          </RoundedBox>
          {/* Roof rack with one box on it */}
          {[-0.34, 0.34].map((z) => (
            <mesh key={z} position={[-0.26, 0.78, z]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.022, 0.98, 6, 12]} />
              <meshStandardMaterial color="#8E857B" metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
          <RoundedBox args={[0.5, 0.24, 0.52]} radius={0.05} smoothness={4} position={[-0.36, 0.89, 0]}>
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} color="#E4DACD" />
          </RoundedBox>
        </group>
        {WHEELS.map(([x, z], i) => (
          <group key={i} ref={(el) => void (wheels.current[i] = el)} position={[x, -0.4, z]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.23, 0.23, 0.16, 40]} />
              <meshStandardMaterial color="#1E1916" roughness={0.7} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, z > 0 ? 0.05 : -0.05]}>
              <cylinderGeometry args={[0.13, 0.13, 0.1, 6]} />
              <Shell finish={p.finish} color="#E4DDD3" />
            </mesh>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
