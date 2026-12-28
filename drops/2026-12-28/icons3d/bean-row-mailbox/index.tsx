import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, clamp, pressBounce, rand, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Bean Row Mailbox',
  description: 'A round-top mailbox with a runner bean climbing its post: the letter peeks out, the flag waves and the leaves stir. Hover drops the door, a click makes the letter jump.',
  tags: ['newsletter', 'mailbox', 'subscribe', 'letter', 'bean', 'vine', 'growth', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('clay'),
  boxColor: color('Mailbox').default('#7FA548'),
  insideColor: color('Inside').default('#2F4626'),
  postColor: color('Post').default('#D9B25A'),
  flagColor: color('Flag & flowers').default('#EC5B3C'),
  leafColor: color('Leaves').default('#4F7A31'),
  letterColor: color('Letter').default('#FBF6E6'),
  growth: num(0.3, 1, 0.05, 'Vine growth').default(1),
  mood: select(['quiet', 'issue day'], 'Mood').default('issue day'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  scarlet: { material: 'glossy', boxColor: '#EC5B3C', insideColor: '#5A1A10', flagColor: '#F2C14B', postColor: '#F3E8D0', leafColor: '#5F8F3A' },
  galvanised: { material: 'metal', boxColor: '#D3DAD6', insideColor: '#39423E', postColor: '#8C6A4A', leafColor: '#5E8A45' },
  glasshouse: { material: 'glass', boxColor: '#CFEBC4', insideColor: '#A9CF9C', postColor: '#F2F0E2' },
  lilac: { boxColor: '#A99BEF', insideColor: '#33245C', postColor: '#F3E3EE', flagColor: '#F2789F', leafColor: '#5FA08C' },
  seedling: { growth: 0.45, mood: 'quiet', boxColor: '#F0E2BE', insideColor: '#7A6438', postColor: '#A9774C' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
  if (kind === 'metal') return <meshStandardMaterial color={c} roughness={0.38} metalness={0.7} envMapIntensity={1.2} side={THREE.DoubleSide} />;
  if (kind === 'glass') return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.92} thickness={0.5} ior={1.3} attenuationColor={c} attenuationDistance={2.4} />;
  return <meshStandardMaterial color={c} roughness={0.66} side={THREE.DoubleSide} />;
}

// Box proportions: a D-shaped tunnel, R wide each side, straight walls WALL high.
const R = 0.52;
const WALL = 0.42;
const LEN = 1.62;

/** The tunnel's end profile, sitting on y = 0. */
function arch<T extends THREE.Path>(s: T, r: number, wall: number, base = 0) {
  s.moveTo(-r, base);
  s.lineTo(r, base);
  s.lineTo(r, wall);
  s.absarc(0, wall, r, 0, Math.PI, false);
  s.lineTo(-r, base);
  return s;
}

/** Heart-shaped bean leaf, stalk at the origin, tip up +y, cupped along its midrib. */
function leafGeometry() {
  // A sphere squashed into a leaf-shaped cushion: one closed, smooth surface with real thickness.
  const g = new THREE.SphereGeometry(1, 32, 22);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const v = (y + 1) / 2;
    // Broad near the stalk, drawn to a point at the tip, with the shoulders dropped into a heart.
    const wide = 0.5 * (1.28 - 0.62 * v) * (1 - 0.35 * v ** 6);
    const px = x * wide;
    const crease = Math.exp(-((x / 0.16) ** 2)) * 0.035;
    pos.setXYZ(i, px, v * 1.06 - Math.abs(x) * 0.16 * (1 - v), z * 0.05 + Math.abs(px) * 0.36 - (v - 0.4) ** 2 * 0.24 - Math.sign(z) * crease);
  }
  g.computeVertexNormals();
  return g;
}

