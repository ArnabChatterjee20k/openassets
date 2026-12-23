import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, clamp, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Graduation Cap',
  description: 'Course hero: a mortarboard with an inflated, soft-body board, chrome piping and a swinging tassel. The board breathes, hover lifts the cap, and a click throws it in the air.',
  tags: ['graduation', 'cap', 'course', 'education', 'inflated', '3d', 'y2k'],
};

export const schema = z.object({
  material: select(['glossy', 'chrome', 'clay', 'glass'], 'Material').default('glossy'),
  capColor: color('Cap').default('#3D5AFE'),
  pipingColor: color('Piping').default('#E6EAF2'),
  cordColor: color('Tassel').default('#E6EAF2'),
  beadColor: color('Bead').default('#FF3DB4'),
  puff: num(0.6, 1.4, 0.05, 'Inflation').default(1),
  mood: select(['calm', 'proud'], 'Mood').default('proud'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  chrome: { material: 'chrome', capColor: '#DDE2EB', pipingColor: '#3D5AFE', cordColor: '#3D5AFE', beadColor: '#FF3DB4' },
  clay: { material: 'clay', capColor: '#5E4AE3', pipingColor: '#F49CBB', cordColor: '#F49CBB', beadColor: '#2EC4B6' },
  glass: { material: 'glass', capColor: '#A9B9FF', pipingColor: '#F4F6FB', cordColor: '#FF3DB4', beadColor: '#FF3DB4' },
  citrus: { capColor: '#FF7A00', pipingColor: '#FFE9A8', cordColor: '#FFE9A8', beadColor: '#2BB24C' },
  midnight: { material: 'clay', capColor: '#20242F', pipingColor: '#C9A45C', cordColor: '#C9A45C', beadColor: '#F3EDE2', mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Skin({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'chrome':
      return <meshPhysicalMaterial color={c} metalness={0.6} roughness={0.2} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.7} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={0.9} thickness={0.9} ior={1.3} clearcoat={1} attenuationColor={c} attenuationDistance={1.4} />;
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} envMapIntensity={1.15} />;
  }
}

/** Trim is solid even when the cap is glass. */
const trim = (k: P['material']): P['material'] => (k === 'glass' ? 'glossy' : k);

const HALF = 1.02;
/** Board outline: a rounded square whose sides pull in a little, like a blown-up cushion. */
const rim = (a: number) => {
  const c = Math.abs(Math.cos(a));
  const s = Math.abs(Math.sin(a));
  const sq = (c ** 7 + s ** 7) ** (-1 / 7);
  return HALF * sq * (1 - 0.05 * Math.cos(4 * a));
};
/** Height of the cushion at k = distance from the centre / distance to the rim. */
const loft = (k: number, puff: number) => {
  const dome = Math.sqrt(Math.max(0, 1 - k * k)) ** 0.8;
  const tuft = 1 - 0.5 * Math.exp(-((k / 0.16) ** 2)); // the centre button pulls it down
  return 0.27 * puff * dome * tuft;
};

function useGeometry(puff: number) {
  return useMemo(() => {
    const board = new THREE.SphereGeometry(1, 160, 96);
    const pos = board.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const zz = pos.getZ(i);
      const k = Math.min(1, Math.hypot(x, zz));
      const a = Math.atan2(zz, x);
      const r = rim(a) * k;
      pos.setXYZ(i, Math.cos(a) * r, Math.sign(y) * loft(k, puff) * (y < 0 ? 0.6 : 1), Math.sin(a) * r);
    }
    board.computeVertexNormals();

    class Rim extends THREE.Curve<THREE.Vector3> {
      constructor() {
        super();
      }
      getPoint(t: number, out = new THREE.Vector3()) {
        const a = t * Math.PI * 2;
        return out.set(Math.cos(a) * rim(a), 0, Math.sin(a) * rim(a));
      }
    }
    const piping = new THREE.TubeGeometry(new Rim(), 260, 0.042, 16, true);

    // Cord: from the button, over the cushion, to the middle of one side.
    const cordPts = Array.from({ length: 12 }, (_, i) => {
      const k = i / 11;
      return new THREE.Vector3(rim(0) * k * 1.045, loft(Math.min(k, 0.985), puff) + 0.045 - (k > 0.99 ? 0.02 : 0), Math.sin(k * Math.PI) * 0.12);
    });
    const cord = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 80, 0.03, 14);

    // Skullcap: a soft band, wider at the brow, rounded over at the bottom edge.
    const band = new THREE.LatheGeometry(
      new THREE.CatmullRomCurve3(
        ([[0.52, 0.02], [0.6, 0], [0.665, -0.14], [0.71, -0.34], [0.735, -0.52], [0.7, -0.6], [0.63, -0.58], [0.6, -0.5]] as const).map(([x, y]) => new THREE.Vector3(x, y, 0)),
      )
        .getPoints(48)
        .map((v) => new THREE.Vector2(v.x, v.y))
        .reverse(), // bottom-up, so the faces point outward
      96,
    );
    return { board, piping, cord, band };
  }, [puff]);
}

