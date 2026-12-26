import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Controller Support',
  description: 'Feature card for controller support: a glossy white gamepad whose face buttons light up one after another. The light is seeded by the feature name.',
  tags: ['card', 'gamepad', 'controller', 'game', 'feature'],
};

export const schema = beamSchema({ name: 'Controller Support' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'cloud-saves': { name: 'Cloud Saves' },
  'couch-co-op': { name: 'Couch Co-op' },
  candlelight: { lightMode: 'custom', light: '#F0A33C' },
  chrome: { finish: 'chrome', name: 'Tallow Arcade' },
  matte: { finish: 'matte', beams: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const BUTTONS: [number, number][] = [[0, 0.15], [0.15, 0], [0, -0.15], [-0.15, 0]];

export default function ControllerSupport(p: P) {
  const light = beamLight(p).color;
  const buttons = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const caps = useRef<(THREE.Group | null)[]>([]);
  const sticks = useRef<(THREE.Group | null)[]>([]);
  const home = useRef<THREE.MeshStandardMaterial>(null);

  // One closed outline for the body and both grips, so there are no seams.
  const body = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.5);
    s.bezierCurveTo(0.25, 0.5, 0.35, 0.56, 0.6, 0.56);
    s.bezierCurveTo(0.95, 0.56, 1.08, 0.3, 1.16, -0.05);
    s.bezierCurveTo(1.24, -0.4, 1.28, -0.78, 1.04, -0.84);
    s.bezierCurveTo(0.82, -0.9, 0.7, -0.62, 0.54, -0.42);
    s.bezierCurveTo(0.46, -0.32, 0.36, -0.3, 0.24, -0.3);
    s.lineTo(-0.24, -0.3);
    s.bezierCurveTo(-0.36, -0.3, -0.46, -0.32, -0.54, -0.42);
    s.bezierCurveTo(-0.7, -0.62, -0.82, -0.9, -1.04, -0.84);
    s.bezierCurveTo(-1.28, -0.78, -1.24, -0.4, -1.16, -0.05);
    s.bezierCurveTo(-1.08, 0.3, -0.95, 0.56, -0.6, 0.56);
    s.bezierCurveTo(-0.35, 0.56, -0.25, 0.5, 0, 0.5);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.13, bevelThickness: 0.17, bevelSegments: 14, curveSegments: 40, bevelOffset: -0.08 });
    g.translate(0, 0, -0.08);
    g.computeVertexNormals();
    return g;
  }, []);

  const cross = useMemo(() => {
    const s = new THREE.Shape();
    const a = 0.055, b = 0.17;
    [[a, b], [a, a], [b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a], [-a, b]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 4 });
  }, []);

  // Idle: the buttons light in turn and the sticks roll; hover brightens, a click mashes everything.
  useLoop((m) => {
    const mash = Math.abs(pressBounce(m.pressAge));
    buttons.current.forEach((b, i) => {
      if (b) b.emissiveIntensity = 0.75 + blink(m.t, 0.14 + i * 0.22, 0.1) * 2 + m.hover * 0.5 + mash * 1.5;
    });
    caps.current.forEach((c, i) => {
      if (c) c.position.z = 0.27 - blink(m.t, 0.14 + i * 0.22, 0.05) * 0.04 - mash * 0.04;
    });
    sticks.current.forEach((s, i) => {
      if (s) s.rotation.set(wave(m.t, 1, i * 0.5) * 0.22, wave(m.t, 1, 0.25 + i * 0.5) * 0.22 + mash * 0.3, 0);
    });
    if (home.current) home.current.emissiveIntensity = 1 + wave(m.t, 2) * 0.35 + m.hover;
  });

  return (
    <IconMotion seed={0}>
      <group rotation={[-0.42, 0.12, 0.1]} position={[0, 0.06, 0]} scale={1.28}>
        <mesh geometry={body}>
          <Shell finish={p.finish} />
        </mesh>
        {/* Shoulder buttons */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.66, 0.55, -0.05]} rotation={[0, 0, Math.PI / 2 - s * 0.12]}>
            <capsuleGeometry args={[0.09, 0.34, 12, 32]} />
            <Shell finish={p.finish} color="#D9DBE1" />
          </mesh>
        ))}
        {/* D-pad */}
        <mesh geometry={cross} position={[-0.66, 0.18, 0.23]}>
          <meshStandardMaterial color="#2B2C33" roughness={0.4} />
        </mesh>
        {/* Face buttons */}
        <group position={[0.66, 0.18, 0]}>
          {BUTTONS.map(([x, y], i) => (
            <group key={i} ref={(el) => void (caps.current[i] = el)} position={[x, y, 0.27]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.078, 0.084, 0.08, 32]} />
                {/* Black base: the colour comes only from the glow, so the key light can't wash it out. */}
                <meshStandardMaterial ref={(el) => void (buttons.current[i] = el)} color="#050505" emissive={light} emissiveIntensity={0.75} roughness={0.5} />
              </mesh>
            </group>
          ))}
        </group>
        {/* Thumbsticks */}
        {[-0.32, 0.32].map((x, i) => (
          <group key={x} position={[x, -0.1, 0.22]}>
            <mesh rotation={[0, 0, 0]}>
              <torusGeometry args={[0.165, 0.022, 16, 48]} />
              <Shell finish={p.finish} color="#C9CCD3" />
            </mesh>
            <group ref={(el) => void (sticks.current[i] = el)}>
              <mesh position={[0, 0, 0.07]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.07, 0.09, 0.14, 32]} />
                <meshStandardMaterial color="#2B2C33" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.135, 0.125, 0.05, 40]} />
                <meshStandardMaterial color="#1D1E23" roughness={0.65} />
              </mesh>
            </group>
          </group>
        ))}
        {/* Light bar */}
        <mesh position={[0, 0.27, 0.25]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.032, 0.22, 10, 24]} />
          <meshStandardMaterial ref={home} color="#050505" emissive={light} emissiveIntensity={1} roughness={0.5} />
        </mesh>
      </group>
    </IconMotion>
  );
}
