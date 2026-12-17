import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Chat Rooms',
  description: 'Project card for Frostvale Chat Rooms: a glossy white speech bubble whose three typing dots glow and bounce in the light seeded from the name.',
  tags: ['card', 'chat', 'messages', 'agents', 'project'],
};

export const schema = beamSchema({ name: 'Chat Rooms' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'agent dms': { name: 'Agent DMs' },
  'town hall': { name: 'Town Hall' },
  glacier: { lightMode: 'custom', light: '#4FB3E0' },
  'cabin lamp': { lightMode: 'custom', light: '#E4572E', glow: 0.9 },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.32} envMapIntensity={2.2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F3F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F6F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ChatRooms(p: P) {
  const light = beamLight(p).color;
  const dots = useRef<(THREE.Mesh | null)[]>([]);
  const bubble = useRef<THREE.Group>(null);

  // A rounded bubble with a little tail at the bottom left.
  const geo = useMemo(() => {
    const w = 1.5, h = 1.0, r = 0.42;
    const x0 = -w / 2, y0 = -h / 2;
    const s = new THREE.Shape();
    s.moveTo(x0 + r, y0);
    s.lineTo(x0 + 0.5, y0);
    s.lineTo(x0 + 0.18, y0 - 0.32); // tail
    s.lineTo(x0 + 0.72, y0);
    s.lineTo(x0 + w - r, y0);
    s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
    s.lineTo(x0 + w, y0 + h - r);
    s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
    s.lineTo(x0 + r, y0 + h);
    s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
    s.lineTo(x0, y0 + r);
    s.quadraticCurveTo(x0, y0, x0 + r, y0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 8, curveSegments: 24 });
    g.translate(0, 0, -0.11);
    return g;
  }, []);

  // Idle: the typing dots bounce in sequence and glow; hover types faster; click pops the bubble.
  useLoop((m) => {
    const speed = m.hover > 0.5 ? 4 : 2;
    dots.current.forEach((d, i) => {
      if (!d) return;
      const k = Math.max(0, wave(m.t, speed, -i * 0.12));
      d.position.y = 0.04 + k * 0.1;
      (d.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.1 + k * 1.6 + m.hover * 0.6;
    });
    if (bubble.current) bubble.current.scale.setScalar(1 + pressBounce(m.pressAge) * 0.12);
  });

  return (
    <IconMotion seed={42}>
      <group rotation={[0.12, -0.42, 0.05]} position={[0, 0.1, 0]} scale={1.45}>
        <group ref={bubble}>
          <mesh geometry={geo}>
            <Shell finish={p.finish} />
          </mesh>
          {[-0.36, 0, 0.36].map((x, i) => (
            <mesh key={i} ref={(el) => void (dots.current[i] = el)} position={[x, 0.04, 0.24]}>
              <sphereGeometry args={[0.11, 32, 32]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
            </mesh>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
