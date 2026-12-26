import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, clamp, cycle, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Crown Cap Padlock',
  description: 'A padlock whose body is a crimped bottle cap. The shackle springs up and snaps shut, the keyhole glows on hover, and a click slams it closed.',
  tags: ['padlock', 'security', 'lock', 'bottle cap', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['enamel', 'satin', 'chrome', 'glass'], 'Material').default('enamel'),
  capColor: color('Cap').default('#E3173E'),
  faceColor: color('Lock plate').default('#FFE8E0'),
  shackleColor: color('Shackle').default('#E9E4E6'),
  glowColor: color('Keyhole light').default('#F7B32B'),
  teeth: num(15, 27, 3, 'Crimped teeth').default(21),
  mood: select(['guarded', 'restless'], 'Mood').default('restless'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  chrome: { material: 'chrome', capColor: '#D9DDE6', faceColor: '#E3173E', glowColor: '#FFE8E0' },
  teal: { capColor: '#1F8A80', faceColor: '#EAF4EF', glowColor: '#D4FF3A' },
  'gold-vault': { material: 'chrome', capColor: '#D9AE5F', faceColor: '#26222A', shackleColor: '#D9AE5F', glowColor: '#FFD27F' },
  'cherry-glass': { material: 'glass', capColor: '#FF4A6A', faceColor: '#FFF1EC', glowColor: '#F7B32B' },
  'satin-frost': { material: 'satin', capColor: '#2F6F8F', faceColor: '#E9EEF1', glowColor: '#FF7A4D', mood: 'guarded' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'chrome':
      return <meshStandardMaterial color={c} metalness={1} roughness={0.27} envMapIntensity={1.15} />;
    case 'satin':
      return <meshPhysicalMaterial color={c} roughness={0.62} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.12} transmission={0.75} thickness={1.1} ior={1.35} clearcoat={1} attenuationColor={c} attenuationDistance={1.6} />;
    default:
      // Enamel over steel: saturated, with a hard clearcoat highlight.
      return <meshPhysicalMaterial color={c} roughness={0.24} clearcoat={1} clearcoatRoughness={0.05} />;
  }
}

/** One seamless crown cap facing +z. Each ring is [radius, z, crimp depth]. */
function capGeometry(teeth: number) {
  const rings: [number, number, number][] = [
    [0, 0.36, 0],
    [0.4, 0.36, 0],
    [0.72, 0.355, 0],
    [0.82, 0.34, 0],
    [0.9, 0.29, 0.004],
    [0.945, 0.21, 0.014],
    [0.97, 0.1, 0.03],
    [1.0, -0.04, 0.046],
    [1.04, -0.18, 0.06],
    [1.085, -0.28, 0.068],
    [1.095, -0.31, 0.068],
    [1.085, -0.34, 0.068],
    [1.03, -0.355, 0.06],
    [0.7, -0.36, 0],
    [0, -0.36, 0],
  ];
  const seg = teeth * 14;
  const pos: number[] = [];
  const idx: number[] = [];
  for (const [r, zz, amp] of rings)
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const k = r + amp * Math.cos(a * teeth);
      pos.push(Math.cos(a) * k, Math.sin(a) * k, zz);
    }
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < seg; i++) {
      const a = j * seg + i;
      const b = j * seg + ((i + 1) % seg);
      idx.push(a, a + seg, b, b, a + seg, b + seg);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Keyhole outline: a round head running into a flared foot. */
function keyholePath<T extends THREE.Path>(s: T, k: number): T {
  const r = 0.125 * k;
  const a0 = (-60 * Math.PI) / 180;
  s.moveTo(Math.cos(a0) * r, 0.09 * k + Math.sin(a0) * r);
  s.absarc(0, 0.09 * k, r, a0, Math.PI - a0, false);
  s.lineTo(-0.125 * k, -0.23 * k);
  s.lineTo(0.125 * k, -0.23 * k);
  s.closePath();
  return s;
}

const LEG = 0.5; // half the shackle's width

class Shackle extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super();
  }
  getPoint(t: number) {
    const leg = 1.0;
    const arc = Math.PI * LEG;
    const d = t * (leg * 2 + arc);
    if (d < leg) return new THREE.Vector3(-LEG, d, 0);
    if (d > leg + arc) return new THREE.Vector3(LEG, leg - (d - leg - arc), 0);
    const a = Math.PI - (d - leg) / LEG;
    return new THREE.Vector3(Math.cos(a) * LEG, leg + Math.sin(a) * LEG, 0);
  }
}

