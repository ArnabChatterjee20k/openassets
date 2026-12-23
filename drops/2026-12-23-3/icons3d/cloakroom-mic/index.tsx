import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Cloakroom Mic',
  description: 'The Coat Check hero: a chunky studio mic in a yoke with a cloakroom ticket tied to it. The ticket swings and the level ring dances; hover makes it louder, a click flashes the tally light and spins the stub.',
  tags: ['podcast', 'microphone', 'studio', 'ticket', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['glossy', 'clay', 'metal', 'glass'], 'Material').default('glossy'),
  body: color('Body').default('#8A1FE0'),
  grille: color('Grille').default('#F3DFFF'),
  yoke: color('Yoke & base').default('#2C0A4A'),
  light: color('Level ring').default('#FF2E88'),
  ticketColor: color('Ticket').default('#FFD600'),
  ink: color('Ticket print').default('#2C0A4A'),
  ticket: toggle('Ticket').default(true),
  mood: select(['calm', 'live'], 'Mood').default('live'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', body: '#FF6FAE', grille: '#FFF1E2', yoke: '#5B2A86', light: '#FFD600', ticketColor: '#FBEFFF' },
  chrome: { material: 'metal', body: '#C9C4D6', grille: '#EDEAF4', yoke: '#8D86A3', light: '#B026FF' },
  glass: { material: 'glass', body: '#D9A6FF', grille: '#F7ECFF', yoke: '#4A1575', mood: 'calm' },
  acid: { body: '#C6FF00', grille: '#1D1D1D', yoke: '#1A1A1A', light: '#FF00E5', ticketColor: '#F0FFE0', ink: '#0B0B0B' },
  'mic-only': { ticket: false, mood: 'calm', body: '#E3173E', grille: '#FFE8E0', yoke: '#3F1019', light: '#F7B32B' },
};

type P = z.infer<typeof schema>;

function Skin({ kind, c, rough }: { kind: P['material']; c: string; rough?: number }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={rough ?? 0.7} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={rough ?? 0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={0.9} ior={1.35} attenuationColor={c} attenuationDistance={1.6} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={rough ?? 0.24} clearcoat={1} clearcoatRoughness={0.08} />;
  }
}

const R = 0.56;
const LEDS = 20;
/** Bar half-heights of the ticket's waveform barcode. */
const CODE = [0.05, 0.11, 0.07, 0.15, 0.1, 0.13, 0.06];

