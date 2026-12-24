import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Twilight House',
  description: 'A Spanish Revival house with its lamps on: barrel-tile roof, round tower, arched door and a yard sign. Windows light in turn, hover opens the front door, a click bounces it and swings the sign.',
  tags: ['real estate', 'house', 'home', 'listing', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('clay'),
  walls: color('Walls').default('#FFE9D6'),
  roof: color('Roof tiles').default('#EE5F33'),
  door: color('Door and sign').default('#E03A6E'),
  lawn: color('Garden').default('#6B3B5E'),
  tree: color('Cypress').default('#4B6B5C'),
  glow: color('Window light').default('#FFB02E'),
  sign: toggle('Yard sign').default(true),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'glossy-clay': { material: 'glossy', walls: '#F6EBDD', roof: '#C8553D', door: '#4F6D58', lawn: '#D9B48C', tree: '#5E8066' },
  'silver-model': { material: 'metal', walls: '#D9DDE4', roof: '#9AA3B2', door: '#FFB65C', lawn: '#4B5262', tree: '#7C8798' },
  'sea-glass': { material: 'glass', walls: '#BFEDE4', roof: '#2F8F8A', door: '#FF7A59', lawn: '#0F4A55', tree: '#1B7F6E' },
  'snow-day': { walls: '#2F6F8F', roof: '#F4F7F9', door: '#E4572E', lawn: '#DDE6EB', tree: '#2F5B57', mood: 'calm' },
  'off-market': { sign: false, walls: '#F7DDEB', roof: '#8A7BFF', door: '#3A1F4A', lawn: '#BFE3D4', tree: '#4FA08F' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.34} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      // Cast resin: see-through without a transmission pass, which redraws the whole scene.
      return <meshPhysicalMaterial color={c} roughness={0.12} clearcoat={1} clearcoatRoughness={0.06} transparent opacity={0.62} />;
    default:
      // Plain standard shading: sheen was barely visible here and cost a lot per pixel.
      return <meshStandardMaterial color={c} roughness={0.66} />;
  }
}

/** Arched outline standing on y = 0. */
function arch(w: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h - w / 2);
  s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false);
  s.closePath();
  return s;
}
const extrude = (s: THREE.Shape, depth: number, bevel: number) =>
  new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 });
/** Arched frame: a slightly larger arch with the opening cut out. */
function frame(w: number, h: number, t: number) {
  const s = arch(w + t * 2, h + t);
  s.holes.push(arch(w, h));
  return extrude(s, 0.05, 0.014);
}

const BODY = { x: 0.2, z: -0.12, w: 1.66, h: 1.0, d: 1.08, floor: -0.92 };
const EAVE = BODY.floor + BODY.h;
const RISE = 0.6;
const RUN = BODY.d / 2 + 0.13;
const SLOPE = Math.hypot(RISE, RUN);
const TILT = Math.atan2(RUN, RISE);
const FRONT = BODY.z + BODY.d / 2;
const TILES = 10;
const GLOW = new THREE.Color();
const TOWER = { x: -0.76, z: 0.34, r: 0.38, h: 1.42 };

