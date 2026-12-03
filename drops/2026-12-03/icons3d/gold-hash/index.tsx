import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Gold Hash',
  description:
    'Hashmark’s hero: a thick bevelled gold # with an orbit ring of agent “visitor” beads. Beads circle and a glint crosses the hash; hover speeds the orbit, click spins it.',
  tags: ['hash', 'markdown', 'hero', 'brand', '3d', 'agents'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('metal'),
  hashColor: color('Hash').default('#C9A45C'),
  ringColor: color('Orbit ring').default('#6E6A62'),
  beadColor: color('Visitor beads').default('#E8D9B5'),
  slant: num(0, 0.35, 0.05, 'Slant').default(0.18),
  mood: select(['calm', 'busy'], 'Traffic').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ivory clay': { material: 'clay', hashColor: '#F3EDE2', ringColor: '#C9A45C', beadColor: '#C9A45C' },
  'black lacquer': { material: 'glossy', hashColor: '#1C1C20', ringColor: '#C9A45C', beadColor: '#E8D9B5' },
  glass: { material: 'glass', hashColor: '#E8D9B5', ringColor: '#C9A45C', beadColor: '#F3EDE2' },
  acid: { material: 'glossy', hashColor: '#C6FF00', ringColor: '#FF00E5', beadColor: '#00F0FF', mood: 'busy' },
  busy: { mood: 'busy', slant: 0.25 },
};

type P = z.infer<typeof schema>;

/** Same finishes, with a champagne emissive the loop can pulse for glints and the click flash. */
function HashSurface({ kind, c }: { kind: P['material']; c: string }) {
  const e = { emissive: '#E8D9B5', emissiveIntensity: 0 };
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} {...e} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.2} {...e} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={1} ior={1.4} iridescence={0.3} attenuationColor={c} attenuationDistance={1.5} {...e} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" {...e} />;
  }
}

/** The # silhouette (outer outline + centre hole), sheared for the italic slant. */
function hashShape(slant: number) {
  const c = 0.36, h = 0.17, E = 0.95;
  const sh = ([x, y]: [number, number]) => new THREE.Vector2(x + y * slant, y);
  const outline: [number, number][] = [
    [-c - h, E], [-c + h, E], [-c + h, c + h], [c - h, c + h], [c - h, E], [c + h, E], [c + h, c + h], [E, c + h],
    [E, c - h], [c + h, c - h], [c + h, -c + h], [E, -c + h], [E, -c - h], [c + h, -c - h], [c + h, -E], [c - h, -E],
    [c - h, -c - h], [-c + h, -c - h], [-c + h, -E], [-c - h, -E], [-c - h, -c - h], [-E, -c - h], [-E, -c + h],
    [-c - h, -c + h], [-c - h, c - h], [-E, c - h], [-E, c + h], [-c - h, c + h],
  ];
  const s = new THREE.Shape(outline.map(sh));
  const k = c - h;
  s.holes.push(new THREE.Path([[-k, -k], [k, -k], [k, k], [-k, k]].map((q) => sh(q as [number, number]))));
  return s;
}

export default function GoldHash(p: P) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(hashShape(p.slant), { depth: 0.26, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 6, curveSegments: 4 });
    g.center();
    return g;
  }, [p.slant]);

  const busy = p.mood === 'busy';
  const beads = busy ? 5 : 3;
  const hash = useRef<THREE.Group>(null);
  const hashMat = useRef<THREE.Mesh>(null);
  const orbit = useRef<THREE.Group>(null);
  const beadRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: beads circle the hash, a glint sweeps across it once per loop.
  // Hover: faster orbit + brighter beads. Click: the hash spins a full turn with a flash.
  useLoop((m) => {
    if (orbit.current) orbit.current.rotation.z = -cycle(m.t, busy ? 2 : 1) * Math.PI * 2 - m.hover * cycle(m.t, 2) * Math.PI * 2;
    beadRefs.current.forEach((b, i) => {
      if (!b) return;
      const mat = b.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.6 + m.hover * 1.4 + blink(m.t, (i / beads + 0.1) % 1, 0.05) * 1.5;
    });
    const age = m.pressAge;
    const spin = Number.isFinite(age) && age < 0.9 ? (1 - Math.pow(1 - age / 0.9, 3)) * Math.PI * 2 : 0;
    if (hash.current) {
      hash.current.rotation.y = spin + wave(m.t, 1, 0.1) * 0.12;
    }
    if (hashMat.current) {
      const mat = hashMat.current.material as THREE.MeshStandardMaterial;
      // A warm glint once per loop (a soft blink), plus the click flash.
      mat.emissiveIntensity = blink(m.t, 0.55, 0.06) * 0.35 + Math.abs(pressBounce(age)) * 0.9 + m.hover * 0.12;
    }
  });

  return (
    <IconMotion seed={41}>
      <group rotation={[0.18, -0.38, 0]}>
        <group ref={hash}>
          <mesh ref={hashMat} geometry={geo} castShadow>
            <HashSurface kind={p.material} c={p.hashColor} />
          </mesh>
        </group>
        {/* Orbit ring tilted around the hash, carrying the visitor beads */}
        <group rotation={[0.95, 0.25, 0]}>
          <mesh>
            <torusGeometry args={[1.32, 0.022, 16, 160]} />
            <meshStandardMaterial color={p.ringColor} roughness={0.35} metalness={0.8} />
          </mesh>
          <group ref={orbit}>
            {Array.from({ length: beads }, (_, i) => {
              const a = (i / beads) * Math.PI * 2;
              return (
                <mesh key={`${beads}-${i}`} ref={(el) => void (beadRefs.current[i] = el)} position={[Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0]}>
                  <sphereGeometry args={[i === 0 ? 0.11 : 0.075, 32, 32]} />
                  <meshStandardMaterial color={p.beadColor} emissive={p.beadColor} emissiveIntensity={0.6} roughness={0.25} />
                </mesh>
              );
            })}
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
