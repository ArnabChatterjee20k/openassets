import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Night Line',
  description: "Project card for Night Line, Coat Check's listener voicemail: a glossy white telephone handset that rings, with sound rings glowing out of the earpiece.",
  tags: ['card', 'voicemail', 'telephone', 'podcast', 'project'],
};

export const schema = beamSchema({ name: 'Night Line', light: '#FF2E88' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'call-the-booth': { name: 'Call the Booth' },
  'listener-mail': { name: 'Listener Mail' },
  'hot-pink': { lightMode: 'custom', light: '#FF2E88', background: '#12000A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E6EE" metalness={0.8} roughness={0.34} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEF4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F7" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 64);

export default function NightLine(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.Group>(null);
  const ear = useRef<THREE.MeshStandardMaterial>(null);
  const waves = useRef<(THREE.Mesh | null)[]>([]);

  const geo = useMemo(() => {
    // Handle: a fat bowed bar between the two cups.
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.98, -0.02, 0),
      new THREE.Vector3(-0.78, 0.26, 0),
      new THREE.Vector3(-0.4, 0.4, 0),
      new THREE.Vector3(0, 0.44, 0),
      new THREE.Vector3(0.4, 0.4, 0),
      new THREE.Vector3(0.78, 0.26, 0),
      new THREE.Vector3(0.98, -0.02, 0),
    ]);
    const handle = new THREE.TubeGeometry(curve, 90, 0.2, 32, false);
    // Cup: mouth down at y = 0, shoulders rounded up into the handle.
    const cup = lathe([[0, 0.02], [0.36, 0.02], [0.42, 0], [0.46, 0.05], [0.46, 0.14], [0.42, 0.24], [0.32, 0.34], [0.2, 0.42], [0, 0.45]]);
    // Coiled cord: a helix trailing off under the mouthpiece.
    const spine = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.4, -0.12, 0), new THREE.Vector3(-1.52, -0.5, -0.12), new THREE.Vector3(-0.7, -0.92, -0.25), new THREE.Vector3(0.1, -0.86, -0.35), new THREE.Vector3(0.75, -1.02, -0.5)]);
    const pts: THREE.Vector3[] = [];
    const turns = 24;
    for (let i = 0; i <= turns * 14; i++) {
      const u = i / (turns * 14);
      const c = spine.getPointAt(u);
      const t = spine.getTangentAt(u);
      const n = new THREE.Vector3(0, 0, 1).cross(t).normalize();
      const b = t.clone().cross(n);
      const a = u * turns * Math.PI * 2;
      const r = 0.085 * Math.min(1, u * 12);
      pts.push(c.addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r));
    }
    const cord = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.028, 8, false);
    return { handle, cup, cord };
  }, []);

  // Idle: two short rings per loop (a fast shiver) while sound rings leave the
  // earpiece. Hover keeps it ringing; a click makes it jump off the hook.
  useLoop((m) => {
    const hop = pressBounce(m.pressAge);
    const gate = Math.max(0, wave(m.t, 2)) ** 2;
    if (ring.current) {
      ring.current.rotation.z = 0.42 + wave(m.t, 32) * 0.035 * Math.max(gate, m.hover) + hop * 0.2;
      ring.current.position.y = gate * 0.05 + Math.abs(hop) * 0.25;
    }
    if (ear.current) ear.current.emissiveIntensity = 0.4 + gate * 0.9 + m.hover * 0.6 + Math.abs(hop) * 3;
    waves.current.forEach((w, i) => {
      if (!w) return;
      const u = cycle(m.t, 2, i / 3 + 0.2);
      w.position.y = -0.06 - u * 0.62;
      w.scale.setScalar(0.65 + u * 0.75);
      (w.material as THREE.MeshStandardMaterial).opacity = Math.sin(Math.PI * Math.min(1, u * 1.15)) * 0.85;
    });
  });

  const cup = (x: number, tilt: number, lit: boolean) => (
    <group position={[x, -0.22, 0]} rotation={[0, 0, tilt]}>
      <mesh geometry={geo.cup} castShadow>
        <Shell finish={p.finish} />
      </mesh>
      {/* One glowing accent: the earpiece. The mouthpiece stays dark. */}
      <mesh position={[0, -0.005, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.05, 48]} />
        {lit ? <meshStandardMaterial ref={ear} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} /> : <meshStandardMaterial color="#8E869C" roughness={0.45} />}
      </mesh>
      {/* speaker holes: one in the middle, six around it */}
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        const r = i === 6 ? 0 : 0.18;
        return (
          <mesh key={`h${i}`} position={[Math.cos(a) * r, -0.032, Math.sin(a) * r]}>
            <cylinderGeometry args={[0.04, 0.04, 0.012, 20]} />
            <meshStandardMaterial color="#1A1420" roughness={0.6} />
          </mesh>
        );
      })}
      {lit &&
        [0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => void (waves.current[i] = el)} position={[0, -0.2 - i * 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.34, 0.022, 12, 64]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.9} transparent opacity={0.6} depthWrite={false} />
          </mesh>
        ))}
    </group>
  );

  return (
    <IconMotion seed={27} float={0.03} sway={0.12}>
      {/* tipped back so the glowing earpiece faces the viewer */}
      <group position={[0, 0.16, 0]} rotation={[-1.0, 0.1, 0]} scale={1.14}>
        <group ref={ring} rotation={[0, 0, 0.42]}>
          <mesh geometry={geo.handle} castShadow>
            <Shell finish={p.finish} />
          </mesh>
          {cup(-0.98, -0.16, false)}
          {cup(0.98, 0.16, true)}
          <mesh geometry={geo.cord}>
            <meshPhysicalMaterial color="#CFCAD8" roughness={0.35} clearcoat={0.6} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
