import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Editor',
  description: 'Project card for the Dovecote editor: a glossy white fountain pen with a glowing nib, lit by beams seeded from the project name.',
  tags: ['card', 'editor', 'writing', 'pen', 'project'],
};

export const schema = beamSchema({ name: 'Editor' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  drafts: { name: 'Drafts' },
  'web-archive': { name: 'Web Archive' },
  sunset: { lightMode: 'custom', light: '#FF8E5E' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F1" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Editor(p: P) {
  const light = beamLight(p).color;
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const pen = useRef<THREE.Group>(null);

  // Barrel profile (lathe around y): tapered end, body, grip, nib section.
  const barrel = useMemo(() => {
    const prof: [number, number][] = [
      [0, -1.05], [0.07, -1.04], [0.12, -0.98], [0.15, -0.85], [0.16, -0.2], [0.165, 0.18], [0.15, 0.24], [0.125, 0.3], [0.12, 0.52], [0.1, 0.6], [0, 0.62],
    ];
    return new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 48);
  }, []);

  // Nib: a pointed shield shape, extruded thin.
  const nib = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.1, 0);
    s.quadraticCurveTo(-0.11, 0.18, 0, 0.42);
    s.quadraticCurveTo(0.11, 0.18, 0.1, 0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
    g.translate(0, 0, -0.015);
    return g;
  }, []);

  // Idle: the nib's breather hole glows like ink about to flow, and the pen writes a tiny stroke.
  // Hover brightens it; click makes it tap down like a full stop.
  useLoop((m) => {
    const b = pressBounce(m.pressAge);
    if (glow.current) glow.current.emissiveIntensity = 1.4 + (wave(m.t, 2) * 0.5 + 0.5) * 0.9 + blink(m.t, 0.5, 0.04) * 1.2 + m.hover * 1 + Math.abs(b) * 3;
    if (pen.current) {
      pen.current.position.x = wave(m.t, 2) * 0.05;
      pen.current.position.y = Math.max(0, wave(m.t, 4)) * 0.03 - b * 0.12;
    }
  });

  return (
    <IconMotion seed={23} sway={0.06}>
      <group ref={pen}>
        <group rotation={[0.35, 0.2, -0.95]} position={[0.05, -0.05, 0]} scale={1.45}>
          <mesh geometry={barrel}>
            <Shell finish={p.finish} />
          </mesh>
          {/* gold-ish band rings sit neutral so the light colour stays the only accent */}
          {[0.2, -0.82].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.163, 0.018, 12, 48]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
            </mesh>
          ))}
          {/* clip */}
          <mesh position={[0, -0.45, 0.18]}>
            <boxGeometry args={[0.05, 0.62, 0.035]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          {/* nib */}
          <group position={[0, 0.56, 0]}>
            <mesh geometry={nib}>
              <meshStandardMaterial color="#E4E6EA" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* glowing breather hole + slit */}
            <mesh position={[0, 0.14, 0.03]}>
              <circleGeometry args={[0.04, 24]} />
              <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.8} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.27, 0.03]}>
              <planeGeometry args={[0.012, 0.22]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
