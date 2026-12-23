import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, clamp, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Lesson Library',
  description: 'Feature card for the on-demand lesson library: an open CD case with a mirrored disc spinning on a glowing hub.',
  tags: ['card', 'lessons', 'video', 'cd', 'library', 'course'],
};

export const schema = beamSchema({ name: 'Lesson Library' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'project-files': { name: 'Project Files' },
  replays: { name: 'Live Replays' },
  aqua: { lightMode: 'custom', light: '#3D5AFE' },
  chrome: { name: 'Bonus Disc', finish: 'chrome' },
  matte: { name: 'Season Two', finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8F0" metalness={0.66} roughness={0.2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function LessonLibrary(p: P) {
  const light = beamLight(p).color;
  const disc = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // Disc with a real hole, bevelled so its edge catches the beams.
  const plate = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.64, 0, Math.PI * 2, false);
    const h = new THREE.Path();
    h.absarc(0, 0, 0.2, 0, Math.PI * 2, true);
    s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 3, curveSegments: 96 });
  }, []);

  // Idle: the disc turns once per loop and the hub breathes. Hover lifts it off
  // the tray; a click spins it up and claps the lid.
  useLoop((m) => {
    const kick = Number.isFinite(m.pressAge) ? ease.out(clamp(m.pressAge / 1.6)) * Math.PI * 4 : 0;
    if (disc.current) {
      disc.current.rotation.z = -(m.t / 4) * Math.PI * 2 - kick;
      disc.current.position.z = 0.12 + (wave(m.t, 1, -0.25) * 0.5 + 0.5) * 0.06 + m.hover * 0.14;
    }
    if (lid.current) lid.current.rotation.y = 0.62 + wave(m.t, 1) * 0.07 + pressBounce(m.pressAge) * 0.3;
    if (glow.current) glow.current.emissiveIntensity = 1.5 + wave(m.t, 2) * 0.45 + m.hover * 0.8;
  });

  return (
    <IconMotion seed={31}>
      <group position={[0.5, -0.1, 0]} rotation={[-0.24, -0.16, 0.03]} scale={1.06}>
        {/* tray */}
        <RoundedBox args={[1.6, 1.6, 0.12]} radius={0.055} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <mesh position={[0, 0, 0.055]}>
          <torusGeometry args={[0.74, 0.022, 14, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0, 0.061]}>
          <circleGeometry args={[0.735, 96]} />
          <meshStandardMaterial color="#1C202B" roughness={0.45} />
        </mesh>
        {/* hub: the glowing part */}
        <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.105, 0.12, 0.2, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <group ref={disc} position={[0, 0, 0.12]}>
          <mesh geometry={plate}>
            <meshPhysicalMaterial color="#DCE2EE" metalness={0.42} roughness={0.2} clearcoat={1} iridescence={1} iridescenceIOR={1.7} iridescenceThicknessRange={[180, 620]} anisotropy={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, 0.026]}>
            <torusGeometry args={[0.26, 0.06, 18, 72]} />
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
          </mesh>
          {/* track marks make the spin visible */}
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 0, 0.0235]} rotation={[0, 0, i * 2.1]}>
              <ringGeometry args={[0.5 - i * 0.06, 0.525 - i * 0.06, 48, 1, 0, 1.1]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.7} />
            </mesh>
          ))}
        </group>
        {/* lid, hinged on the left */}
        <group ref={lid} position={[-0.83, 0, 0.02]} rotation={[0, 0.62, 0]}>
          <RoundedBox args={[1.58, 1.6, 0.07]} radius={0.034} smoothness={5} position={[-0.8, 0, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* booklet inside the lid */}
          <RoundedBox args={[1.3, 1.36, 0.03]} radius={0.014} smoothness={3} position={[-0.78, 0, 0.044]}>
            <meshStandardMaterial color="#C7CCD6" roughness={0.6} />
          </RoundedBox>
          {[0.36, 0.14, -0.08, -0.3].map((y, i) => (
            <RoundedBox key={y} args={[[0.86, 0.7, 0.8, 0.5][i], 0.075, 0.012]} radius={0.005} smoothness={2} position={[-0.78 - (0.86 - [0.86, 0.7, 0.8, 0.5][i]) / 2, y, 0.064]}>
              <meshStandardMaterial color="#8D93A1" roughness={0.6} />
            </RoundedBox>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
