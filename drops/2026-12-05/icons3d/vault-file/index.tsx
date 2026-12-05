import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Vault File',
  description:
    'Deadbolt hero: the vault.bolt file as a chunky dog-eared tile with a deadbolt dial on its face. The dial ticks, an acid scan line sweeps the masked entries and the LED blinks; hover slides the bolt out, click spins the dial with a flash.',
  tags: ['vault', 'file', 'lock', 'security', 'hero', '3d'],
};

export const schema = z.object({
  material: select(['glossy', 'clay', 'metal', 'glass']).default('glossy'),
  bodyColor: color('File body').default('#EEF5E4'),
  dialColor: color('Dial').default('#1E1E1E'),
  accent: color('Key light').default('#C6FF00'),
  agent: color('Agent accent').default('#FF00E5'),
  led: color('Status LED').default('#00F0FF'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  midnight: { bodyColor: '#2B2B2B', dialColor: '#D9DDD2', material: 'glossy' },
  clay: { material: 'clay', bodyColor: '#E4FF8A', dialColor: '#1E1E1E', accent: '#FF00E5', agent: '#00B8C4' },
  chrome: { material: 'metal', bodyColor: '#C9CED6', dialColor: '#2A2A2A', accent: '#C6FF00' },
  ultraviolet: { bodyColor: '#2A0A45', dialColor: '#F2E6FF', accent: '#FF2E88', agent: '#FFD600', led: '#B026FF' },
  calm: { mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={1.4} ior={1.4} iridescence={0.35} attenuationColor={c} attenuationDistance={2.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
  }
}

const W = 1.5;
const H = 1.9;
const EAR = 0.42;
const DEPTH = 0.3;

export default function VaultFile(p: P) {
  // Page silhouette with the top-right corner cut off for the dog-ear.
  const body = useMemo(() => {
    const s = new THREE.Shape();
    const r = 0.12;
    s.moveTo(-W / 2 + r, -H / 2);
    s.lineTo(W / 2 - r, -H / 2);
    s.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + r);
    s.lineTo(W / 2, H / 2 - EAR);
    s.lineTo(W / 2 - EAR, H / 2);
    s.lineTo(-W / 2 + r, H / 2);
    s.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - r);
    s.lineTo(-W / 2, -H / 2 + r);
    s.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + r, -H / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 6, curveSegments: 12 });
    g.translate(0, 0, -DEPTH / 2);
    return g;
  }, []);

  // The folded flap that sits on the cut corner.
  const flap = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(W / 2 - EAR, H / 2);
    s.lineTo(W / 2 - EAR, H / 2 - EAR + 0.04);
    s.quadraticCurveTo(W / 2 - EAR, H / 2 - EAR, W / 2 - EAR + 0.04, H / 2 - EAR);
    s.lineTo(W / 2, H / 2 - EAR);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4 });
    return g;
  }, []);

  // Keyhole shape for the dial's centre.
  const keyhole = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0.04, 0.07, 0, Math.PI * 2, false);
    const slot = new THREE.Shape();
    slot.moveTo(-0.035, 0.0);
    slot.lineTo(0.035, 0.0);
    slot.lineTo(0.055, -0.15);
    slot.lineTo(-0.055, -0.15);
    slot.closePath();
    const opts = { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 3 };
    return [new THREE.ExtrudeGeometry(s, opts), new THREE.ExtrudeGeometry(slot, opts)];
  }, []);

  const lively = p.mood === 'lively';
  const dial = useRef<THREE.Group>(null);
  const scan = useRef<THREE.Mesh>(null);
  const scanMat = useRef<THREE.MeshStandardMaterial>(null);
  const ledMat = useRef<THREE.MeshStandardMaterial>(null);
  const keyMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const bolt = useRef<THREE.Group>(null);

  const faceZ = DEPTH / 2 + 0.06;
  const dialY = -0.34;

  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const hit = Math.abs(press);
    // Dial: ticks in 8 detents per loop (like a combination being dialled), click spins it.
    if (dial.current) {
      const steps = lively ? 8 : 4;
      const u = cycle(m.t, 1) * steps;
      const k = Math.floor(u);
      const f = u - k;
      const settle = f < 0.35 ? 1 - Math.pow(1 - f / 0.35, 3) : 1;
      const spin = Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 2.5) * Math.PI * 2 : 0;
      dial.current.rotation.z = -((k + settle) / steps) * Math.PI * 2 - spin;
    }
    // Scan line sweeps top to bottom across the entries, twice per loop when lively.
    if (scan.current && scanMat.current) {
      const s = cycle(m.t, lively ? 2 : 1);
      scan.current.position.y = 0.8 - s * 0.6;
      const a = Math.sin(Math.PI * s);
      scan.current.scale.x = 0.25 + a * 0.75;
      scanMat.current.opacity = a * (0.85 + m.hover * 0.15);
      scanMat.current.emissiveIntensity = 1.5 + a * 2 + m.hover;
    }
    if (ledMat.current) ledMat.current.emissiveIntensity = 0.4 + Math.max(blink(m.t, 0.2, 0.05), blink(m.t, 0.7, 0.05)) * 3.5;
    // Kept low: acid green clips to yellow when the emissive is pushed hard.
    const kg = 0.45 + (wave(m.t, 2) * 0.5 + 0.5) * 0.35 + m.hover * 0.5 + hit * 2;
    keyMats.current.forEach((km) => {
      if (km) km.emissiveIntensity = kg;
    });
    // Hover slides the deadbolt out of the right edge.
    if (bolt.current) bolt.current.position.x = W / 2 - 0.12 + m.hover * 0.32 + (lively ? (wave(m.t, 1) * 0.5 + 0.5) * 0.04 : 0);
  });

  return (
    <IconMotion seed={41} sway={0.1}>
      <group rotation={[0.12, -0.38, 0.04]} position={[0, 0.02, 0]} scale={1.08}>
        {/* deadbolt behind the body so it slides out from inside */}
        <group ref={bolt} position={[W / 2 - 0.12, dialY, 0]}>
          <RoundedBox args={[0.5, 0.2, 0.18]} radius={0.06} smoothness={4}>
            <meshStandardMaterial color="#C9CDD4" metalness={1} roughness={0.25} />
          </RoundedBox>
        </group>

        <mesh geometry={body}>
          <Surface kind={p.material} c={p.bodyColor} />
        </mesh>
        <mesh geometry={flap} position={[0, 0, DEPTH / 2 + 0.06]}>
          <meshPhysicalMaterial color={p.accent} roughness={0.3} clearcoat={1} emissive={p.accent} emissiveIntensity={0.25} />
        </mesh>

        {/* masked entries: a password row, an API key row, an agent grant row */}
        {[
          { y: 0.68, w: 0.62, c: p.dialColor },
          { y: 0.5, w: 0.86, c: p.dialColor },
          { y: 0.32, w: 0.5, c: p.agent },
        ].map((r, i) => (
          <group key={i} position={[-W / 2 + 0.22, r.y, faceZ]}>
            <mesh position={[0.04, 0, 0]}>
              <sphereGeometry args={[0.045, 20, 20]} />
              <meshStandardMaterial color={r.c} emissive={i === 2 ? p.agent : '#000000'} emissiveIntensity={i === 2 ? 1.2 : 0} roughness={0.35} />
            </mesh>
            <RoundedBox args={[r.w, 0.07, 0.03]} radius={0.03} smoothness={3} position={[0.16 + r.w / 2, 0, 0]}>
              <meshStandardMaterial color={r.c} roughness={0.4} transparent opacity={i === 2 ? 0.9 : 0.55} emissive={i === 2 ? p.agent : '#000000'} emissiveIntensity={i === 2 ? 0.6 : 0} />
            </RoundedBox>
          </group>
        ))}

        {/* scan line */}
        <mesh ref={scan} position={[0, 0.5, faceZ + 0.03]}>
          <boxGeometry args={[W - 0.12, 0.025, 0.01]} />
          <meshStandardMaterial ref={scanMat} color={p.accent} emissive={p.accent} emissiveIntensity={2} transparent opacity={0.8} toneMapped={false} />
        </mesh>

        {/* status LED */}
        <mesh position={[-W / 2 + 0.2, H / 2 - 0.2, faceZ]}>
          <sphereGeometry args={[0.05, 24, 24]} />
          <meshStandardMaterial ref={ledMat} color={p.led} emissive={p.led} emissiveIntensity={1} toneMapped={false} />
        </mesh>

        {/* deadbolt dial */}
        <group position={[0, dialY, faceZ - 0.02]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.5, 0.52, 0.08, 64]} />
            <meshStandardMaterial color="#B8BCC4" metalness={1} roughness={0.28} />
          </mesh>
          <group ref={dial} position={[0, 0, 0.05]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.42, 0.42, 0.1, 64]} />
              <meshPhysicalMaterial color={p.dialColor} roughness={0.25} clearcoat={1} />
            </mesh>
            {/* knurled grip around the edge, like a deadbolt thumb-turn */}
            {Array.from({ length: 28 }, (_, i) => {
              const a = (i / 28) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.425, Math.sin(a) * 0.425, 0]} rotation={[0, 0, a]}>
                  <boxGeometry args={[0.05, 0.035, 0.1]} />
                  <meshPhysicalMaterial color={p.dialColor} roughness={0.3} clearcoat={1} />
                </mesh>
              );
            })}
            {/* raised inner ring */}
            <mesh position={[0, 0, 0.05]}>
              <torusGeometry args={[0.25, 0.022, 16, 64]} />
              <meshStandardMaterial color="#B8BCC4" metalness={1} roughness={0.25} />
            </mesh>
            {/* pointer */}
            <mesh position={[0, 0.27, 0.06]}>
              <boxGeometry args={[0.04, 0.1, 0.02]} />
              <meshStandardMaterial color={p.accent} emissive={p.accent} emissiveIntensity={1} />
            </mesh>
            {/* glowing keyhole */}
            {keyhole.map((g, i) => (
              <mesh key={i} geometry={g} position={[0, 0.02, 0.04]}>
                <meshStandardMaterial ref={(el) => void (keyMats.current[i] = el)} color={p.accent} emissive={p.accent} emissiveIntensity={0.5} toneMapped={false} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
