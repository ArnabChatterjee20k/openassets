import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Live Tracking',
  description: 'Project card for Brasa Live Tracking: a glossy white map pin with a glowing core, sending location pings across the floor.',
  tags: ['card', 'tracking', 'map pin', 'delivery', 'project'],
};

export const schema = beamSchema({ name: 'Live Tracking', light: '#FF4D00' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'rider-app': { name: 'Rider App' },
  'eta-engine': { name: 'ETA Engine' },
  ember: { lightMode: 'custom', light: '#FF4D00', background: '#120604' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F3EFEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3EF" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function LiveTracking(p: P) {
  const light = beamLight(p).color;
  const pin = useRef<THREE.Group>(null);
  const core = useRef<THREE.MeshStandardMaterial>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);

  // Teardrop pin: a round head that narrows to a point.
  const body = useMemo(() => {
    // Tip at y=-1; the sides meet the head circle tangentially (acos(r/d) = 1.088).
    const pts: THREE.Vector2[] = [new THREE.Vector2(0, -1)];
    for (let i = 0; i <= 28; i++) {
      const a = -Math.PI / 2 + 1.088 + (i / 28) * (Math.PI - 1.088);
      // head circle centred at y=0.12, r=0.52; the tip joins tangentially
      pts.push(new THREE.Vector2(Math.max(0, Math.cos(a) * 0.52), 0.12 + Math.sin(a) * 0.52));
    }
    pts.push(new THREE.Vector2(0, 0.64));
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  useLoop((m) => {
    const hop = pressBounce(m.pressAge);
    if (pin.current) {
      pin.current.position.y = Math.abs(wave(m.t, 2)) * 0.08 + hop * 0.2;
      pin.current.rotation.y = wave(m.t, 1) * 0.35 + m.hover * 0.6;
    }
    if (core.current) core.current.emissiveIntensity = 1.6 + (wave(m.t, 2) * 0.5 + 0.5) * 1.2 + m.hover * 1.2 + Math.abs(hop) * 3;
    rings.current.forEach((r, i) => {
      if (!r) return;
      const u = cycle(m.t, 2, i * 0.5);
      r.scale.setScalar(0.5 + u * 1.1);
      (r.material as THREE.MeshStandardMaterial).opacity = (1 - u) * (0.75 + m.hover * 0.25);
    });
  });

  return (
    <IconMotion seed={41} float={0.03}>
      <group position={[0, 0.05, 0]} scale={1.2}>
        {/* location pings across the floor */}
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[0, -0.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.6, 0.025, 12, 64]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2} transparent opacity={0.6} depthWrite={false} />
          </mesh>
        ))}
        <group ref={pin}>
          <mesh geometry={body} castShadow>
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing core set into the head */}
          <mesh position={[0, 0.12, 0.47]} scale={[1, 1, 0.45]}>
            <sphereGeometry args={[0.24, 32, 32]} />
            <meshStandardMaterial ref={core} color={light} emissive={light} emissiveIntensity={2} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.12, 0.46]}>
            <torusGeometry args={[0.26, 0.045, 16, 48]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
