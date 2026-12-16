import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Render Farm',
  description: "Project card for Inkfish's Render Farm, which exports the finished film: a glossy white film reel with a glowing hub that turns as it renders.",
  tags: ['card', 'render', 'export', 'film reel', 'project'],
};

export const schema = beamSchema({ name: 'Render Farm', light: '#2EF2C4' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'final-cut': { name: 'Final Cut' },
  'premiere-night': { name: 'Premiere Night' },
  photophore: { lightMode: 'custom', light: '#2EF2C4', background: '#021B26' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function RenderFarm(p: P) {
  const light = beamLight(p).color;
  const reel = useRef<THREE.Group>(null);
  const hub = useRef<THREE.MeshStandardMaterial>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);

  // A reel disc with five round windows, extruded with a soft bevel.
  const disc = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.82, 0, Math.PI * 2, false);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
      const h = new THREE.Path();
      h.absarc(Math.cos(a) * 0.47, Math.sin(a) * 0.47, 0.2, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.1, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 5, curveSegments: 48 });
    g.translate(0, 0, -0.05);
    return g;
  }, []);

  // Idle: the reel turns one full turn per loop, the hub glows like a progress light.
  // Hover: spins faster. Click: a kick of extra spin.
  useLoop((m) => {
    const k = pressBounce(m.pressAge);
    if (reel.current) reel.current.rotation.z = -cycle(m.t, m.hover > 0.5 ? 2 : 1) * Math.PI * 2 - k * 0.6;
    const g = 1.4 + (wave(m.t, 2) * 0.5 + 0.5) * 1.0 + m.hover * 0.8 + Math.abs(k) * 3;
    if (hub.current) hub.current.emissiveIntensity = g;
    if (ring.current) ring.current.emissiveIntensity = g;
  });

  return (
    <IconMotion seed={83} float={0.05}>
      <group position={[0, 0.02, 0]} rotation={[0.08, -0.38, 0]} scale={1.22}>
        <group ref={reel}>
          <mesh geometry={disc} position={[0, 0, 0.16]}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh geometry={disc} position={[0, 0, -0.16]}>
            <Shell finish={p.finish} />
          </mesh>
          {/* wound film between the flanges */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.6, 0.6, 0.22, 64]} />
            <meshPhysicalMaterial color="#2B3138" roughness={0.35} clearcoat={0.6} />
          </mesh>
          {/* glowing hub (the accent) */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.62, 32]} />
            <meshStandardMaterial ref={hub} color={light} emissive={light} emissiveIntensity={1.8} roughness={0.3} />
          </mesh>
          {/* glowing hub ring on the front flange, read from across the room */}
          <mesh position={[0, 0, 0.27]}>
            <torusGeometry args={[0.17, 0.04, 16, 48]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.8} roughness={0.3} ref={ring} />
          </mesh>
        </group>
        {/* a tail of film unspooling to the floor */}
        <mesh position={[0.62, -0.62, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.03, 0.62, 0.22]} />
          <meshPhysicalMaterial color="#2B3138" roughness={0.35} clearcoat={0.6} />
        </mesh>
      </group>
    </IconMotion>
  );
}
