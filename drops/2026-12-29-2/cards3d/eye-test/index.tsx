import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, mix, pressBounce, scatter, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Eye Test',
  description: 'Project card for a 30-minute eye test: a glossy eyeball with a glowing iris that glances around, dilates and blinks. The light is seeded by the project name.',
  tags: ['card', 'eye test', 'eye', 'vision', 'booking'],
};

export const schema = beamSchema({ name: 'Eye Test' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'screen-breaks': { name: 'Screen Breaks' },
  'night-driving': { name: 'Night Driving Check' },
  'signal-red': { lightMode: 'custom', light: '#FF2A36' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E9EF" metalness={0.85} roughness={0.22} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

/** Radial fibres: brightness varies round the iris. */
function fibres() {
  const n = 256;
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const v = 120 + 135 * (0.55 * scatter(i >> 1, 3) + 0.45 * scatter(i >> 3, 8));
    data.set([v, v, v, 255], i * 4);
  }
  const t = new THREE.DataTexture(data, n, 1);
  t.magFilter = THREE.LinearFilter;
  t.wrapS = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

export default function EyeTest(p: P) {
  const light = beamLight(p).color;
  const map = useMemo(fibres, []);
  const ball = useRef<THREE.Group>(null);
  const pupil = useRef<THREE.Mesh>(null);
  const upper = useRef<THREE.Group>(null);
  const lower = useRef<THREE.Group>(null);
  const iris = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: glance left, glance right, blink on the way back. Hover opens the eye wide
  // and dilates the pupil. A click makes it blink hard.
  useLoop((m) => {
    const u = cycle(m.t);
    const glance = Math.sin(u * Math.PI * 2) * 0.42;
    if (ball.current) ball.current.rotation.set(wave(m.t, 2, 0.1) * 0.06 - m.py * 0.25 * m.hover, glance * (1 - m.hover) + m.px * 0.45 * m.hover, 0);
    if (pupil.current) {
      const s = 1 + wave(m.t, 2) * 0.12 + m.hover * 0.35;
      pupil.current.scale.set(s, 1, s);
    }
    const shut = Math.min(1, Math.max(blink(m.t, 0.52, 0.05), Number.isFinite(m.pressAge) ? Math.max(0, pressBounce(m.pressAge)) * 1.6 : 0));
    if (upper.current) upper.current.rotation.x = mix(-0.62 - m.hover * 0.22, 0.22, shut);
    if (lower.current) lower.current.rotation.x = mix(0.72 + m.hover * 0.15, 0.24, shut);
    if (iris.current) iris.current.emissiveIntensity = 1.05 + wave(m.t, 1) * 0.2 + m.hover * 0.5;
  });

  return (
    <IconMotion seed={12} sway={0.05}>
      <group position={[0, -0.04, 0]} rotation={[-0.12, 0.2, 0]} scale={1.2}>
        <group ref={ball}>
          <mesh>
            <sphereGeometry args={[0.8, 96, 72]} />
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
          </mesh>
          {/* Iris and pupil are thin caps lying on the ball, turned to face forward. */}
          <group rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <sphereGeometry args={[0.804, 96, 24, 0, Math.PI * 2, 0, 0.59]} />
              <meshStandardMaterial color="#0B0B0E" roughness={0.4} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.808, 96, 24, 0, Math.PI * 2, 0, 0.54]} />
              <meshStandardMaterial ref={iris} color="#101014" emissive={light} emissiveMap={map} emissiveIntensity={1.05} roughness={0.5} />
            </mesh>
          </group>
          <group rotation={[Math.PI / 2, 0, 0]}>
            <mesh ref={pupil}>
              <sphereGeometry args={[0.814, 64, 16, 0, Math.PI * 2, 0, 0.25]} />
              <meshStandardMaterial color="#050507" roughness={0.3} />
            </mesh>
          </group>
          {/* Cornea: a clear bulge that catches the beams */}
          <mesh position={[0, 0, 0.4]} renderOrder={2}>
            <sphereGeometry args={[0.5, 64, 48]} />
            <meshPhysicalMaterial color="#ffffff" transparent opacity={0.1} roughness={0.02} clearcoat={1} depthWrite={false} envMapIntensity={2} />
          </mesh>
          <mesh position={[-0.17, 0.2, 0.86]} rotation={[-0.2, -0.2, 0]}>
            <circleGeometry args={[0.065, 32]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        </group>
        {/* Lids: two half shells with a rolled edge */}
        <group ref={upper} rotation={[-0.62, 0, 0]}>
          {/* Cut so the sphere's poles sit under the rim, not in the highlight. */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <sphereGeometry args={[0.92, 64, 64, 0, Math.PI, 0, Math.PI]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.9, 0.045, 20, 120]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        <group ref={lower} rotation={[0.72, 0, 0]}>
          <mesh>
            <sphereGeometry args={[0.915, 96, 48, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.895, 0.045, 20, 120]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
