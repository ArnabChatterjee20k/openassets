import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Hiring Badge',
  description: 'Pomelo’s careers hero: a glossy lanyard ID badge with a citrus-slice seal and a green "open role" light. Swings on its clip, blinks and flips when clicked.',
  tags: ['hiring', 'badge', 'careers', '3d', 'id card'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  cardColor: color('Card').default('#FFF8E1'),
  sealColor: color('Citrus seal').default('#FF7A00'),
  strapColor: color('Lanyard').default('#2BB24C'),
  ledColor: color('Open light').default('#2BB24C'),
  inkColor: color('Name lines').default('#1C2B1A'),
  popColor: color('New dot').default('#FF3D7F'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', cardColor: '#FFE9A8', strapColor: '#FF3D7F' },
  metal: { material: 'metal', cardColor: '#E3E1DA', sealColor: '#D9A441', strapColor: '#FF7A00', ledColor: '#2BB24C' },
  glass: { material: 'glass', cardColor: '#FFF1C9', mood: 'calm' },
  memphis: { cardColor: '#FFE3D3', sealColor: '#FF6F91', strapColor: '#00B3A4', ledColor: '#FFC93C', inkColor: '#1A1A2E' },
  calm: { mood: 'calm', material: 'clay' },
};

type P = z.infer<typeof schema>;

function Body({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={0.6} ior={1.4} attenuationColor={c} attenuationDistance={1.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />;
  }
}

const SEGMENTS = 8;
const HOLE_Y = 0.78; // top of card, where the clip goes through

export default function HiringBadge(p: P) {
  const swing = useRef<THREE.Group>(null);
  const flip = useRef<THREE.Group>(null);
  const seal = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const sealGlow = useRef<THREE.MeshStandardMaterial>(null);
  const lively = p.mood === 'lively';

  // Idle: swings on its clip, the citrus seal turns, the "open" LED blinks.
  // Hover: wider swing and a brighter LED. Click: a full flip with a flash.
  useLoop((m) => {
    const amp = (lively ? 0.1 : 0.05) * (1 + m.hover * 1.2);
    if (swing.current) swing.current.rotation.z = wave(m.t, 1) * amp + pressBounce(m.pressAge) * 0.25;
    if (flip.current) {
      const f = Number.isFinite(m.pressAge) ? ease.out(Math.min(1, m.pressAge / 0.9)) : 1;
      flip.current.rotation.y = (f % 1) * Math.PI * 2;
    }
    if (seal.current) seal.current.rotation.z = -(m.t / 4) * Math.PI * 2 * (lively ? 0.25 : 0.125) * 1;
    const b = Math.max(blink(m.t, 0.3, 0.05), blink(m.t, 0.8, 0.05) * (lively ? 1 : 0));
    if (led.current) led.current.emissiveIntensity = 0.6 + b * 2.2 + m.hover * 1.2;
    const flash = Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 4) : 0;
    if (sealGlow.current) sealGlow.current.emissiveIntensity = 0.12 + flash * 1.5 + m.hover * 0.15;
  });

  return (
    <IconMotion seed={23} float={0.05} sway={0.12}>
      <group position={[0, 0.1, 0]}>
        {/* lanyard: two straps rising out of frame to a V */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.2, 1.55, -0.04]} rotation={[0, 0, s * -0.22]}>
            <boxGeometry args={[0.16, 0.95, 0.03]} />
            <meshPhysicalMaterial color={p.strapColor} roughness={0.6} />
          </mesh>
        ))}
        <group ref={swing} position={[0, 1.12, 0]}>
          {/* metal clip */}
          <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.1, 0.03, 16, 40]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          <RoundedBox args={[0.34, 0.26, 0.09]} radius={0.04} smoothness={4} position={[0, -0.2, 0]}>
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.28} />
          </RoundedBox>
          <group ref={flip} position={[0, -1.12, 0]}>
            {/* the card */}
            <RoundedBox args={[1.45, 1.95, 0.14]} radius={0.1} smoothness={6} position={[0, -0.12, 0]}>
              <Body kind={p.material} c={p.cardColor} />
            </RoundedBox>
            {/* slot */}
            <RoundedBox args={[0.34, 0.08, 0.12]} radius={0.035} smoothness={4} position={[0, HOLE_Y - 0.02, 0]}>
              <meshStandardMaterial color={p.inkColor} roughness={0.6} />
            </RoundedBox>
            {/* citrus seal: rind disc, pith ring, segments */}
            <group position={[0, 0.2, 0.08]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.43, 0.43, 0.06, 64]} />
                <meshPhysicalMaterial ref={sealGlow as never} color={p.sealColor} emissive={p.sealColor} emissiveIntensity={0.12} roughness={0.3} clearcoat={1} />
              </mesh>
              <mesh position={[0, 0, 0.032]}>
                <circleGeometry args={[0.36, 64]} />
                <meshStandardMaterial color="#FFF3D6" roughness={0.5} />
              </mesh>
              <group ref={seal} position={[0, 0, 0.036]}>
                {Array.from({ length: SEGMENTS }, (_, i) => (
                  <mesh key={i} rotation={[0, 0, (i / SEGMENTS) * Math.PI * 2]}>
                    <circleGeometry args={[0.31, 24, 0.06, (Math.PI * 2) / SEGMENTS - 0.12]} />
                    <meshPhysicalMaterial color={p.sealColor} roughness={0.25} clearcoat={1} />
                  </mesh>
                ))}
                <mesh position={[0, 0, 0.002]}>
                  <circleGeometry args={[0.05, 24]} />
                  <meshStandardMaterial color="#FFF3D6" />
                </mesh>
              </group>
            </group>
            {/* name + role lines */}
            <RoundedBox args={[0.9, 0.11, 0.03]} radius={0.02} smoothness={3} position={[0, -0.47, 0.075]}>
              <meshStandardMaterial color={p.inkColor} roughness={0.5} />
            </RoundedBox>
            <RoundedBox args={[0.62, 0.07, 0.03]} radius={0.015} smoothness={3} position={[0, -0.64, 0.075]}>
              <meshStandardMaterial color={p.inkColor} roughness={0.5} transparent opacity={0.45} />
            </RoundedBox>
            {/* "open role" chip with LED */}
            <RoundedBox args={[0.5, 0.15, 0.04]} radius={0.06} smoothness={4} position={[0.05, -0.88, 0.075]}>
              <meshPhysicalMaterial color={p.strapColor} roughness={0.35} clearcoat={0.6} />
            </RoundedBox>
            <mesh position={[-0.33, -0.88, 0.09]}>
              <sphereGeometry args={[0.05, 24, 24]} />
              <meshStandardMaterial ref={led} color={p.ledColor} emissive={p.ledColor} emissiveIntensity={1} roughness={0.2} />
            </mesh>
            {/* a tiny pop of grapefruit: the "new" dot */}
            <mesh position={[0.5, 0.62, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.065, 0.065, 0.03, 32]} />
              <meshPhysicalMaterial color={p.popColor} roughness={0.25} clearcoat={1} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
