import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Rotary Phone',
  description:
    'Housecall’s hero: a chunky mid-century rotary phone with a coiled cord and a glowing “on the line” lamp. The dial winds and springs back, the lamp blinks; hover lifts the handset, click makes it ring.',
  tags: ['phone', 'rotary', 'call', 'retro', 'hero', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('glossy'),
  bodyColor: color('Body').default('#D96C3D'),
  dialColor: color('Dial').default('#F4E9D8'),
  cordColor: color('Cord').default('#2C7873'),
  lampColor: color('Lamp').default('#E9B44C'),
  mood: select(['calm', 'ringing'], 'Mood').default('ringing'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay' },
  teal: { bodyColor: '#2C7873', cordColor: '#D96C3D', dialColor: '#F4E9D8' },
  mustard: { bodyColor: '#E9B44C', cordColor: '#2E2A24', lampColor: '#D96C3D', material: 'clay' },
  chrome: { material: 'metal', bodyColor: '#D9D4CB', cordColor: '#D96C3D', lampColor: '#2C7873' },
  'mint calm': { material: 'clay', bodyColor: '#8CC7B5', cordColor: '#D96C3D', lampColor: '#E9B44C', mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={1.1} ior={1.4} attenuationColor={c} attenuationDistance={4} clearcoat={1} />;
    default:
      // Bakelite: glossy with a clear lacquer.
      return <meshPhysicalMaterial color={c} roughness={0.28} clearcoat={1} clearcoatRoughness={0.1} />;
  }
}

/** A coiled cord: a helix wound around a gently hanging path. */
class CoilCurve extends THREE.Curve<THREE.Vector3> {
  constructor(private path: THREE.CatmullRomCurve3, private loops: number, private r: number) {
    super();
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const p = this.path.getPointAt(t);
    const tan = this.path.getTangentAt(t);
    const n = new THREE.Vector3(0, 0, 1).cross(tan).normalize();
    if (n.lengthSq() < 1e-4) n.set(1, 0, 0);
    const b = tan.clone().cross(n).normalize();
    const a = t * this.loops * Math.PI * 2;
    return target.copy(p).addScaledVector(n, Math.cos(a) * this.r).addScaledVector(b, Math.sin(a) * this.r);
  }
}

const HOLES = 10;

export default function RotaryPhone(p: P) {
  // Body: a lathe-turned dome, wide at the foot, squashed front-to-back.
  const body = useMemo(() => {
    const prof = [
      [0, 0],
      [1.08, 0],
      [1.16, 0.04],
      [1.17, 0.12],
      [1.1, 0.22],
      [0.92, 0.58],
      [0.72, 0.82],
      [0.46, 0.92],
      [0, 0.94],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40), 64);
  }, []);

  const cord = useMemo(() => {
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.95, 0.98, 0.05),
      new THREE.Vector3(-1.35, 0.7, 0.25),
      new THREE.Vector3(-1.45, 0.3, 0.3),
      new THREE.Vector3(-1.18, 0.14, 0.15),
      new THREE.Vector3(-0.98, 0.16, 0),
    ]);
    return new THREE.TubeGeometry(new CoilCurve(path, 13, 0.07), 520, 0.024, 10, false);
  }, []);

  const dial = useRef<THREE.Group>(null);
  const handset = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.MeshStandardMaterial>(null);
  const ringing = p.mood === 'ringing';

  // Idle life: the dial winds round and springs back (someone dialling a friend),
  // the "on the line" lamp blinks, and in ringing mood the handset rattles twice.
  useLoop((m) => {
    const u = cycle(m.t);
    if (dial.current) {
      // 0 → wind 0.18..0.42 → hold → spring back 0.5..0.64 → rest. Zero at t = 0.
      const wind = THREE.MathUtils.smoothstep(u, 0.18, 0.42) * (1 - THREE.MathUtils.smoothstep(u, 0.5, 0.64));
      dial.current.rotation.z = -wind * 2.1;
    }
    const press = pressBounce(m.pressAge);
    if (handset.current) {
      const rattleEnv = ringing ? Math.max(blink(m.t, 0.78, 0.06), blink(m.t, 0.9, 0.05)) : 0;
      const rattle = Math.sin(m.t * 90) * 0.06 * rattleEnv + press * 0.35;
      handset.current.rotation.z = rattle;
      handset.current.position.y = 1.02 + Math.abs(rattle) * 0.25 + m.hover * 0.22;
      handset.current.rotation.x = -m.hover * 0.18;
    }
    if (lamp.current) {
      const on = 0.6 + 0.4 * (wave(m.t, 2) * 0.5 + 0.5);
      lamp.current.emissiveIntensity = on * 1.4 + blink(m.t, 0.8, 0.05) * 2 + Math.abs(press) * 4 + m.hover * 0.8;
    }
  });

  const holeAngles = Array.from({ length: HOLES }, (_, i) => Math.PI * 0.62 + (i / HOLES) * Math.PI * 1.55);

  return (
    <IconMotion seed={41}>
      <group position={[0.1, -0.78, 0]} scale={1.12}>
        {/* body */}
        <mesh geometry={body} scale={[1, 1, 0.78]} castShadow>
          <Surface kind={p.material} c={p.bodyColor} />
        </mesh>
        {/* foot band */}
        <mesh position={[0, 0.04, 0]} scale={[1, 1, 0.78]}>
          <cylinderGeometry args={[1.19, 1.19, 0.08, 64]} />
          <meshPhysicalMaterial color="#2E2A24" roughness={0.5} clearcoat={0.4} />
        </mesh>
        {/* cradle prongs */}
        {[-0.62, 0.62].map((x) => (
          <mesh key={x} position={[x, 0.88, 0]} scale={[1, 0.8, 0.8]}>
            <sphereGeometry args={[0.16, 24, 24]} />
            <Surface kind={p.material} c={p.bodyColor} />
          </mesh>
        ))}

        {/* dial on the front slope */}
        <group position={[0, 0.5, 0.66]} rotation={[-0.62, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.44, 0.46, 0.06, 64]} />
            <meshPhysicalMaterial color={p.dialColor} roughness={0.35} clearcoat={0.6} />
          </mesh>
          <group ref={dial} position={[0, 0, 0.04]}>
            {/* finger wheel: a flat ring in the body colour with dark finger holes */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.42, 0.42, 0.05, 64]} />
              <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.bodyColor} />
            </mesh>
            {holeAngles.map((a, i) => (
              <group key={i} position={[Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0.02]}>
                {/* cream number seen through the hole */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.07, 0.07, 0.04, 24]} />
                  <meshStandardMaterial color={p.dialColor} roughness={0.5} />
                </mesh>
                <mesh position={[0, 0, 0.01]}>
                  <torusGeometry args={[0.07, 0.014, 10, 28]} />
                  <meshStandardMaterial color="#2E2A24" roughness={0.4} />
                </mesh>
              </group>
            ))}
          </group>
          {/* centre cap + finger stop */}
          <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.05, 40]} />
            <meshPhysicalMaterial color={p.dialColor} roughness={0.3} clearcoat={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.11]}>
            <torusGeometry args={[0.15, 0.012, 8, 40]} />
            <meshStandardMaterial color={p.lampColor} roughness={0.3} />
          </mesh>
          <mesh position={[0.32, -0.3, 0.1]} rotation={[0, 0, 0.8]}>
            <capsuleGeometry args={[0.025, 0.12, 6, 12]} />
            <meshStandardMaterial color="#C9C2B6" metalness={1} roughness={0.25} />
          </mesh>
        </group>

        {/* "on the line" lamp */}
        <mesh position={[0.78, 0.26, 0.66]}>
          <sphereGeometry args={[0.075, 24, 24]} />
          <meshStandardMaterial ref={lamp} color={p.lampColor} emissive={p.lampColor} emissiveIntensity={1.2} roughness={0.25} />
        </mesh>

        {/* handset */}
        <group ref={handset} position={[0, 1.02, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.08, 0]}>
            <capsuleGeometry args={[0.13, 1.25, 10, 24]} />
            <Surface kind={p.material} c={p.bodyColor} />
          </mesh>
          {[-0.82, 0.82].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <mesh scale={[1, 0.55, 1]}>
                <sphereGeometry args={[0.3, 40, 32]} />
                <Surface kind={p.material} c={p.bodyColor} />
              </mesh>
              {/* speaker / mic grille */}
              <mesh position={[0, -0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.2, 0.2, 0.02, 32]} />
                <meshStandardMaterial color="#2E2A24" roughness={0.6} />
              </mesh>
            </group>
          ))}
        </group>

        {/* coiled cord */}
        <mesh geometry={cord}>
          <meshPhysicalMaterial color={p.cordColor} roughness={0.35} clearcoat={0.8} />
        </mesh>
      </group>
    </IconMotion>
  );
}