export default function TwilightHouse(p: P) {
  const geo = useMemo(() => {
    const gable = new THREE.Shape();
    gable.moveTo(-BODY.d / 2 + 0.03, 0);
    gable.lineTo(BODY.d / 2 - 0.03, 0);
    gable.lineTo(0, RISE - 0.1);
    gable.closePath();
    const g = extrude(gable, BODY.w - 0.1, 0.03);
    g.translate(0, 0, -(BODY.w - 0.1) / 2);
    g.rotateY(Math.PI / 2);
    // Door swings on its left edge, so its geometry starts at x = 0.
    const door = extrude(arch(0.36, 0.64), 0.035, 0.012);
    door.translate(0.18, 0, 0);
    const cypress = new THREE.LatheGeometry(
      [[0, 0], [0.13, 0.02], [0.2, 0.16], [0.215, 0.36], [0.18, 0.66], [0.1, 0.98], [0.035, 1.16], [0, 1.2]].map(([x, y]) => new THREE.Vector2(x, y)),
      48,
    );
    cypress.computeVertexNormals();
    return {
      gable: g,
      door,
      cypress,
      doorway: new THREE.ShapeGeometry(arch(0.4, 0.68), 24),
      doorFrame: frame(0.4, 0.68, 0.065),
      pane: new THREE.ShapeGeometry(arch(0.27, 0.42), 24),
      paneFrame: frame(0.27, 0.42, 0.04),
      slit: new THREE.ShapeGeometry(arch(0.15, 0.36), 24),
      slitFrame: frame(0.15, 0.36, 0.035),
      keyhole: extrude(arch(0.075, 0.15), 0.008, 0.004),
    };
  }, []);

  const house = useRef<THREE.Group>(null);
  const door = useRef<THREE.Group>(null);
  const board = useRef<THREE.Group>(null);
  const lights = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const lively = p.mood === 'lively' ? 1 : 0.4;
  const lit = (i: number) => (el: THREE.MeshStandardMaterial | null) => void (lights.current[i] = el);

  // Idle: the windows blink out and back one after another, the door drifts
  // open mid-loop and the sign sways. Hover opens the door wide; click bounces.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    lights.current.forEach((mat, i) => {
      if (!mat) return;
      const off = blink(m.t, 0.18 + i * 0.1, 0.07) * lively;
      mat.emissiveIntensity = 0.55 * (1 - off) + m.hover * 0.3 + Math.abs(press) * 1.2;
      mat.color.copy(GLOW.set(p.glow)).multiplyScalar(1 - off * 0.82);
    });
    const open = Math.max(m.hover, blink(m.t, 0.6, 0.24) * lively, Math.min(1, Math.abs(press) * 2));
    if (door.current) door.current.rotation.y = -0.42 - open * 1.35;
    if (board.current) board.current.rotation.x = wave(m.t, 2) * 0.12 * lively + press * 0.9;
    if (house.current) {
      house.current.scale.set(1 + press * 0.06, 1 - press * 0.12, 1 + press * 0.06);
    }
  });

  const Light = ({ i }: { i: number }) => <meshStandardMaterial ref={lit(i)} color={p.glow} emissive={p.glow} emissiveIntensity={0.55} roughness={0.5} side={THREE.DoubleSide} />;
  const solid = p.material === 'glass' ? 'glossy' : p.material;

  return (
    <IconMotion seed={14} float={0.05}>
      <group position={[0.02, 0.06, 0]} scale={0.98}>
        {/* Garden slab with a stepping-stone path */}
        <RoundedBox args={[2.72, 0.2, 2.05]} radius={0.09} smoothness={6} position={[0, -1.02, 0.1]} receiveShadow>
          <Surface kind={solid} c={p.lawn} />
        </RoundedBox>
        {[0.62, 0.86, 1.07].map((z, i) => (
          <RoundedBox key={z} args={[0.4 - i * 0.03, 0.05, 0.17]} radius={0.022} smoothness={4} position={[0.22 + i * 0.07, -0.905, z]}>
            <Surface kind={solid} c={p.walls} />
          </RoundedBox>
        ))}

        <group ref={house} position={[0, 0, 0]}>
          {/* Walls and gable ends */}
          <RoundedBox args={[BODY.w, BODY.h, BODY.d]} radius={0.05} smoothness={5} position={[BODY.x, BODY.floor + BODY.h / 2, BODY.z]} castShadow receiveShadow>
            <Surface kind={p.material} c={p.walls} />
          </RoundedBox>
          <mesh geometry={geo.gable} position={[BODY.x, EAVE - 0.01, BODY.z]}>
            <Surface kind={p.material} c={p.walls} />
          </mesh>

          {/* Barrel tiles: one long half-round per column on each slope, and a ridge cap */}
          {[1, -1].map((side) => (
            <group key={side} position={[BODY.x, EAVE + RISE / 2, BODY.z + (side * RUN) / 2]} rotation={[-side * TILT, 0, 0]}>
              <RoundedBox args={[BODY.w + 0.2, SLOPE, 0.07]} radius={0.03} smoothness={4} position={[0, 0, side * -0.02]}>
                <Surface kind={solid} c={p.roof} />
              </RoundedBox>
              {Array.from({ length: TILES }, (_, i) => (
                <mesh key={i} position={[(i - (TILES - 1) / 2) * ((BODY.w + 0.04) / (TILES - 1)), -0.01, side * 0.03]} castShadow>
                  <capsuleGeometry args={[0.079, SLOPE - 0.08, 5, 16]} />
                  <Surface kind={solid} c={p.roof} />
                </mesh>
              ))}
            </group>
          ))}
          <mesh position={[BODY.x, EAVE + RISE + 0.05, BODY.z]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.095, BODY.w + 0.06, 8, 24]} />
            <Surface kind={solid} c={p.roof} />
          </mesh>

          {/* Chimney with its own little cap */}
          <RoundedBox args={[0.26, 0.62, 0.26]} radius={0.035} smoothness={4} position={[0.66, EAVE + 0.58, BODY.z - 0.2]} castShadow>
            <Surface kind={p.material} c={p.walls} />
          </RoundedBox>
          <RoundedBox args={[0.36, 0.09, 0.36]} radius={0.035} smoothness={4} position={[0.66, EAVE + 0.9, BODY.z - 0.2]}>
            <Surface kind={solid} c={p.roof} />
          </RoundedBox>

          {/* Round stair tower */}
          <mesh position={[TOWER.x, BODY.floor + TOWER.h / 2, TOWER.z]} castShadow>
            <cylinderGeometry args={[TOWER.r, TOWER.r + 0.02, TOWER.h, 64]} />
            <Surface kind={p.material} c={p.walls} />
          </mesh>
          <mesh position={[TOWER.x, BODY.floor + TOWER.h + 0.02, TOWER.z]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[TOWER.r + 0.05, 0.055, 16, 64]} />
            <Surface kind={solid} c={p.roof} />
          </mesh>
          <mesh position={[TOWER.x, BODY.floor + TOWER.h + 0.27, TOWER.z]} castShadow>
            <coneGeometry args={[TOWER.r + 0.09, 0.5, 64]} />
            <Surface kind={solid} c={p.roof} />
          </mesh>
          <mesh position={[TOWER.x, BODY.floor + TOWER.h + 0.54, TOWER.z]}>
            <sphereGeometry args={[0.06, 24, 24]} />
            <Surface kind="glossy" c={p.glow} />
          </mesh>

          {/* Tower slit window */}
          <group position={[TOWER.x, -0.24, TOWER.z + TOWER.r + 0.022]}>
            <mesh geometry={geo.slit}>
              <Light i={0} />
            </mesh>
            <mesh geometry={geo.slitFrame} position={[0, 0, -0.03]}>
              <Surface kind={solid} c={p.roof} />
            </mesh>
          </group>

          {/* Front window, with mullions, sill and flower box */}
          <group position={[0.72, -0.56, FRONT + 0.004]}>
            <mesh geometry={geo.pane}>
              <Light i={1} />
            </mesh>
            <mesh geometry={geo.paneFrame} position={[0, 0, -0.02]}>
              <Surface kind={solid} c={p.roof} />
            </mesh>
            <mesh position={[0, 0.2, 0.012]}>
              <boxGeometry args={[0.022, 0.42, 0.022]} />
              <Surface kind={solid} c={p.roof} />
            </mesh>
            <mesh position={[0, 0.2, 0.012]}>
              <boxGeometry args={[0.27, 0.022, 0.022]} />
              <Surface kind={solid} c={p.roof} />
            </mesh>
            <RoundedBox args={[0.42, 0.1, 0.13]} radius={0.03} smoothness={4} position={[0, -0.05, 0.06]}>
              <Surface kind={solid} c={p.door} />
            </RoundedBox>
          </group>

          {/* Window in the gable wall */}
          <group position={[BODY.x + BODY.w / 2 + 0.004, -0.56, BODY.z]} rotation={[0, Math.PI / 2, 0]}>
            <mesh geometry={geo.pane}>
              <Light i={2} />
            </mesh>
            <mesh geometry={geo.paneFrame} position={[0, 0, -0.02]}>
              <Surface kind={solid} c={p.roof} />
            </mesh>
            <mesh position={[0, 0.2, 0.012]}>
              <boxGeometry args={[0.022, 0.42, 0.022]} />
              <Surface kind={solid} c={p.roof} />
            </mesh>
          </group>

          {/* Doorway full of light, and the door ajar in front of it */}
          <group position={[0.17, BODY.floor, FRONT + 0.004]}>
            <mesh geometry={geo.doorway}>
              <Light i={3} />
            </mesh>
            <mesh geometry={geo.doorFrame} position={[0, 0, -0.01]}>
              <Surface kind={solid} c={p.roof} />
            </mesh>
            <group ref={door} position={[-0.18, 0.02, 0.05]} rotation={[0, -0.42, 0]}>
              <mesh geometry={geo.door} castShadow>
                <Surface kind={solid} c={p.door} />
              </mesh>
              <mesh position={[0.3, 0.3, 0.07]}>
                <sphereGeometry args={[0.028, 20, 20]} />
                <Surface kind="glossy" c={p.glow} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Cypress */}
        <mesh geometry={geo.cypress} position={[1.15, -0.93, -0.55]} castShadow>
          <Surface kind={solid} c={p.tree} />
        </mesh>

        {/* Yard sign: post, arm and a board that swings */}
        {p.sign && (
          <group position={[1.02, -0.93, 0.92]} scale={0.8}>
            <mesh position={[0.2, 0.32, 0]}>
              <capsuleGeometry args={[0.032, 0.6, 8, 16]} />
              <Surface kind={solid} c={p.walls} />
            </mesh>
            <mesh position={[0, 0.57, 0]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.028, 0.46, 8, 16]} />
              <Surface kind={solid} c={p.walls} />
            </mesh>
            <group ref={board} position={[-0.05, 0.55, 0]}>
              <RoundedBox args={[0.38, 0.27, 0.05]} radius={0.022} smoothness={4} position={[0, -0.19, 0]} castShadow>
                <Surface kind={solid} c={p.door} />
              </RoundedBox>
              <mesh geometry={geo.keyhole} position={[0, -0.265, 0.024]}>
                <Surface kind="glossy" c={p.glow} />
              </mesh>
            </group>
          </group>
        )}
      </group>
    </IconMotion>
  );
}
