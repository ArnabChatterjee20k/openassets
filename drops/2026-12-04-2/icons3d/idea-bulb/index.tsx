import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Idea Bulb',
  description:
    "Napkin's hero object: a candy-glass lightbulb with a scribbled, glowing filament and a scalloped patent rosette. The filament breathes and flickers, sparks orbit when lively; hover brightens it, a click flashes the filament and spins the seal.",
  tags: ['idea', 'lightbulb', 'patent', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['glass', 'frosted', 'clay', 'metal'], 'Material').default('glass'),
  glassTint: color('Glass tint').default('#FFD6EA'),
  filament: color('Filament glow').default('#FF7EB6'),
  base: color('Screw base').default('#8A7BFF'),
  seal: color('Rosette').default('#FF7EB6'),
  spark: color('Sparks').default('#4FD1C5'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  frosted: { material: 'frosted', glassTint: '#E4DEFF', filament: '#8A7BFF', base: '#FF7EB6', seal: '#8A7BFF' },
  clay: { material: 'clay', glassTint: '#FFB8D8', base: '#B9AEFF', seal: '#4FD1C5', spark: '#FF7EB6' },
  gold: { material: 'metal', glassTint: '#FFF1D6', filament: '#FFB627', base: '#E2B65C', seal: '#E2B65C', spark: '#FF4F6D' },
  mint: { glassTint: '#CFF7F2', filament: '#4FD1C5', base: '#3A1F4A', seal: '#FF7EB6', spark: '#8A7BFF' },
  calm: { mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Glass({ p }: { p: P }) {
  if (p.material === 'clay')
    // Opaque clay globe that glows softly from within instead of showing the filament.
    return <meshPhysicalMaterial color={p.glassTint} roughness={0.65} sheen={0.5} sheenColor="#ffffff" emissive={p.filament} emissiveIntensity={0.28} />;
  if (p.material === 'frosted')
    return <meshPhysicalMaterial color={p.glassTint} roughness={0.45} transmission={0.85} thickness={0.9} ior={1.4} />;
  return <meshPhysicalMaterial color={p.glassTint} roughness={0.05} transmission={1} thickness={0.5} ior={1.45} clearcoat={1} iridescence={0.3} attenuationColor={p.glassTint} attenuationDistance={2.5} />;
}

function Solid({ p, c }: { p: P; c: string }) {
  if (p.material === 'metal') return <meshStandardMaterial color={c} metalness={1} roughness={0.3} />;
  if (p.material === 'clay') return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />;
}

/** Scalloped rosette outline. */
function rosetteShape(r: number, bumps = 14) {
  const s = new THREE.Shape();
  const n = bumps * 12;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = r * (0.9 + 0.1 * Math.abs(Math.cos((a * bumps) / 2)));
    const x = Math.cos(a) * k;
    const y = Math.sin(a) * k;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  return s;
}

export default function IdeaBulb(p: P) {
  const lively = p.mood === 'lively';

  // Globe + neck as one lathe profile.
  const globe = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const R = 0.72;
    const cy = 0.38;
    for (let i = 0; i <= 28; i++) {
      const a = -Math.PI / 2 + 0.62 + (i / 28) * (Math.PI - 0.62);
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * R), cy + Math.sin(a) * R));
    }
    pts.reverse();
    // neck down to the base
    pts.push(new THREE.Vector2(0.3, -0.3), new THREE.Vector2(0.29, -0.42));
    pts.reverse();
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  // A scribble-loop filament: two posts rising, then a hand-drawn loop.
  const filamentGeo = useMemo(() => {
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.1, -0.36, 0),
      new THREE.Vector3(-0.1, 0.05, 0),
      new THREE.Vector3(-0.26, 0.3, 0.02),
      new THREE.Vector3(-0.05, 0.52, 0.05),
      new THREE.Vector3(0.14, 0.34, -0.02),
      new THREE.Vector3(-0.02, 0.22, 0.04),
      new THREE.Vector3(0.24, 0.42, 0),
      new THREE.Vector3(0.22, 0.18, -0.02),
      new THREE.Vector3(0.1, 0.05, 0),
      new THREE.Vector3(0.1, -0.36, 0),
    ]);
    return new THREE.TubeGeometry(path, 160, 0.028, 12, false);
  }, []);

  const rosette = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(rosetteShape(0.3), { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 4 });
    g.center();
    return g;
  }, []);

  const fil = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.PointLight>(null);
  const seal = useRef<THREE.Group>(null);
  const sparks = useRef<(THREE.Mesh | null)[]>([]);

  useLoop((m) => {
    const press = Math.abs(pressBounce(m.pressAge));
    const breathe = wave(m.t, lively ? 2 : 1) * 0.5 + 0.5;
    const f = lively ? flicker(m.t, 0.62) : 0;
    const glow = 0.7 + breathe * (lively ? 2.6 : 1.2) - f * 0.6 + m.hover * 1.6 + press * 4;
    if (fil.current) fil.current.emissiveIntensity = glow;
    if (halo.current) halo.current.intensity = 0.6 + glow * 0.5;
    if (seal.current) {
      // Idle: the rosette rocks; a click spins it one full turn.
      const age = m.pressAge;
      const spin = Number.isFinite(age) && age < 0.9 ? (1 - Math.pow(1 - age / 0.9, 3)) * Math.PI * 2 : 0;
      seal.current.rotation.z = wave(m.t, 1, 0.1) * 0.12 + spin;
      seal.current.scale.setScalar(1 + blink(m.t, 0.3, 0.05) * 0.06 + m.hover * 0.05);
    }
    sparks.current.forEach((s, i) => {
      if (!s) return;
      const u = cycle(m.t, 1, i / 3);
      const a = u * Math.PI * 2;
      const r = 1.12 + m.hover * 0.12;
      s.position.set(Math.cos(a) * r, 0.4 + Math.sin(a * 2) * 0.14, Math.sin(a) * r * 0.85);
      const tw = 0.6 + 0.4 * Math.sin(u * Math.PI * 4);
      s.scale.setScalar(Math.max(0.001, tw * (lively ? 1 : 0)));
      s.rotation.set(a, a * 2, 0);
    });
  });

  const showFilament = p.material !== 'clay';

  return (
    <IconMotion seed={41}>
      <group position={[0, 0.02, 0]} rotation={[0.08, 0, 0]} scale={1.08}>
        {/* glass globe */}
        <mesh geometry={globe}>
          <Glass p={p} />
        </mesh>
        {/* glowing scribble filament (+ a soft inner light) */}
        {showFilament && (
          <mesh geometry={filamentGeo}>
            <meshStandardMaterial ref={fil} color={p.filament} emissive={p.filament} emissiveIntensity={1.8} roughness={0.4} toneMapped={false} />
          </mesh>
        )}
        {!showFilament && (
          <mesh position={[0, 0.38, 0]} visible={false}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial ref={fil} color={p.filament} emissive={p.filament} />
          </mesh>
        )}
        <pointLight ref={halo} position={[0, 0.35, 0]} color={p.filament} intensity={1.2} distance={2.6} />
        {/* glass stem inside the neck */}
        <mesh position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.13, 0.16, 0.1, 32]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.2} transmission={0.6} thickness={0.2} />
        </mesh>

        {/* screw base: collar, threads, contact */}
        <mesh position={[0, -0.47, 0]}>
          <cylinderGeometry args={[0.31, 0.3, 0.1, 48]} />
          <Solid p={p} c={p.base} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, -0.57 - i * 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.27 - i * 0.01, 0.045, 16, 48]} />
            <Solid p={p} c={p.base} />
          </mesh>
        ))}
        <mesh position={[0, -0.67, 0]}>
          <cylinderGeometry args={[0.26, 0.24, 0.3, 48]} />
          <Solid p={p} c={p.base} />
        </mesh>
        <mesh position={[0, -0.86, 0]}>
          <cylinderGeometry args={[0.16, 0.08, 0.1, 32]} />
          <meshStandardMaterial color="#3A1F4A" roughness={0.5} />
        </mesh>

        {/* patent rosette pinned to the collar */}
        <group position={[0.44, -0.5, 0.26]} rotation={[0, 0.7, -0.15]} scale={0.72}>
          {/* ribbon tails */}
          <mesh position={[-0.1, -0.24, -0.03]} rotation={[0, 0, 0.32]}>
            <boxGeometry args={[0.12, 0.34, 0.025]} />
            <Solid p={p} c={p.base} />
          </mesh>
          <mesh position={[0.1, -0.24, -0.03]} rotation={[0, 0, -0.32]}>
            <boxGeometry args={[0.12, 0.34, 0.025]} />
            <Solid p={p} c={p.base} />
          </mesh>
          <group ref={seal}>
            <mesh geometry={rosette}>
              <Solid p={p} c={p.seal} />
            </mesh>
            <mesh position={[0, 0, 0.055]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.03, 48]} />
              <meshPhysicalMaterial color="#FDF3F8" roughness={0.3} clearcoat={1} />
            </mesh>
            <mesh position={[0, 0, 0.075]} rotation={[0, 0, Math.PI / 4]}>
              <torusGeometry args={[0.12, 0.016, 12, 48]} />
              <Solid p={p} c={p.seal} />
            </mesh>
          </group>
        </group>

        {/* orbiting idea sparks (lively mood) */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => void (sparks.current[i] = el)}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshPhysicalMaterial color={p.spark} emissive={p.spark} emissiveIntensity={0.5} roughness={0.2} clearcoat={1} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
