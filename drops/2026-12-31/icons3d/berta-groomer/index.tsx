import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Berta the Snow Groomer',
  description: 'The hero object for the landing page: a chunky toy snow groomer on a tile of snow, rough ahead and ribbed behind. On hover her tracks crawl, the blade nods and the beacon turns; a click makes her hop and flash her lamps.',
  tags: ['3d', 'snow groomer', 'snowcat', 'ski trail', 'winter', 'vehicle', 'mascot'],
};

export const schema = z.object({
  material: select(['enamel', 'glossy', 'metal', 'glass'], 'Body material').default('enamel'),
  body: color('Body').default('#E4572E'),
  blade: color('Blade and tiller').default('#A7C4D4'),
  tracks: color('Tracks').default('#22323E'),
  windows: color('Windows').default('#D9EEF7'),
  snow: color('Snow').default('#F1F6F9'),
  lamps: color('Lamps and beacon').default('#FFC24A'),
  face: toggle('Eyes in the windscreen').default(true),
  mood: select(['night shift', 'last lap'], 'Mood').default('night shift'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  frost: { material: 'glossy', body: '#2F6F8F', blade: '#E9EEF1', tracks: '#17242E', lamps: '#FF9A5C' },
  chrome: { material: 'metal', body: '#D9DFE6', blade: '#8FA3B0', tracks: '#2B333A', lamps: '#FF7A4D', windows: '#BFE3F2' },
  ice: { material: 'glass', body: '#9FD2EA', blade: '#FFFFFF', tracks: '#2F6F8F', windows: '#FFFFFF', snow: '#E3F0F6' },
  'work-truck': { material: 'glossy', body: '#F2B632', blade: '#2B2A2E', tracks: '#3A3A40', lamps: '#FF5A2E', face: false },
  'last-lap': { mood: 'last lap', body: '#3F8F6E', blade: '#F0D9A8', tracks: '#1C2E28', snow: '#FFF3EA' },
};

type P = z.infer<typeof schema>;

function Shell({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
  if (kind === 'metal') return <meshStandardMaterial color={c} metalness={0.72} roughness={0.36} envMapIntensity={1.3} />;
  if (kind === 'glass') return <meshPhysicalMaterial color={c} roughness={0.12} transmission={0.85} thickness={0.6} ior={1.3} attenuationColor={c} attenuationDistance={1.4} />;
  return <meshStandardMaterial color={c} roughness={0.42} />;
}

const TRACK_L = 1.02; // straight run of a track
const TRACK_R = 0.21;
const TREADS = 20;
const LEN = TRACK_L * 2 + Math.PI * 2 * TRACK_R;

/** Point and heading at distance `d` round a track, in the (z, y) plane. */
function onTrack(d: number): [number, number, number] {
  d = ((d % LEN) + LEN) % LEN;
  const h = TRACK_L / 2, r = TRACK_R + 0.012, arc = Math.PI * TRACK_R;
  if (d < TRACK_L) return [-h + d, r, 0];
  if (d < TRACK_L + arc) {
    const a = (d - TRACK_L) / TRACK_R;
    return [h + Math.sin(a) * r, Math.cos(a) * r, a];
  }
  if (d < TRACK_L * 2 + arc) return [h - (d - TRACK_L - arc), -r, Math.PI];
  const a = (d - TRACK_L * 2 - arc) / TRACK_R;
  return [-h - Math.sin(a) * r, -Math.cos(a) * r, Math.PI + a];
}

/** Extrude a side profile given as (z, y) points across the machine's width. */
function sideways(shape: THREE.Shape, width: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 20 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  g.rotateY(-Math.PI / 2);
  return g;
}

const outline = (points: [number, number][]) => {
  const s = new THREE.Shape();
  points.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  s.closePath();
  return s;
};

/** Four wheels a side, axles across the machine. */
function setWheels(mesh: THREE.InstancedMesh | null) {
  if (!mesh) return;
  const m = new THREE.Matrix4();
  for (let i = 0; i < 8; i++) {
    mesh.setMatrixAt(i, m.makeRotationZ(Math.PI / 2).setPosition(i < 4 ? -0.695 : 0.695, 0.29, -0.48 + (i % 4) * 0.32));
  }
  mesh.instanceMatrix.needsUpdate = true;
}

export default function BertaGroomer(p: P) {
  const lively = p.mood === 'last lap';

  const belt = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(TRACK_L / 2, 0, TRACK_R - 0.03, -Math.PI / 2, Math.PI / 2, false);
    s.absarc(-TRACK_L / 2, 0, TRACK_R - 0.03, Math.PI / 2, (Math.PI * 3) / 2, false);
    s.closePath();
    return sideways(s, 0.3, 0.03);
  }, []);
  const cab = useMemo(() => sideways(outline([[0.6, 0.02], [0.64, 0.2], [0.42, 0.76], [-0.2, 0.76], [-0.26, 0.02]]), 0.9, 0.05), []);
  const blade = useMemo(() => {
    // A scoop: concave towards the snow ahead.
    const s = new THREE.Shape();
    s.moveTo(0.14, -0.02);
    s.quadraticCurveTo(-0.14, 0.2, 0.1, 0.5);
    s.lineTo(0.04, 0.52);
    s.quadraticCurveTo(-0.24, 0.2, 0.06, -0.03);
    s.closePath();
    return sideways(s, 1.66, 0.02);
  }, []);
  // Corduroy: one long extruded profile with a scalloped top.
  const ribs = useMemo(() => {
    const W = 1.86, n = 10, w = W / n;
    const s = new THREE.Shape();
    s.moveTo(-W / 2, -0.32);
    s.lineTo(-W / 2, -0.06);
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + i * w;
      s.quadraticCurveTo(x + w / 2, 0.1, x + w, -0.06);
    }
    s.lineTo(W / 2, -0.32);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 2.1, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 10 });
    g.translate(0, 0, -2.1);
    return g;
  }, []);

  const machine = useRef<THREE.Group>(null);
  const scoop = useRef<THREE.Group>(null);
  const beacon = useRef<THREE.Group>(null);
  const treads = useRef<THREE.InstancedMesh>(null);
  const place = useMemo(() => new THREE.Matrix4(), []);
  const lampMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const eyes = useRef<(THREE.Mesh | null)[]>([]);
  const puffs = useRef<(THREE.Mesh | null)[]>([]);

  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const hop = Number.isFinite(m.pressAge) ? Math.max(0, Math.sin(Math.min(1, m.pressAge / 0.45) * Math.PI)) * 0.28 : 0;
    if (machine.current) {
      machine.current.position.y = Math.abs(wave(m.t, lively ? 8 : 4)) * 0.018 + hop;
      machine.current.rotation.x = wave(m.t, 2) * 0.012 - hop * 0.3;
    }
    // Moving on by a whole number of treads closes the loop.
    const d = cycle(m.t) * (LEN / TREADS) * (lively ? 12 : 6);
    if (treads.current) {
      for (let i = 0; i < TREADS * 2; i++) {
        const [zz, yy, a] = onTrack((i % TREADS) * (LEN / TREADS) - d);
        treads.current.setMatrixAt(i, place.makeRotationX(a).setPosition(i < TREADS ? -0.54 : 0.54, yy, zz));
      }
      treads.current.instanceMatrix.needsUpdate = true;
    }
    if (scoop.current) scoop.current.rotation.x = (wave(m.t, 1) * 0.5 - 0.1) * 0.12 - m.hover * 0.12;
    if (beacon.current) beacon.current.rotation.y = cycle(m.t, lively ? 4 : 2) * Math.PI * 2;
    const glow = 0.55 + Math.max(blink(m.t, 0.45, 0.04), blink(m.t, 0.55, 0.04)) * 1.3 + m.hover * 0.7 + Math.abs(press) * 3;
    lampMats.current.forEach((mat) => mat && (mat.emissiveIntensity = glow));
    const shut = Math.max(blink(m.t, 0.3, 0.03), blink(m.t, 0.8, 0.03));
    eyes.current.forEach((e) => e && e.scale.set(1, 1 - shut * 0.88, 1));
    // Snow thrown off the blade.
    puffs.current.forEach((s, i) => {
      if (!s) return;
      const u = cycle(m.t, lively ? 4 : 2, i * 0.25);
      s.position.set((i - 1.5) * 0.4 + (i - 1.5) * u * 0.18, 0.16 + Math.sin(u * Math.PI) * 0.34, 1.2 + u * 0.16);
      s.scale.setScalar(Math.max(0.001, Math.sin(u * Math.PI)));
    });
  });

  const lamp = (i: number, x: number) => (
    <group key={x} position={[x, 1.24, 0.5]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.095, 0.075, 0.12, 32]} />
        <meshStandardMaterial color={p.tracks} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.055]} scale={[1, 1, 0.45]}>
        <sphereGeometry args={[0.078, 32, 24]} />
        <meshStandardMaterial ref={(el) => void (lampMats.current[i] = el)} color={p.lamps} emissive={p.lamps} emissiveIntensity={0.55} roughness={0.25} />
      </mesh>
    </group>
  );

  return (
    <IconMotion seed={12} float={0.04} sway={0.06}>
      <group rotation={[0.3, 0, 0]}>
        <group rotation={[0, -0.7, 0]} position={[-0.17, -0.5, 0.2]} scale={0.93}>
          {/* Snow tile: ribbed behind, untouched ahead */}
          <mesh geometry={ribs} position={[0, 0, 0.23]} receiveShadow>
            <meshStandardMaterial color={p.snow} roughness={0.75} />
          </mesh>
          <RoundedBox args={[1.89, 0.4, 1.24]} radius={0.07} smoothness={5} position={[0, -0.135, 0.76]} receiveShadow>
            <meshStandardMaterial color={p.snow} roughness={0.85} />
          </RoundedBox>
          {/* The bank rolling up in front of the blade */}
          {[[-0.6, 0.1], [-0.3, 0.14], [0.02, 0.17], [0.34, 0.14], [0.62, 0.1]].map(([x, r], i) => (
            <mesh key={i} position={[x, 0.07, 1.2]} scale={[1.55, 1, 1]} receiveShadow>
              <sphereGeometry args={[r, 32, 24]} />
              <meshStandardMaterial color={p.snow} roughness={0.85} />
            </mesh>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} ref={(el) => void (puffs.current[i] = el)} scale={0.001}>
              <sphereGeometry args={[i % 2 ? 0.05 : 0.07, 20, 16]} />
              <meshStandardMaterial color={p.snow} roughness={0.85} />
            </mesh>
          ))}

          <group ref={machine}>
            {/* Both tracks' treads in one draw call */}
            <instancedMesh ref={treads} args={[undefined, undefined, TREADS * 2]} position={[0, 0.29, 0]} frustumCulled={false}>
              <boxGeometry args={[0.34, 0.05, 0.05]} />
              <meshStandardMaterial color={p.blade} roughness={0.45} metalness={0.2} />
            </instancedMesh>
            {[-0.54, 0.54].map((x) => (
              <group key={x} position={[x, 0.29, 0]}>
                <mesh geometry={belt} castShadow>
                  <meshStandardMaterial color={p.tracks} roughness={0.55} />
                </mesh>
              </group>
            ))}
            {/* Road wheels on the outer faces, then their hubs */}
            <instancedMesh ref={setWheels} args={[undefined, undefined, 8]} frustumCulled={false}>
              <cylinderGeometry args={[0.125, 0.125, 0.05, 32]} />
              <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.blade} />
            </instancedMesh>
            <instancedMesh ref={setWheels} args={[undefined, undefined, 8]} frustumCulled={false}>
              <cylinderGeometry args={[0.05, 0.05, 0.08, 20]} />
              <meshStandardMaterial color={p.tracks} roughness={0.4} />
            </instancedMesh>

            {/* Hull and engine deck */}
            <RoundedBox args={[0.76, 0.34, 1.36]} radius={0.08} smoothness={5} position={[0, 0.42, 0]} castShadow>
              <Shell kind={p.material} c={p.body} />
            </RoundedBox>
            <RoundedBox args={[1.12, 0.1, 1.24]} radius={0.045} smoothness={4} position={[0, 0.58, -0.02]} castShadow>
              <Shell kind={p.material} c={p.body} />
            </RoundedBox>
            <RoundedBox args={[0.84, 0.32, 0.44]} radius={0.07} smoothness={5} position={[0, 0.76, -0.44]} castShadow>
              <Shell kind={p.material} c={p.body} />
            </RoundedBox>
            {[-0.24, -0.08, 0.08, 0.24].map((x) => (
              <mesh key={x} position={[x, 0.93, -0.44]}>
                <boxGeometry args={[0.06, 0.02, 0.28]} />
                <meshStandardMaterial color={p.tracks} roughness={0.6} />
              </mesh>
            ))}

            {/* Cab */}
            <mesh geometry={cab} position={[0, 0.58, 0]} castShadow>
              <Shell kind={p.material} c={p.body} />
            </mesh>
            <group position={[0, 1.055, 0.578]} rotation={[-0.374, 0, 0]}>
              <RoundedBox args={[0.76, 0.46, 0.05]} radius={0.024} smoothness={4}>
                <meshStandardMaterial color={p.windows} roughness={0.14} />
              </RoundedBox>
              {p.face &&
                [-0.16, 0.16].map((x, i) => (
                  <mesh key={x} ref={(el) => void (eyes.current[i] = el)} position={[x, -0.01, 0.03]}>
                    <capsuleGeometry args={[0.05, 0.075, 10, 24]} />
                    <meshStandardMaterial color={p.tracks} roughness={0.16} />
                  </mesh>
                ))}
            </group>
            {[-0.455, 0.455].map((x) => (
              <RoundedBox key={x} args={[0.03, 0.36, 0.46]} radius={0.014} smoothness={4} position={[x, 1.07, 0.1]}>
                <meshStandardMaterial color={p.windows} roughness={0.14} />
              </RoundedBox>
            ))}
            <RoundedBox args={[1, 0.08, 0.74]} radius={0.038} smoothness={4} position={[0, 1.4, 0.1]} castShadow>
              <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.blade} />
            </RoundedBox>
            {/* Lamp bar, so the headlamps hang off something */}
            <mesh position={[0, 1.31, 0.45]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.035, 1.16, 8, 20]} />
              <meshStandardMaterial color={p.tracks} roughness={0.4} metalness={0.3} />
            </mesh>
            {[-0.54, 0.54].map((x, i) => lamp(i, x))}

            {/* Beacon with an off-centre reflector, so the turning shows */}
            <group position={[0, 1.44, 0]}>
              <mesh>
                <cylinderGeometry args={[0.13, 0.14, 0.05, 32]} />
                <meshStandardMaterial color={p.tracks} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.11, 0]}>
                <capsuleGeometry args={[0.095, 0.08, 12, 32]} />
                <meshStandardMaterial ref={(el) => void (lampMats.current[2] = el)} color={p.lamps} emissive={p.lamps} emissiveIntensity={0.55} roughness={0.2} />
              </mesh>
              <group ref={beacon}>
                <mesh position={[0, 0.11, 0.07]} scale={[1, 1.5, 0.5]}>
                  <sphereGeometry args={[0.06, 24, 16]} />
                  <meshStandardMaterial color="#FFF8E8" emissive="#FFF8E8" emissiveIntensity={0.7} />
                </mesh>
              </group>
            </group>

            {/* Blade on its arms */}
            <group ref={scoop} position={[0, 0.3, 0.6]}>
              {[-0.26, 0.26].map((x) => (
                <mesh key={x} position={[x, -0.02, 0.17]} rotation={[Math.PI / 2, 0, 0]}>
                  <capsuleGeometry args={[0.045, 0.34, 8, 20]} />
                  <meshStandardMaterial color={p.tracks} roughness={0.4} metalness={0.4} />
                </mesh>
              ))}
              <mesh geometry={blade} position={[0, -0.26, 0.44]} castShadow>
                <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.blade} />
              </mesh>
            </group>

            {/* Tiller and its comb, pressing the ribs */}
            <mesh position={[0, 0.17, -0.94]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <capsuleGeometry args={[0.12, 1.34, 12, 32]} />
              <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.blade} />
            </mesh>
            <RoundedBox args={[1.58, 0.05, 0.26]} radius={0.02} smoothness={3} position={[0, 0.09, -1.1]} rotation={[-0.22, 0, 0]} castShadow>
              <meshStandardMaterial color={p.tracks} roughness={0.6} />
            </RoundedBox>
            <mesh position={[0, 0.34, -0.8]} rotation={[0.95, 0, 0]}>
              <capsuleGeometry args={[0.045, 0.3, 8, 20]} />
              <meshStandardMaterial color={p.tracks} roughness={0.4} metalness={0.4} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
