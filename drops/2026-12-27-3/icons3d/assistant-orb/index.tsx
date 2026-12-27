import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Assistant Orb',
  description: 'The assistant itself: a glossy orb with sunset colours drifting inside and two pill eyes, hovering over three bars of reflected light. Bars ripple as it speaks, eyes blink and follow the cursor, a click makes it hop.',
  tags: ['ai assistant', 'orb', 'sun', 'hero', 'character', '3d'],
};

export const schema = z.object({
  material: select(['glossy', 'clay', 'chrome', 'glass'], 'Material').default('glossy'),
  top: color('Orb top').default('#FFB627'),
  middle: color('Orb middle').default('#FF4F6D'),
  bottom: color('Orb bottom').default('#7B2CBF'),
  bar1: color('Bar 1').default('#FF4F6D'),
  bar2: color('Bar 2').default('#FFB627'),
  bar3: color('Bar 3').default('#7B2CBF'),
  eyeColor: color('Eyes').default('#FFF6EC'),
  eyes: toggle('Eyes').default(true),
  swirl: num(0, 1, 0.05, 'Colour drift').default(0.6),
  mood: select(['calm', 'talking'], 'Mood').default('talking'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', top: '#FFC75A', middle: '#FF8A70', bottom: '#C75B9B', bar1: '#FF8A70', bar2: '#FFC75A', bar3: '#C75B9B', eyeColor: '#3D0E2A' },
  chrome: { material: 'chrome', top: '#FFE3C2', middle: '#FF9BAC', bottom: '#8D63D6', bar1: '#FF9BAC', bar2: '#FFE3C2', bar3: '#8D63D6', eyeColor: '#3D0E2A' },
  glass: { material: 'glass', top: '#FFC247', middle: '#FF6680', bottom: '#8A3FE0', bar1: '#FF6680', bar2: '#FFC247', bar3: '#8A3FE0', eyeColor: '#3D0E2A' },
  'morning-tide': { top: '#FFF0B8', middle: '#5FC9B8', bottom: '#1B6F8F', bar1: '#5FC9B8', bar2: '#FF7A59', bar3: '#1B6F8F', mood: 'calm' },
  'matte-night': { material: 'clay', top: '#FF8E5E', middle: '#A8325E', bottom: '#2B1B4E', bar1: '#A8325E', bar2: '#FF8E5E', bar3: '#4B2F86', eyeColor: '#FFE9D6', mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Skin({ kind, c, painted = false }: { kind: P['material']; c?: string; painted?: boolean }) {
  const base = painted ? { vertexColors: true, color: '#ffffff' } : { color: c };
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial {...base} roughness={0.72} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'chrome':
      return <meshPhysicalMaterial {...base} metalness={0.42} roughness={0.2} envMapIntensity={1.9} clearcoat={1} clearcoatRoughness={0.1} />;
    case 'glass':
      return <meshPhysicalMaterial {...base} roughness={0.04} transparent opacity={0.8} clearcoat={1} clearcoatRoughness={0.03} envMapIntensity={1.4} />;
    default:
      return <meshPhysicalMaterial {...base} roughness={0.24} clearcoat={1} clearcoatRoughness={0.06} />;
  }
}

const R = 0.86;
const BARS = [
  { y: -0.62, w: 1.9, r: 0.13 },
  { y: -0.93, w: 1.26, r: 0.12 },
  { y: -1.21, w: 0.62, r: 0.11 },
];

/** Writes the drifting sunset into the sphere's vertex colours. Seamless over the 4 s loop. */
function paint(g: THREE.BufferGeometry, t: number, p: P) {
  const pos = g.attributes.position;
  const col = g.attributes.color as THREE.BufferAttribute;
  const [a, b, c] = [p.top, p.middle, p.bottom].map((h) => new THREE.Color(h));
  const w1 = wave(t, 1);
  const w2 = wave(t, 1, 0.25);
  const out = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / R;
    const y = pos.getY(i) / R;
    const z = pos.getZ(i) / R;
    const drift = (Math.sin(x * 2.3 + w1 * 1.3) + Math.sin(z * 2.9 + x * 1.4 + w2 * 1.5) * 0.7) * 0.26 * p.swirl;
    const v = THREE.MathUtils.clamp(0.5 - y * 0.62 + drift, 0, 1);
    if (v < 0.48) out.lerpColors(a, b, THREE.MathUtils.smoothstep(v, 0.02, 0.48));
    else out.lerpColors(b, c, THREE.MathUtils.smoothstep(v, 0.52, 1));
    col.setXYZ(i, out.r, out.g, out.b);
  }
  col.needsUpdate = true;
}

export default function AssistantOrb(p: P) {
  const sphere = useMemo(() => {
    const g = new THREE.SphereGeometry(R, 96, 72);
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    return g;
  }, []);
  useMemo(() => paint(sphere, 0, p), [sphere, p.top, p.middle, p.bottom, p.swirl]);

  const orb = useRef<THREE.Group>(null);
  const face = useRef<THREE.Group>(null);
  const eyes = useRef<(THREE.Mesh | null)[]>([]);
  const bars = useRef<(THREE.Group | null)[]>([]);
  const talk = p.mood === 'talking' ? 1 : 0.45;

  useLoop((m) => {
    paint(sphere, m.t, p);
    // A click makes it hop clear of the water and the bars spread from the splash.
    const age = m.pressAge;
    const hop = Number.isFinite(age) && age < 0.7 ? Math.sin((age / 0.7) * Math.PI) : 0;
    if (orb.current) orb.current.position.y = 0.42 + hop * 0.34 + wave(m.t, 2) * 0.02;
    if (face.current) {
      face.current.rotation.y = 0.12 + wave(m.t, 1) * 0.16 * (1 - m.hover) + m.px * 0.55 * m.hover;
      face.current.rotation.x = -m.py * 0.4 * m.hover + wave(m.t, 2, 0.1) * 0.03;
    }
    const shut = Math.max(blink(m.t, 0.3, 0.035), blink(m.t, 0.8, 0.03), hop > 0.3 ? 0.7 : 0);
    eyes.current.forEach((e) => e?.scale.set(1 + m.hover * 0.08, Math.max(0.12, (1 + m.hover * 0.14) * (1 - shut * 0.9)), 0.4));
    bars.current.forEach((b, i) => {
      if (!b) return;
      const speak = (wave(m.t, 2 + i, i * 0.31) * 0.11 + wave(m.t, 5, i * 0.2) * 0.05) * talk;
      const splash = pressBounce(age - 0.55 > 0 ? age - 0.55 - i * 0.05 : Infinity) * 0.35;
      b.scale.x = Math.max(0.3, 1 + speak + splash);
      b.position.x = wave(m.t, 1, i * 0.33) * 0.05 * talk;
    });
  });

  return (
    <IconMotion seed={0} float={0.035} sway={0.07}>
      <group position={[0, 0.1, 0]} scale={1.12}>
        <group ref={orb} position={[0, 0.42, 0]}>
          <mesh geometry={sphere} castShadow>
            <Skin kind={p.material} painted />
          </mesh>
          {p.eyes && (
            <group ref={face} rotation={[0, 0.12, 0]}>
              {[-0.24, 0.24].map((x, i) => (
                // Pills sunk into the surface, turned to follow its curve.
                <group key={x} rotation={[-0.06, x * 1.2, 0]}>
                  <mesh ref={(el) => void (eyes.current[i] = el)} position={[0, 0, R - 0.012]}>
                    <capsuleGeometry args={[0.082, 0.19, 12, 28]} />
                    <meshStandardMaterial color={p.eyeColor} emissive={p.eyeColor} emissiveIntensity={p.material === 'glossy' ? 0.35 : 0.05} roughness={0.35} />
                  </mesh>
                </group>
              ))}
            </group>
          )}
        </group>
        {BARS.map((b, i) => (
          <group key={i} ref={(el) => void (bars.current[i] = el)} position={[0, b.y, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <capsuleGeometry args={[b.r, b.w - b.r * 2, 16, 36]} />
              <Skin kind={p.material} c={[p.bar1, p.bar2, p.bar3][i]} />
            </mesh>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
