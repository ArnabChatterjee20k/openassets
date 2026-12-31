import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Late Load Washer',
  description: 'A chunky toy washing machine with laundry turning behind the glass and an odd sock left on top. It shivers through its spin and blows bubbles; click it and the door swings open.',
  tags: ['washing machine', 'laundry', 'launderette', '3d', 'hero', 'sock'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'jelly'], 'Material').default('clay'),
  body: color('Machine').default('#B5A1F2'),
  trim: color('Door ring').default('#F8F5FF'),
  panel: color('Control panel').default('#5E4AE3'),
  knob: color('Knob').default('#F49CBB'),
  drum: color('Drum').default('#2A1E57'),
  led: color('Display').default('#4FF0DF'),
  load1: color('Laundry 1').default('#F49CBB'),
  load2: color('Laundry 2').default('#FFF6E8'),
  load3: color('Laundry 3').default('#7C69F0'),
  sock: color('Odd sock').default('#2EC4B6'),
  minutes: num(0, 99, 1, 'Minutes on display').default(28),
  bubbles: num(0, 6, 1, 'Bubbles').default(5),
  sockOnTop: toggle('Sock on the lid').default(true),
  mood: select(['calm', 'spin'], 'Mood').default('spin'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#F49CBB', trim: '#FFF3F7', panel: '#231942', knob: '#FFD84D', load1: '#5E4AE3' },
  metal: { material: 'metal', body: '#C9CCD8', trim: '#EDEEF4', panel: '#231942', knob: '#F49CBB' },
  jelly: { material: 'jelly', body: '#A796FF', trim: '#FFFFFF', panel: '#5E4AE3', drum: '#3B2C86' },
  citrus: { body: '#FFB04D', trim: '#FFF8E1', panel: '#1C2B1A', knob: '#FF3D7F', led: '#D9FF5A', drum: '#3A2410', load1: '#FF3D7F', load3: '#2BB24C', sock: '#2BB24C' },
  'last-minute': { mood: 'calm', minutes: 1, body: '#8FD6CC', panel: '#14403F', knob: '#FF7A59', sock: '#F49CBB', drum: '#0F2F33' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.07} />;
  if (kind === 'metal') return <meshStandardMaterial color={c} roughness={0.34} metalness={0.95} envMapIntensity={1.25} />;
  // See-through plastic without transmission, which needs a second render pass per frame.
  if (kind === 'jelly') return <meshPhysicalMaterial color={c} roughness={0.1} transparent opacity={0.66} clearcoat={1} clearcoatRoughness={0.05} emissive={c} emissiveIntensity={0.12} />;
  return <meshPhysicalMaterial color={c} roughness={0.66} sheen={0.12} sheenRoughness={0.5} sheenColor="#ffffff" />;
}
const Cloth = ({ c }: { c: string }) => <meshPhysicalMaterial color={c} roughness={0.85} sheen={0.15} sheenRoughness={0.6} sheenColor="#ffffff" side={THREE.DoubleSide} />;

const DOOR_Y = -0.24;
const FRONT = 0.68;

/** A crumpled ball of cloth: a sphere pushed about by a few sine folds. */
function crumple(seed: number) {
  const g = new THREE.SphereGeometry(0.2, 36, 26);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = v.clone().normalize();
    const f = Math.sin(n.x * 5 + seed) * Math.sin(n.y * 6 + seed * 1.7) * 0.16 + Math.sin(n.z * 8 + n.x * 5 + seed * 2.3) * 0.1;
    v.multiplyScalar(1 + f);
    pos.setXYZ(i, v.x * 1.25, v.y, v.z * 0.7);
  }
  g.computeVertexNormals();
  return g;
}

function sockGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.15, 0.3);
  s.lineTo(0.15, 0.3);
  s.bezierCurveTo(0.14, 0.1, 0.14, 0.02, 0.2, -0.06);
  s.bezierCurveTo(0.32, -0.14, 0.46, -0.14, 0.48, -0.27);
  s.bezierCurveTo(0.49, -0.42, 0.3, -0.42, 0.14, -0.42);
  s.bezierCurveTo(-0.06, -0.42, -0.2, -0.38, -0.18, -0.18);
  s.bezierCurveTo(-0.16, -0.04, -0.15, 0.1, -0.15, 0.3);
  return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.045, bevelSegments: 5, curveSegments: 20 });
}

