import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Widget Phone',
  description:
    'Lapel hero object: a phone whose Home Screen widgets stand proud of the glass (ring gauge, clock, bar chart and a gold "new" widget). The clock ticks, bars bounce and the live dot blinks; hover lifts the widgets, a click pops the new one out.',
  tags: ['phone', 'widgets', 'home screen', '3d', 'hero', 'app'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  body: color('Phone body').default('#2E2E35'),
  tile: color('Widgets').default('#F3EDE2'),
  accent: color('Gold accent').default('#C9A45C'),
  screen: color('Screen').default('#0D0D0F'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', body: '#2A2A30', tile: '#E8D9B5' },
  metal: { material: 'metal', body: '#C9A45C', tile: '#F3EDE2', accent: '#8C6A2C', screen: '#141416' },
  glass: { material: 'glass', body: '#E8D9B5', tile: '#F3EDE2', screen: '#1C1C20' },
  swiss: { body: '#F5F5F0', tile: '#FFFFFF', accent: '#E3000F', screen: '#0A0A0A' },
  calm: { mood: 'calm', material: 'clay', body: '#134AA8', tile: '#EAF2FF', accent: '#FFDD00', screen: '#0F3B8C' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.9} thickness={0.6} ior={1.4} iridescence={0.3} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />;
  }
}

const Gold = ({ c, glow = 0.15 }: { c: string; glow?: number }) => (
  <meshPhysicalMaterial color={c} metalness={0.85} roughness={0.28} clearcoat={1} clearcoatRoughness={0.1} emissive={c} emissiveIntensity={glow} />
);

