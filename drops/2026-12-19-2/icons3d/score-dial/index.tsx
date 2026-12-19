import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, clamp, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Score Dial',
  description:
    'Hunch\'s hero object: a chunky sunset score gauge whose needle breathes around your ad\'s score. Hover and it climbs toward 100; click and it snaps to a perfect score with a sparkle pop.',
  tags: ['score', 'gauge', 'ads', 'hero', '3d', 'dial'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  score: num(0, 100, 1, 'Score').default(87),
  body: color('Housing').default('#FFE6D8'),
  face: color('Dial face').default('#FFD3C2'),
  low: color('Arc · low').default('#7B2CBF'),
  mid: color('Arc · mid').default('#FF4F6D'),
  high: color('Arc · high').default('#FFB627'),
  needle: color('Needle').default('#3D0E2A'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', body: '#FFE3D6' },
  metal: { material: 'metal', body: '#E8D9CF', face: '#3D0E2A', needle: '#FFEDE1' },
  glass: { material: 'glass', body: '#FFD9E6', face: '#FFEDE1' },
  lilac: { body: '#F2EDFB', face: '#D6CCEC', low: '#2EC4B6', mid: '#5E4AE3', high: '#F49CBB', needle: '#231942', score: 72 },
  'low-score': { score: 34, mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={0.6} ior={1.3} attenuationColor={c} attenuationDistance={2.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.25} clearcoat={1} clearcoatRoughness={0.08} />;
  }
}

const SEGMENTS = 5;
const R = 0.78; // arc radius
const GAP = 0.05;

/** 0..100 score → needle angle (0 = pointing right, PI = pointing left). */
const angleOf = (s: number) => Math.PI * (1 - clamp(s / 100, 0, 1));

function mixHex(a: string, b: string, t: number) {
  return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
}

export default function ScoreDial(p: P) {
  // D-shaped housing: a half-disc on a short plinth, heavily bevelled.
  const housing = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.12, -0.34);
    s.lineTo(-1.12, 0);
    s.absarc(0, 0, 1.12, Math.PI, 0, true);
    s.lineTo(1.12, -0.34);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 8, curveSegments: 48 });
    g.translate(0, 0, -0.18);
    return g;
  }, []);
  const facePlate = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.98, -0.16);
    s.lineTo(-0.98, 0);
    s.absarc(0, 0, 0.98, Math.PI, 0, true);
    s.lineTo(0.98, -0.16);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 48 });
    return g;
  }, []);
  // Tapered needle drawn pointing +x from the pivot.
  const needleGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.12, -0.07);
    s.lineTo(0.68, -0.025);
    s.quadraticCurveTo(0.74, 0, 0.68, 0.025);
    s.lineTo(-0.12, 0.07);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 });
    g.translate(0, 0, -0.025);
    return g;
  }, []);
  const spark = useMemo(() => {
    const s = new THREE.Shape();
    const n = 4;
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 ? 0.07 : 0.22;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 3 });
    g.center();
    return g;
  }, []);

  const colors = Array.from({ length: SEGMENTS }, (_, i) => {
    const t = i / (SEGMENTS - 1);
    return t < 0.5 ? mixHex(p.low, p.mid, t * 2) : mixHex(p.mid, p.high, (t - 0.5) * 2);
  });

  const needle = useRef<THREE.Group>(null);
  const segMats = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const sparkRef = useRef<THREE.Mesh>(null);
  const tipRef = useRef<THREE.MeshStandardMaterial>(null);
  const pipRef = useRef<THREE.MeshStandardMaterial>(null);
  const lively = p.mood === 'lively';

  // Idle: the needle breathes around the score (lively adds a small jitter), the
  // arc segment under it glows, a sparkle twinkles. Hover lifts the needle toward
  // 100; a click snaps it to 100 with a springy overshoot and a sparkle pop.
  useLoop((m) => {
    const press = Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 1.6) : 0;
    const bounce = pressBounce(m.pressAge);
    const breathe = wave(m.t, 1) * (lively ? 6 : 3) + (lively ? wave(m.t, 4, 0.3) * 1.5 : 0);
    if (pipRef.current) pipRef.current.emissiveIntensity = 0.5 + (wave(m.t, 2) * 0.5 + 0.5) * 1.2 + press * 2;
    let s = p.score + breathe;
    s = s + (100 - s) * Math.max(m.hover * 0.6, press);
    s = s + bounce * 6;
    const a = angleOf(s);
    if (needle.current) needle.current.rotation.z = a;
    const active = Math.min(SEGMENTS - 1, Math.floor((clamp(s, 0, 99.9) / 100) * SEGMENTS));
    segMats.current.forEach((mat, i) => {
      if (!mat) return;
      const on = i === active ? 1 : i < active ? 0.25 : 0;
      mat.emissiveIntensity = on * (0.35 + m.hover * 0.25 + press * 0.6);
    });
    if (tipRef.current) tipRef.current.emissiveIntensity = 0.6 + blink(m.t, 0.5, 0.06) * 1.6 + press * 2;
    if (sparkRef.current) {
      const tw = blink(m.t, 0.25, 0.08) + blink(m.t, 0.75, 0.08) * (lively ? 1 : 0);
      const k = 0.75 + tw * 0.35 + press * 0.7;
      sparkRef.current.scale.setScalar(k);
      sparkRef.current.rotation.z = wave(m.t, 1) * 0.25 + press * 3;
    }
  });

  const segLen = Math.PI / SEGMENTS;

  return (
    <IconMotion seed={29} sway={0.12}>
      <group position={[0, -0.1, 0]} rotation={[0.12, 0, 0]}>
        {/* housing */}
        <mesh geometry={housing} castShadow>
          <Surface kind={p.material} c={p.body} />
        </mesh>
        {/* recessed face */}
        <mesh geometry={facePlate} position={[0, 0, 0.3]}>
          <meshPhysicalMaterial color={p.face} roughness={0.55} clearcoat={0.3} />
        </mesh>
        {/* banded sunset arc: grape → coral → marigold */}
        {colors.map((c, i) => (
          <mesh key={i} position={[0, 0, 0.4]} rotation={[0, 0, Math.PI - (i + 1) * segLen + GAP / 2]}>
            <torusGeometry args={[R, 0.1, 24, 48, segLen - GAP]} />
            <meshPhysicalMaterial ref={(el) => void (segMats.current[i] = el)} color={c} emissive={c} emissiveIntensity={0} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
          </mesh>
        ))}
        {/* tick dots under the arc */}
        {Array.from({ length: 11 }, (_, i) => {
          const a = Math.PI - (i / 10) * Math.PI;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0.37]}>
              <sphereGeometry args={[i % 5 === 0 ? 0.035 : 0.022, 16, 16]} />
              <meshStandardMaterial color={p.needle} roughness={0.5} />
            </mesh>
          );
        })}
        {/* needle on its hub */}
        <group ref={needle} position={[0, 0, 0.47]} rotation={[0, 0, angleOf(p.score)]}>
          <mesh geometry={needleGeo}>
            <meshPhysicalMaterial color={p.needle} roughness={0.3} clearcoat={1} />
          </mesh>
          <mesh position={[0.68, 0, 0.03]}>
            <sphereGeometry args={[0.05, 20, 20]} />
            <meshStandardMaterial ref={tipRef} color={p.high} emissive={p.high} emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.47]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.12, 40]} />
          <meshPhysicalMaterial color={p.mid} roughness={0.25} clearcoat={1} />
        </mesh>
        <mesh position={[0, 0, 0.54]}>
          <sphereGeometry args={[0.07, 24, 24]} />
          <meshPhysicalMaterial color={p.high} roughness={0.2} clearcoat={1} />
        </mesh>
        {/* coral plinth the dial stands on */}
        <RoundedBox args={[2.7, 0.26, 0.9]} radius={0.12} smoothness={5} position={[0, -0.6, 0.02]}>
          <meshPhysicalMaterial color={p.mid} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
        </RoundedBox>
        {/* marigold status pip on the plinth front */}
        <mesh position={[0.95, -0.6, 0.48]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.04, 24]} />
          <meshStandardMaterial ref={pipRef} color={p.high} emissive={p.high} emissiveIntensity={0.8} />
        </mesh>
        {/* twinkling sparkle above the high end */}
        <mesh ref={sparkRef} geometry={spark} position={[0.98, 0.98, 0.3]} scale={0.75}>
          <meshPhysicalMaterial color={p.high} emissive={p.high} emissiveIntensity={0.4} roughness={0.25} clearcoat={1} />
        </mesh>
      </group>
    </IconMotion>
  );
}
