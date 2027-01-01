import { useMemo, useRef, type ReactNode } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, clamp, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'The Hand',
  description: 'Dab Hand\'s hero: a robot hand pinching an egg without breaking it. Free fingers ripple, the wrist light breathes, and a click makes it toss and catch.',
  tags: ['robot', 'hand', 'gripper', 'egg', 'hero', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  holding: select(['egg', 'bulb', 'strawberry'], 'Holding').default('egg'),
  handColor: color('Hand').default('#F1F3E4'),
  jointColor: color('Knuckles').default('#3FA7A0'),
  objectColor: color('Object').default('#D4FF3A'),
  lightColor: color('Wrist light').default('#FF5A36'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', holding: 'bulb', handColor: '#16302F', jointColor: '#D4FF3A', objectColor: '#FFD98A', lightColor: '#D4FF3A' },
  metal: { material: 'metal', handColor: '#D9DEDD', jointColor: '#C9A45C', objectColor: '#F4E3C3', lightColor: '#FF5A36' },
  glass: { material: 'glass', holding: 'strawberry', handColor: '#BFE9E2', jointColor: '#3FA7A0', objectColor: '#FF4F4F', lightColor: '#D4FF3A' },
  terracotta: { holding: 'egg', handColor: '#E08A68', jointColor: '#4F6D58', objectColor: '#FBEBD3', lightColor: '#F2A541' },
  'calm-lilac': { mood: 'calm', holding: 'strawberry', handColor: '#C9BBF2', jointColor: '#5E4AE3', objectColor: '#FF6F91', lightColor: '#2EC4B6' },
};

type P = z.infer<typeof schema>;
type V2 = [number, number];

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
  if (kind === 'metal') return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
  if (kind === 'glass') return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.92} thickness={0.7} ior={1.3} attenuationColor={c} attenuationDistance={1.6} />;
  return <meshPhysicalMaterial color={c} roughness={0.66} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
}