// Seven-segment digits: which bars are lit, in the order top, UL, UR, mid, LL, LR, bottom.
const SEG = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'];
const BARS: [number, number, boolean][] = [[0, 0.09, true], [-0.045, 0.045, false], [0.045, 0.045, false], [0, 0, true], [-0.045, -0.045, false], [0.045, -0.045, false], [0, -0.09, true]];

export default function LateLoadWasher(p: P) {
  const machine = useRef<THREE.Group>(null);
  const load = useRef<THREE.Group>(null);
  const door = useRef<THREE.Group>(null);
  const knob = useRef<THREE.Group>(null);
  const digits = useRef<THREE.MeshStandardMaterial>(null);
  const bubble = useRef<(THREE.Mesh | null)[]>([]);
  const topSock = useRef<THREE.Group>(null);
  const spin = p.mood === 'spin';

  const shell = useMemo(() => {
    const s = new THREE.Shape();
    const w = 0.76, h = 0.88, r = 0.2;
    s.moveTo(-w + r, -h);
    s.lineTo(w - r, -h);
    s.absarc(w - r, -h + r, r, -Math.PI / 2, 0, false);
    s.lineTo(w, h - r);
    s.absarc(w - r, h - r, r, 0, Math.PI / 2, false);
    s.lineTo(-w + r, h);
    s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-w, -h + r);
    s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5, false);
    const hole = new THREE.Path();
    hole.absarc(0, DOOR_Y, 0.6, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.14, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.11, bevelSegments: 8, curveSegments: 48 });
    g.translate(0, 0, -0.57);
    return g;
  }, []);
  const wads = useMemo(() => [1.3, 3.1, 5.2, 7.7, 9.4].map(crumple), []);
  const sock = useMemo(sockGeometry, []);

  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const energy = (spin ? 1 : 0.25) + m.hover * 0.6;
    if (machine.current) {
      // Two fast rates that both close on the loop: a rattle, not a sway.
      machine.current.rotation.z = (wave(m.t, 28) * 0.5 + wave(m.t, 20, 0.2) * 0.5) * 0.009 * energy;
      machine.current.position.x = wave(m.t, 24) * 0.008 * energy;
    }
    if (load.current) load.current.rotation.z = -(m.t / 4) * Math.PI * 2 * (spin ? 3 : 1);
    if (door.current) {
      const u = Math.min(1, m.pressAge / 1.8);
      door.current.rotation.y = -(Math.sin(Math.PI * u) ** 0.7 || 0) * 1.75;
    }
    if (knob.current) knob.current.rotation.z = -0.6 + wave(m.t, 1) * 0.5;
    if (digits.current) digits.current.emissiveIntensity = 1.5 - blink(m.t, 0.45, 0.05) * 1.3 - blink(m.t, 0.58, 0.05) * 1.3 + m.hover * 0.6;
    if (topSock.current) topSock.current.rotation.x = wave(m.t, 4) * 0.05 * energy + press * 0.4;
    bubble.current.forEach((b, i) => {
      if (!b) return;
      const u = cycle(m.t, 1, 0.12 + i * 0.37);
      b.position.y = b.userData.y0 + u * 0.75;
      b.position.x = b.userData.x0 + wave(m.t, 2, i * 0.3) * 0.05;
      b.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.5));
    });
  });

  const two = String(Math.round(p.minutes)).padStart(2, '0');

  return (
    <IconMotion seed={25} float={0.03} sway={0.07}>
      <group position={[0, -0.16, 0]} scale={0.98}>
        <group ref={machine}>
          <mesh geometry={shell} castShadow>
            <Surface kind={p.material} c={p.body} />
          </mesh>
          {[[-0.6, 0.42], [0.6, 0.42], [-0.6, -0.42], [0.6, -0.42]].map(([x, y], i) => (
            <mesh key={i} position={[x, -1.02, y]}>
              <cylinderGeometry args={[0.12, 0.14, 0.14, 28]} />
              <meshStandardMaterial color={p.drum} roughness={0.6} />
            </mesh>
          ))}

          {/* Drum: a dark well with a back plate and paddles */}
          <group position={[0, DOOR_Y, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.12]}>
              {/* Just inside the shell's opening, so its pale wall never shows */}
              <cylinderGeometry args={[0.492, 0.492, 1.08, 56, 1, true]} />
              <meshStandardMaterial color={p.drum} roughness={0.45} metalness={0.35} side={THREE.BackSide} />
            </mesh>
            <mesh position={[0, 0, -0.2]}>
              <circleGeometry args={[0.57, 56]} />
              <meshStandardMaterial color={p.drum} roughness={0.5} metalness={0.3} />
            </mesh>
            <group ref={load}>
              {[0, 1, 2].map((i) => (
                <group key={i} rotation={[0, 0, (i / 3) * Math.PI * 2]}>
                  <RoundedBox args={[0.1, 0.13, 0.5]} radius={0.04} smoothness={4} position={[0, 0.45, 0.08]}>
                    <meshStandardMaterial color={p.body} roughness={0.5} />
                  </RoundedBox>
                </group>
              ))}
              {wads.map((g, i) => {
                const a = -1.75 + i * 0.78;
                const r = i === 4 ? 0.07 : 0.25;
                const c = [p.load1, p.load2, p.load3, p.load2, p.load1][i];
                return (
                  <mesh key={i} geometry={g} position={[Math.cos(a) * r, Math.sin(a) * r, 0.22 + (i % 2) * 0.12]} rotation={[0.2 * i, 0.3, a]}>
                    <Cloth c={c} />
                  </mesh>
                );
              })}
            </group>
          </group>

          {/* Door, hinged on the left */}
          <group ref={door} position={[-0.7, DOOR_Y, FRONT]}>
            <group position={[0.7, 0, 0.03]}>
              <mesh>
                <torusGeometry args={[0.57, 0.105, 28, 80]} />
                <Surface kind={p.material === 'jelly' ? 'glossy' : p.material} c={p.trim} />
              </mesh>
              {/* Glass bowl: mostly clear, with two bright reflections */}
              <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.26, 1]}>
                <sphereGeometry args={[0.5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshPhysicalMaterial color="#E6DEFF" transparent opacity={0.16} roughness={0.04} clearcoat={1} depthWrite={false} />
              </mesh>
              {[[0.37, 2.05, 0.75, 0.026], [0.37, 1.72, 0.14, 0.026]].map(([r, from, len, w], i) => (
                <mesh key={i} position={[0, 0, 0.12]} rotation={[0, 0, from]}>
                  <torusGeometry args={[r, w, 12, 40, len]} />
                  <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
                </mesh>
              ))}
              <RoundedBox args={[0.12, 0.3, 0.13]} radius={0.05} smoothness={5} position={[0.59, 0, 0.1]}>
                <Surface kind={p.material === 'jelly' ? 'glossy' : p.material} c={p.knob} />
              </RoundedBox>
            </group>
          </group>

          {/* Control panel */}
          <RoundedBox args={[1.5, 0.36, 0.12]} radius={0.055} smoothness={5} position={[0, 0.7, FRONT]}>
            <Surface kind={p.material === 'metal' ? 'glossy' : p.material === 'jelly' ? 'glossy' : p.material} c={p.panel} />
          </RoundedBox>
          {/* Soap drawer, when no sock hangs in front of it */}
          {!p.sockOnTop && (
            <>
              <RoundedBox args={[0.42, 0.22, 0.05]} radius={0.03} smoothness={4} position={[-0.46, 0.7, FRONT + 0.065]}>
                <Surface kind={p.material === 'jelly' ? 'glossy' : p.material} c={p.trim} />
              </RoundedBox>
              <mesh position={[-0.46, 0.65, FRONT + 0.095]}>
                <boxGeometry args={[0.2, 0.03, 0.02]} />
                <meshStandardMaterial color={p.panel} />
              </mesh>
            </>
          )}
          <RoundedBox args={[0.42, 0.27, 0.05]} radius={0.04} smoothness={4} position={[0.06, 0.7, FRONT + 0.06]}>
            <meshStandardMaterial color="#120C26" roughness={0.3} />
          </RoundedBox>
          <group position={[0.06, 0.7, FRONT + 0.09]}>
            {[...two].flatMap((ch, k) =>
              BARS.filter((_, i) => SEG[Number(ch)][i] === '1').map(([x, y, flat], i) => (
                <mesh key={`${k}-${i}`} position={[x + (k ? 0.085 : -0.085), y * 0.92, 0]}>
                  <boxGeometry args={flat ? [0.075, 0.024, 0.015] : [0.024, 0.07, 0.015]} />
                  <meshStandardMaterial ref={k === 0 && i === 0 ? digits : undefined} color={p.led} emissive={p.led} emissiveIntensity={1.4} toneMapped={false} />
                </mesh>
              )),
            )}
          </group>
          <group ref={knob} position={[0.52, 0.7, FRONT + 0.1]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.115, 0.13, 0.13, 40]} />
              <Surface kind={p.material === 'jelly' ? 'glossy' : p.material} c={p.knob} />
            </mesh>
            <mesh position={[0, 0.06, 0.07]}>
              <boxGeometry args={[0.025, 0.08, 0.02]} />
              <meshStandardMaterial color="#120C26" />
            </mesh>
          </group>
        </group>

        {/* Odd sock slung over the front edge, foot kicking out past the corner */}
        {p.sockOnTop && (
          <group position={[-0.5, 1.02, 0.74]}>
            <RoundedBox args={[0.38, 0.1, 0.42]} radius={0.048} smoothness={5} position={[0, 0.01, -0.12]}>
              <Cloth c={p.load2} />
            </RoundedBox>
            <group ref={topSock}>
              <mesh geometry={sock} position={[0, -0.32, 0.02]} rotation={[0, Math.PI, 0]} scale={1.02}>
                <Cloth c={p.sock} />
              </mesh>
              {/* Cuff and toe in the second colour */}
              <RoundedBox args={[0.4, 0.13, 0.15]} radius={0.05} smoothness={5} position={[0, -0.03, 0.05]}>
                <Cloth c={p.load2} />
              </RoundedBox>
              <mesh position={[-0.4, -0.61, 0]} scale={[0.75, 1.05, 0.62]}>
                <sphereGeometry args={[0.16, 32, 24]} />
                <Cloth c={p.load2} />
              </mesh>
            </group>
          </group>
        )}

        {Array.from({ length: p.bubbles }, (_, i) => {
          const x0 = [-0.5, -0.12, -0.72, 0.28, -0.3, 0.6][i];
          const r = [0.12, 0.085, 0.06, 0.1, 0.05, 0.07][i];
          return (
            <mesh key={i} ref={(el) => void (bubble.current[i] = el)} position={[x0, 1.1 + cycle(0, 1, 0.12 + i * 0.37) * 0.75, 0.2 - (i % 3) * 0.2]} userData={{ x0, y0: 1.1 }}>
              <sphereGeometry args={[r, 32, 24]} />
              <meshPhysicalMaterial color={[p.body, p.knob, p.sock][i % 3]} emissive={[p.body, p.knob, p.sock][i % 3]} emissiveIntensity={0.25} transparent opacity={0.62} roughness={0.08} clearcoat={1} depthWrite={false} />
              {/* Soap highlight, up and to the left */}
              <mesh position={[-r * 0.42, r * 0.46, r * 0.74]} scale={[1.3, 0.9, 0.5]} rotation={[0, 0, 0.7]}>
                <sphereGeometry args={[r * 0.2, 16, 12]} />
                <meshBasicMaterial color="#FFFDF8" />
              </mesh>
            </mesh>
          );
        })}
      </group>
    </IconMotion>
  );
}
