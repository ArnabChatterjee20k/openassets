import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Notary Seal Press',
  description:
    'Sigil landing-page hero: a document locked in HUD brackets with a glowing rosette seal and a notary stamp hovering over its target. The stamp peeks down, the seal turns, the brackets lock on; hover lowers the stamp, a click slams it down with a flash.',
  tags: ['notary', 'stamp', 'seal', 'document', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  stampColor: color('Stamp').default('#3FA7A0'),
  paperColor: color('Paper').default('#EAF4EF'),
  sealColor: color('Seal glow').default('#D4FF3A'),
  hudColor: color('HUD brackets').default('#3FA7A0'),
  inkColor: color('Signature ink').default('#16302F'),
  mood: select(['calm', 'busy'], 'Mood').default('busy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', stampColor: '#16302F', hudColor: '#D4FF3A' },
  gold: { material: 'metal', stampColor: '#C9A45C', sealColor: '#D9A93E', hudColor: '#C9A45C', paperColor: '#F3EDE2', inkColor: '#1C1C20' },
  glass: { material: 'glass', stampColor: '#BFEFE9' },
  coral: { stampColor: '#FF5A36', sealColor: '#FF5A36', hudColor: '#FFB39E', paperColor: '#F4EFE6' },
  calm: { mood: 'calm', material: 'glossy' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.2} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={1} ior={1.4} iridescence={0.35} attenuationColor={c} attenuationDistance={1.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

/** Paper tilt: the document lies back like it's on a desk. */
const TILT = -1.02;
/** Where the stamp aims, in paper-local coordinates. */
const AIM: [number, number] = [0.44, -0.5];
const SEAL: [number, number] = [-0.46, -0.6];
/** Stamp hover height above the target (pad bottom ≈ REST_Y - 0.08). */
const REST_Y = 0.38;

export default function NotarySealPress(p: P) {
  const busy = p.mood === 'busy';

  const geo = useMemo(() => {
    // Rosette: a 24-tooth gear outline, extruded with a soft bevel.
    const teeth = 24;
    const rosette = new THREE.Shape();
    for (let i = 0; i <= teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const r = i % 2 ? 0.255 : 0.29;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) rosette.moveTo(x, y);
      else rosette.lineTo(x, y);
    }
    const seal = new THREE.ExtrudeGeometry(rosette, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
    // Ribbon tail.
    const tail = new THREE.Shape();
    tail.moveTo(-0.06, 0);
    tail.lineTo(0.06, 0);
    tail.lineTo(0.06, -0.3);
    tail.lineTo(0, -0.24);
    tail.lineTo(-0.06, -0.3);
    tail.closePath();
    const ribbon = new THREE.ExtrudeGeometry(tail, { depth: 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 2 });
    // Stamp handle: one lathe profile (knob, waist, collar).
    const prof = [
      [0.001, 0.98], [0.12, 0.965], [0.22, 0.92], [0.28, 0.84], [0.29, 0.75], [0.25, 0.66], [0.16, 0.6], [0.1, 0.54],
      [0.095, 0.32], [0.13, 0.27], [0.2, 0.23], [0.22, 0.2], [0.22, 0.17],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const handle = new THREE.LatheGeometry(prof, 64);
    // Signature: a loopy cursive tube lying on the page.
    const sig = new THREE.CatmullRomCurve3(
      [
        [-0.62, 0.02], [-0.55, 0.16], [-0.5, 0.2], [-0.5, 0.1], [-0.56, -0.02], [-0.46, 0.06], [-0.36, 0.14], [-0.34, 0.04],
        [-0.26, 0.1], [-0.2, 0.02], [-0.12, 0.1], [-0.04, 0.04], [0.06, 0.08],
      ].map(([x, y]) => new THREE.Vector3(x, y - 0.08, 0)),
    );
    const signature = new THREE.TubeGeometry(sig, 160, 0.016, 10, false);
    return { seal, ribbon, handle, signature };
  }, []);

  const stamp = useRef<THREE.Group>(null);
  const rosette = useRef<THREE.Group>(null);
  const sealMat = useRef<THREE.MeshStandardMaterial>(null);
  const padMat = useRef<THREE.MeshStandardMaterial>(null);
  const reticle = useRef<THREE.Group>(null);
  const reticleMat = useRef<THREE.MeshBasicMaterial>(null);
  const brackets = useRef<THREE.Group>(null);
  const underline = useRef<THREE.MeshStandardMaterial>(null);

  // Rest pose: stamp hovering, seal still, brackets locked. The loop: the stamp
  // peeks down once per loop (busy: twice), the seal turns, brackets breathe.
  useLoop((m) => {
    const energy = (busy ? 1 : 0.45) + m.hover * 0.5;
    const pb = pressBounce(m.pressAge);
    const slam = Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 5) : 0;
    // Broad peeks so the sampled loop frames visibly differ.
    const peek = Math.max(blink(m.t, 0.5, 0.16), busy ? blink(m.t, 0.82, 0.1) * 0.7 : 0) * energy;
    if (stamp.current) {
      // Never sink below the page (pad touches at y ≈ 0.1).
      stamp.current.position.y = Math.max(0.1, REST_Y - peek * 0.22 - m.hover * 0.1 - slam * 0.42 + wave(m.t, 1) * 0.025);
      stamp.current.rotation.z = 0.12 + pb * 0.12;
    }
    if (padMat.current) padMat.current.emissiveIntensity = 0.6 + peek * 1.6 + m.hover * 0.6 + slam * 2.5;
    if (rosette.current) rosette.current.rotation.z = cycle(m.t, 1) * ((Math.PI * 2) / 24) * 6;
    if (sealMat.current) sealMat.current.emissiveIntensity = 0.55 + (wave(m.t, 2) * 0.5 + 0.5) * 0.35 * energy + slam * 2.2;
    if (reticle.current) {
      const s = 1 + (1 - peek) * 0.06 * Math.max(0, wave(m.t, 2, 0.25)) - slam * 0.2;
      reticle.current.scale.set(s, s, 1);
      reticle.current.rotation.z = cycle(m.t, 1) * Math.PI * 0.5;
    }
    if (reticleMat.current) reticleMat.current.opacity = 0.55 + peek * 0.45 + m.hover * 0.3;
    if (brackets.current) {
      const lock = 1 + Math.max(0, wave(m.t, 1, 0.25)) * 0.035 * energy;
      brackets.current.scale.set(lock, lock, 1);
    }
    if (underline.current) underline.current.emissiveIntensity = 0.4 + (wave(m.t, 2) * 0.5 + 0.5) * 1.2 * energy;
  });

  const corner = (sx: number, sy: number, k: number) => (
    <group key={k} position={[sx * 0.98, sy * 1.2, 0.02]}>
      <mesh position={[-sx * 0.12, 0, 0]}>
        <boxGeometry args={[0.28, 0.035, 0.03]} />
        <meshStandardMaterial color={p.hudColor} emissive={p.hudColor} emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0, -sy * 0.12, 0]}>
        <boxGeometry args={[0.035, 0.28, 0.03]} />
        <meshStandardMaterial color={p.hudColor} emissive={p.hudColor} emissiveIntensity={0.9} />
      </mesh>
    </group>
  );

  return (
    <IconMotion seed={29} float={0.05} sway={0.06}>
      <group position={[0, 0.02, 0]} rotation={[0, -0.32, 0]} scale={0.86}>
        {/* ── Document ── */}
        <group position={[0, -0.62, 0]} rotation={[TILT, 0, 0.06]}>
          <RoundedBox args={[1.7, 2.1, 0.05]} radius={0.022} smoothness={4}>
            <meshPhysicalMaterial color={p.paperColor} roughness={0.55} sheen={0.3} sheenColor="#ffffff" />
          </RoundedBox>
          {/* header bar + text lines */}
          <mesh position={[-0.35, 0.82, 0.03]}>
            <boxGeometry args={[0.7, 0.07, 0.01]} />
            <meshStandardMaterial color={p.inkColor} />
          </mesh>
          {[0.62, 0.5, 0.38, 0.26].map((y, i) => (
            <mesh key={y} position={[-0.62 + (i === 3 ? 0.42 : 0.58) / 2, y, 0.03]}>
              <boxGeometry args={[i === 3 ? 0.42 : [1.16, 0.96, 1.06][i], 0.035, 0.008]} />
              <meshStandardMaterial color="#9DB3AC" />
            </mesh>
          ))}
          {/* signature + glowing sign line */}
          <mesh geometry={geo.signature} position={[0, -0.02, 0.035]}>
            <meshStandardMaterial color={p.inkColor} roughness={0.4} />
          </mesh>
          <mesh position={[-0.32, -0.16, 0.03]}>
            <boxGeometry args={[0.68, 0.022, 0.012]} />
            <meshStandardMaterial ref={underline} color={p.hudColor} emissive={p.hudColor} emissiveIntensity={0.8} />
          </mesh>
          {/* rosette seal with ribbons */}
          <group position={[SEAL[0], SEAL[1], 0.03]}>
            <mesh geometry={geo.ribbon} position={[-0.08, -0.1, -0.005]} rotation={[0, 0, 0.25]}>
              <meshStandardMaterial color={p.hudColor} roughness={0.35} />
            </mesh>
            <mesh geometry={geo.ribbon} position={[0.08, -0.1, -0.005]} rotation={[0, 0, -0.25]}>
              <meshStandardMaterial color={p.hudColor} roughness={0.35} />
            </mesh>
            <group ref={rosette}>
              <mesh geometry={geo.seal}>
                <meshStandardMaterial ref={sealMat} color={p.sealColor} emissive={p.sealColor} emissiveIntensity={0.6} roughness={0.3} />
              </mesh>
            </group>
            <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.02, 48]} />
              <meshPhysicalMaterial color={p.paperColor} roughness={0.3} clearcoat={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.065]}>
              <torusGeometry args={[0.12, 0.016, 12, 48]} />
              <meshStandardMaterial color={p.inkColor} />
            </mesh>
          </group>
          {/* target reticle under the stamp */}
          <group ref={reticle} position={[AIM[0], AIM[1], 0.032]}>
            <mesh>
              <ringGeometry args={[0.27, 0.3, 64]} />
              <meshBasicMaterial ref={reticleMat} color={p.sealColor} transparent opacity={0.6} toneMapped={false} />
            </mesh>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} rotation={[0, 0, (i * Math.PI) / 2]} position={[Math.cos((i * Math.PI) / 2) * 0.36, Math.sin((i * Math.PI) / 2) * 0.36, 0]}>
                <planeGeometry args={[0.1, 0.022]} />
                <meshBasicMaterial color={p.sealColor} toneMapped={false} />
              </mesh>
            ))}
          </group>
          {/* HUD lock-on brackets */}
          <group ref={brackets}>{[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sy], k) => corner(sx, sy, k))}</group>
        </group>

        {/* ── Stamp, hovering over the target ── */}
        <group position={[AIM[0] + 0.02, -0.62 + Math.cos(TILT) * AIM[1], Math.sin(TILT) * AIM[1]]}>
          <group ref={stamp} position={[0, REST_Y, 0]} rotation={[0, 0, 0.12]}>
            <mesh geometry={geo.handle} position={[0, -0.02, 0]}>
              <Surface kind={p.material} c={p.stampColor} />
            </mesh>
            <RoundedBox args={[0.66, 0.2, 0.66]} radius={0.06} smoothness={4} position={[0, 0.07, 0]}>
              <Surface kind={p.material} c={p.stampColor} />
            </RoundedBox>
            {/* glowing rubber pad */}
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 0.05, 48]} />
              <meshStandardMaterial ref={padMat} color={p.sealColor} emissive={p.sealColor} emissiveIntensity={0.6} roughness={0.5} />
            </mesh>
            {/* accent band on the collar */}
            <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.2, 0.022, 12, 48]} />
              <meshStandardMaterial color={p.sealColor} emissive={p.sealColor} emissiveIntensity={0.7} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
