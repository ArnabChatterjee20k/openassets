import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Pipkin Computer',
  description: 'The product itself: a fist-sized clay computer with a looped handle and a paper tag. The handle rocks, the app on screen rebuilds itself tile by tile, and a click makes it jump.',
  tags: ['computer', 'terracotta', 'handle', 'small apps', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glazed', 'bronze', 'glass'], 'Material').default('clay'),
  clay: color('Body').default('#C8553D'),
  frame: color('Screen frame').default('#4F6D58'),
  screen: color('Screen').default('#2A150D'),
  tiles: color('App tiles').default('#F1E4D3'),
  live: color('Live tile').default('#F2A541'),
  paper: color('Tag').default('#FFF4E2'),
  tag: toggle('Paper tag').default(true),
  mood: select(['calm', 'busy'], 'Mood').default('busy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glazed: { material: 'glazed', clay: '#4F7F74', frame: '#F1E4D3', live: '#FF8A5C' },
  bronze: { material: 'bronze', clay: '#C98B57', frame: '#6E4630', live: '#FFD27F', paper: '#F3EDE2' },
  glass: { material: 'glass', clay: '#F0A58F', frame: '#F7E3D2', screen: '#4A1E14' },
  frost: { material: 'glazed', clay: '#A7C4D4', frame: '#2F6F8F', screen: '#17242E', live: '#E4572E', tiles: '#E9EEF1' },
  custard: { clay: '#E9B44C', frame: '#D96C3D', screen: '#2E2A24', live: '#7FC4BB', mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glazed':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'bronze':
      return <meshStandardMaterial color={c} roughness={0.34} metalness={1} envMapIntensity={1.15} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.85} thickness={1} ior={1.35} attenuationColor={c} attenuationDistance={1.6} clearcoat={1} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.78} sheen={0.45} sheenRoughness={0.5} sheenColor="#FFE2CC" />;
  }
}

function roundRect(w: number, h: number, r: number, shape: THREE.Shape | THREE.Path = new THREE.Shape()) {
  const x = -w / 2, y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - r);
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + h);
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

const FRONT = 0.62; // front face of the body
const SCREEN_Y = 0.1;
// Two columns of three shifts, plus a title bar.
const TILES = [0, 1, 2, 3, 4, 5].map((i) => ({ x: -0.34 + (i % 3) * 0.34, y: 0.06 - Math.floor(i / 3) * 0.3, live: i === 4 }));

