import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Focus Melt',
  description: 'Project card for the 25-minute focus session: a white wind-up kitchen timer with the time left glowing round its dial. The light is seeded by the project name.',
  tags: ['card', 'timer', 'focus', 'pomodoro', 'feature'],
};

export const schema = beamSchema({ name: 'Focus Melt' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
  minutes: num(5, 55, 5, 'Minutes left').default(25),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'deep-work': { name: 'Deep Work Hour', minutes: 50 },
  'five-minute-tidy': { name: 'Five Minute Tidy', minutes: 5 },
  mango: { lightMode: 'custom', light: '#FFB627' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome', minutes: 40 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E9EF" metalness={0.72} roughness={0.26} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const TAU = Math.PI * 2;

export default function FocusMelt(p: P) {
  const light = beamLight(p).color;
  const sweep = (p.minutes / 60) * TAU;
  const body = useMemo(() => {
    // Pebble-shaped case, turned on a lathe, then laid to face the camera.
    const pts: THREE.Vector2[] = [new THREE.Vector2(0, -0.32)];
    for (let i = 0; i <= 28; i++) {
      const a = -Math.PI / 2 + (i / 28) * Math.PI;
      pts.push(new THREE.Vector2(0.68 + Math.cos(a) * 0.24, Math.sin(a) * 0.32));
    }
    pts.push(new THREE.Vector2(0.62, 0.27), new THREE.Vector2(0, 0.27));
    return new THREE.LatheGeometry(pts, 96);
  }, []);
  const knob = useRef<THREE.Group>(null);
  const arc = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the knob ticks back and forth like a wound spring and the arc breathes.
  // Hover winds it further; a click rings it.
  useLoop((m) => {
    const ring = pressBounce(m.pressAge);
    if (knob.current) knob.current.rotation.z = -sweep - wave(m.t, 1) * 0.6 - m.hover * 0.35 + ring * 0.8;
    if (arc.current) arc.current.emissiveIntensity = 1.5 + wave(m.t, 2, 0.1) * 0.5 + m.hover * 0.7 + Math.abs(ring) * 2;
  });

  return (
    <IconMotion seed={57}>
      <group position={[0, -0.14, 0]} rotation={[-0.12, 0.3, 0]} scale={1.02}>
        <mesh geometry={body} rotation={[Math.PI / 2, 0, 0]}>
          <Shell finish={p.finish} />
        </mesh>
        {/* Minute marks */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = Math.PI / 2 - (i / 12) * TAU;
          const long = i % 3 === 0;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.28]} rotation={[0, 0, a]}>
              <boxGeometry args={[long ? 0.09 : 0.05, 0.022, 0.02]} />
              <meshStandardMaterial color="#8E929E" roughness={0.5} />
            </mesh>
          );
        })}
        {/* Time left: runs clockwise from twelve */}
        <mesh position={[0, 0, 0.29]} rotation={[0, 0, Math.PI / 2 - sweep]}>
          <torusGeometry args={[0.6, 0.052, 24, 128, sweep]} />
          <meshStandardMaterial ref={arc} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
        <group ref={knob} position={[0, 0, 0.3]} rotation={[0, 0, -sweep]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.27, 0.3, 0.1, 64]} />
            <Shell finish={p.finish} color="#E4E5EA" />
          </mesh>
          <mesh position={[0, 0.02, 0.11]} scale={[1, 1, 1.1]}>
            <capsuleGeometry args={[0.062, 0.36, 10, 24]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.2, 0.175]}>
            <sphereGeometry args={[0.028, 20, 20]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.6} />
          </mesh>
        </group>
        {/* Two stub feet keep it from rolling off the counter. */}
        {[-0.42, 0.42].map((x) => (
          <mesh key={x} position={[x, -0.84, 0]} rotation={[0, 0, x * 0.7]}>
            <capsuleGeometry args={[0.085, 0.12, 10, 24]} />
            <Shell finish={p.finish} color="#E4E5EA" />
          </mesh>
        ))}
        <mesh position={[0, 0.98, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.12, 40]} />
          <Shell finish={p.finish} color="#E4E5EA" />
        </mesh>
      </group>
    </IconMotion>
  );
}
