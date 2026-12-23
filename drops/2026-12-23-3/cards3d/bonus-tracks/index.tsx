import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Bonus Tracks',
  description: 'Project card for Bonus Tracks, the uncut Coat Check sessions: glossy white studio headphones with glowing rings that pulse to the beat.',
  tags: ['card', 'headphones', 'bonus', 'podcast', 'project'],
};

export const schema = beamSchema({ name: 'Bonus Tracks', light: '#FFD600' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'live-sessions': { name: 'Live Sessions' },
  'sound-library': { name: 'Sound Library' },
  'ticket-yellow': { lightMode: 'custom', light: '#FFD600', background: '#0E0A00' },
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

export default function BonusTracks(p: P) {
  const light = beamLight(p).color;
  const rings = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const cups = useRef<(THREE.Group | null)[]>([]);
  const all = useRef<THREE.Group>(null);

  const geo = useMemo(() => {
    // Headband: a flat, wide strap bent over the head.
    const arc: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const a = Math.PI * (1 - i / 32);
      arc.push(new THREE.Vector3(Math.cos(a) * 0.86, Math.sin(a) * 0.92, 0));
    }
    const strap = (w: number, t: number, off: number) => {
      const s = new THREE.Shape();
      const r = t / 2;
      s.moveTo(-r + off, -w + r);
      s.absarc(off, -w + r, r, Math.PI, 0, false);
      s.lineTo(r + off, w - r);
      s.absarc(off, w - r, r, 0, Math.PI, false);
      s.closePath();
      return new THREE.ExtrudeGeometry(s, { steps: 80, bevelEnabled: false, extrudePath: new THREE.CatmullRomCurve3(arc), curveSegments: 12 });
    };
    // Ear cup, opening toward +y (turned sideways later).
    const shell = lathe([[0, -0.2], [0.24, -0.2], [0.36, -0.17], [0.44, -0.08], [0.46, 0.02], [0.44, 0.08], [0, 0.08]]);
    return { band: strap(0.17, 0.09, 0), shell };
  }, []);

  // Idle: cups thump on the beat and the rings pulse with them. Hover turns it
  // up; a click makes the cups clap.
  useLoop((m) => {
    const hop = pressBounce(m.pressAge);
    const beat = Math.max(0, wave(m.t, 8)) ** 3;
    if (all.current) all.current.rotation.z = -0.1 + wave(m.t, 2) * 0.05 * (1 + m.hover);
    cups.current.forEach((c, i) => c && c.scale.setScalar(1 + beat * 0.045 * (1 + m.hover) + Math.abs(hop) * 0.14 * (i ? 1 : 0.8)));
    rings.current.forEach((r) => r && (r.emissiveIntensity = 0.45 + beat * 1.1 + m.hover * 0.5 + Math.abs(hop) * 3));
  });

  return (
    <IconMotion seed={55} float={0.03} sway={0.16}>
      <group position={[0, -0.18, 0]} rotation={[0.06, -0.26, 0]} scale={1.26}>
        <group ref={all} rotation={[0, 0, -0.1]}>
          <mesh geometry={geo.band} castShadow>
            <Shell finish={p.finish} />
          </mesh>
          {[-1, 1].map((s, i) => (
            <group key={s}>
              {/* slider */}
              <RoundedBox args={[0.075, 0.5, 0.17]} radius={0.03} smoothness={4} position={[s * 0.88, -0.12, 0]}>
                <meshStandardMaterial color="#C9CBD4" metalness={1} roughness={0.25} />
              </RoundedBox>
              <group ref={(el) => void (cups.current[i] = el)} position={[s * 0.86, -0.42, 0]} rotation={[0, 0, s * (Math.PI / 2)]}>
                <mesh geometry={geo.shell} castShadow>
                  <Shell finish={p.finish} />
                </mesh>
                {/* cushion, facing in */}
                <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.3, 0.13, 24, 64]} />
                  <meshPhysicalMaterial color="#2A2430" roughness={0.6} sheen={0.5} sheenColor="#ffffff" />
                </mesh>
                {/* glowing ring and cap, facing out */}
                <mesh position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.235, 0.036, 20, 64]} />
                  <meshStandardMaterial ref={(el) => void (rings.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
                </mesh>
              </group>
            </group>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
