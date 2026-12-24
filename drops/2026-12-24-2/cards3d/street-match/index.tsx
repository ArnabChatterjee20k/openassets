import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Street Match',
  description: 'Feature card for neighbourhood search: a glossy map pin with a small lit house in its eye, tapping the ground and sending out a ring. The light is seeded by the name.',
  tags: ['card', 'map pin', 'neighborhood', 'real estate', 'search'],
};

export const schema = beamSchema({ name: 'Street Match' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'school-zones': { name: 'School Zones' },
  'commute-map': { name: 'Commute Map' },
  'saved-streets': { name: 'Saved Streets', finish: 'matte' },
  bougainvillea: { lightMode: 'custom', light: '#E5487A' },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const R = 0.6; // head radius
const TIP = -1.18; // tip below the head centre

export default function StreetMatch(p: P) {
  const light = beamLight(p).color;
  const { body, house } = useMemo(() => {
    // Pin outline: tangents from the tip to the head, with the eye cut out.
    const s = new THREE.Shape();
    const t = Math.asin(R / -TIP);
    s.moveTo(-0.03, TIP);
    s.lineTo(0.03, TIP);
    s.lineTo(Math.cos(t) * R, -Math.sin(t) * R); // absarc does not join up to a bare moveTo
    s.absarc(0, 0, R, -t, Math.PI + t, false);
    s.closePath();
    const eye = new THREE.Path();
    eye.absarc(0, 0, 0.37, 0, Math.PI * 2, true);
    s.holes.push(eye);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 10, curveSegments: 48 });
    g.translate(0, 0, -0.11);
    // Little house with its arched door cut out.
    const h = new THREE.Shape();
    h.moveTo(-0.17, -0.19);
    h.lineTo(0.17, -0.19);
    h.lineTo(0.17, 0.02);
    h.lineTo(0.235, 0.02);
    h.lineTo(0, 0.235);
    h.lineTo(-0.235, 0.02);
    h.lineTo(-0.17, 0.02);
    h.closePath();
    const d = new THREE.Path();
    d.moveTo(0.055, -0.19);
    d.lineTo(0.055, -0.08);
    d.absarc(0, -0.08, 0.055, 0, Math.PI, false);
    d.lineTo(-0.055, -0.19);
    d.closePath();
    h.holes.push(d);
    const hg = new THREE.ExtrudeGeometry(h, { depth: 0.12, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 20 });
    hg.translate(0, 0, -0.06);
    return { body: g, house: hg };
  }, []);

  const pin = useRef<THREE.Group>(null);
  const home = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: the pin taps down twice a loop and rings spread from the tip; the
  // house glows on each tap. Hover spins the house, a click drops the pin hard.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const lift = 0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 4);
    if (pin.current) {
      pin.current.position.y = lift * 0.13 - Math.max(0, press) * 0.12;
      pin.current.rotation.z = wave(m.t, 1) * 0.05;
    }
    if (home.current) home.current.rotation.y = blink(m.t, 0.75, 0.12) * 0.7 + m.hover * 0.5;
    if (glow.current) glow.current.emissiveIntensity = 1.1 + (1 - lift) * 0.7 + m.hover * 0.6 + Math.abs(press) * 1.6;
    rings.current.forEach((r, i) => {
      if (!r) return;
      const u = cycle(m.t, 2, i * 0.5);
      r.scale.setScalar(0.25 + u * 1.05);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.75;
    });
  });

  return (
    <IconMotion seed={42} float={0.02}>
      <group position={[0, 0, 0]} rotation={[0.04, -0.14, 0]} scale={1.1}>
        <group ref={pin}>
          <group position={[0, 0.12, 0]}>
            <mesh geometry={body} castShadow>
              <Shell finish={p.finish} />
            </mesh>
            <mesh ref={home} geometry={house} position={[0, 0, 0.16]}>
              <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.35} />
            </mesh>
          </group>
        </group>
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[0, -1.12, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.55 + i * 0.55}>
            <ringGeometry args={[0.72, 0.78, 64]} />
            <meshBasicMaterial color={light} transparent opacity={0.6 - i * 0.3} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