export default function WidgetPhone(p: P) {
  const lively = p.mood === 'lively';
  const tiles = useRef<(THREE.Group | null)[]>([]);
  const hand = useRef<THREE.Group>(null);
  const minute = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  const dot = useRef<THREE.MeshStandardMaterial>(null);
  const hero = useRef<THREE.Group>(null);
  const tileMat = p.material === 'glass' ? 'glossy' : p.material;

  // Idle: clock hands sweep, chart bars bounce, the gauge turns, the live dot blinks.
  // Hover lifts every widget off the glass (staggered); a click pops the gold widget out.
  useLoop((m) => {
    const speed = lively ? 2 : 1;
    tiles.current.forEach((g, i) => {
      if (!g) return;
      const lift = m.hover * (0.1 + i * 0.03) + (lively ? Math.max(0, wave(m.t, 1, i * 0.15)) * 0.025 : 0);
      g.position.z = g.userData.z0 + lift;
    });
    if (hand.current) hand.current.rotation.z = -cycle(m.t, speed) * Math.PI * 2;
    if (minute.current) minute.current.rotation.z = -cycle(m.t, 1) * Math.PI * 2 * 0.25 - 0.9;
    if (ring.current) ring.current.rotation.z = -cycle(m.t, 1) * Math.PI * 2;
    bars.current.forEach((b, i) => {
      if (!b) return;
      const h = 0.55 + 0.45 * (0.5 + 0.5 * wave(m.t, speed, i * 0.27));
      b.scale.y = h;
      b.position.y = b.userData.y0 + (h - 1) * 0.11;
    });
    const pop = Math.abs(pressBounce(m.pressAge));
    if (dot.current) dot.current.emissiveIntensity = 0.6 + blink(m.t, 0.3, 0.06) * 2.4 + blink(m.t, 0.8, 0.06) * (lively ? 2.4 : 0) + m.hover * 0.8 + pop * 3;
    if (hero.current) {
      hero.current.position.z = 0.09 + pop * 0.35 + m.hover * 0.16;
      hero.current.rotation.x = -pop * 0.25;
    }
  });

  const tileProps = (i: number, z0: number) => ({ ref: (el: THREE.Group | null) => void (tiles.current[i] = el), userData: { z0 } });

  return (
    <IconMotion seed={41} sway={0.1}>
      <group rotation={[0.12, -0.42, 0.06]} scale={0.9}>
        {/* gilded bezel: the kit's gold hairline frame, so the dark phone holds its silhouette */}
        <RoundedBox args={[1.64, 2.92, 0.14]} radius={0.23} smoothness={6} position={[0, 0, -0.01]}>
          <Gold c={p.accent} glow={0.05} />
        </RoundedBox>
        {/* phone body + glass */}
        <RoundedBox args={[1.56, 2.84, 0.2]} radius={0.2} smoothness={6} castShadow>
          <Surface kind={p.material} c={p.body} />
        </RoundedBox>
        <RoundedBox args={[1.4, 2.68, 0.02]} radius={0.14} smoothness={4} position={[0, 0, 0.1]}>
          <meshPhysicalMaterial color={p.screen} roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} />
        </RoundedBox>
        {/* dynamic-island pill */}
        <RoundedBox args={[0.34, 0.08, 0.02]} radius={0.04} smoothness={3} position={[0, 1.2, 0.115]}>
          <meshStandardMaterial color="#050506" roughness={0.4} />
        </RoundedBox>

        {/* ── Ring-gauge widget (large) ── */}
        <group {...tileProps(0, 0.14)} position={[0, 0.6, 0.14]}>
          <RoundedBox args={[1.22, 0.86, 0.1]} radius={0.12} smoothness={4}>
            <Surface kind={tileMat} c={p.tile} />
          </RoundedBox>
          <group position={[-0.3, 0, 0.06]}>
            <mesh>
              <torusGeometry args={[0.24, 0.045, 16, 48]} />
              <meshStandardMaterial color={p.screen} roughness={0.5} transparent opacity={0.18} />
            </mesh>
            <group ref={ring}>
              <mesh>
                <torusGeometry args={[0.24, 0.05, 16, 48, Math.PI * 1.45]} />
                <Gold c={p.accent} glow={0.25} />
              </mesh>
            </group>
          </group>
          {[0.14, -0.06, -0.22].map((y, i) => (
            <RoundedBox key={i} args={[i === 0 ? 0.42 : 0.3 - i * 0.04, i === 0 ? 0.11 : 0.06, 0.02]} radius={0.025} smoothness={2} position={[0.2 + (i === 0 ? 0.06 : 0), y, 0.06]}>
              {i === 0 ? <Gold c={p.accent} /> : <meshStandardMaterial color={p.screen} roughness={0.5} transparent opacity={0.35} />}
            </RoundedBox>
          ))}
        </group>

        {/* ── Clock widget (small) ── */}
        <group {...tileProps(1, 0.14)} position={[-0.32, -0.36, 0.14]}>
          <RoundedBox args={[0.56, 0.56, 0.1]} radius={0.1} smoothness={4}>
            <Surface kind={tileMat} c={p.tile} />
          </RoundedBox>
          <mesh position={[0, 0, 0.055]}>
            <torusGeometry args={[0.19, 0.016, 10, 40]} />
            <meshStandardMaterial color={p.screen} roughness={0.5} />
          </mesh>
          <group ref={minute} position={[0, 0, 0.07]}>
            <RoundedBox args={[0.035, 0.13, 0.02]} radius={0.012} smoothness={2} position={[0, 0.06, 0]}>
              <meshStandardMaterial color={p.screen} roughness={0.5} />
            </RoundedBox>
          </group>
          <group ref={hand} position={[0, 0, 0.08]}>
            <RoundedBox args={[0.025, 0.17, 0.02]} radius={0.01} smoothness={2} position={[0, 0.08, 0]}>
              <Gold c={p.accent} glow={0.3} />
            </RoundedBox>
          </group>
          <mesh position={[0, 0, 0.09]}>
            <cylinderGeometry args={[0.03, 0.03, 0.02, 20]} />
            <Gold c={p.accent} />
          </mesh>
        </group>

        {/* ── Bar-chart widget (small) ── */}
        <group {...tileProps(2, 0.14)} position={[0.32, -0.36, 0.14]}>
          <RoundedBox args={[0.56, 0.56, 0.1]} radius={0.1} smoothness={4}>
            <Surface kind={tileMat} c={p.tile} />
          </RoundedBox>
          {[-0.14, 0, 0.14].map((x, i) => (
            <mesh key={i} ref={(el) => void (bars.current[i] = el)} position={[x, -0.02, 0.07]} userData={{ y0: -0.02 }}>
              <boxGeometry args={[0.08, 0.26, 0.04]} />
              {i === 1 ? <Gold c={p.accent} /> : <meshStandardMaterial color={p.screen} roughness={0.5} />}
            </mesh>
          ))}
        </group>

        {/* ── Gold "new" widget (wide) with the live dot ── */}
        <group {...tileProps(3, 0.14)} position={[0, -0.98, 0.14]}>
          <group ref={hero}>
            <RoundedBox args={[1.22, 0.5, 0.12]} radius={0.12} smoothness={4}>
              <Gold c={p.accent} glow={0.12} />
            </RoundedBox>
            <mesh position={[-0.42, 0, 0.07]}>
              <sphereGeometry args={[0.07, 24, 24]} />
              <meshStandardMaterial ref={dot} color={p.tile} emissive={p.tile} emissiveIntensity={0.8} roughness={0.3} />
            </mesh>
            <RoundedBox args={[0.6, 0.08, 0.02]} radius={0.03} smoothness={2} position={[0.08, 0.06, 0.065]}>
              <meshStandardMaterial color={p.screen} roughness={0.5} />
            </RoundedBox>
            <RoundedBox args={[0.4, 0.05, 0.02]} radius={0.02} smoothness={2} position={[-0.02, -0.08, 0.065]}>
              <meshStandardMaterial color={p.screen} roughness={0.5} transparent opacity={0.55} />
            </RoundedBox>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
