import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Floor Plans',
  description: 'Feature card for measured floor plans: a glossy tape measure whose glowing blade slides out and snaps back. The light is seeded by the name.',
  tags: ['card', 'tape measure', 'floor plan', 'real estate', 'square footage'],
};

export const schema = beamSchema({ name: 'Floor Plans' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'room-measure': { name: 'Room Measure' },
  'renovation-quotes': { name: 'Renovation Quotes' },
  'home-valuation': { name: 'Home Valuation', finish: 'matte' },
  'window-light': { lightMode: 'custom', light: '#FFC04A' },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const REST = 0.92; // blade showing at rest
const TICKS = 16;

export default function FloorPlans(p: P) {
  const light = beamLight(p).color;
  // D-shaped case: flat base, big round shoulder at the back, squarer nose.
  const shell = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.46, -0.52);
    s.lineTo(0.5, -0.52);
    s.quadraticCurveTo(0.58, -0.52, 0.58, -0.44);
    s.lineTo(0.58, -0.02);
    s.bezierCurveTo(0.58, 0.36, 0.3, 0.56, 0, 0.56);
    s.bezierCurveTo(-0.34, 0.56, -0.58, 0.32, -0.58, 0);
    s.lineTo(-0.58, -0.4);
    s.quadraticCurveTo(-0.58, -0.52, -0.46, -0.52);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 10, curveSegments: 40 });
    g.translate(0, 0, -0.18);
    return g;
  }, []);

  const blade = useRef<THREE.Group>(null);
  const strip = useRef<THREE.Mesh>(null);
  const ticks = useRef<(THREE.Mesh | null)[]>([]);
  const dial = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the blade pays out and winds back once a loop and the reel disc turns
  // with it. Hover pulls out more; a click snaps it in.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const out = REST + (0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 2)) * 0.36 + m.hover * 0.12 - Math.min(0.7, Math.abs(press) * 1.1);
    if (blade.current) blade.current.position.x = out;
    if (strip.current) {
      strip.current.scale.x = Math.max(0.02, out);
      strip.current.position.x = out / 2;
    }
    // Ticks ride on the blade and hide once they are back inside the case.
    ticks.current.forEach((t, i) => t && ((t.position.x = out - 0.09 - i * 0.085), (t.visible = t.position.x > 0.02)));
    if (dial.current) dial.current.rotation.z = -(out - REST) * 5;
    if (glow.current) glow.current.emissiveIntensity = 0.5 + wave(m.t, 2) * 0.1 + m.hover * 0.5 + Math.abs(press) * 1.4;
  });

  return (
    <IconMotion seed={29}>
      <group position={[-0.5, -0.14, 0]} rotation={[0.12, -0.42, 0]} scale={1.3}>
        <mesh geometry={shell} castShadow>
          <Shell finish={p.finish} />
        </mesh>
        {/* Reel disc with four spokes, so the turn shows */}
        <group ref={dial} position={[-0.02, 0.02, 0.28]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.35, 0.37, 0.06, 64]} />
            <Shell finish={p.finish} c="#DDDFE6" />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[Math.cos((i * Math.PI) / 2) * 0.2, Math.sin((i * Math.PI) / 2) * 0.2, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.02, 24]} />
              <meshStandardMaterial color="#5B5F6B" roughness={0.5} />
            </mesh>
          ))}
        </group>
        {/* Belt clip on the shoulder */}
        <RoundedBox args={[0.3, 0.1, 0.24]} radius={0.04} smoothness={4} position={[0.12, 0.62, 0]} rotation={[0, 0, -0.12]}>
          <Shell finish={p.finish} c="#DDDFE6" />
        </RoundedBox>

        {/* Blade leaves the mouth at the base of the nose */}
        <group position={[0.62, -0.42, 0]}>
          <mesh ref={strip} position={[REST / 2, 0, 0]} scale={[REST, 1, 1]}>
            <boxGeometry args={[1, 0.035, 0.32]} />
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={0.5} roughness={0.5} />
          </mesh>
          {Array.from({ length: TICKS }, (_, i) => (
            <mesh key={i} ref={(el) => void (ticks.current[i] = el)} position={[REST - 0.09 - i * 0.085, 0.02, i % 4 ? 0.1 : 0.05]} visible={REST - 0.09 - i * 0.085 > 0.02}>
              <boxGeometry args={[0.016, 0.006, i % 4 ? 0.12 : 0.22]} />
              <meshStandardMaterial color="#15151B" roughness={0.6} />
            </mesh>
          ))}
          <group ref={blade} position={[REST, 0, 0]}>
            <RoundedBox args={[0.05, 0.2, 0.36]} radius={0.018} smoothness={4} position={[0.015, -0.06, 0]}>
              <meshPhysicalMaterial color="#E8E9EE" roughness={0.3} clearcoat={1} />
            </RoundedBox>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