/** Up the post in a helix, out from under the box, up its flag side and over the roof. */
function vinePoints() {
  const pts: THREE.Vector3[] = [];
  const turns = 2.1;
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const a = Math.PI * 0.35 + t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * 0.2, -1.34 + t * 1.02, Math.sin(a) * 0.2));
  }
  for (const [x, y, zz] of [[0.42, -0.3, -0.12], [0.6, -0.12, -0.3], [0.6, 0.16, -0.42], [0.57, 0.38, -0.3], [0.44, 0.64, -0.38], [0.2, 0.82, -0.26], [-0.06, 0.86, -0.36]]) pts.push(new THREE.Vector3(x, y, zz));
  return pts;
}

export default function BeanRowMailbox(p: P) {
  const door = useRef<THREE.Group>(null);
  const letter = useRef<THREE.Group>(null);
  const flag = useRef<THREE.Group>(null);
  const leaves = useRef<(THREE.Group | null)[]>([]);
  const lively = p.mood === 'issue day';

  const geo = useMemo(() => {
    const shell = arch(new THREE.Shape(), R, WALL);
    shell.holes.push(arch(new THREE.Path(), R - 0.07, WALL, 0.07));
    const body = new THREE.ExtrudeGeometry(shell, { depth: LEN, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 5, curveSegments: 40 });
    body.translate(0, 0, -LEN / 2);
    const plate = (r: number, d: number) => new THREE.ExtrudeGeometry(arch(new THREE.Shape(), r, WALL), { depth: d, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 5, curveSegments: 40 });
    // A dark sleeve just inside the shell, so the opening reads as deep.
    const sleeve = arch(new THREE.Shape(), R - 0.072, WALL, 0.072);
    sleeve.holes.push(arch(new THREE.Path(), R - 0.082, WALL, 0.082));
    const lining = new THREE.ExtrudeGeometry(sleeve, { depth: LEN - 0.12, bevelEnabled: false, curveSegments: 40 });
    lining.translate(0, 0, -LEN / 2);
    return { body, lining, door: plate(R, 0.05), back: plate(R - 0.05, 0.05), leaf: leafGeometry() };
  }, []);

  const vine = useMemo(() => {
    const full = new THREE.CatmullRomCurve3(vinePoints());
    // Growth trims the vine; what's left keeps its shape.
    const n = 120;
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => full.getPointAt((i / n) * p.growth)));
    const tube = new THREE.TubeGeometry(curve, 140, 0.042, 10);
    // roll turns the leaf's tip: positive to the left, negative to the right.
    const onto = [
      { t: 0.05, s: 0.4, roll: 1.2 },
      { t: 0.17, s: 0.44, roll: -1.1 },
      { t: 0.28, s: 0.48, roll: 1.3 },
      { t: 0.4, s: 0.46, roll: -1.5 },
      { t: 0.52, s: 0.44, roll: 1.7 },
      { t: 0.68, s: 0.42, roll: -1.3 },
      { t: 0.78, s: 0.4, roll: 1.1 },
      { t: 0.88, s: 0.44, roll: -0.7 },
      { t: 0.99, s: 0.4, roll: 0.9 },
    ]
      .filter((l) => l.t <= p.growth)
      .map((l) => {
        const at = full.getPointAt(l.t);
        const onPost = at.y < -0.3;
        // Out from the post's axis, or from the tunnel's; then turned toward the viewer so the leaf shows its face.
        const out = (onPost ? new THREE.Vector3(at.x, 0, at.z) : new THREE.Vector3(at.x, Math.max(0.05, at.y - 0.3), 0)).normalize();
        const face = out.clone().multiplyScalar(onPost ? 0.5 : 1).add(new THREE.Vector3(0.35, 0.25, onPost ? 0.95 : 0.55)).normalize();
        return { ...l, at: at.clone().addScaledVector(out, onPost ? 0.04 : 0.05), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), face) };
      });
    const blooms = [0.36, 0.62, 0.86].filter((t) => t <= p.growth).map((t) => full.getPointAt(t));
    return { tube, onto, blooms, tip: full.getPointAt(p.growth) };
  }, [p.growth]);

  useLoop((m) => {
    const e = (lively ? 1 : 0.45) * (1 + m.hover * 0.5);
    const jump = Number.isFinite(m.pressAge) ? Math.sin(Math.PI * clamp(m.pressAge / 0.7)) : 0;
    if (door.current) door.current.rotation.x = 1.42 + wave(m.t, 2) * 0.06 * e + m.hover * 0.3 + pressBounce(m.pressAge) * 0.5;
    if (letter.current) {
      letter.current.position.y = 0.4 + (0.5 + 0.5 * Math.cos(Math.PI + (m.t / 4) * Math.PI * 4)) * 0.07 * e + m.hover * 0.05 + jump * 0.5;
      letter.current.position.z = 0.86 + jump * 0.25;
      letter.current.rotation.x = -0.24 - wave(m.t, 1) * 0.09 * e - jump * 0.5;
      letter.current.rotation.z = 0.05 + wave(m.t, 1) * 0.07 * e + jump * 0.3;
    }
    if (flag.current) flag.current.rotation.x = wave(m.t, 2) * 0.13 * e + pressBounce(m.pressAge) * 0.8;
    leaves.current.forEach((g, i) => {
      if (g) g.rotation.x = -0.35 + (wave(m.t, 1 + (i % 2), i * 0.17) - wave(0, 1 + (i % 2), i * 0.17)) * 0.13 * e;
    });
  });

  return (
    <IconMotion seed={41} float={0.04}>
      <group position={[0, 0.02, 0]} rotation={[0, -0.12, 0]}>
        {/* Post and a small foot of soil-coloured wood. */}
        <RoundedBox args={[0.25, 1.2, 0.25]} radius={0.05} smoothness={5} position={[0, -0.78, 0]} castShadow>
          <Surface kind={p.material === 'glass' ? 'clay' : p.material === 'metal' ? 'clay' : p.material} c={p.postColor} />
        </RoundedBox>
        <RoundedBox args={[0.5, 0.1, 1.1]} radius={0.045} smoothness={5} position={[0, -0.21, 0]}>
          <Surface kind={p.material === 'glossy' ? 'glossy' : 'clay'} c={p.postColor} />
        </RoundedBox>

        <group position={[0, -0.12, 0]}>
          <mesh geometry={geo.body} castShadow>
            <Surface kind={p.material} c={p.boxColor} />
          </mesh>
          <mesh geometry={geo.back} position={[0, 0, -LEN / 2 - 0.02]}>
            <Surface kind={p.material} c={p.boxColor} />
          </mesh>
          {/* Dark back wall inside, so the opening reads as deep. */}
          <mesh geometry={geo.back} position={[0, 0.03, -LEN / 2 + 0.12]} scale={[0.92, 0.94, 1]}>
            <meshStandardMaterial color={p.insideColor} roughness={0.95} />
          </mesh>

          {/* Door: hinged at the sill. */}
          <group ref={door} position={[0, 0, LEN / 2 + 0.05]} rotation={[1.42, 0, 0]}>
            <mesh geometry={geo.door} castShadow>
              <Surface kind={p.material} c={p.boxColor} />
            </mesh>
            <mesh position={[0, 0.8, 0.12]}>
              <sphereGeometry args={[0.06, 24, 24]} />
              <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.postColor} />
            </mesh>
          </group>

          <mesh geometry={geo.lining}>
            <meshStandardMaterial color={p.insideColor} roughness={0.9} side={THREE.DoubleSide} />
          </mesh>

          {/* One letter waiting behind, and this week's leaning out over the sill. */}
          <group position={[0.03, 0.42, 0.66]} rotation={[-0.2, 0, -0.09]}>
            <Letter p={p} tint />
          </group>
          <group ref={letter} position={[0, 0.4, 0.86]} rotation={[-0.24, 0, 0.05]}>
            <Letter p={p} />
          </group>

          {/* Flag on the near side. */}
          <group ref={flag} position={[R + 0.08, 0.34, 0.42]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.075, 0.075, 0.09, 32]} />
              <Surface kind="glossy" c={p.postColor} />
            </mesh>
            <RoundedBox args={[0.055, 0.86, 0.085]} radius={0.025} smoothness={4} position={[0.03, 0.4, 0]}>
              <Surface kind={p.material === 'metal' ? 'metal' : 'glossy'} c={p.flagColor} />
            </RoundedBox>
            <RoundedBox args={[0.06, 0.26, 0.42]} radius={0.028} smoothness={4} position={[0.03, 0.72, -0.17]} castShadow>
              <Surface kind={p.material === 'metal' ? 'metal' : 'glossy'} c={p.flagColor} />
            </RoundedBox>
          </group>
        </group>

        {/* The bean. */}
        <mesh geometry={vine.tube} castShadow>
          <Surface kind="clay" c={p.leafColor} />
        </mesh>
        <mesh position={vine.tip}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <Surface kind="clay" c={p.leafColor} />
        </mesh>
        {vine.onto.map((l, i) => (
          <group key={i} position={l.at} quaternion={l.q}>
            <group rotation={[0, 0, l.roll]}>
              <group ref={(el) => void (leaves.current[i] = el)} rotation={[-0.35, 0, 0]} scale={l.s}>
                <mesh geometry={geo.leaf} position={[0, 0, 0.05]} castShadow>
                  <Surface kind={p.material === 'glossy' ? 'glossy' : 'clay'} c={rand(i * 3.3) > 0.5 ? p.leafColor : lighter(p.leafColor)} />
                </mesh>
              </group>
            </group>
          </group>
        ))}
        {vine.blooms.map((at, i) => (
          <Bloom key={i} at={at} c={p.flagColor} />
        ))}
      </group>
    </IconMotion>
  );
}

