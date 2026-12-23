import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Critique Club',
  description: 'Feature card for weekly feedback sessions: a chunky white pencil with a glowing lead, mid-way through a glowing correction mark.',
  tags: ['card', 'feedback', 'critique', 'pencil', 'community', 'course'],
};

export const schema = beamSchema({ name: 'Critique Club' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  homework: { name: 'Homework' },
  'sketch-hour': { name: 'Sketch Hour' },
  jelly: { lightMode: 'custom', light: '#FF3DB4' },
  chrome: { name: 'Office Hours', finish: 'chrome' },
  matte: { name: 'Peer Notes', finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8F0" metalness={0.66} roughness={0.2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function CritiqueClub(p: P) {
  const light = beamLight(p).color;
  const pencil = useRef<THREE.Group>(null);
  const lead = useRef<THREE.MeshStandardMaterial>(null);
  const mark = useRef<THREE.MeshStandardMaterial>(null);

  const geo = useMemo(() => {
    // Hexagonal barrel with softened edges.
    const hex = (r: number) => {
      const s = new THREE.Shape();
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      return s;
    };
    const barrel = new THREE.ExtrudeGeometry(hex(0.26), { depth: 1.3, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 6 });
    barrel.rotateX(-Math.PI / 2);
    // The tick it is drawing on the floor.
    const tick = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([[-1.12, 0.02, 0.28], [-0.96, 0, 0.44], [-0.8, 0, 0.56], [-0.62, 0, 0.42], [-0.3, 0, 0.1], [0, 0, -0.08]].map(([x, y, zz]) => new THREE.Vector3(x, y, zz)), false, 'catmullrom', 0.35),
      90,
      0.068,
      16,
    );
    return { barrel, tick };
  }, []);

  // Idle: the pencil wiggles as if writing and its lead pulses. Hover speeds up
  // the glow; a click taps the point on the page.
  useLoop((m) => {
    if (pencil.current) {
      const w = wave(m.t, 2);
      pencil.current.rotation.z = -0.62 + w * 0.09;
      pencil.current.rotation.x = -0.52 + wave(m.t, 4) * 0.05;
      pencil.current.position.x = wave(m.t, 2, 0.1) * 0.05;
      pencil.current.position.y = Math.abs(wave(m.t, 2)) * 0.05 + Math.abs(pressBounce(m.pressAge)) * 0.3;
    }
    const pulse = 1.5 + wave(m.t, 2) * 0.5 + m.hover * 0.9 + Math.abs(pressBounce(m.pressAge)) * 2;
    if (lead.current) lead.current.emissiveIntensity = pulse;
    if (mark.current) mark.current.emissiveIntensity = 0.95 + wave(m.t, 2, -0.15) * 0.35 + m.hover * 0.5;
  });

  return (
    <IconMotion seed={52} sway={0.05} float={0.03}>
      <group position={[-0.32, -0.82, 0]} rotation={[0.42, -0.1, 0]} scale={0.9}>
        <mesh geometry={geo.tick} scale={[1, 0.7, 1]}>
          <meshStandardMaterial ref={mark} color={light} emissive={light} emissiveIntensity={1} roughness={0.35} />
        </mesh>
        <mesh position={[-1.12, 0.015, 0.28]} scale={[1, 0.7, 1]}>
          <sphereGeometry args={[0.068, 24, 18]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.95} roughness={0.35} />
        </mesh>
        <group ref={pencil} rotation={[-0.52, 0, -0.62]}>
          {/* lead, sharpened wood, barrel, ferrule, eraser */}
          <mesh position={[0, 0.1, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.105, 0.2, 40]} />
            <meshStandardMaterial ref={lead} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <cylinderGeometry args={[0.272, 0.105, 0.34, 48]} />
            <meshPhysicalMaterial color="#D9CDBB" roughness={0.6} />
          </mesh>
          <mesh geometry={geo.barrel} position={[0, 0.56, 0]}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 1.98, 0]}>
            <cylinderGeometry args={[0.285, 0.285, 0.2, 48]} />
            <meshStandardMaterial color="#AEB5C2" metalness={1} roughness={0.28} />
          </mesh>
          {[1.93, 2.03].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.285, 0.022, 14, 64]} />
              <meshStandardMaterial color="#C7CDD8" metalness={1} roughness={0.25} />
            </mesh>
          ))}
          <mesh position={[0, 2.2, 0]}>
            <capsuleGeometry args={[0.255, 0.1, 16, 40]} />
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} c="#DDE1E9" />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
