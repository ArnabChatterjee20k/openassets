import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Teammate Bot',
  description:
    'Ensemble’s hero: a friendly robot teammate head with a dark visor, glowing eyes, an antenna bulb and a staff badge on a lanyard. Blinks, bobs its antenna and swings its badge; brightens on hover and flashes on click.',
  tags: ['robot', 'ai', 'teammate', 'agent', 'hero', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  body: color('Head').default('#FFE45C'),
  visor: color('Visor').default('#111114'),
  eyes: color('Eyes + status light').default('#00D1A0'),
  badge: color('Badge').default('#FF5C8A'),
  lanyard: color('Lanyard').default('#5C8AFF'),
  mood: select(['on-shift', 'calm'], 'Mood').default('on-shift'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', body: '#FFFDF2', badge: '#FFE45C', lanyard: '#FF5C8A' },
  pink: { body: '#FF5C8A', badge: '#FFE45C', lanyard: '#000000', eyes: '#FFE45C' },
  metal: { material: 'metal', body: '#E4E8EF', badge: '#C9A45C', lanyard: '#1C1C20', eyes: '#7FD1FF' },
  glass: { material: 'glass', body: '#BFD3FF', badge: '#FF5C8A', eyes: '#00D1A0' },
  calm: { mood: 'calm', body: '#5C8AFF', badge: '#FFE45C', lanyard: '#FF5C8A', eyes: '#FFFDF2' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.36} metalness={1} envMapIntensity={1.4} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={0.92} thickness={1.2} ior={1.4} iridescence={0.3} attenuationColor={c} attenuationDistance={1.6} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.24} clearcoat={1} clearcoatRoughness={0.08} />;
  }
}