export default function CloakroomMic(p: P) {
  const geo = useMemo(() => {
    // Lower body: a rounded cup. The grille is a matching dome on top.
    const cup: THREE.Vector2[] = [new THREE.Vector2(0, -0.92)];
    for (let i = 0; i <= 14; i++) {
      const a = -Math.PI / 2 + (i / 14) * (Math.PI / 2);
      cup.push(new THREE.Vector2(0.12 + Math.cos(a) * (R - 0.12), -0.5 + Math.sin(a) * 0.42));
    }
    cup.push(new THREE.Vector2(R, -0.05), new THREE.Vector2(R - 0.03, -0.02), new THREE.Vector2(0, -0.02));
    // Core behind the grille slats.
    const core: THREE.Vector2[] = [new THREE.Vector2(0, 0.1), new THREE.Vector2(R - 0.07, 0.1), new THREE.Vector2(R - 0.07, 0.42)];
    for (let i = 1; i <= 16; i++) {
      const a = (i / 16) * (Math.PI / 2);
      core.push(new THREE.Vector2(Math.max(0, Math.cos(a) * (R - 0.07)), 0.42 + Math.sin(a) * (R - 0.07)));
    }
    // Yoke: a U that holds the capsule at its middle.
    const u: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      u.push(new THREE.Vector3(Math.cos(a) * 0.82, -0.32 + Math.sin(a) * 0.82, 0));
    }
    const yoke = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.82, 0.02, 0), ...u, new THREE.Vector3(0.82, 0.02, 0)]), 80, 0.07, 20, false);
    // Ticket stub: clipped top, bitten sides, punched hole.
    const s = new THREE.Shape();
    s.moveTo(-0.17, 0);
    s.lineTo(0.17, 0);
    s.lineTo(0.29, -0.13);
    s.lineTo(0.29, -0.5);
    s.absarc(0.29, -0.56, 0.06, Math.PI / 2, -Math.PI / 2, false);
    s.lineTo(0.29, -0.98);
    s.lineTo(-0.29, -0.98);
    s.lineTo(-0.29, -0.62);
    s.absarc(-0.29, -0.56, 0.06, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(-0.29, -0.13);
    s.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, -0.13, 0.055, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const stub = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 20 });
    stub.translate(0, 0.13, -0.0175);
    // Ribs: an arch over the dome in the yz plane, extruded from a rounded bar.
    const arch = (r: number, half: number, thick: number) => {
      const path: THREE.Vector3[] = [new THREE.Vector3(0, 0.14, r)];
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI;
        path.push(new THREE.Vector3(0, 0.42 + Math.sin(a) * r, Math.cos(a) * r));
      }
      path.push(new THREE.Vector3(0, 0.14, -r));
      const bar = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 90, thick, 20, false);
      bar.scale(half / thick, 1, 1);
      return bar;
    };
    return { cup: new THREE.LatheGeometry(cup, 72), core: new THREE.LatheGeometry(core, 72), yoke, stub, spine: arch(R - 0.005, 0.085, 0.045), rib: arch(R - 0.02, 0.034, 0.034) };
  }, []);

  // Grille slats: horizontal rings that follow the dome.
  const slats = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => {
        const y = 0.165 + i * 0.074;
        const over = Math.max(0, y - 0.42);
        return { y, r: over ? Math.sqrt(Math.max(0.01, (R - 0.03) ** 2 - over ** 2)) : R - 0.03 };
      }),
    [],
  );

  const stub = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const tally = useRef<THREE.MeshStandardMaterial>(null);
  const leds = useRef<(THREE.Mesh | null)[]>([]);
  const head = useRef<THREE.Group>(null);
  const live = p.mood === 'live';

  useLoop((m) => {
    const hop = pressBounce(m.pressAge);
    const loud = (live ? 1 : 0.45) + m.hover * 0.8;
    if (stub.current) stub.current.rotation.z = 0.1 + wave(m.t, 1) * (live ? 0.16 : 0.08) * (1 + m.hover * 0.8) + hop * 0.5;
    if (spin.current) {
      const f = Number.isFinite(m.pressAge) ? ease.out(Math.min(1, m.pressAge / 1.1)) : 0;
      spin.current.rotation.y = (f % 1) * Math.PI * 4;
    }
    // The capsule nods in its yoke, like someone leaning in to talk.
    if (head.current) head.current.rotation.x = 0.05 + wave(m.t, 2) * 0.05 * loud + hop * 0.12;
    if (tally.current) tally.current.emissiveIntensity = 0.15 + (wave(m.t, 2) * 0.5 + 0.5) * 0.35 + blink(m.t, 0.55, 0.05) * 1.2 + m.hover * 0.6 + Math.abs(hop) * 4;
    // Level ring: two travelling waves so it never looks like a simple chase.
    leds.current.forEach((d, i) => {
      if (!d) return;
      const a = i / LEDS;
      const v = 0.5 + 0.28 * wave(m.t, 4, a * 2) + 0.22 * wave(m.t, 7, -a * 3);
      const level = Math.min(1, v * loud);
      d.scale.set(1, 0.55 + level * 0.9, 1);
      (d.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.05 + level * 0.55;
    });
  });

  return (
    <IconMotion seed={12} float={0.05} sway={0.12}>
      <group position={[-0.1, 0.24, 0]} rotation={[0.06, -0.22, -0.06]} scale={1.14}>
        {/* foot and stem */}
        <mesh position={[0, -1.4, 0]} castShadow>
          <cylinderGeometry args={[0.56, 0.62, 0.12, 64]} />
          <Skin kind={p.material === 'glass' ? 'glossy' : p.material} c={p.yoke} />
        </mesh>
        <mesh position={[0, -1.24, 0]}>
          <cylinderGeometry args={[0.09, 0.12, 0.3, 32]} />
          <Skin kind={p.material === 'glass' ? 'glossy' : p.material} c={p.yoke} />
        </mesh>
        <mesh geometry={geo.yoke} castShadow>
          <Skin kind={p.material === 'glass' ? 'glossy' : p.material} c={p.yoke} />
        </mesh>
        {/* yoke thumb screws */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.8, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.14, 0.14, 0.2, 40]} />
              <Skin kind={p.material === 'glass' ? 'glossy' : p.material} c={p.grille} />
            </mesh>
          </group>
        ))}

        <group ref={head} rotation={[0.05, 0, 0]}>
          <mesh geometry={geo.cup} castShadow>
            <Skin kind={p.material} c={p.body} />
          </mesh>
          {/* level ring between cup and grille */}
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[R - 0.03, R - 0.03, 0.18, 64]} />
            <meshStandardMaterial color="#16031F" roughness={0.5} />
          </mesh>
          {Array.from({ length: LEDS }, (_, i) => {
            const a = (i / LEDS) * Math.PI * 2;
            return (
              <mesh key={i} ref={(el) => void (leds.current[i] = el)} position={[Math.sin(a) * (R - 0.02), 0.05, Math.cos(a) * (R - 0.02)]} rotation={[0, a, 0]}>
                <boxGeometry args={[0.09, 0.1, 0.03]} />
                <meshStandardMaterial color={p.light} emissive={p.light} emissiveIntensity={0.9} roughness={0.35} />
              </mesh>
            );
          })}
          {/* grille: dark core, stacked slats, crossbar */}
          <mesh geometry={geo.core}>
            <meshStandardMaterial color={p.yoke} roughness={0.6} />
          </mesh>
          {slats.map((s, i) => (
            <mesh key={i} position={[0, s.y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[s.r - 0.015, 0.024, 14, 72]} />
              <Skin kind={p.material === 'glass' ? 'glossy' : p.material} c={p.grille} />
            </mesh>
          ))}
          {/* ribs over the dome: a wide spine flanked by thinner bars, front to back */}
          {[-1, 0, 1].map((k) => (
            <mesh key={k} geometry={k ? geo.rib : geo.spine} rotation={[0, k * 0.95, 0]} castShadow>
              <Skin kind={p.material === 'glass' ? 'glossy' : p.material} c={k ? p.grille : p.body} />
            </mesh>
          ))}
          {/* collar where the grille meets the level ring */}
          <mesh position={[0, 0.155, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[R - 0.02, 0.042, 18, 80]} />
            <Skin kind={p.material === 'glass' ? 'glossy' : p.material} c={p.grille} />
          </mesh>
          {/* tally light on the cup */}
          <mesh position={[0, -0.3, R - 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.06, 40]} />
            <meshStandardMaterial color="#16031F" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.3, R + 0.005]} scale={[1, 1, 0.5]}>
            <sphereGeometry args={[0.09, 32, 24]} />
            <meshStandardMaterial ref={tally} color={p.light} emissive={p.light} emissiveIntensity={1.1} roughness={0.25} />
          </mesh>
        </group>

        {/* cloakroom ticket tied to the right-hand screw */}
        {p.ticket && (
          <group position={[0.92, 0.02, 0.12]}>
            <group ref={stub} rotation={[0, 0, 0.1]}>
              <mesh position={[0, -0.12, 0]} scale={[0.5, 1, 1]}>
                <torusGeometry args={[0.14, 0.016, 12, 48]} />
                <meshStandardMaterial color={p.grille} roughness={0.7} />
              </mesh>
              <group ref={spin} position={[0, -0.24, 0]}>
                <mesh geometry={geo.stub} castShadow>
                  <Skin kind={p.material === 'metal' || p.material === 'glass' ? 'glossy' : p.material} c={p.ticketColor} rough={0.45} />
                </mesh>
                {/* printed on both sides: the number one, tear line, waveform barcode */}
                {[1, -1].map((side) => (
                  <group key={side} rotation={[0, side > 0 ? 0 : Math.PI, 0]}>
                    <RoundedBox args={[0.075, 0.27, 0.016]} radius={0.007} smoothness={3} position={[0.015, -0.25, 0.034]}>
                      <meshStandardMaterial color={p.ink} roughness={0.5} />
                    </RoundedBox>
                    <RoundedBox args={[0.12, 0.062, 0.016]} radius={0.007} smoothness={3} position={[-0.033, -0.158, 0.034]} rotation={[0, 0, 0.7]}>
                      <meshStandardMaterial color={p.ink} roughness={0.5} />
                    </RoundedBox>
                    {[-0.15, -0.05, 0.05, 0.15].map((x) => (
                      <mesh key={x} position={[x, -0.43, 0.032]}>
                        <boxGeometry args={[0.055, 0.014, 0.008]} />
                        <meshStandardMaterial color={p.ink} roughness={0.5} />
                      </mesh>
                    ))}
                    {CODE.map((h, i) => (
                      <RoundedBox key={i} args={[0.034, h * 2, 0.014]} radius={0.006} smoothness={3} position={[-0.195 + i * 0.065, -0.645, 0.034]}>
                        <meshStandardMaterial color={p.ink} roughness={0.5} />
                      </RoundedBox>
                    ))}
                  </group>
                ))}
              </group>
            </group>
          </group>
        )}
      </group>
    </IconMotion>
  );
}
