import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Touch Cursor',
  description: 'Project card for Farside Touch Cursor: a chunky glossy pointer arrow tapping a glowing ring, lit by beams seeded from the project name.',
  tags: ['card', 'cursor', 'pointer', 'touch', 'project'],
};

export const schema = beamSchema({ name: 'Touch Cursor' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'trackpad-mode': { name: 'Trackpad Mode' },
  'pencil-input': { name: 'Pencil Input' },
  amber: { lightMode: 'custom', light: '#F7B32B', background: '#12040A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function TouchCursor(p: P) {
  const light = beamLight(p).color;
  const arrowGeo = useMemo(() => {
    const pts: [number, number][] = [[0, 0], [0, -1.1], [0.27, -0.85], [0.47, -1.25], [0.64, -1.17], [0.44, -0.79], [0.8, -0.77]];
    const s = new THREE.Shape();
    s.moveTo(...pts[0]);
    pts.slice(1).forEach((q) => s.lineTo(...q));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5 });
    g.translate(0, 0, -0.08);
    return g;
  }, []);

  const arrow = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const ripple = useRef<THREE.Mesh>(null);
  const ringMat = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the arrow taps twice per loop, each tap lights the ring and sends a ripple; hover lifts; click double-taps hard.
  useLoop((m) => {
    const tap = Math.max(blink(m.t, 0.3, 0.06), blink(m.t, 0.8, 0.06));
    const press = Math.abs(pressBounce(m.pressAge));
    if (arrow.current) {
      arrow.current.position.z = 0.35 + m.hover * 0.12 - tap * 0.22 - press * 0.2;
      arrow.current.position.y = 0.42 - tap * 0.05;
    }
    if (ringMat.current) ringMat.current.emissiveIntensity = 1 + tap * 2 + press * 2 + m.hover * 0.6;
    if (ring.current) ring.current.scale.setScalar(1 + tap * 0.08);
    if (ripple.current) {
      const u = cycle(m.t, 2, 0.7);
      ripple.current.scale.setScalar(1 + u * 1.4);
      (ripple.current.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.6;
    }
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[0.05, -0.35, 0]} position={[0, -0.05, 0]} scale={1.05}>
        {/* glowing tap ring lying on a small pad */}
        <group position={[0, -0.62, 0]} rotation={[0.3, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.62, 0.66, 0.08, 48]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh ref={ring} position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.42, 0.045, 20, 64]} />
            <meshStandardMaterial ref={ringMat} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
          </mesh>
          <mesh ref={ripple} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.42, 0.46, 64]} />
            <meshBasicMaterial color={light} transparent opacity={0.4} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
        {/* pointer, tip down on the ring */}
        <group ref={arrow} position={[-0.05, 0.42, 0.35]} rotation={[0.2, 0.3, 0.35]}>
          <mesh geometry={arrowGeo} position={[0, 0, 0]} rotation={[0, 0, Math.PI]} scale={0.9}>
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