export default function TeammateBot(p: P) {
  const onShift = p.mood === 'on-shift';
  const eyeL = useRef<THREE.Group>(null);
  const eyeR = useRef<THREE.Group>(null);
  const eyeMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const antenna = useRef<THREE.Group>(null);
  const bulb = useRef<THREE.MeshStandardMaterial>(null);
  const badge = useRef<THREE.Group>(null);
  const dot = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: blink, antenna bob, badge swing, status dot pulse.
  // Hover: eyes brighten, antenna lifts. Click: eyes flash, badge flips.
  useLoop((m) => {
    const bounce = pressBounce(m.pressAge);
    const flash = Math.abs(bounce);
    const b = Math.max(blink(m.t, 0.82, 0.03), onShift ? blink(m.t, 0.32, 0.025) : 0);
    const squint = 1 - b * 0.9;
    eyeL.current?.scale.set(1, Math.max(0.08, squint), 1);
    eyeR.current?.scale.set(1, Math.max(0.08, squint), 1);
    eyeMats.current.forEach((mat) => {
      if (mat) mat.emissiveIntensity = (onShift ? 1.6 : 1) + m.hover * 1.4 + flash * 3;
    });
    if (antenna.current) {
      antenna.current.position.y = 0.04 * wave(m.t, onShift ? 2 : 1) + m.hover * 0.08;
      antenna.current.rotation.z = 0.12 * wave(m.t, 1, 0.25) - bounce * 0.4;
    }
    if (bulb.current) bulb.current.emissiveIntensity = 0.35 + (0.5 + 0.5 * wave(m.t, onShift ? 4 : 2)) * 0.6 + m.hover * 0.8 + flash * 2;
    if (badge.current) {
      badge.current.rotation.z = 0.1 * wave(m.t, 1, 0.1);
      badge.current.rotation.y = bounce * 2.2;
    }
    if (dot.current) dot.current.emissiveIntensity = 1 + (onShift ? (0.5 + 0.5 * wave(m.t, 2)) * 2 : 0.4);
  });

  return (
    <IconMotion seed={41}>
      <group position={[0, 0.24, 0]} rotation={[0.05, -0.28, 0]} scale={0.9}>
        {/* head */}
        <RoundedBox args={[1.9, 1.5, 1.4]} radius={0.38} smoothness={6} castShadow>
          <Surface kind={p.material} c={p.body} />
        </RoundedBox>
        {/* ear pods */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 1.0, -0.02, 0]} rotation={[0, 0, (s * Math.PI) / 2]}>
            <mesh>
              <cylinderGeometry args={[0.28, 0.3, 0.18, 40]} />
              <Surface kind={p.material} c={p.badge} />
            </mesh>
            <mesh position={[0, -0.095, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.19, 0.035, 12, 40]} />
              <meshStandardMaterial color="#1A1A1E" roughness={0.4} />
            </mesh>
          </group>
        ))}
        {/* visor */}
        <RoundedBox args={[1.5, 0.82, 0.2]} radius={0.09} smoothness={5} position={[0, 0.08, 0.64]}>
          <meshPhysicalMaterial color={p.visor} roughness={0.12} clearcoat={1} clearcoatRoughness={0.04} />
        </RoundedBox>
        {/* eyes: pill shapes on the visor */}
        {[-0.34, 0.34].map((x, i) => (
          <group key={i} ref={i === 0 ? eyeL : eyeR} position={[x, 0.1, 0.75]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.1, 0.18, 8, 24]} />
              <meshStandardMaterial
                ref={(el) => void (eyeMats.current[i] = el)}
                color={p.eyes}
                emissive={p.eyes}
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
        {/* smile */}
        <mesh position={[0, -0.14, 0.75]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.14, 0.03, 10, 32, Math.PI]} />
          <meshStandardMaterial color={p.eyes} emissive={p.eyes} emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
        {/* antenna */}
        <group ref={antenna}>
          <group position={[0.15, 0.75, 0]}>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.04, 0.05, 0.42, 16]} />
              <meshStandardMaterial color="#2A2A30" roughness={0.35} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.48, 0]}>
              <sphereGeometry args={[0.15, 32, 32]} />
              <meshStandardMaterial ref={bulb} color={p.badge} emissive={p.badge} emissiveIntensity={0.6} roughness={0.25} />
            </mesh>
          </group>
        </group>
        {/* lanyard + staff badge hanging below the chin */}
        <group position={[0, -0.72, 0.5]}>
          <mesh position={[-0.15, -0.14, 0]} rotation={[0, 0, 0.82]}>
            <boxGeometry args={[0.07, 0.42, 0.02]} />
            <meshStandardMaterial color={p.lanyard} roughness={0.6} />
          </mesh>
          <mesh position={[0.15, -0.14, 0]} rotation={[0, 0, -0.82]}>
            <boxGeometry args={[0.07, 0.42, 0.02]} />
            <meshStandardMaterial color={p.lanyard} roughness={0.6} />
          </mesh>
          <group ref={badge} position={[0, -0.28, 0.04]}>
            <mesh position={[0, -0.02, 0]}>
              <torusGeometry args={[0.055, 0.018, 10, 24]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
            </mesh>
            <group position={[0, -0.44, 0]} scale={1.22}>
              <RoundedBox args={[0.62, 0.6, 0.06]} radius={0.06} smoothness={4}>
                <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.badge} />
              </RoundedBox>
              {/* slot */}
              <RoundedBox args={[0.2, 0.05, 0.07]} radius={0.02} smoothness={3} position={[0, 0.21, 0]}>
                <meshStandardMaterial color="#111114" roughness={0.5} />
              </RoundedBox>
              {/* photo square + name lines */}
              <mesh position={[-0.14, 0.0, 0.032]}>
                <planeGeometry args={[0.18, 0.2]} />
                <meshStandardMaterial color="#FFFDF2" roughness={0.6} />
              </mesh>
              <mesh position={[0.11, 0.05, 0.032]}>
                <planeGeometry args={[0.22, 0.045]} />
                <meshStandardMaterial color="#111114" />
              </mesh>
              <mesh position={[0.09, -0.04, 0.032]}>
                <planeGeometry args={[0.18, 0.035]} />
                <meshStandardMaterial color="#111114" transparent opacity={0.55} />
              </mesh>
              {/* on-shift status dot */}
              <mesh position={[0.18, -0.18, 0.04]}>
                <sphereGeometry args={[0.045, 20, 20]} />
                <meshStandardMaterial ref={dot} color={p.eyes} emissive={p.eyes} emissiveIntensity={1.5} toneMapped={false} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