const STRANDS = 11;

export default function GraduationCap(p: P) {
  const g = useGeometry(p.puff);
  const cap = useRef<THREE.Group>(null);
  const board = useRef<THREE.Mesh>(null);
  const tassel = useRef<THREE.Group>(null);
  const skirt = useRef<THREE.Group>(null);
  const t = trim(p.material);
  const lively = p.mood === 'proud' ? 1 : 0.45;

  // Idle: the tassel swings and drags its skirt behind it, the cushion breathes.
  // Hover lifts the cap off. A click throws it: up, one full flip, and back.
  useLoop((m) => {
    const fly = Number.isFinite(m.pressAge) ? clamp(m.pressAge / 1.15) : 1;
    const air = fly < 1 ? 4 * fly * (1 - fly) : 0;
    if (cap.current) {
      cap.current.position.y = m.hover * 0.12 + air * 0.55;
      cap.current.rotation.x = fly < 1 ? -ease.inOutSoft(fly) * Math.PI * 2 : 0;
      cap.current.rotation.z = wave(m.t, 1) * 0.05 * lively;
      cap.current.rotation.y = wave(m.t, 1, 0.5) * 0.12 * lively;
    }
    if (board.current) {
      const b = wave(m.t, 2) * 0.05 * lively + pressBounce(m.pressAge) * 0.3;
      board.current.scale.set(1 - b * 0.12, 1 + b, 1 - b * 0.12);
    }
    const swing = (wave(m.t, 2) * 0.26 + wave(m.t, 1) * 0.1) * lively * (1 + m.hover * 0.5) + air * 1.3;
    if (tassel.current) tassel.current.rotation.set(wave(m.t, 1) * 0.14 * lively, 0, swing * 0.7 + 0.04);
    if (skirt.current) skirt.current.rotation.z = (wave(m.t, 2, -0.09) - wave(m.t, 2)) * 0.3 * lively;
  });

  return (
    <IconMotion seed={0} float={0.05} sway={0.07}>
      <group position={[-0.02, 0.2, 0]} rotation={[0.28, 0, 0.09]} scale={1.02}>
        <group ref={cap}>
          <mesh geometry={g.band} castShadow>
            <Skin kind={p.material} c={p.capColor} />
          </mesh>
          <mesh position={[0, -0.545, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.72, 0.035, 16, 96]} />
            <Skin kind={t} c={p.pipingColor} />
          </mesh>

          {/* board, corner toward the viewer */}
          <group position={[0, 0.12, 0]} rotation={[0, -Math.PI / 4 - 0.12, 0]}>
            <mesh ref={board} geometry={g.board} castShadow>
              <Skin kind={p.material} c={p.capColor} />
            </mesh>
            <mesh geometry={g.piping}>
              <Skin kind={t} c={p.pipingColor} />
            </mesh>
            <mesh geometry={g.cord}>
              <Skin kind={t} c={p.cordColor} />
            </mesh>
            <mesh position={[0, 0.27 * p.puff * 0.5 + 0.05, 0]} scale={[1, 0.55, 1]}>
              <sphereGeometry args={[0.13, 40, 28]} />
              <Skin kind={t} c={p.beadColor} />
            </mesh>

            {/* tassel hangs from the middle of the front-right side */}
            <group position={[rim(0) * 1.05, 0.02, 0]} rotation={[0, Math.PI / 4 + 0.12, 0]}>
              {/* knot where the cord turns over the edge */}
              <mesh>
                <sphereGeometry args={[0.055, 28, 20]} />
                <Skin kind={t} c={p.cordColor} />
              </mesh>
              <group ref={tassel}>
                <mesh position={[0, -0.17, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.36, 16]} />
                  <Skin kind={t} c={p.cordColor} />
                </mesh>
                <mesh position={[0, -0.4, 0]}>
                  <sphereGeometry args={[0.115, 40, 30]} />
                  <Skin kind={t} c={p.beadColor} />
                </mesh>
                <group ref={skirt} position={[0, -0.48, 0]}>
                  {Array.from({ length: STRANDS }, (_, i) => {
                    const a = (i / STRANDS) * Math.PI * 2;
                    const inner = i % 2 ? 0.07 : 0.085;
                    return (
                      <mesh key={i} position={[Math.cos(a) * inner, -0.2, Math.sin(a) * inner]} rotation={[-Math.sin(a) * 0.16, 0, Math.cos(a) * 0.16]}>
                        <capsuleGeometry args={[0.036, 0.36 + (i % 3) * 0.02, 8, 16]} />
                        <Skin kind={t} c={p.cordColor} />
                      </mesh>
                    );
                  })}
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
