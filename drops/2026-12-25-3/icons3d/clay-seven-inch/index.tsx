import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, cycle, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Clay Seven-Inch',
  description:
    'The release hero: a terracotta record half out of its sleeve, the cover pot raised in level bars. The record turns and the bars ripple; hover slides it out, a click spins it.',
  tags: ['music', 'vinyl', 'record', 'single', 'release', 'sleeve', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('clay'),
  sleeve: color('Sleeve').default('#4F6D58'),
  bars: color('Cover bars').default('#F1E4D3'),
  record: color('Record').default('#C8553D'),
  label: color('Label').default('#F2A541'),
  mark: color('Label mark').default('#3B1F14'),
  slide: num(0.6, 1.3, 0.05, 'Record out of sleeve').default(1.05),
  mood: select(['calm', 'loud'], 'Mood').default('loud'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', sleeve: '#F2A541', bars: '#3B1F14', record: '#C8553D', label: '#F1E4D3' },
  'classic-black': { material: 'glossy', sleeve: '#F5C6AA', bars: '#E3173E', record: '#241416', label: '#E3173E', mark: '#FFE8E0' },
  bronze: { material: 'metal', sleeve: '#C98A5E', bars: '#F6D9B0', record: '#8C4A32', label: '#F0C46A', mark: '#4A2517' },
  glass: { material: 'glass', sleeve: '#BFD8C6', bars: '#FFF4E4', record: '#F08A6C', label: '#F2A541' },
  calm: { mood: 'calm', sleeve: '#E5CDB2', bars: '#C8553D', record: '#4F6D58', slide: 0.9 },
};

type P = z.infer<typeof schema>;

function Mat({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.42} metalness={0.82} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.12} transmission={0.75} thickness={0.5} ior={1.4} clearcoat={1} attenuationColor={c} attenuationDistance={1.4} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

/** Half-widths of the cover pot, lip to foot. It is also the song's waveform, stood on end. */
const POT = [0.36, 0.23, 0.19, 0.28, 0.46, 0.59, 0.67, 0.69, 0.65, 0.55, 0.42, 0.31];
const PITCH = 0.128;
const R = 0.9;

/** Disc profile with real grooves on both faces, so light rolls round it as it turns. */
function recordGeometry() {
  const pts: THREE.Vector2[] = [];
  const half = 0.032;
  const face = (r: number) => (r > 0.32 && r < 0.85 ? Math.sin((r - 0.32) * 118) * 0.0065 - (Math.abs(r - 0.58) < 0.012 ? 0.012 : 0) : 0);
  const N = 170;
  for (let i = 0; i <= N; i++) pts.push(new THREE.Vector2((i / N) * R, -half - face((i / N) * R)));
  for (let i = 1; i < 8; i++) pts.push(new THREE.Vector2(R + Math.sin((i / 8) * Math.PI) * 0.03, -half + (i / 8) * half * 2));
  for (let i = N; i >= 0; i--) pts.push(new THREE.Vector2((i / N) * R, half + face((i / N) * R)));
  const g = new THREE.LatheGeometry(pts, 128);
  g.rotateX(Math.PI / 2);
  return g;
}

export default function ClaySevenInch(p: P) {
  const disc = useMemo(recordGeometry, []);
  const record = useRef<THREE.Group>(null);
  const barRefs = useRef<(THREE.Group | null)[]>([]);
  const turns = p.mood === 'loud' ? 2 : 1;
  const amp = p.mood === 'loud' ? 0.13 : 0.05;

  useLoop((m) => {
    if (record.current) {
      // A click adds whole extra turns, so the record always lands where it should.
      const kick = Number.isFinite(m.pressAge) ? Math.PI * 4 * (1 - Math.exp(-m.pressAge * 2.6)) : 0;
      record.current.rotation.z = -cycle(m.t, turns) * Math.PI * 2 - kick;
      record.current.position.x = p.slide + (1 - Math.cos((m.t / 4) * Math.PI * 2)) * 0.05 + m.hover * 0.16;
    }
    barRefs.current.forEach((b, i) => {
      if (!b) return;
      // Zero at t = 0, so the rest pose is the clean pot.
      const level = wave(m.t, 2) * Math.sin(i * 1.9 + 0.8) + wave(m.t, 4) * Math.cos(i * 2.7) * 0.6;
      b.scale.x = 1 + level * amp * (1 + m.hover * 0.8);
    });
  });

  return (
    <IconMotion seed={0} float={0.05} sway={0.12}>
      <group position={[-0.52, -0.06, 0]} rotation={[0.04, 0.18, -0.07]} scale={1.08}>
        <group ref={record} position={[p.slide, 0.04, 0]}>
          <mesh geometry={disc} castShadow>
            <Mat kind={p.material} c={p.record} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.31, 0.31, 0.09, 64]} />
            <Mat kind={p.material === 'glass' ? 'glossy' : p.material} c={p.label} />
          </mesh>
          {/* Label print: three level bars, so the turning reads. */}
          {[0.1, 0.17, 0.08].map((w, i) => (
            <mesh key={i} position={[0, 0.2 - i * 0.055, 0.046]}>
              <boxGeometry args={[w * 1.5, 0.026, 0.012]} />
              <meshStandardMaterial color={p.mark} roughness={0.6} />
            </mesh>
          ))}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.1, 32]} />
            <meshStandardMaterial color={p.mark} roughness={0.6} />
          </mesh>
        </group>

        <RoundedBox args={[1.94, 1.94, 0.17]} radius={0.055} smoothness={6} castShadow receiveShadow>
          <Mat kind={p.material} c={p.sleeve} />
        </RoundedBox>
        {POT.map((w, i) => (
          <group key={i} ref={(el) => void (barRefs.current[i] = el)} position={[0, ((POT.length - 1) / 2 - i) * PITCH, 0.095]}>
            <RoundedBox args={[w * 2, 0.088, 0.1]} radius={0.042} smoothness={5} castShadow>
              <Mat kind={p.material === 'glass' ? 'glossy' : p.material} c={p.bars} />
            </RoundedBox>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