export default function Pipkin(p: P) {
  const handle = useRef<THREE.Group>(null);
  const tag = useRef<THREE.Group>(null);
  const tiles = useRef<(THREE.Mesh | null)[]>([]);
  const cursor = useRef<THREE.Mesh>(null);

  const geo = useMemo(() => {
    const frame = roundRect(1.5, 1.12, 0.3) as THREE.Shape;
    frame.holes.push(roundRect(1.24, 0.86, 0.19, new THREE.Path()));
    const loop = new THREE.CatmullRomCurve3(
      [[-0.56, 0, 0], [-0.58, 0.26, 0], [-0.42, 0.56, 0], [0, 0.7, 0], [0.42, 0.56, 0], [0.58, 0.26, 0], [0.56, 0, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      'centripetal',
    );
    const card = roundRect(0.34, 0.5, 0.05) as THREE.Shape;
    const hole = new THREE.Path();
    hole.absarc(0, 0.18, 0.035, 0, Math.PI * 2, false);
    card.holes.push(hole);
    return {
      frame: new THREE.ExtrudeGeometry(frame, { depth: 0.07, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.05, bevelSegments: 6, curveSegments: 20 }),
      glass: new THREE.ExtrudeGeometry(roundRect(1.28, 0.9, 0.2) as THREE.Shape, { depth: 0.03, bevelEnabled: false, curveSegments: 20 }),
      tile: new THREE.ExtrudeGeometry(roundRect(0.27, 0.23, 0.05) as THREE.Shape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 3, curveSegments: 8 }),
      loop: new THREE.TubeGeometry(loop, 90, 0.105, 24, false),
      card: new THREE.ExtrudeGeometry(card, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 12 }),
    };
  }, []);

  // The handle rocks on its lugs, the app redraws tile by tile, the cursor blinks.
  useLoop((m) => {
    const busy = p.mood === 'busy' ? 1 : 0.45;
    const jump = pressBounce(m.pressAge);
    if (handle.current) {
      handle.current.rotation.x = -0.08 + Math.sin((m.t / 4) * Math.PI * 2) * 0.34 * busy + jump * 0.8;
      handle.current.position.y = 0.66 + Math.max(0, jump) * 0.16;
    }
    if (tag.current) tag.current.rotation.z = 0.72 + wave(m.t, 2) * 0.13 * busy + jump * 0.5;
    tiles.current.forEach((mesh, i) => {
      if (!mesh) return;
      const gone = blink(m.t, 0.22 + i * 0.1, 0.085) * busy;
      mesh.scale.setScalar(Math.max(0.001, 1 - gone));
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = (TILES[i].live ? 0.95 : 0.72) + m.hover * 0.5 + Math.abs(jump) * 1.4;
    });
    if (cursor.current) cursor.current.scale.x = 1 - 0.75 * (0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 2 * 4));
  });

  return (
    <IconMotion seed={31} sway={0.1}>
      <group position={[0, -0.2, 0]} scale={1.02}>
        <RoundedBox args={[1.86, 1.52, 1.24]} radius={0.42} smoothness={10} castShadow receiveShadow>
          <Surface kind={p.material} c={p.clay} />
        </RoundedBox>

        {/* Screen: glazed frame, dark glass, the app */}
        <group position={[0, SCREEN_Y, FRONT - 0.02]}>
          <mesh geometry={geo.frame} castShadow>
            <Surface kind={p.material === 'clay' ? 'glazed' : p.material} c={p.frame} />
          </mesh>
          <mesh geometry={geo.glass} position={[0, 0, 0.01]}>
            <meshPhysicalMaterial color={p.screen} roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} />
          </mesh>
          <mesh position={[-0.25, 0.28, 0.055]} ref={cursor}>
            <boxGeometry args={[0.44, 0.07, 0.03]} />
            <meshStandardMaterial color="#1A0F0A" emissive={p.live} emissiveIntensity={0.95} />
          </mesh>
          {TILES.map((t, i) => (
            <mesh key={i} ref={(el) => void (tiles.current[i] = el)} geometry={geo.tile} position={[t.x, t.y, 0.045]}>
              <meshStandardMaterial color="#1A0F0A" emissive={t.live ? p.live : p.tiles} emissiveIntensity={t.live ? 0.95 : 0.72} roughness={0.6} />
            </mesh>
          ))}
        </group>

        {/* Stamped band under the screen, pressed rings like a potter's mark */}
        {[-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].map((x) => (
          <mesh key={x} position={[x, -0.61, FRONT - 0.045]} rotation={[0.42, 0, 0]}>
            <torusGeometry args={[0.055, 0.016, 12, 28]} />
            <Surface kind={p.material} c={p.frame} />
          </mesh>
        ))}

        {/* Feet */}
        {[[-0.56, 0.34], [0.56, 0.34], [-0.56, -0.34], [0.56, -0.34]].map(([x, z], i) => (
          <mesh key={i} position={[x, -0.79, z]} castShadow>
            <cylinderGeometry args={[0.17, 0.13, 0.2, 32]} />
            <Surface kind={p.material} c={p.clay} />
          </mesh>
        ))}

        {/* Lugs and the looped handle */}
        {[-0.56, 0.56].map((x) => (
          <mesh key={x} position={[x, 0.68, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.15, 0.1, 12, 28]} />
            <Surface kind={p.material === 'clay' ? 'glazed' : p.material} c={p.frame} />
          </mesh>
        ))}
        <group ref={handle} position={[0, 0.66, 0]} rotation={[-0.08, 0, 0]}>
          <mesh geometry={geo.loop} castShadow>
            <Surface kind={p.material} c={p.clay} />
          </mesh>
          {p.tag && (
            <group ref={tag} position={[0.5, 0.47, 0.1]} rotation={[0, 0, 0.72]} scale={0.95}>
              <mesh position={[0.0, 0.0, -0.1]} rotation={[0, 0, -0.5]}>
                <torusGeometry args={[0.125, 0.014, 10, 40]} />
                <meshStandardMaterial color={p.screen} roughness={0.8} />
              </mesh>
              <group position={[0.1, -0.33, 0.03]} rotation={[0, -0.12, 0]}>
                <mesh geometry={geo.card} castShadow>
                  <meshStandardMaterial color={p.paper} roughness={0.85} />
                </mesh>
                {[0.03, -0.06, -0.15].map((y, i) => (
                  <mesh key={y} position={[i === 2 ? -0.04 : 0, y, 0.032]}>
                    <boxGeometry args={[i === 2 ? 0.14 : 0.22, 0.028, 0.008]} />
                    <meshStandardMaterial color={i === 0 ? p.clay : p.screen} roughness={0.8} />
                  </mesh>
                ))}
              </group>
            </group>
          )}
        </group>
      </group>
    </IconMotion>
  );
}
