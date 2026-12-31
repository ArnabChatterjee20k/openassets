import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Live Groomer',
  description: 'Project card for the live map: a glossy white map pin with a glowing core, standing on a disc of ribbed snow while rings ping out from it.',
  tags: ['card', 'map pin', 'live location', 'tracking', 'project'],
};

export const schema = beamSchema({ name: 'Live Groomer', light: '#E4572E' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'trail-map': { name: 'Trail Map' },
  'junction-finder': { name: 'Junction Finder' },
  'berta-orange': { lightMode: 'custom', light: '#FF6B3D' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.8} roughness={0.3} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function LiveGroomer(p: P) {
  const light = beamLight(p).color;
  const pin = useRef<THREE.Group>(null);
  const core = useRef<THREE.MeshStandardMaterial>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);

  const body = useMemo(() => {
    const s = new THREE.Shape();
    const R = 0.52, a = 0.62; // the sides leave the circle at this angle below horizontal
    s.moveTo(0, -1.02);
    s.quadraticCurveTo(R * Math.cos(a) * 0.75, -0.62, R * Math.cos(a), -R * Math.sin(a));
    s.absarc(0, 0, R, -a, Math.PI + a, false);
    s.quadraticCurveTo(-R * Math.cos(a) * 0.75, -0.62, 0, -1.02);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.24, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 8, curveSegments: 48 });
    g.translate(0, 0, -0.1);
    return g;
  }, []);

  // A puck of corduroy: ribs clipped to a circle, each one a rounded bar.
  const ribs = useMemo(() => Array.from({ length: 11 }, (_, i) => {
    const x = (i - 5) * 0.165;
    return { x, len: Math.sqrt(1 - x * x) * 2 - 0.2 };
  }), []);

  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (pin.current) {
      pin.current.position.y = 0.42 + Math.abs(wave(m.t, 1)) * 0.1 + m.hover * 0.06 + press * 0.25;
      pin.current.rotation.y = 0.12 + wave(m.t, 1) * 0.22;
    }
    if (core.current) core.current.emissiveIntensity = 1.3 + wave(m.t, 2) * 0.4 + m.hover * 0.8 + Math.abs(press) * 2;
    rings.current.forEach((r, i) => {
      if (!r) return;
      const u = cycle(m.t, 2, i * 0.5 + 0.25);
      r.scale.setScalar(0.25 + u * 0.75);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.95;
    });
  });

  return (
    <IconMotion seed={8} float={0.03} sway={0.05}>
      <group position={[0, -0.05, 0]} rotation={[0.16, 0, 0]} scale={1.2}>
        <group position={[0, -0.86, 0]}>
          <mesh position={[0, -0.09, 0]}>
            <cylinderGeometry args={[1.04, 1.0, 0.18, 72]} />
            <Shell finish={p.finish} />
          </mesh>
          <group rotation={[0, 0.5, 0]}>
            {ribs.map((r) => (
              <mesh key={r.x} position={[r.x, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <capsuleGeometry args={[0.055, r.len, 8, 20]} />
                <Shell finish={p.finish} c="#E3E8EC" />
              </mesh>
            ))}
          </group>
          {[0, 1].map((i) => (
            <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.45 + i * 0.4}>
              <ringGeometry args={[0.8, 0.96, 72]} />
              <meshBasicMaterial color={light} transparent opacity={0.7 - i * 0.3} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
          ))}
        </group>
        <group ref={pin} position={[0, 0.42, 0]} rotation={[0, 0.12, 0]}>
          <mesh geometry={body}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh scale={[1, 1, 0.7]}>
            <sphereGeometry args={[0.215, 40, 32]} />
            <meshStandardMaterial ref={core} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