export default function CrownCapPadlock(p: P) {
  const cap = useMemo(() => capGeometry(p.teeth), [p.teeth]);
  const shackleGeo = useMemo(() => new THREE.TubeGeometry(new Shackle(), 96, 0.125, 28), []);
  const plate = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.53, 0, Math.PI * 2, false);
    s.holes.push(keyholePath(new THREE.Path(), 1.5));
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 5, curveSegments: 64 });
  }, []);

  const shackle = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const body = useRef<THREE.Group>(null);

  // The shackle springs up, hangs open for a beat, then snaps shut and the whole
  // cap takes the hit. Hover warms the keyhole; a click slams it.
  useLoop((m) => {
    const u = cycle(m.t);
    const reach = p.mood === 'restless' ? 1 : 0.35;
    const lift = u < 0.62 ? ease.backOut(clamp((u - 0.08) / 0.16)) : 1 - ease.in(clamp((u - 0.62) / 0.06));
    const press = pressBounce(m.pressAge);
    const open = Math.max(0, lift) * reach;
    const hit = blink(m.t, 0.7, 0.05);
    if (shackle.current) {
      shackle.current.position.y = open * 0.3 + Math.max(0, press) * 0.24;
      shackle.current.rotation.y = open * 0.55;
    }
    if (body.current) {
      const k = 1 + hit * 0.035;
      body.current.scale.set(k, 1 - hit * 0.045, 1);
      body.current.rotation.z = Math.sin(u * Math.PI * 2 * 8) * hit * 0.03;
    }
    if (glow.current) glow.current.emissiveIntensity = 0.85 + (wave(m.t, 2) * 0.5 + 0.5) * 0.15 + open * 0.35 + hit * 1.4 + m.hover * 0.6 + Math.abs(press) * 1.5;
  });

  const metal = <meshStandardMaterial color={p.shackleColor} metalness={1} roughness={0.2} envMapIntensity={1.2} />;

  return (
    <IconMotion seed={25} float={0.05} sway={0.12}>
      <group position={[0, -0.44, 0]} scale={0.88}>
        {/* Pivots on its left leg, like a real padlock. */}
        <group position={[-LEG, 0.42, -0.02]}>
          <group ref={shackle}>
            <mesh geometry={shackleGeo} position={[LEG, 0, 0]} castShadow>
              {metal}
            </mesh>
          </group>
        </group>
        <group ref={body}>
          <mesh geometry={cap} castShadow receiveShadow>
            <Surface kind={p.material} c={p.capColor} />
          </mesh>
          {/* Collars where the shackle enters the cap. */}
          {[-LEG, LEG].map((x) => (
            <mesh key={x} position={[x, 0.875, -0.02]} rotation={[0, 0, x < 0 ? 0.42 : -0.42]}>
              <cylinderGeometry args={[0.175, 0.2, 0.14, 40]} />
              {metal}
            </mesh>
          ))}
          <mesh position={[0, 0, 0.365]}>
            <torusGeometry args={[0.62, 0.035, 20, 96]} />
            {metal}
          </mesh>
          <mesh geometry={plate} position={[0, 0, 0.365]}>
            <meshPhysicalMaterial color={p.faceColor} emissive={p.faceColor} emissiveIntensity={0.16} roughness={0.34} clearcoat={1} clearcoatRoughness={0.1} />
          </mesh>
          {/* Light behind the keyhole. */}
          <mesh position={[0, -0.02, 0.372]}>
            <circleGeometry args={[0.42, 48]} />
            <meshStandardMaterial ref={glow} color="#120406" emissive={p.glowColor} emissiveIntensity={0.9} roughness={0.9} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
