import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Sleigh Delivery',
  description: 'Project card for Sleigh Delivery (the finished video lands in the family inbox on a scheduled date): a glossy mailbox with a glowing raised flag.',
  tags: ['card', 'delivery', 'mailbox', 'schedule', 'project'],
};

export const schema = beamSchema({ name: 'Sleigh Delivery' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'christmas-eve': { name: 'Christmas Eve Drop' },
  'family-share': { name: 'Family Share' },
  plum: { lightMode: 'custom', light: '#9B4DFF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFF2" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F4" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SleighDelivery(p: P) {
  const light = beamLight(p).color;
  const flag = useRef<THREE.Group>(null);
  const flagMat = useRef<THREE.MeshStandardMaterial>(null);
  const slot = useRef<THREE.MeshStandardMaterial>(null);

  // Classic mailbox profile: flat bottom, round top, extruded along z.
  const [body, door] = useMemo(() => {
    const profile = (w: number, h: number) => {
      const s = new THREE.Shape();
      s.moveTo(-w, -h);
      s.lineTo(w, -h);
      s.lineTo(w, 0);
      s.absarc(0, 0, w, 0, Math.PI, false);
      s.lineTo(-w, -h);
      return s;
    };
    const b = new THREE.ExtrudeGeometry(profile(0.42, 0.32), { depth: 1.15, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 5, curveSegments: 32 });
    b.translate(0, 0, -0.575);
    const d = new THREE.ExtrudeGeometry(profile(0.45, 0.35), { depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 32 });
    return [b, d];
  }, []);

  // Idle: the flag waves a little and "you've got mail" flickers in the door slot.
  // Hover: the flag rises higher. Click: the flag snaps up and bounces.
  useLoop((m) => {
    if (flag.current) flag.current.rotation.x = -0.15 + wave(m.t, 2) * 0.08 - m.hover * 0.35 + pressBounce(m.pressAge) * 0.8;
    if (flagMat.current) flagMat.current.emissiveIntensity = 1.2 + (wave(m.t, 1) * 0.5 + 0.5) * 0.7 + m.hover;
    if (slot.current) slot.current.emissiveIntensity = 0.6 + flicker(m.t, 0.4) * 2.5;
  });

  return (
    <IconMotion seed={91}>
      <group rotation={[0.18, -0.75, 0]} position={[0, 0.05, 0]} scale={1.3}>
        {/* box on a post */}
        <mesh geometry={body} position={[0, 0.25, 0]}>
          <Shell finish={p.finish} />
        </mesh>
        {/* front door with a glowing slot */}
        <mesh geometry={door} position={[0, 0.25, 0.62]}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0.3, 0.645]}>
          <boxGeometry args={[0.4, 0.05, 0.02]} />
          <meshStandardMaterial ref={slot} color={light} emissive={light} emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0, 0.12, 0.66]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.06, 20]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.55, 0]}>
          <boxGeometry args={[0.16, 0.7, 0.16]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.89, 0]}>
          <cylinderGeometry args={[0.3, 0.34, 0.05, 40]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* flag on the side, pivoting at its base */}
        <group ref={flag} position={[0.5, 0.15, -0.25]}>
          <mesh position={[0, 0.32, 0]}>
            <boxGeometry args={[0.045, 0.66, 0.06]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0.01, 0.56, 0.17]}>
            <boxGeometry args={[0.04, 0.24, 0.36]} />
            <meshStandardMaterial ref={flagMat} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.05, 20]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
