import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Scan Plinth',
  description:
    'Plinth\'s landing-page hero: a smooth clay dress-form torso on a yellow turntable plinth, wrapped by a glowing scan ring that sweeps up and down while a pink tape marks the waist. Hover speeds the scan; click flashes it.',
  tags: ['fitness', 'body scan', '3d', 'hero', 'progress'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('clay'),
  bodyColor: color('Body').default('#F4EFE4'),
  plinthColor: color('Plinth').default('#FFE45C'),
  scanColor: color('Scan ring').default('#5C8AFF'),
  tapeColor: color('Waist tape').default('#FF5C8A'),
  mood: select(['calm', 'scanning'], 'Mood').default('scanning'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', bodyColor: '#FF5C8A', plinthColor: '#FFE45C', tapeColor: '#00D1A0', scanColor: '#5C8AFF' },
  chrome: { material: 'metal', bodyColor: '#D9DCE2', plinthColor: '#1A1A1A', scanColor: '#00D1A0', tapeColor: '#FF5C8A' },
  glass: { material: 'glass', bodyColor: '#BFD2FF', plinthColor: '#FFFDF2', scanColor: '#FF5C8A', tapeColor: '#FFE45C' },
  bauhaus: { bodyColor: '#E4D9C4', plinthColor: '#D9381E', scanColor: '#1D4E9E', tapeColor: '#F2B90F' },
  calm: { mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} sheen={0.3} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={1.2} ior={1.4} iridescence={0.3} attenuationColor={c} attenuationDistance={2.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

/**
 * Dress-form torso profile (radius, height), revolved and then squashed front
 * to back: neck cap, rounded shoulders, chest, a waist with a V-taper, hips.
 */
const PROFILE: [number, number][] = [
  [0.0, 0.86],
  [0.11, 0.86],
  [0.13, 0.82],
  [0.14, 0.72],
  [0.32, 0.69],
  [0.5, 0.63],
  [0.57, 0.53],
  [0.55, 0.4],
  [0.49, 0.24],
  [0.41, 0.06],
  [0.34, -0.14],
  [0.33, -0.24],
  [0.37, -0.4],
  [0.38, -0.5],
  [0.34, -0.6],
  [0.22, -0.66],
  [0.0, -0.67],
];

// Torso spans roughly y = -0.85..0.85 in world units; the scan ring travels between these.
const SCAN_LOW = -0.7;
const SCAN_HIGH = 0.75;

export default function ScanPlinth(p: P) {
  const body = useRef<THREE.Group>(null);
  const turntable = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const ringMat = useRef<THREE.MeshStandardMaterial>(null);
  const beamMat = useRef<THREE.MeshBasicMaterial>(null);
  const tape = useRef<THREE.Group>(null);
  const scanning = p.mood === 'scanning';
  const torso = useMemo(() => {
    // Catmull-Rom through the profile so the surface stays smooth.
    const curve = new THREE.CatmullRomCurve3(PROFILE.map(([r, y]) => new THREE.Vector3(r, y, 0)));
    const pts = curve.getPoints(80).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
    const g = new THREE.LatheGeometry(pts, 96);
    g.computeVertexNormals();
    return g;
  }, []);

  // Idle: the turntable turns a quarter and back, the scan ring sweeps the body
  // (twice per loop when scanning), the waist tape breathes. Hover doubles the
  // sweep brightness; a click flashes the ring and squashes the whole stand.
  useLoop((m) => {
    const press = Math.abs(pressBounce(m.pressAge));
    if (turntable.current) turntable.current.rotation.y = wave(m.t, 1) * 0.55;
    if (body.current) body.current.rotation.y = wave(m.t, 1) * 0.55;
    if (ring.current) {
      // Ease up and down: 0.5 - 0.5cos gives soft turnarounds at the ends.
      const u = 0.5 - 0.5 * Math.cos(cycle(m.t, scanning ? 2 : 1) * Math.PI * 2);
      ring.current.position.y = SCAN_LOW + (SCAN_HIGH - SCAN_LOW) * u;
      const s = 1 - Math.abs(ring.current.position.y - 0.05) * 0.22;
      ring.current.scale.set(s, 1, s);
    }
    const glow = (scanning ? 1.6 : 0.9) + m.hover * 1.2 + press * 4 + blink(m.t, 0.5, 0.04) * 1.5;
    if (ringMat.current) ringMat.current.emissiveIntensity = glow;
    if (beamMat.current) beamMat.current.opacity = 0.14 + m.hover * 0.1 + press * 0.3;
    if (tape.current) {
      const b = 1 + wave(m.t, 2) * 0.015;
      tape.current.scale.set(b, 1, b);
    }
  });

  return (
    <IconMotion seed={23} float={0.05}>
      <group position={[0, 0.12, 0]} scale={1.1}>
        {/* Torso: one seamless clay surface */}
        <group ref={body} position={[0, -0.04, 0]}>
          <mesh geometry={torso} scale={[1, 1, 0.66]}>
            <Surface kind={p.material} c={p.bodyColor} />
          </mesh>
          {/* Waist tape: a flat measuring band hugging the narrowest point */}
          <group ref={tape} position={[0, -0.19, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.66, 1]}>
              <torusGeometry args={[0.345, 0.03, 16, 64]} />
              <meshPhysicalMaterial color={p.tapeColor} roughness={0.35} clearcoat={0.6} />
            </mesh>
          </group>
        </group>

        {/* Scan ring with a faint light sheet */}
        <group ref={ring} position={[0, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.72, 0.035, 16, 96]} />
            <meshStandardMaterial ref={ringMat} color={p.scanColor} emissive={p.scanColor} emissiveIntensity={1.6} roughness={0.3} toneMapped={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.7, 64]} />
            <meshBasicMaterial ref={beamMat} color={p.scanColor} transparent opacity={0.14} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* Turntable plinth: black foot, yellow drum, tick marks so the turn reads */}
        <group ref={turntable} position={[0, -0.92, 0]}>
          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.98, 1.0, 0.1, 64]} />
            <meshPhysicalMaterial color="#141414" roughness={0.5} clearcoat={0.4} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.92, 0.92, 0.24, 64]} />
            <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.plinthColor} />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.92, 0.03, 12, 96]} />
            <meshPhysicalMaterial color={p.plinthColor} roughness={0.3} clearcoat={1} />
          </mesh>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.925, 0, Math.sin(a) * 0.925]} rotation={[0, -a, 0]}>
                <boxGeometry args={[0.03, i % 4 === 0 ? 0.18 : 0.1, 0.04]} />
                <meshStandardMaterial color="#141414" />
              </mesh>
            );
          })}
          {/* Foot pad the torso stands on */}
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.32, 0.38, 0.08, 48]} />
            <meshPhysicalMaterial color="#141414" roughness={0.4} clearcoat={0.6} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
