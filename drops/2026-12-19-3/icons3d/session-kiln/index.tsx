import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, cycle, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Session Kiln',
  description:
    "Kiln's landing-page hero: a squat glazed kiln with a molten arched mouth and a session tablet firing inside. The fire flickers, smoke curls from the chimney and the tablet bobs in the heat; hover makes it roar, a click pops the tablet out.",
  tags: ['hero', 'kiln', 'archive', '3d', 'sessions'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  body: color('Kiln body').default('#F3DCCB'),
  base: color('Brick base').default('#5A2416'),
  fire: color('Fire').default('#FF4D00'),
  tablet: color('Session tablet').default('#FFB000'),
  mood: select(['calm', 'firing'], 'Mood').default('firing'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', body: '#E7A27E', base: '#3B1A10' },
  metal: { material: 'metal', body: '#C9CDD4', base: '#2A2A30', fire: '#FF6A1A' },
  gold: { material: 'metal', body: '#C9A45C', base: '#1C1C20', fire: '#FFB000', tablet: '#F3EDE2' },
  glass: { material: 'glass', body: '#FFD1B8', tablet: '#FF2E63' },
  calm: { mood: 'calm', fire: '#FFB000', tablet: '#FF4D00' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.38} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={0.9} thickness={1.2} ior={1.4} attenuationColor={c} attenuationDistance={2.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />;
  }
}

/** Arched opening shape (flat bottom, round top), centred on x. */
function arch(w: number, h: number) {
  const s = new THREE.Shape();
  const r = w / 2;
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, h - r);
  s.absarc(0, h - r, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  return s;
}

export default function SessionKiln(p: P) {
  const firing = p.mood === 'firing';

  // Dome profile, lathed: wide shoulder, soft crown.
  const dome = useMemo(() => {
    const prof = [
      [0.001, 0], [0.98, 0], [1.03, 0.18], [1.0, 0.48], [0.9, 0.8], [0.72, 1.06], [0.48, 1.24], [0.22, 1.33], [0.001, 1.35],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const pts = new THREE.SplineCurve(prof).getPoints(48);
    return new THREE.LatheGeometry(pts, 96);
  }, []);

  // Mouth frame: an arch with an arched hole, extruded and bevelled.
  const frame = useMemo(() => {
    const outer = arch(0.86, 0.9);
    outer.holes.push(new THREE.Path(arch(0.58, 0.72).getPoints(32).map((v) => new THREE.Vector2(v.x, v.y + 0.05)).reverse()));
    const g = new THREE.ExtrudeGeometry(outer, { depth: 0.34, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.04, bevelSegments: 5, curveSegments: 32 });
    return g;
  }, []);
  const glowGeo = useMemo(() => new THREE.ShapeGeometry(arch(0.6, 0.74), 32), []);

  const fireMat = useRef<THREE.MeshStandardMaterial>(null);
  const peep = useRef<THREE.MeshStandardMaterial>(null);
  const tab = useRef<THREE.Group>(null);
  const tabGlow = useRef<THREE.MeshStandardMaterial>(null);
  const smoke = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: fire flickers, tablet bobs in the heat, smoke rises.
  // Hover: fire roars. Click: the tablet pops out and the fire flashes.
  useLoop((m) => {
    const heat = (firing ? 1 : 0.55) + m.hover * 0.7;
    const kick = Math.abs(pressBounce(m.pressAge));
    const f = 1.4 + (wave(m.t, 4) * 0.5 + 0.5) * 0.5 + wave(m.t, 8, 0.3) * 0.2 + flicker(m.t, 0.4) * 1.2;
    if (fireMat.current) fireMat.current.emissiveIntensity = f * heat + kick * 3;
    if (peep.current) peep.current.emissiveIntensity = (1.2 + flicker(m.t, 0.75) * 1.6) * heat;
    if (tab.current) {
      tab.current.position.y = 0.36 + wave(m.t, 2) * 0.035;
      tab.current.position.z = 1.16 +pressBounce(m.pressAge) * 0.5 + m.hover * 0.06;
      tab.current.rotation.x = -0.25 + wave(m.t, 2, 0.25) * 0.05;
    }
    if (tabGlow.current) tabGlow.current.emissiveIntensity = 0.8 + (wave(m.t, 2) * 0.5 + 0.5) * 0.8 * heat;
    smoke.current.forEach((s, i) => {
      if (!s) return;
      const u = cycle(m.t, firing ? 2 : 1, i / 3);
      s.position.set(0.52 + u * 0.14, 1.58 + u * 0.5, -0.1 - u * 0.06);
      s.scale.setScalar(Math.max(0.001, (0.06 + u * 0.09) * Math.sin(Math.PI * Math.min(1, u * 1.1))));
      (s.material as THREE.MeshPhysicalMaterial).opacity = 0.7 * (1 - u);
    });
  });

  return (
    <IconMotion seed={31} sway={0.1}>
      <group position={[0, -0.85, 0]} rotation={[0, -0.32, 0]} scale={1.08}>
        {/* brick plinth */}
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[1.22, 1.28, 0.2, 96]} />
          <meshPhysicalMaterial color={p.base} roughness={0.5} clearcoat={0.6} />
        </mesh>
        <mesh position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.25, 0.1, 16, 96]} />
          <meshPhysicalMaterial color={p.base} roughness={0.5} clearcoat={0.6} />
        </mesh>
        {/* dome */}
        <mesh geometry={dome}>
          <Surface kind={p.material} c={p.body} />
        </mesh>
        {/* glaze band round the shoulder */}
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.03, 0.05, 16, 96]} />
          <meshPhysicalMaterial color={p.base} roughness={0.3} clearcoat={1} />
        </mesh>
        {/* chimney */}
        <mesh position={[0.52, 1.3, -0.1]}>
          <cylinderGeometry args={[0.14, 0.17, 0.42, 32]} />
          <Surface kind={p.material} c={p.body} />
        </mesh>
        <mesh position={[0.52, 1.52, -0.1]}>
          <cylinderGeometry args={[0.18, 0.18, 0.06, 32]} />
          <meshPhysicalMaterial color={p.base} roughness={0.4} clearcoat={1} />
        </mesh>
        {/* mouth: glow behind, then frame */}
        <mesh geometry={glowGeo} position={[0, 0.04, 1.045]}>
          <meshStandardMaterial ref={fireMat} color={p.fire} emissive={p.fire} emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
        {/* hot white-amber core */}
        <mesh position={[0, 0.06, 1.05]} scale={[0.55, 0.6, 1]}>
          <shapeGeometry args={[arch(0.6, 0.74), 32]} />
          <meshStandardMaterial color="#FFE2A0" emissive="#FFC35A" emissiveIntensity={1.6} toneMapped={false} transparent opacity={0.85} />
        </mesh>
        <mesh geometry={frame} position={[0, 0, 0.74]}>
          <meshPhysicalMaterial color={p.base} roughness={0.35} clearcoat={1} clearcoatRoughness={0.1} />
        </mesh>
        {/* peephole on the side */}
        <group position={[0.74, 0.62, 0.55]} rotation={[0, 0.93, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.12, 32]} />
            <meshPhysicalMaterial color={p.base} roughness={0.35} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0, 0.062]}>
            <circleGeometry args={[0.065, 32]} />
            <meshStandardMaterial ref={peep} color={p.fire} emissive={p.fire} emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
        </group>
        {/* the session tablet, half out of the mouth */}
        <group ref={tab} position={[0, 0.36, 1.16]} rotation={[-0.25, 0, 0]}>
          <RoundedBox args={[0.5, 0.36, 0.07]} radius={0.03} smoothness={4}>
            <meshPhysicalMaterial color={p.tablet} roughness={0.2} clearcoat={1} clearcoatRoughness={0.05} />
          </RoundedBox>
          {[0.09, 0.02, -0.05, -0.12].map((y, i) => (
            <mesh key={i} position={[-0.17 + [0.13, 0.1, 0.15, 0.07][i] / 2 + (i === 2 ? 0.04 : 0), y, 0.037]}>
              <planeGeometry args={[[0.26, 0.2, 0.3, 0.14][i], 0.03]} />
              <meshStandardMaterial
                ref={i === 0 ? tabGlow : undefined}
                color={i === 0 ? p.fire : '#3A1A10'}
                emissive={i === 0 ? p.fire : '#000000'}
                emissiveIntensity={i === 0 ? 1.2 : 0}
              />
            </mesh>
          ))}
        </group>
        {/* smoke puffs */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => void (smoke.current[i] = el)} position={[0.52, 1.6, -0.1]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshPhysicalMaterial color="#FFF4EC" roughness={0.6} sheen={0.6} sheenColor="#ffffff" transparent opacity={0.6} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
