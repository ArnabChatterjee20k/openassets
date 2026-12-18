import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Apostille',
  description: 'Project card for Sigil Apostille: a glossy white rosette medal with twin ribbons and a glowing centre ring, lit by beams seeded from the project name.',
  tags: ['card', 'apostille', 'seal', 'certificate', 'project'],
};

export const schema = beamSchema({ name: 'Apostille' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'hague-120': { name: 'Hague 120' },
  'certified-copies': { name: 'Certified Copies' },
  coral: { lightMode: 'custom', light: '#FF5A36' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EE" metalness={0.9} roughness={0.32} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F3F2" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F6F5" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Apostille(p: P) {
  const light = beamLight(p).color;
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const medal = useRef<THREE.Group>(null);
  const tails = useRef<THREE.Group>(null);

  const geo = useMemo(() => {
    // 20 scalloped petals around the disc.
    const petals = 20;
    const s = new THREE.Shape();
    for (let i = 0; i <= 200; i++) {
      const a = (i / 200) * Math.PI * 2;
      const r = 0.6 + 0.05 * Math.abs(Math.cos((a * petals) / 2));
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const rosette = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 5, curveSegments: 4 });
    rosette.translate(0, 0, -0.06);
    const t = new THREE.Shape();
    t.moveTo(-0.13, 0);
    t.lineTo(0.13, 0);
    t.lineTo(0.13, -0.62);
    t.lineTo(0, -0.5);
    t.lineTo(-0.13, -0.62);
    t.closePath();
    const tail = new THREE.ExtrudeGeometry(t, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 });
    return { rosette, tail };
  }, []);

  // Idle: the medal slowly rocks, the ring breathes, the ribbons sway. Hover glows; click spins the medal once.
  useLoop((m) => {
    if (glow.current) glow.current.emissiveIntensity = 1.2 + (wave(m.t, 1) * 0.5 + 0.5) * 0.9 + m.hover * 0.9;
    const spin = Number.isFinite(m.pressAge) ? (1 - Math.exp(-m.pressAge * 4)) * Math.PI * 2 : 0;
    if (medal.current) medal.current.rotation.y = wave(m.t, 1) * 0.18 + spin;
    if (tails.current) tails.current.rotation.z = wave(m.t, 2, 0.2) * 0.05 + pressBounce(m.pressAge) * 0.2;
  });

  return (
    <IconMotion seed={83}>
      <group position={[-0.05, 0.3, 0]} rotation={[0.1, -0.25, 0.05]} scale={0.95}>
        {/* ribbon tails splay out well below the medal, glowing edge stripe on each */}
        <group ref={tails} position={[0, -0.36, -0.1]} scale={1.25}>
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * 0.2, 0, 0]} rotation={[0, 0, sx * 0.42]}>
              <mesh geometry={geo.tail}>
                <Shell finish={p.finish} />
              </mesh>
              <mesh position={[0, -0.28, 0.06]}>
                <boxGeometry args={[0.05, 0.42, 0.01]} />
                <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.1} />
              </mesh>
            </group>
          ))}
        </group>
        <group ref={medal}>
          <mesh geometry={geo.rosette}>
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing centre ring + domed boss */}
          <mesh position={[0, 0, 0.1]}>
            <torusGeometry args={[0.36, 0.045, 20, 72]} />
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.06]} scale={[1, 1, 0.35]}>
            <sphereGeometry args={[0.28, 48, 32]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
