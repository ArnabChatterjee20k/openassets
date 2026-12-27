import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Opening Cloche',
  description: 'Hero object for a restaurant opening: a serving dome held open over a fluted jelly that really wobbles. The lid dips on a loop, opens wider on hover and slams on click.',
  tags: ['restaurant', 'cloche', 'grand opening', 'jelly', 'dessert', '3d'],
};

export const schema = z.object({
  material: select(['chrome', 'enamel', 'clay', 'glass'], 'Material').default('chrome'),
  lidColor: color('Lid').default('#C9BFFF'),
  liningColor: color('Lid lining').default('#FF9ACB'),
  jellyColor: color('Jelly').default('#FF4F9E'),
  cherryColor: color('Cherry').default('#E3173E'),
  plateColor: color('Plate').default('#FFF6FB'),
  trimColor: color('Plate trim').default('#4FD1C5'),
  opening: num(20, 75, 1, 'Lid angle').default(60),
  mood: select(['calm', 'bouncy'], 'Mood').default('bouncy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  enamel: { material: 'enamel', lidColor: '#4FD1C5', liningColor: '#FDF3F8', jellyColor: '#8A7BFF', trimColor: '#FF6BAE' },
  'gold-service': { lidColor: '#E8C27A', liningColor: '#7A1230', jellyColor: '#C2183C', cherryColor: '#5E0A1E', plateColor: '#FFF4E2', trimColor: '#C9A45C' },
  clay: { material: 'clay', lidColor: '#FF9ACB', liningColor: '#FFE3F0', jellyColor: '#8A7BFF', trimColor: '#FFC93C' },
  'glass-dome': { material: 'glass', lidColor: '#EDE9FF', liningColor: '#EDE9FF', trimColor: '#8A7BFF' },
  citrus: { material: 'enamel', lidColor: '#FFB627', liningColor: '#FFF8E1', jellyColor: '#FF5A1F', cherryColor: '#2BB24C', trimColor: '#FF7A00', mood: 'calm' },
};

type P = z.infer<typeof schema>;

/** [radius, height, flute depth] from the plate up. */
const MOULD: [number, number, number][] = [
  [0.0, 0.0, 0],
  [0.6, 0.0, 0.06],
  [0.72, 0.05, 0.13],
  [0.71, 0.24, 0.15],
  [0.64, 0.42, 0.13],
  [0.53, 0.5, 0.07],
  [0.49, 0.55, 0.08],
  [0.47, 0.74, 0.14],
  [0.4, 0.9, 0.12],
  [0.26, 0.98, 0.06],
  [0.12, 0.98, 0.0],
  [0.0, 0.95, 0],
];
const FLUTES = 10;
const AROUND = 120;

function mouldGeometry() {
  const line = new THREE.CatmullRomCurve3(MOULD.map(([r, y, a]) => new THREE.Vector3(r, y, a)), false, 'centripetal').getPoints(52);
  const pos: number[] = [];
  const idx: number[] = [];
  line.forEach((q) => {
    for (let i = 0; i <= AROUND; i++) {
      // The seam sits in a crease between two flutes.
      const th = Math.PI / FLUTES + (i / AROUND) * Math.PI * 2;
      const lobe = Math.pow(Math.abs(Math.cos((FLUTES * th) / 2)), 0.62);
      const r = Math.max(0, q.x) * (1 - Math.max(0, q.z) * (1 - lobe));
      pos.push(Math.cos(th) * r, q.y, Math.sin(th) * r);
    }
  });
  const row = AROUND + 1;
  for (let j = 0; j < line.length - 1; j++)
    for (let i = 0; i < AROUND; i++) {
      const a = j * row + i;
      idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const lathe = (pts: [number, number][], seg = 96) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const R = 1;
const HINGE = THREE.MathUtils.degToRad(62);
const arc = (r: number, squash = 0.86): [number, number][] =>
  Array.from({ length: 33 }, (_, i): [number, number] => {
    const a = (i / 32) * (Math.PI / 2);
    return [Math.cos(a) * r + 1e-4, Math.sin(a) * r * squash];
  });

function LidSkin({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'enamel':
      return <meshPhysicalMaterial color={c} roughness={0.3} clearcoat={1} clearcoatRoughness={0.2} />;
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.05} transparent opacity={0.36} clearcoat={1} clearcoatRoughness={0.03} side={THREE.DoubleSide} depthWrite={false} />;
    default:
      // Pastel chrome: only part metal, so the tint survives between reflections.
      return <meshPhysicalMaterial color={c} metalness={0.62} roughness={0.27} envMapIntensity={1.5} clearcoat={1} clearcoatRoughness={0.2} />;
  }
}

export default function OpeningCloche(p: P) {
  const jelly = useMemo(mouldGeometry, []);
  const rest = useMemo(() => Float32Array.from(jelly.attributes.position.array), [jelly]);
  const shell = useMemo(() => lathe([[R + 0.02, -0.03], ...arc(R)], 128), []);
  const lining = useMemo(() => lathe([[R - 0.022, -0.02], ...arc(R - 0.022)], 128), []);
  const plate = useMemo(
    () => lathe([[0, -0.09], [0.62, -0.09], [0.68, -0.06], [0.92, 0.0], [1.22, 0.07], [1.25, 0.09], [1.23, 0.115], [1.18, 0.11], [0.9, 0.045], [0.8, 0.03], [0, 0.03]]),
    [],
  );

  const lid = useRef<THREE.Group>(null);
  const cherry = useRef<THREE.Group>(null);
  const jellyMesh = useRef<THREE.Mesh>(null);
  const amp = p.mood === 'bouncy' ? 1 : 0.45;
  const clay = p.material === 'clay';

  useLoop((m) => {
    // The lid dips once per loop; the draught sets the jelly off.
    const press = pressBounce(m.pressAge);
    const slam = Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 5) : 0;
    const dip = blink(m.t, 0.42, 0.15) * 24 * amp;
    if (lid.current) lid.current.rotation.z = -THREE.MathUtils.degToRad(Math.max(4, p.opening - dip + m.hover * 12 - slam * (p.opening - 6)));

    const u = cycle(m.t);
    const since = u - 0.42;
    const ring = since > 0 ? Math.exp(-since * 7) * Math.sin(since * 58) * Math.min(1, since * 16) : 0;
    const lean = (ring * 0.3 + wave(m.t, 2) * 0.025 + press * 0.55) * amp;
    const side = (ring * 0.12 + wave(m.t, 1) * 0.02) * amp;
    const squash = 1 + (wave(m.t, 4) * 0.008 + ring * 0.05 + press * 0.12) * amp;

    const at = jelly.attributes.position as THREE.BufferAttribute;
    const a = at.array as Float32Array;
    for (let i = 0; i < a.length; i += 3) {
      const h = rest[i + 1];
      const k = h * h;
      // Shear grows with height; the middle bulges when the top drops.
      const bulge = 1 + (1 - squash) * 0.7 * Math.sin(Math.PI * Math.min(1, h));
      a[i] = rest[i] * bulge + lean * k;
      a[i + 1] = h * squash;
      a[i + 2] = rest[i + 2] * bulge + side * k;
    }
    at.needsUpdate = true;
    jelly.computeVertexNormals();
    if (cherry.current) {
      cherry.current.position.set(lean * 1.02, 1.04 * squash, side * 1.02);
      cherry.current.rotation.z = -lean * 1.5;
    }
  });

  return (
    <IconMotion seed={31} float={0.04} sway={0.09}>
      <group position={[-0.02, -0.82, 0]} scale={0.98}>
        {/* Plate with a painted trim. */}
        <mesh geometry={plate}>
          <meshStandardMaterial color={p.plateColor} roughness={clay ? 0.7 : 0.2} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.103, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.35]}>
          <torusGeometry args={[1.2, 0.034, 12, 96]} />
          <meshStandardMaterial color={p.trimColor} roughness={clay ? 0.7 : 0.25} />
        </mesh>

        <group position={[0, 0.035, 0]}>
          <mesh ref={jellyMesh} geometry={jelly} castShadow>
            <meshPhysicalMaterial color={p.jellyColor} roughness={clay ? 0.62 : 0.1} clearcoat={clay ? 0 : 1} clearcoatRoughness={0.05} emissive={p.jellyColor} emissiveIntensity={clay ? 0.05 : 0.2} side={THREE.DoubleSide} />
          </mesh>
          <group ref={cherry} position={[0, 1.04, 0]}>
            <mesh position={[0, 0.1, 0]} castShadow>
              <sphereGeometry args={[0.16, 40, 40]} />
              <meshStandardMaterial color={p.cherryColor} roughness={clay ? 0.6 : 0.12} />
            </mesh>
            <Stem />
          </group>
        </group>

        {/* Lid hinged at the back-right edge of the plate, so its lining faces the viewer. */}
        <group rotation={[0, HINGE, 0]}>
        <group position={[1.03, 0.14, 0]}>
          <group ref={lid} rotation={[0, 0, -THREE.MathUtils.degToRad(p.opening)]}>
            <group position={[-1.03, 0.02, 0]}>
              <mesh geometry={shell} castShadow>
                <LidSkin kind={p.material} c={p.lidColor} />
              </mesh>
              {p.material !== 'glass' && (
                <mesh geometry={lining}>
                  <meshStandardMaterial color={p.liningColor} roughness={clay ? 0.7 : 0.48} side={THREE.BackSide} emissive={p.liningColor} emissiveIntensity={0.12} />
                </mesh>
              )}
              {/* Rolled lip */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[R + 0.005, 0.048, 20, 128]} />
                <LidSkin kind={p.material === 'glass' ? 'enamel' : p.material} c={p.material === 'glass' ? p.trimColor : p.lidColor} />
              </mesh>
              {/* Knob */}
              <mesh position={[0, 0.9, 0]}>
                <cylinderGeometry args={[0.055, 0.12, 0.12, 40]} />
                <LidSkin kind={p.material === 'glass' ? 'enamel' : p.material} c={p.material === 'glass' ? p.trimColor : p.lidColor} />
              </mesh>
              <mesh position={[0, 1.05, 0]} castShadow>
                <sphereGeometry args={[0.135, 40, 40]} />
                <meshStandardMaterial color={p.trimColor} roughness={clay ? 0.7 : 0.18} />
              </mesh>
            </group>
          </group>
        </group>
        </group>
      </group>
    </IconMotion>
  );
}

function Stem() {
  const tube = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.23, 0), new THREE.Vector3(-0.03, 0.36, 0.01), new THREE.Vector3(-0.12, 0.48, 0.02)]), 20, 0.018, 10),
    [],
  );
  return (
    <mesh geometry={tube}>
      <meshStandardMaterial color="#5B8C3A" roughness={0.5} />
    </mesh>
  );
}