/** Two-segment finger from knuckle `a` through `b` to tip `c`; outer groups take the animated bend. */
function Finger({ a, b, c, r = 0.125, z = 0, p, root, mid }: { a: V2; b: V2; c: V2; r?: number; z?: number; p: P; root: (g: THREE.Group | null) => void; mid: (g: THREE.Group | null) => void }) {
  const a1 = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2;
  const a2 = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.PI / 2;
  const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
  const jointMat = p.material === 'glass' ? 'glossy' : p.material;
  const joint = (k: number): ReactNode => (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r * 1.12 * k, r * 1.12 * k, r * 2.4, 40]} />
        <Surface kind={jointMat} c={p.jointColor} />
      </mesh>
      {/* axle cap, so the knuckle reads as a real hinge */}
      <mesh position={[0, 0, r * 1.2]} scale={[1, 1, 0.5]}>
        <sphereGeometry args={[r * 0.56 * k, 24, 24]} />
        <Surface kind={jointMat} c={p.handColor} />
      </mesh>
    </group>
  );
  return (
    <group position={[a[0], a[1], z]} rotation={[0, 0, a1]}>
      <group ref={root}>
        {joint(1.06)}
        <RoundedBox args={[r * 1.9, l1 - r * 1.1, r * 1.9]} radius={r * 0.62} smoothness={6} position={[0, l1 / 2, 0]}>
          <Surface kind={p.material} c={p.handColor} />
        </RoundedBox>
        <group position={[0, l1, 0]} rotation={[0, 0, a2 - a1]}>
          <group ref={mid}>
            {joint(0.98)}
            <mesh position={[0, l2 / 2 + r * 0.1, 0]}>
              <capsuleGeometry args={[r * 0.9, Math.max(0.02, l2 - r * 1.1), 12, 32]} />
              <Surface kind={p.material} c={p.handColor} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

function Held({ p }: { p: P }) {
  const egg = useMemo(() => {
    const pts = Array.from({ length: 49 }, (_, i) => {
      const t = (i / 48) * Math.PI;
      const y = -Math.cos(t);
      return new THREE.Vector2(Math.max(0.0001, Math.sin(t) * 0.33 * (1 - y * 0.13)), y * 0.42);
    });
    return new THREE.LatheGeometry(pts, 72);
  }, []);
  const berry = useMemo(() => {
    const pts = Array.from({ length: 49 }, (_, i) => {
      const t = i / 48;
      return new THREE.Vector2(Math.max(0.0001, 0.36 * Math.sin(Math.PI * t ** 0.72) ** 0.72), -0.42 + t * 0.76);
    });
    return new THREE.LatheGeometry(pts, 72);
  }, []);
  const mat = p.material === 'glass' ? 'glossy' : p.material === 'metal' ? 'clay' : p.material;
  if (p.holding === 'bulb')
    return (
      <group>
        <mesh position={[0, 0.1, 0]}>
          <sphereGeometry args={[0.31, 48, 48]} />
          <meshPhysicalMaterial color={p.objectColor} emissive={p.objectColor} emissiveIntensity={0.55} roughness={0.12} clearcoat={1} />
        </mesh>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.22, 0.155, 0.2, 48]} />
          <meshPhysicalMaterial color={p.objectColor} emissive={p.objectColor} emissiveIntensity={0.4} roughness={0.12} clearcoat={1} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, -0.3 - i * 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.128, 0.032, 16, 48]} />
            <meshStandardMaterial color="#C9CFCC" metalness={1} roughness={0.3} />
          </mesh>
        ))}
      </group>
    );
  if (p.holding === 'strawberry')
    return (
      <group>
        <mesh geometry={berry}>
          <Surface kind={mat} c={p.objectColor} />
        </mesh>
        {Array.from({ length: 20 }, (_, i) => {
          const t = 0.2 + (Math.floor(i / 5) / 4) * 0.62;
          const a = (i % 5) * (Math.PI * 2 / 5) + Math.floor(i / 5) * 0.62;
          const r = 0.355 * Math.sin(Math.PI * t ** 0.72) ** 0.72;
          return (
            <mesh key={i} position={[Math.cos(a) * r, -0.42 + t * 0.76, Math.sin(a) * r]} scale={[1, 1.5, 1]}>
              <sphereGeometry args={[0.02, 12, 12]} />
              <meshStandardMaterial color="#FFE9A8" roughness={0.5} />
            </mesh>
          );
        })}
        {Array.from({ length: 6 }, (_, i) => (
          <group key={i} rotation={[0, (i / 6) * Math.PI * 2, 0]} position={[0, 0.33, 0]}>
            <mesh position={[0.15, 0.01, 0]} rotation={[0, 0, -0.35]} scale={[0.17, 0.03, 0.075]}>
              <sphereGeometry args={[1, 24, 16]} />
              <meshPhysicalMaterial color="#4E9A54" roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>
    );
  return (
    <mesh geometry={egg}>
      <Surface kind={mat} c={p.objectColor} />
    </mesh>
  );
}

const HELD: V2 = [-0.6, 0.38];

export default function TheHand(p: P) {
  const roots = useRef<(THREE.Group | null)[]>([]);
  const mids = useRef<(THREE.Group | null)[]>([]);
  const object = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const button = useRef<THREE.MeshStandardMaterial>(null);
  const k = p.mood === 'lively' ? 1 : 0.45;

  // Idle: the three free fingers ripple one after another and the object turns in the grip.
  // Hover ripples harder; a click opens the pinch, tosses the object and catches it.
  useLoop((m) => {
    const toss = Number.isFinite(m.pressAge) && m.pressAge < 0.7 ? Math.sin((m.pressAge / 0.7) * Math.PI) : 0;
    const open = clamp(toss * 1.6);
    const set = (i: number, r: number, mm: number) => {
      const a = roots.current[i], b = mids.current[i];
      if (a) a.rotation.z = r;
      if (b) b.rotation.z = mm;
    };
    for (let i = 0; i < 3; i++) {
      const s = (wave(m.t, 2, -i * 0.13) + Math.sin(i * 0.13 * Math.PI * 2)) * k * (1 + m.hover * 0.8);
      set(i, -s * 0.075, -s * 0.13);
    }
    set(3, -open * 0.3, -open * 0.35);
    set(4, open * 0.12, open * 0.3);
    if (object.current) {
      object.current.position.y = HELD[1] + toss * 0.42;
      object.current.rotation.y = (m.t / 4) * Math.PI * 2 * (p.mood === 'lively' ? 1 : 0) + toss * 2;
      object.current.rotation.z = 0.14 + toss * 0.5 + wave(m.t, 2) * 0.02 * k;
    }
    const glow = 1.1 + wave(m.t, 2) * 0.6 * k + m.hover * 0.9 + Math.abs(pressBounce(m.pressAge)) * 2;
    if (led.current) led.current.emissiveIntensity = glow;
    if (button.current) button.current.emissiveIntensity = glow * 0.8;
  });

  const ref = (list: typeof roots, i: number) => (g: THREE.Group | null) => void (list.current[i] = g);
  const f = (i: number) => ({ p, root: ref(roots, i), mid: ref(mids, i) });
  const jointMat = p.material === 'glass' ? 'glossy' : p.material;

  return (
    <IconMotion seed={12} sway={0.1}>
      <group position={[0, 0.02, 0]} scale={1.02}>
        {/* plinth, wrist and light */}
        <mesh position={[0.34, -1.16, 0]}>
          <cylinderGeometry args={[0.52, 0.58, 0.16, 64]} />
          <Surface kind={jointMat} c={p.jointColor} />
        </mesh>
        <mesh position={[0.34, -1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.4, 0.045, 24, 72]} />
          <meshStandardMaterial ref={led} color={p.lightColor} emissive={p.lightColor} emissiveIntensity={1.1} roughness={0.3} />
        </mesh>
        <mesh position={[0.34, -0.9, 0]}>
          <cylinderGeometry args={[0.27, 0.34, 0.34, 64]} />
          <Surface kind={p.material} c={p.handColor} />
        </mesh>
        {/* palm */}
        <RoundedBox args={[0.94, 0.84, 0.42]} radius={0.17} smoothness={8} position={[0.36, -0.36, 0]}>
          <Surface kind={p.material} c={p.handColor} />
        </RoundedBox>
        <mesh position={[0.4, -0.4, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.215, 0.23, 0.07, 64]} />
          <Surface kind={jointMat} c={p.jointColor} />
        </mesh>
        <mesh position={[0.4, -0.4, 0.225]} scale={[1, 1, 0.45]}>
          <sphereGeometry args={[0.1, 32, 32]} />
          <meshStandardMaterial ref={button} color={p.lightColor} emissive={p.lightColor} emissiveIntensity={0.9} roughness={0.3} />
        </mesh>
        {/* free fingers */}
        <Finger a={[0.3, 0.06]} b={[0.27, 0.6]} c={[0.2, 1.06]} {...f(0)} />
        <Finger a={[0.56, 0.04]} b={[0.64, 0.54]} c={[0.66, 0.98]} {...f(1)} />
        <Finger a={[0.79, -0.05]} b={[0.97, 0.3]} c={[1.08, 0.66]} r={0.11} {...f(2)} />
        {/* pinch */}
        <Finger a={[0.02, 0.02]} b={[-0.12, 0.74]} c={[-0.62, 0.9]} z={0.06} {...f(3)} />
        <Finger a={[-0.06, -0.5]} b={[-0.56, -0.48]} c={[-0.64, -0.09]} r={0.135} z={0.06} {...f(4)} />
        <group ref={object} position={[HELD[0], HELD[1], 0.06]} rotation={[0, 0, 0.14]}>
          <Held p={p} />
        </group>
      </group>
    </IconMotion>
  );
}
