import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Wash & Fold',
  description: 'Project card for the drop-off service: three crisply folded white towels tied with a glowing ribbon. The stack breathes, and hops when clicked.',
  tags: ['card', 'towels', 'folded', 'service', 'laundry', 'project'],
};

export const schema = beamSchema({ name: 'Wash & Fold', light: '#F77FAE' }).extend({
  finish: select(['soft', 'glossy', 'chrome'], 'Finish').default('soft'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'hotel-linen': { name: 'Hotel Linen' },
  'same-day': { name: 'Same Day' },
  teal: { lightMode: 'custom', light: '#2EC4B6' },
  glossy: { finish: 'glossy', name: 'Gift a Wash' },
  chrome: { finish: 'chrome', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.28} envMapIntensity={1.5} />;
  if (finish === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
  return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.7} sheenRoughness={0.5} sheenColor="#ffffff" />;
}

/**
 * One layer of a folded towel. The round fold faces the viewer (+z), the flat
 * edge is at the back.
 */
function towel(w: number, h: number, d: number, seed: number) {
  const r = h / 2 - 0.045;
  const s = new THREE.Shape();
  const back = -d / 2;
  const front = d / 2 - r;
  s.moveTo(back, r);
  s.lineTo(front, r);
  s.absarc(front, 0, r, Math.PI / 2, -Math.PI / 2, true);
  s.lineTo(back, -r);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w - 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelOffset: -0.004, bevelSegments: 7, curveSegments: 24, steps: 28 });
  g.translate(0, 0, -(w - 0.12) / 2);
  g.rotateY(-Math.PI / 2);
  // Cloth, not card: the ends droop, the ribbon pinches the middle, the fold wanders.
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const u = (x - 0.1) / (w / 2);
    const tied = Math.exp(-((u * 3.5) ** 2));
    pos.setY(i, pos.getY(i) * (1 - 0.16 * tied) - 0.055 * Math.abs(u) ** 3 + 0.012 * Math.sin(x * 6 + seed));
    pos.setZ(i, pos.getZ(i) + 0.022 * (1 - tied) * Math.sin(x * 4.2 + seed * 2.1) - 0.03 * tied * Math.sign(pos.getZ(i)));
  }
  return g;
}

export default function WashAndFold(p: P) {
  const light = beamLight(p).color;
  const layers = useRef<(THREE.Group | null)[]>([]);
  const bow = useRef<THREE.Group>(null);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const geo = useMemo(() => [1.8, 1.7, 1.62].map((w, i) => [towel(w, 0.235, 1.12, i * 1.7), towel(w - 0.05, 0.235, 1.06, i * 1.7 + 0.8)]), []);
  const y = [-0.44, 0, 0.42];

  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    layers.current.forEach((g, i) => {
      if (!g) return;
      g.position.y = y[i] + (wave(m.t, 2, -i * 0.08) * 0.012 + Math.abs(press) * 0.14) * i;
      g.rotation.y = [0.03, -0.05, 0.04][i] + press * 0.12 * (i - 1);
    });
    if (bow.current) {
      bow.current.position.y = 0.64 + (wave(m.t, 2, -0.2) * 0.012 + Math.abs(press) * 0.16) * 2;
      bow.current.scale.set(1 + wave(m.t, 2) * 0.05 + m.hover * 0.12, 1 + wave(m.t, 2, 0.5) * 0.06, 1);
    }
    const e = 1.25 + wave(m.t, 1) * 0.25 + (blink(m.t, 0.4, 0.06) + blink(m.t, 0.75, 0.06)) * 1.1 + m.hover * 0.7 + Math.abs(press) * 1.8;
    for (const k of mats.current) if (k) k.emissiveIntensity = e;
  });

  const Ribbon = ({ i }: { i: number }) => <meshStandardMaterial ref={(el) => void (mats.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.25} roughness={0.35} />;

  return (
    <IconMotion seed={52} float={0.03} sway={0.07}>
      <group position={[0, -0.2, 0]} rotation={[0.12, -0.12, 0]} scale={1.06}>
        {geo.map((halves, i) => (
          <group key={i} ref={(el) => void (layers.current[i] = el)} position={[0, y[i], 0]}>
            {/* Folded twice, so each towel shows two soft rolls at the front */}
            {halves.map((g, k) => (
              <mesh key={k} geometry={g} position={[0, k ? 0.105 : -0.105, 0]} castShadow>
                <Shell finish={p.finish} c={['#DFDFE9', '#F7F7FA', '#E8E8F0'][i]} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Ribbon: front, top and side, wrapped round the stack */}
        <RoundedBox args={[0.2, 1.3, 0.04]} radius={0.018} smoothness={3} position={[0.1, -0.01, 0.61]}>
          <Ribbon i={0} />
        </RoundedBox>
        <RoundedBox args={[0.2, 0.04, 1.2]} radius={0.018} smoothness={3} position={[0.1, 0.625, 0]}>
          <Ribbon i={1} />
        </RoundedBox>
        <group ref={bow} position={[0.1, 0.64, 0.1]}>
          {[-1, 1].map((s, k) => (
            <mesh key={s} position={[s * 0.22, 0.13, 0]} rotation={[0, 0, s * 0.42]} scale={[1.35, 0.85, 1.6]}>
              <torusGeometry args={[0.13, 0.042, 18, 48]} />
              <Ribbon i={2 + k} />
            </mesh>
          ))}
          <mesh position={[0, 0.07, 0]} scale={[1, 0.9, 1.1]}>
            <sphereGeometry args={[0.09, 32, 24]} />
            <Ribbon i={4} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
