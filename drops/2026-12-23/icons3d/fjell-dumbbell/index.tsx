import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Fjell Dumbbell',
  description: 'The Fjell hero dumbbell: frost plates, a glacier-blue grip and an ember collar light. It does slow reps on its own, spins its plates on hover and pumps a full rep with a flash when clicked.',
  tags: ['fitness', 'dumbbell', 'strength', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  plateColor: color('Plates').default('#DCE6EC'),
  gripColor: color('Grip').default('#2F6F8F'),
  ledColor: color('Collar light').default('#E4572E'),
  plates: num(1, 2, 1, 'Plates per side').default(2),
  mood: select(['calm', 'lively'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', plateColor: '#F2F5F7', gripColor: '#17242E' },
  chrome: { material: 'metal', plateColor: '#C9D2D9', gripColor: '#3B4A55', ledColor: '#7FD1FF' },
  ice: { material: 'glass', plateColor: '#BFE0EE', gripColor: '#2F6F8F', plates: 1 },
  ember: { plateColor: '#E4572E', gripColor: '#17242E', ledColor: '#FFD27F', mood: 'lively' },
  matcha: { plateColor: '#DCE3CC', gripColor: '#6A8D3A', ledColor: '#E85D3F', material: 'glossy' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={0.6} ior={1.4} attenuationColor={c} attenuationDistance={1.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

/** Lathe profile of a weight plate (axis = Y): bevelled rim, recessed face, raised hub. */
function plateProfile(R: number, t: number): THREE.Vector2[] {
  const h = t / 2;
  const b = Math.min(0.06, t * 0.3);
  const pts: [number, number][] = [
    [0.13, -h + 0.02], [0.2, -h - 0.015], [R * 0.58, -h + 0.03], [R * 0.7, -h + 0.03], [R * 0.76, -h],
    [R - b, -h], [R - b * 0.3, -h + b * 0.3], [R, -h + b], [R, h - b], [R - b * 0.3, h - b * 0.3], [R - b, h],
    [R * 0.76, h], [R * 0.7, h - 0.03], [R * 0.58, h - 0.03], [0.2, h + 0.015], [0.13, h - 0.02],
  ];
  return pts.map(([x, y]) => new THREE.Vector2(x, y));
}

export default function FjellDumbbell(p: P) {
  const big = useMemo(() => new THREE.LatheGeometry(plateProfile(0.58, 0.2), 72), []);
  const small = useMemo(() => new THREE.LatheGeometry(plateProfile(0.44, 0.16), 64), []);
  const lift = useRef<THREE.Group>(null);
  const spinL = useRef<THREE.Group>(null);
  const spinR = useRef<THREE.Group>(null);
  const leds = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const lively = p.mood === 'lively';
  const spin = useRef(0);
  const last = useRef(0);

  // Idle: a slow curl (lift + tilt), plates turning, collar lights breathing with a blink.
  // Hover spins the plates faster; a click pumps a full rep and flashes the lights.
  useLoop((m) => {
    const dt = Math.min(0.05, Math.max(0, m.t - last.current));
    last.current = m.t;
    const press = pressBounce(m.pressAge);
    // Plate spin integrates speed so hover can speed it up without jumps; at rest it returns via wave.
    spin.current += dt * m.hover * 4;
    // Off hover, ease to the nearest third-turn (the plates look identical there) so the rest pose returns.
    const third = (Math.PI * 2) / 3;
    if (m.hover < 0.05) spin.current += (Math.round(spin.current / third) * third - spin.current) * Math.min(1, dt * 3);
    const turn = wave(m.t, 1) * (lively ? 0.6 : 0.3) + spin.current + press * 1.2;
    if (spinL.current) spinL.current.rotation.x = turn;
    if (spinR.current) spinR.current.rotation.x = -turn;
    if (lift.current) {
      const rep = (0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 2 * (lively ? 2 : 1))) * (lively ? 0.26 : 0.2);
      lift.current.position.y = rep + Math.abs(press) * 0.25;
      lift.current.rotation.z = rep * 0.9 + press * 0.15;
    }
    const glow = 1.1 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + blink(m.t, 0.82, 0.04) * 1.6 + m.hover * 0.8 + Math.abs(press) * 3;
    leds.current.forEach((l) => l && (l.emissiveIntensity = glow));
  });

  const half = 0.62; // half-length of the grip
  const side = (dir: 1 | -1, ref: { current: THREE.Group | null }) => {
    const offs = p.plates === 2 ? [0.14, 0.33] : [0.16];
    return (
      <group position={[dir * half, 0, 0]}>
        {/* collar with the light ring */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[dir * -0.02, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.08, 40]} />
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.gripColor} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} position={[dir * -0.02, 0, 0]}>
          <torusGeometry args={[0.158, 0.034, 16, 48]} />
          <meshStandardMaterial ref={(el) => void (leds.current[dir === 1 ? 0 : 1] = el)} color={p.ledColor} emissive={p.ledColor} emissiveIntensity={1.4} roughness={0.3} toneMapped={false} />
        </mesh>
        {/* sleeve fills the plates' bore */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[dir * (p.plates === 2 ? 0.24 : 0.16), 0, 0]}>
          <cylinderGeometry args={[0.135, 0.135, p.plates === 2 ? 0.46 : 0.28, 32]} />
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.gripColor} />
        </mesh>
        <group ref={ref}>
          {offs.map((o, i) => (
            <group key={i} position={[dir * o, 0, 0]}>
              <mesh geometry={i === 0 ? big : small} rotation={[0, 0, Math.PI / 2]} castShadow>
                <Surface kind={p.material} c={p.plateColor} />
              </mesh>
              {/* three grip holes make the turn readable */}
              {[0, 1, 2].map((k) => {
                const a = (k / 3) * Math.PI * 2 + 0.4;
                const r = i === 0 ? 0.36 : 0.28;
                return (
                  <mesh key={k} position={[dir * (i === 0 ? 0.075 : 0.06), Math.cos(a) * r, Math.sin(a) * r]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.055, 0.055, 0.03, 24]} />
                    <meshStandardMaterial color={p.gripColor} roughness={0.5} />
                  </mesh>
                );
              })}
            </group>
          ))}
        </group>
        {/* end cap */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[dir * (p.plates === 2 ? 0.47 : 0.3), 0, 0]}>
          <cylinderGeometry args={[0.1, 0.12, 0.08, 32]} />
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.gripColor} />
        </mesh>
      </group>
    );
  };

  return (
    <IconMotion seed={23} float={0.05} sway={0.1}>
      <group ref={lift}>
        <group rotation={[0.3, -0.22, 0.28]} scale={p.plates === 2 ? 1.0 : 1.15}>
          {/* grip with knurled bands */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, half * 2, 40]} />
            <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.gripColor} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} rotation={[0, Math.PI / 2, 0]} position={[-0.32 + i * 0.08, 0, 0]}>
              <torusGeometry args={[0.1, 0.012, 10, 40]} />
              <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.gripColor} />
            </mesh>
          ))}
          {side(-1, spinL)}
          {side(1, spinR)}
        </group>
      </group>
    </IconMotion>
  );
}
