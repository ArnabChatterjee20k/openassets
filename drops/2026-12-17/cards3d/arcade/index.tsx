import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Arcade',
  description: 'Project card for the Frostvale Arcade: a glossy white game controller with a glowing d-pad and buttons that blink in the seeded light.',
  tags: ['card', 'arcade', 'games', 'play', 'project'],
};

export const schema = beamSchema({ name: 'Arcade' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  tournaments: { name: 'Tournaments' },
  'mini games': { name: 'Mini Games' },
  ultraviolet: { lightMode: 'custom', light: '#B026FF' },
  'cabin lamp': { lightMode: 'custom', light: '#E4572E' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', beams: 0.65 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.32} envMapIntensity={2.2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F3F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F6F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Arcade(p: P) {
  const light = beamLight(p).color;
  const dpad = useRef<THREE.MeshStandardMaterial>(null);
  const btns = useRef<(THREE.Mesh | null)[]>([]);
  const pad = useRef<THREE.Group>(null);

  // Controller body: a rounded bar with two drooping grips, extruded and bevelled.
  const body = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.55, 0.36);
    s.lineTo(0.55, 0.36);
    s.bezierCurveTo(0.95, 0.36, 1.08, 0.1, 1.1, -0.18);
    s.bezierCurveTo(1.12, -0.5, 0.95, -0.62, 0.78, -0.56);
    s.bezierCurveTo(0.6, -0.5, 0.5, -0.22, 0.3, -0.22);
    s.lineTo(-0.3, -0.22);
    s.bezierCurveTo(-0.5, -0.22, -0.6, -0.5, -0.78, -0.56);
    s.bezierCurveTo(-0.95, -0.62, -1.12, -0.5, -1.1, -0.18);
    s.bezierCurveTo(-1.08, 0.1, -0.95, 0.36, -0.55, 0.36);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.1, bevelSegments: 8, curveSegments: 32 });
    g.translate(0, 0, -0.12);
    return g;
  }, []);

  // Idle: the d-pad breathes and the buttons take turns lighting; hover presses them faster; click jolts the pad.
  useLoop((m) => {
    const kick = pressBounce(m.pressAge);
    if (dpad.current) dpad.current.emissiveIntensity = 1.2 + (wave(m.t, 1) * 0.5 + 0.5) * 0.8 + m.hover * 0.6 + Math.abs(kick) * 2;
    btns.current.forEach((b, i) => {
      if (!b) return;
      const at = [0.2, 0.45, 0.7][i];
      const on = Math.max(blink(m.t, at, 0.06), m.hover > 0.5 ? blink(m.t, (at + 0.5) % 1, 0.06) : 0);
      (b.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + on * 2.4;
      b.position.z = 0.25 - on * 0.03;
    });
    if (pad.current) pad.current.rotation.z = kick * 0.25;
  });

  return (
    <IconMotion seed={64}>
      <group ref={pad} rotation={[0.38, -0.3, 0.06]} position={[0, -0.05, 0]} scale={1.3}>
        <mesh geometry={body}>
          <Shell finish={p.finish} />
        </mesh>
        {/* d-pad */}
        <group position={[-0.55, 0.05, 0.24]}>
          <RoundedBox args={[0.36, 0.12, 0.06]} radius={0.025} smoothness={3}>
            <meshStandardMaterial ref={dpad} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
          </RoundedBox>
          <RoundedBox args={[0.12, 0.36, 0.06]} radius={0.025} smoothness={3}>
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
          </RoundedBox>
        </group>
        {/* face buttons */}
        {[
          [0.48, 0.14],
          [0.66, 0.0],
          [0.48, -0.12],
        ].map(([x, y], i) => (
          <mesh key={i} ref={(el) => void (btns.current[i] = el)} position={[x, y, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.06, 32]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
        ))}
        {/* center pills */}
        {[-0.1, 0.1].map((x) => (
          <RoundedBox key={x} args={[0.12, 0.05, 0.04]} radius={0.02} smoothness={3} position={[x, 0.16, 0.24]}>
            <meshStandardMaterial color="#9EA6B0" roughness={0.5} />
          </RoundedBox>
        ))}
      </group>
    </IconMotion>
  );
}
