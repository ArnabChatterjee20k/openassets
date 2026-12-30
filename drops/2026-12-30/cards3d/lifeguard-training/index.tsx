import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Lifeguard Training',
  description: 'Project card for the lifeguard course: a glossy white whistle with a glowing pea rattling in its chamber.',
  tags: ['card', 'whistle', 'lifeguard', 'course', 'safety', 'project'],
};

export const schema = beamSchema({ name: 'Lifeguard Training', light: '#2EF2C4' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'pool-rota': { name: 'Pool Rota' },
  'swim-school': { name: 'Swim School' },
  'cap-coral': { lightMode: 'custom', light: '#FF7A59' },
  chrome: { finish: 'chrome', name: 'First Aid' },
  matte: { finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EE" metalness={0.72} roughness={0.3} envMapIntensity={1.8} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const R = 0.62;

/** Whistle in profile: round chamber, flat mouthpiece off its top edge, sound slot, round window. */
function whistle() {
  const s = new THREE.Shape();
  const a = Math.asin(0.2 / R); // where the underside of the mouthpiece meets the chamber
  s.moveTo(-1.42, R);
  s.lineTo(-0.36, R);
  s.lineTo(-0.2, 0.36); // the slot's slanted lip
  s.lineTo(-0.02, R);
  s.lineTo(0, R);
  s.absarc(0, 0, R, Math.PI / 2, -Math.PI - a, true);
  s.lineTo(-1.42, 0.2);
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0.02, -0.04, 0.38, 0, Math.PI * 2, false);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 7, curveSegments: 48 });
  g.translate(0.25, 0, -0.25);
  return g;
}

export default function LifeguardTraining(p: P) {
  const light = beamLight(p).color;
  const body = useMemo(whistle, []);
  const pea = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // The pea circles its chamber and flares on two short blasts; the split ring swings.
  useLoop((m) => {
    const a = -Math.PI / 2 + wave(m.t, 2) * 1.1 + pressBounce(m.pressAge) * 3;
    if (pea.current) pea.current.position.set(0.27 + Math.cos(a) * 0.12, -0.04 + Math.sin(a) * 0.12, 0.08);
    if (glow.current) glow.current.emissiveIntensity = 0.8 + Math.max(blink(m.t, 0.3, 0.05), blink(m.t, 0.42, 0.05)) * 1.2 + m.hover * 0.4;
    if (ring.current) ring.current.rotation.z = wave(m.t, 1, 0.1) * 0.22 + pressBounce(m.pressAge) * 0.5;
  });

  return (
    <IconMotion seed={34}>
      <group position={[0.16, -0.14, 0]} rotation={[0, -0.04, 0.14]} scale={1.26}>
        <mesh geometry={body}>
          <Shell finish={p.finish} />
        </mesh>
        {/* Dark chamber behind the window, with the lit pea in front of it. */}
        <mesh position={[0.27, -0.04, -0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.1, 48]} />
          <meshStandardMaterial color="#0C1115" roughness={0.6} />
        </mesh>
        <mesh ref={pea} position={[0.27, -0.16, 0.08]}>
          <sphereGeometry args={[0.21, 40, 32]} />
          <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={0.8} roughness={0.5} />
        </mesh>
        {/* Lug and split ring */}
        <mesh position={[0.94, 0.14, 0]}>
          <torusGeometry args={[0.1, 0.045, 16, 36]} />
          <Shell finish={p.finish} />
        </mesh>
        <group ref={ring} position={[1.02, 0.12, 0]}>
          <mesh position={[0.1, -0.2, 0]} rotation={[0, 1.0, 0]}>
            <torusGeometry args={[0.22, 0.026, 14, 56]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.22} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
