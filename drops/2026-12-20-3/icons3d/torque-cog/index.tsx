import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Torque Cog',
  description: 'Hero object for Torque, the native editor: a chunky bevelled cog with a dark screen hub and a glowing block cursor. Ticks one tooth per beat while the cursor blinks; spins up on hover, kicks and flashes on click.',
  tags: ['hero', 'editor', 'cog', 'cursor', 'developer', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  cogColor: color('Cog').default('#C6FF00'),
  hubColor: color('Screen hub').default('#141414'),
  cursorColor: color('Cursor').default('#C6FF00'),
  ringColor: color('Ring light').default('#FF00E5'),
  mood: select(['calm', 'overclocked'], 'Mood').default('overclocked'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', cogColor: '#F0FFE0', ringColor: '#00F0FF' },
  chrome: { material: 'metal', cogColor: '#D6DAE0', cursorColor: '#C6FF00', ringColor: '#FF00E5' },
  glass: { material: 'glass', cogColor: '#B8FBFF', cursorColor: '#C6FF00', ringColor: '#FF00E5' },
  ultraviolet: { cogColor: '#B026FF', cursorColor: '#FFD600', ringColor: '#FF2E88', hubColor: '#12001F' },
  calm: { mood: 'calm', material: 'clay', cogColor: '#FF00E5', ringColor: '#C6FF00' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.15} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={0.4} ior={1.3} iridescence={0.3} attenuationColor={c} attenuationDistance={3} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.24} clearcoat={1} clearcoatRoughness={0.06} />;
  }
}

const TEETH = 10;
const STEP = (Math.PI * 2) / TEETH;

export default function TorqueCog(p: P) {
  // Cog profile: trapezoid teeth on a ring, with a round hole for the hub.
  const cog = useMemo(() => {
    const R = 1.02;
    const r = 0.84;
    const s = new THREE.Shape();
    for (let i = 0; i < TEETH; i++) {
      const a = i * STEP;
      const pts: [number, number][] = [
        [a - STEP * 0.3, r],
        [a - STEP * 0.17, R],
        [a + STEP * 0.17, R],
        [a + STEP * 0.3, r],
      ];
      pts.forEach(([ang, rad], k) => {
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        if (i === 0 && k === 0) s.moveTo(x, y);
        else s.lineTo(x, y);
      });
      // root arc to the next tooth
      s.absarc(0, 0, r, a + STEP * 0.3, a + STEP * 0.7, false);
    }
    s.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.6, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 6, curveSegments: 24 });
    g.center();
    return g;
  }, []);

  const wheel = useRef<THREE.Group>(null);
  const cursor = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const spark = useRef<THREE.Mesh>(null);
  const hot = p.mood === 'overclocked';

  useLoop((m) => {
    // Tick one tooth per beat: eased steps, a whole number of teeth per loop (seamless).
    const steps = hot ? 8 : 4;
    const u = cycle(m.t, 1) * steps;
    const k = Math.floor(u);
    const f = ease.backOut(Math.min(1, (u - k) * 3));
    const kick = pressBounce(m.pressAge);
    if (wheel.current) wheel.current.rotation.z = -(k + f) * STEP - m.hover * m.t * 1.2 - kick * 1.4;
    // Cursor blinks twice a second, solid on the rest pose; hover makes it steady and bright.
    const on = cycle(m.t, 8) < 0.62 ? 1 : 0.08;
    if (cursor.current) {
      const mat = cursor.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = Math.max(on, m.hover) * (hot ? 0.75 : 0.55) + Math.abs(kick) * 1.5;
      cursor.current.scale.y = 1 + Math.abs(kick) * 0.25;
    }
    if (ring.current) ring.current.emissiveIntensity = 0.9 + (wave(m.t, 2) * 0.5 + 0.5) * 0.9 + m.hover * 1.2 + blink(m.t, 0.75, 0.04) * (hot ? 2 : 0.6);
    // A spark ring flashes out from the hub once per loop (the "frame" landing).
    if (spark.current) {
      const s = cycle(m.t, 1, 0.25);
      const live = hot ? 1 : 0.4;
      spark.current.scale.setScalar(0.6 + s * 1.4);
      (spark.current.material as THREE.MeshBasicMaterial).opacity = (1 - s) ** 2 * 0.55 * live * (s > 0.02 ? 1 : 0);
    }
  });

  return (
    <IconMotion seed={41}>
      <group rotation={[0.22, -0.42, 0.04]} scale={1.08}>
        <group ref={wheel}>
          <mesh geometry={cog} castShadow>
            <Surface kind={p.material} c={p.cogColor} />
          </mesh>
          {/* bolt heads on the face */}
          {Array.from({ length: 5 }, (_, i) => {
            const a = (i / 5) * Math.PI * 2 + 0.3;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.05, 20]} />
                <meshStandardMaterial color="#cfd3d8" metalness={1} roughness={0.3} />
              </mesh>
            );
          })}
        </group>

        {/* Screen hub: does not turn, so the cursor stays upright */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.44, 64]} />
          <meshPhysicalMaterial color={p.hubColor} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
        </mesh>
        <mesh position={[0, 0, 0.225]}>
          <torusGeometry args={[0.58, 0.035, 20, 96]} />
          <meshStandardMaterial ref={ring} color={p.ringColor} emissive={p.ringColor} emissiveIntensity={1.4} roughness={0.35} />
        </mesh>
        {/* code lines + block cursor on the screen */}
        <RoundedBox args={[0.34, 0.07, 0.03]} radius={0.015} smoothness={3} position={[-0.17, 0.17, 0.235]}>
          <meshStandardMaterial color="#F0FFE0" emissive="#F0FFE0" emissiveIntensity={0.25} />
        </RoundedBox>
        <RoundedBox args={[0.22, 0.07, 0.03]} radius={0.015} smoothness={3} position={[-0.23, 0.0, 0.235]}>
          <meshStandardMaterial color={p.ringColor} emissive={p.ringColor} emissiveIntensity={0.5} />
        </RoundedBox>
        <RoundedBox args={[0.3, 0.07, 0.03]} radius={0.015} smoothness={3} position={[-0.19, -0.17, 0.235]}>
          <meshStandardMaterial color="#F0FFE0" emissive="#F0FFE0" emissiveIntensity={0.25} />
        </RoundedBox>
        <mesh ref={cursor} position={[0.2, 0, 0.25]}>
          <boxGeometry args={[0.14, 0.38, 0.05]} />
          <meshStandardMaterial color={p.cursorColor} emissive={p.cursorColor} emissiveIntensity={0.75} roughness={0.4} toneMapped={false} />
        </mesh>
        <mesh ref={spark} position={[0, 0, 0.3]}>
          <ringGeometry args={[0.6, 0.64, 96]} />
          <meshBasicMaterial color={p.cursorColor} transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </IconMotion>
  );
}