const lighter = (hex: string) => `#${new THREE.Color(hex).lerp(new THREE.Color('#D8E8A0'), 0.28).getHexString()}`;

/** An envelope facing the viewer, its flap sealed with a dot of the flag colour. */
function Letter({ p, tint = false }: { p: P; tint?: boolean }) {
  const flap = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.37, 0.26);
    s.lineTo(0.37, 0.26);
    s.lineTo(0.05, -0.02);
    s.quadraticCurveTo(0, -0.06, -0.05, -0.02);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
  }, []);
  return (
    <group>
      <RoundedBox args={[0.78, 0.56, 0.05]} radius={0.022} smoothness={4} castShadow>
        <meshStandardMaterial color={tint ? p.postColor : p.letterColor} roughness={0.75} />
      </RoundedBox>
      <mesh geometry={flap} position={[0, 0, 0.026]}>
        <meshStandardMaterial color={tint ? p.postColor : `#${new THREE.Color(p.letterColor).multiplyScalar(0.86).getHexString()}`} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.01, 0.055]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.09, 0.04, 32]} />
        <meshPhysicalMaterial color={p.flagColor} roughness={0.3} clearcoat={0.8} />
      </mesh>
    </group>
  );
}

/** Bean flower: a hood and two wings, facing out from the stem. */
function Bloom({ at, c }: { at: THREE.Vector3; c: string }) {
  const turn = Math.atan2(at.x, at.z);
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <group position={[0, 0.05, 0.1]} scale={1.15}>
        {[[0, 0.07, 0, 0.085, 0.1], [-0.07, -0.02, 0.03, 0.07, 0.085], [0.07, -0.02, 0.03, 0.07, 0.085]].map(([x, y, zz, rx, ry], i) => (
          <mesh key={i} position={[x, y, zz]} scale={[rx, ry, 0.055]} castShadow>
            <sphereGeometry args={[1, 28, 28]} />
            <meshPhysicalMaterial color={c} roughness={0.42} clearcoat={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.08]}>
          <sphereGeometry args={[0.035, 20, 20]} />
          <meshStandardMaterial color="#FFE3A1" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}
