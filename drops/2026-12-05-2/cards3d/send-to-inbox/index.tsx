import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Send to Inbox',
  description: 'Project card for Recto Send to Inbox (email the page to yourself in one tap): a glossy white paper plane with a glowing centre crease and a trail of light, lit by beams seeded from the name.',
  tags: ['card', 'paper plane', 'send', 'email', 'project'],
};

export const schema = beamSchema({ name: 'Send to Inbox' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'share link': { name: 'Share Link' },
  'mail to self': { name: 'Mail to Self' },
  'riso yellow': { lightMode: 'custom', light: '#FFE800' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E8EBF0" metalness={1} roughness={0.3} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

/** A thin folded panel from three corner points (thickened so it catches light on edge). */
function panel(a: number[], b: number[], c: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3));
  g.computeVertexNormals();
  return g;
}

// x = forward (nose), y = up, z = sideways.
const NOSE = [1.05, 0, 0];
const TAIL = [-0.85, 0.02, 0];

export default function SendToInbox(p: P) {
  const light = beamLight(p).color;
  const plane = useRef<THREE.Group>(null);
  const crease = useRef<THREE.MeshStandardMaterial>(null);
  const trail = useRef<(THREE.Mesh | null)[]>([]);

  const parts = useMemo(
    () => [
      panel(NOSE, TAIL, [-0.85, 0.34, -0.72]), // left wing (strong dihedral)
      panel(NOSE, [-0.85, 0.34, 0.72], TAIL), // right wing
      panel(NOSE, [-0.85, -0.4, -0.06], TAIL), // left keel half
      panel(NOSE, TAIL, [-0.85, -0.4, 0.06]), // right keel half
    ],
    [],
  );

  // Idle: the plane banks and bobs while light dashes stream off its tail.
  // Hover brightens the crease; a click throws it forward with a swoop.
  useLoop((m) => {
    const b = pressBounce(m.pressAge);
    if (plane.current) {
      plane.current.rotation.x = wave(m.t, 1) * 0.16;
      plane.current.rotation.z = 0.18 + wave(m.t, 1, 0.25) * 0.06 + b * 0.3;
      plane.current.position.x = Math.abs(b) * 0.35;
      plane.current.position.y = wave(m.t, 2) * 0.04;
    }
    if (crease.current) crease.current.emissiveIntensity = 1.8 + (wave(m.t, 2) * 0.5 + 0.5) * 0.8 + m.hover * 1.2 + Math.abs(b) * 2;
    trail.current.forEach((d, i) => {
      if (!d) return;
      const u = cycle(m.t, 2, i / 3);
      d.position.x = -1.0 - u * 1.1;
      const s = Math.sin(Math.PI * u);
      d.scale.set(Math.max(0.001, s * (1 + m.hover * 0.5)), 1, 1);
      (d.material as THREE.MeshStandardMaterial).opacity = s * 0.9;
    });
  });

  return (
    <IconMotion seed={34} float={0.06}>
      {/* outer: tilt the wing tops toward the camera; inner: yaw the nose right and up */}
      <group position={[0.1, -0.12, 0]} rotation={[0.6, 0, 0]} scale={1.3}>
        <group rotation={[0, -0.55, 0.22]}>
        <group ref={plane}>
          {parts.map((g, i) => (
            <mesh key={i} geometry={g}>
              <Shell finish={p.finish} />
            </mesh>
          ))}
          {/* glowing centre crease, nose to tail */}
          <mesh position={[(NOSE[0] + TAIL[0]) / 2, 0.012, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, NOSE[0] - TAIL[0], 12]} />
            <meshStandardMaterial ref={crease} color={light} emissive={light} emissiveIntensity={2} toneMapped={false} />
          </mesh>
          {/* light trail */}
          {[0, 1, 2].map((i) => (
            <mesh key={i} ref={(el) => void (trail.current[i] = el)} position={[-1.2, [-0.02, 0.1, -0.12][i], [0, 0.32, -0.32][i]]}>
              <boxGeometry args={[0.6, 0.05, 0.05]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2} toneMapped={false} transparent />
            </mesh>
          ))}
        </group>
        </group>
      </group>
    </IconMotion>
  );
}
