import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Replays',
  description: 'Project card for Sala on-demand Replays: a glossy white play-button puck with a raised play glyph and a glowing progress ring that sweeps round, lit by beams seeded from the project name.',
  tags: ['card', 'replay', 'video', 'on demand', 'project'],
};

export const schema = beamSchema({ name: 'Replays' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ondemand: { name: 'On Demand' },
  highlights: { name: 'Highlights' },
  teal: { lightMode: 'custom', light: '#2EC4B6' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Replays(p: P) {
  const light = beamLight(p).color;
  const arc = useRef<THREE.Group>(null);
  const arcMat = useRef<THREE.MeshStandardMaterial>(null);
  const play = useRef<THREE.Mesh>(null);

  // A pillowy puck: lathe profile with rounded rim, standing upright.
  const puck = useMemo(() => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0.001, -0.16)];
    const R = 0.88;
    const rr = 0.16;
    for (let i = 0; i <= 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * Math.PI;
      pts.push(new THREE.Vector2(R - rr + Math.cos(a) * rr, Math.sin(a) * rr));
    }
    pts.push(new THREE.Vector2(0.001, 0.16));
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const tri = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.14, -0.22);
    s.lineTo(0.24, 0);
    s.lineTo(-0.14, 0.22);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.05, bevelSegments: 5 });
    return g;
  }, []);

  // Progress ring sweeps round once per loop; hover brightens; click pushes the play glyph in.
  useLoop((m) => {
    if (arc.current) arc.current.rotation.z = -cycle(m.t, 1) * Math.PI * 2;
    if (arcMat.current) arcMat.current.emissiveIntensity = 1.6 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + m.hover * 1;
    if (play.current) play.current.position.z = 0.2 - Math.max(0, pressBounce(m.pressAge)) * 0.12 + ease.out(m.hover) * 0.04;
  });

  return (
    <IconMotion seed={91}>
      <group position={[0, -0.05, 0]} rotation={[0.12, -0.4, 0]} scale={0.95}>
        <mesh geometry={puck} rotation={[Math.PI / 2, 0, 0]}>
          <Shell finish={p.finish} />
        </mesh>
        {/* dark glossy "screen" inset so the white play glyph reads */}
        <mesh position={[0, 0, 0.162]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.52, 0.52, 0.02, 64]} />
          <meshPhysicalMaterial color="#1C1A26" roughness={0.15} clearcoat={1} />
        </mesh>
        {/* dim track */}
        <mesh position={[0, 0, 0.17]}>
          <torusGeometry args={[0.6, 0.03, 12, 64]} />
          <meshStandardMaterial color="#C9CBD4" roughness={0.4} />
        </mesh>
        {/* glowing progress arc (two-thirds round) */}
        <group ref={arc} position={[0, 0, 0.19]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.6, 0.05, 16, 64, Math.PI * 1.35]} />
            <meshStandardMaterial ref={arcMat} color={light} emissive={light} emissiveIntensity={1.8} roughness={0.3} />
          </mesh>
        </group>
        <mesh ref={play} geometry={tri} position={[-0.03, 0, 0.2]}>
          <meshPhysicalMaterial color="#F5F4F8" roughness={0.2} clearcoat={1} />
        </mesh>
      </group>
    </IconMotion>
  );
}
