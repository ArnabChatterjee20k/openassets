import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Memory',
  description: 'Project card for what the assistant remembers: a card-index box of tabbed cards with one glowing card lifted out, lit by beams seeded from the project name.',
  tags: ['card', 'memory', 'index', 'context', 'ai assistant'],
};

export const schema = beamSchema({ name: 'Memory', light: '#7B2CBF' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'team-wiki': { name: 'Team Wiki' },
  'past-chats': { name: 'Past Chats' },
  'gloam-amber': { lightMode: 'custom', light: '#FFB627' },
  chrome: { finish: 'chrome' },
  matte: { name: 'Contacts', finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F6F3F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshPhysicalMaterial color="#DCE0E8" metalness={0.42} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} envMapIntensity={1.4} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** An index card with a rounded tab at `tab` (-1 left, 0 centre, 1 right). */
function cardGeometry(tab: number) {
  const w = 0.66;
  const h = 0.92;
  const t = tab * 0.4;
  const s = new THREE.Shape();
  s.moveTo(-w, 0);
  s.lineTo(w, 0);
  s.lineTo(w, h - 0.06);
  s.quadraticCurveTo(w, h, w - 0.06, h);
  s.lineTo(t + 0.25, h);
  s.lineTo(t + 0.2, h + 0.14);
  s.lineTo(t - 0.2, h + 0.14);
  s.lineTo(t - 0.25, h);
  s.lineTo(-w + 0.06, h);
  s.quadraticCurveTo(-w, h, -w, h - 0.06);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
}

// Back to front; index 2 is the remembered one.
const CARDS = [
  { z: -0.42, tab: -1, lean: -0.1 },
  { z: -0.24, tab: 1, lean: -0.08 },
  { z: -0.05, tab: -0.15, lean: -0.05 },
  { z: 0.16, tab: 1, lean: 0.02 },
  { z: 0.33, tab: -1, lean: 0.05 },
];

export default function Memory(p: P) {
  const light = beamLight(p).color;
  const cards = useRef<(THREE.Group | null)[]>([]);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const geo = useMemo(() => CARDS.map((c) => cardGeometry(c.tab)), []);

  // The glowing card rises to be read; hover pulls it further, a click riffles the rest.
  useLoop((m) => {
    cards.current.forEach((c, i) => {
      if (!c) return;
      const riffle = Number.isFinite(m.pressAge) ? Math.max(0, pressBounce(Math.max(0, m.pressAge - i * 0.07))) : 0;
      if (i === 2) c.position.y = -0.1 + (wave(m.t, 1) * 0.5 + 0.5) * 0.1 + m.hover * 0.14 + riffle * 0.25;
      else c.position.y = -0.56 + blink(m.t, 0.35 + i * 0.06, 0.05) * 0.07 + riffle * 0.3;
    });
    if (glow.current) glow.current.emissiveIntensity = 0.8 + (wave(m.t, 2) * 0.5 + 0.5) * 0.35 + m.hover * 0.4;
  });

  return (
    <IconMotion seed={55} float={0.03} sway={0.1}>
      <group rotation={[0.1, -0.12, 0]} position={[0, -0.32, 0]} scale={1.12}>
        {/* Box: back, base, sides, lower front, so the cards show */}
        <RoundedBox args={[1.6, 0.86, 0.09]} radius={0.04} smoothness={5} position={[0, -0.24, -0.6]}><Shell finish={p.finish} /></RoundedBox>
        <RoundedBox args={[1.6, 0.1, 1.28]} radius={0.045} smoothness={5} position={[0, -0.64, -0.01]}><Shell finish={p.finish} /></RoundedBox>
        {[-0.76, 0.76].map((x) => (
          <RoundedBox key={x} args={[0.09, 0.74, 1.28]} radius={0.04} smoothness={5} position={[x, -0.3, -0.01]}><Shell finish={p.finish} /></RoundedBox>
        ))}
        {CARDS.map((c, i) => (
          <group key={i} ref={(el) => void (cards.current[i] = el)} position={[0, i === 2 ? -0.1 : -0.56, c.z]} rotation={[c.lean, 0, 0]}>
            <mesh geometry={geo[i]}>
              {i === 2 ? <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1} roughness={0.4} /> : <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} c={i % 2 ? '#DAD5DE' : '#F1EDF2'} />}
            </mesh>
            {i === 2 && [[0, 0.74, 0.9], [-0.14, 0.58, 0.62]].map(([x, y, w]) => (
              <RoundedBox key={y} args={[w, 0.06, 0.02]} radius={0.009} smoothness={3} position={[x, y, 0.055]}>
                <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.55} />
              </RoundedBox>
            ))}
          </group>
        ))}
        <RoundedBox args={[1.6, 0.6, 0.1]} radius={0.045} smoothness={5} position={[0, -0.38, 0.6]}><Shell finish={p.finish} /></RoundedBox>
        {/* Label holder */}
        <RoundedBox args={[0.56, 0.24, 0.04]} radius={0.018} smoothness={4} position={[0, -0.36, 0.665]}>
          <meshStandardMaterial color="#B9BDC7" metalness={0.9} roughness={0.28} />
        </RoundedBox>
        <RoundedBox args={[0.44, 0.13, 0.03]} radius={0.012} smoothness={3} position={[0, -0.36, 0.682]}>
          <meshStandardMaterial color="#FBF8FA" roughness={0.6} />
        </RoundedBox>
      </group>
    </IconMotion>
  );
}
