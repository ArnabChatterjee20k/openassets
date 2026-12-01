import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Training Tablet',
  description:
    'Tessel’s landing-page hero: a chunky tablet with three Bauhaus primitives (sphere, cube, cone) floating over its screen while a progress bar fills. Shapes lift on hover and pop when clicked.',
  tags: ['3d', 'tablet', 'ipad', 'machine learning', 'hero', 'bauhaus'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  body: color('Tablet body').default('#E4D9C4'),
  screen: color('Screen').default('#F7F1E4'),
  sphere: color('Sphere').default('#D9381E'),
  cube: color('Cube').default('#1D4E9E'),
  cone: color('Cone').default('#F2B90F'),
  mood: select(['calm', 'training'], 'Mood').default('training'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#F2EBDD' },
  ink: { material: 'glossy', body: '#232323', screen: '#2F2F2F', sphere: '#F2B90F', cube: '#F2EBDD', cone: '#D9381E' },
  metal: { material: 'metal', body: '#C9CCD3', sphere: '#C9A45C', cube: '#9FB8D8', cone: '#E8C9A8' },
  riso: { body: '#F4EFE6', screen: '#FFFFFF', sphere: '#FF48B0', cube: '#0078BF', cone: '#FFE800' },
  calm: { mood: 'calm', material: 'glass' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={0.92} thickness={0.8} ior={1.4} attenuationColor={c} attenuationDistance={1.2} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

export default function TrainingTablet(p: P) {
  const training = p.mood === 'training';
  const shapes = useRef<(THREE.Group | null)[]>([]);
  const bar = useRef<THREE.Mesh>(null);
  const screenMat = useRef<THREE.MeshStandardMaterial>(null);
  const dot = useRef<THREE.MeshStandardMaterial>(null);

  const cone = useMemo(() => {
    const g = new THREE.ConeGeometry(0.3, 0.52, 48, 1);
    return g;
  }, []);

  // Rest pose: shapes hover in a tidy row above the screen, bar at 72%.
  const rest: [number, number, number][] = [
    [-0.72, 0.5, 0.15],
    [0, 0.78, -0.05],
    [0.72, 0.5, 0.15],
  ];

  useLoop((m) => {
    const lift = m.hover * 0.18;
    const pop = Math.max(0, pressBounce(m.pressAge));
    shapes.current.forEach((g, i) => {
      if (!g) return;
      const [x, y, z] = rest[i];
      const amp = training ? 0.09 : 0.04;
      g.position.set(x, y + wave(m.t, 1, i * 0.33) * amp + lift + pop * 0.5 * (1 + i * 0.2), z);
      g.rotation.y = (training ? cycle(m.t, 1, i * 0.2) : 0) * Math.PI * 2 * (i === 1 ? 0.25 : 1) + wave(m.t, 1, i * 0.2) * 0.2;
      g.rotation.x = wave(m.t, 1, i * 0.27 + 0.1) * 0.15;
      const s = 1 + pop * 0.25;
      g.scale.setScalar(s);
    });
    if (bar.current) {
      // Progress fills across the loop, eases back at the end.
      const u = cycle(m.t, 1);
      const fill = training ? 0.18 + 0.82 * Math.min(1, u * 1.25) : 0.72;
      const f = Math.max(0.02, u > 0.9 && training ? 1 - (u - 0.9) * 8.2 : fill);
      bar.current.scale.x = f;
      bar.current.position.x = -0.62 + 0.62 * f;
    }
    if (screenMat.current) screenMat.current.emissiveIntensity = 0.12 + m.hover * 0.15 + Math.abs(pressBounce(m.pressAge)) * 0.6;
    if (dot.current) dot.current.emissiveIntensity = 0.4 + blink(m.t, 0.85, 0.06) * 1.6 + (training ? wave(m.t, 4) * 0.2 + 0.2 : 0);
  });

  return (
    <IconMotion seed={41} float={0.05} sway={0.1}>
      <group rotation={[0.5, -0.4, 0.06]} position={[0, -0.5, 0]}>
        {/* tablet body */}
        <RoundedBox args={[1.9, 0.1, 1.4]} radius={0.045} smoothness={6} position={[0, 0.02, 0]}>
          <Surface kind={p.material} c={p.body} />
        </RoundedBox>
        {/* screen inset */}
        <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.66, 1.18]} />
          <meshStandardMaterial ref={screenMat} color={p.screen} emissive={p.screen} emissiveIntensity={0.12} roughness={0.35} />
        </mesh>
        {/* six-tile grid on screen */}
        {[p.sphere, p.cube, p.cone, p.cube, p.cone, p.sphere].map((c, i) => (
          <mesh key={i} position={[-0.5 + (i % 3) * 0.5, 0.075, -0.32 + Math.floor(i / 3) * 0.32]} rotation={[-Math.PI / 2, 0, 0]}>
            {i % 3 === 0 ? <circleGeometry args={[0.1, 32]} /> : i % 3 === 1 ? <planeGeometry args={[0.2, 0.2]} /> : <circleGeometry args={[0.12, 3]} />}
            <meshStandardMaterial color={c} roughness={0.5} />
          </mesh>
        ))}
        {/* progress track + bar */}
        <mesh position={[0, 0.074, 0.38]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.26, 0.07]} />
          <meshStandardMaterial color="#CFC3AB" roughness={0.6} />
        </mesh>
        <mesh ref={bar} position={[-0.17, 0.076, 0.38]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.72, 1, 1]}>
          <planeGeometry args={[1.24, 0.06]} />
          <meshStandardMaterial color={p.sphere} emissive={p.sphere} emissiveIntensity={0.25} roughness={0.4} />
        </mesh>
        {/* status LED / camera dot */}
        <mesh position={[0.88, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.025, 20]} />
          <meshStandardMaterial ref={dot} color={p.cone} emissive={p.cone} emissiveIntensity={0.5} />
        </mesh>
        {/* stylus resting along the near edge */}
        <mesh position={[0.1, 0.105, 0.645]} rotation={[0, 0.05, Math.PI / 2]}>
          <capsuleGeometry args={[0.032, 1.1, 8, 24]} />
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c="#F7F3EA" />
        </mesh>
      </group>

      {/* floating primitives, in world space so they stay a clean row above the screen */}
      <group position={[0, -0.25, 0]}>
        <group ref={(el) => void (shapes.current[0] = el)} position={rest[0]}>
          <mesh>
            <sphereGeometry args={[0.24, 48, 48]} />
            <Surface kind={p.material} c={p.sphere} />
          </mesh>
        </group>
        <group ref={(el) => void (shapes.current[1] = el)} position={rest[1]}>
          <RoundedBox args={[0.4, 0.4, 0.4]} radius={0.05} smoothness={5} rotation={[0.3, 0.6, 0]}>
            <Surface kind={p.material} c={p.cube} />
          </RoundedBox>
        </group>
        <group ref={(el) => void (shapes.current[2] = el)} position={rest[2]}>
          <mesh geometry={cone}>
            <Surface kind={p.material} c={p.cone} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
