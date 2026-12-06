import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Bedtime Mode',
  description: 'Project card for Lull Bedtime Mode (dims the clock and silences everything but alarms): a glossy white crescent moon with a glowing star that twinkles, lit by beams seeded from the project name.',
  tags: ['card', 'moon', 'bedtime', 'night', 'sleep', 'project', 'lull'],
};

export const schema = beamSchema({ name: 'Bedtime Mode' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'quiet-hours': { name: 'Quiet Hours' },
  'night-dim': { name: 'Night Dim' },
  peach: { lightMode: 'custom', light: '#F5C6AA', background: '#14060A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Crescent outline: outer circle minus a bite circle, traced as one closed shape. */
function crescentShape(R: number, ox: number, oy: number, r: number) {
  const d = Math.hypot(ox, oy);
  const b = Math.atan2(oy, ox);
  const a = (R * R - r * r + d * d) / (2 * d);
  const g = Math.acos(a / R);
  const dl = Math.atan2(Math.sqrt(R * R - a * a), d - a);
  const s = new THREE.Shape();
  s.absarc(0, 0, R, b + g, b + 2 * Math.PI - g, false);
  s.absarc(ox, oy, r, b + Math.PI + dl, b + Math.PI - dl, true);
  return s;
}

function starShape(R: number, r: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const k = i % 2 ? r : R;
    if (i === 0) s.moveTo(Math.cos(a) * k, Math.sin(a) * k);
    else s.lineTo(Math.cos(a) * k, Math.sin(a) * k);
  }
  s.closePath();
  return s;
}

export default function BedtimeMode(p: P) {
  const light = beamLight(p).color;
  const starMat = useRef<THREE.MeshStandardMaterial>(null);
  const star = useRef<THREE.Group>(null);
  const tiny = useRef<THREE.MeshStandardMaterial>(null);

  const moon = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(crescentShape(0.78, 0.42, 0.3, 0.64), { depth: 0.26, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 8, curveSegments: 48 });
    g.center();
    return g;
  }, []);
  const starGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(starShape(0.22, 0.1), { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 });
    g.center();
    return g;
  }, []);

  // Idle: the star twinkles and slowly turns, a second tiny star blinks; hover brightens; a click makes the star spin.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const tw = blink(m.t, 0.4, 0.06);
    if (starMat.current) starMat.current.emissiveIntensity = 1.4 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + tw * 1.5 + m.hover;
    if (star.current) {
      star.current.rotation.z = wave(m.t, 1) * 0.25 + press * 2.5;
      star.current.scale.setScalar(1 + tw * 0.15 + m.hover * 0.08);
    }
    if (tiny.current) tiny.current.emissiveIntensity = 0.4 + blink(m.t, 0.85, 0.07) * 2.5 + m.hover;
  });

  return (
    <IconMotion seed={91}>
      <group position={[-0.2, -0.12, 0]} rotation={[0.12, -0.3, 0]} scale={1.22}>
        <mesh geometry={moon} rotation={[0, 0, 0.35]}>
          <Shell finish={p.finish} />
        </mesh>
        <group ref={star} position={[0.78, 0.34, 0.1]}>
          <mesh geometry={starGeo}>
            <meshStandardMaterial ref={starMat} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} toneMapped={false} />
          </mesh>
        </group>
        <mesh position={[1.0, -0.12, 0.08]}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshStandardMaterial ref={tiny} color={light} emissive={light} emissiveIntensity={0.8} toneMapped={false} />
        </mesh>
      </group>
    </IconMotion>
  );
}
