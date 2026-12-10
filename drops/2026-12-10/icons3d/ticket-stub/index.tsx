import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Ticket Stub',
  description:
    "Chasen's hero object: a chunky support-ticket stub with a raised git branch on its tear-off half and a vermilion hanko stamp hovering above. A commit light runs along the branch, the stamp bobs, hover lowers it and a click slams it down.",
  tags: ['ticket', 'support', 'pull request', 'git', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  body: color('Ticket').default('#D3E0B0'),
  branch: color('Branch').default('#6A8D3A'),
  stamp: color('Hanko stamp').default('#E85D3F'),
  ink: color('Ticket text').default('#1E2A1A'),
  priority: color('Priority tag').default('#C9A227'),
  mood: select(['calm', 'busy'], 'Mood').default('busy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#EEF1E6' },
  hojicha: { body: '#E9CF80', branch: '#4E6B28', priority: '#E85D3F', stamp: '#1E2A1A' },
  'ink-metal': { material: 'metal', body: '#C9CEC0', ink: '#1E2A1A', branch: '#B5E550', priority: '#C9A227' },
  glass: { material: 'glass', body: '#CFE3B4', mood: 'calm' },
  nordic: { body: '#D3DDE3', branch: '#2F6F8F', priority: '#A7C4D4', stamp: '#E4572E', ink: '#17242E' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.92} thickness={0.8} ior={1.4} attenuationColor={c} attenuationDistance={1.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

// Ticket outline (local XY, centred): rounded corners and half-circle notches at the perforation.
const W = 2.4;
const H = 1.3;
const R = 0.16;
const PX = 0.5; // perforation x
const N = 0.15; // notch radius
const DEPTH = 0.2;
const BEVEL = 0.05;
const FACE = DEPTH / 2 + BEVEL; // front face z after centring

function ticketShape() {
  const x0 = -W / 2, x1 = W / 2, y0 = -H / 2, y1 = H / 2;
  const s = new THREE.Shape();
  s.moveTo(x0 + R, y0);
  s.lineTo(PX - N, y0);
  s.absarc(PX, y0, N, Math.PI, 0, true); // bottom notch, bites upward
  s.lineTo(x1 - R, y0);
  s.absarc(x1 - R, y0 + R, R, -Math.PI / 2, 0, false);
  s.lineTo(x1, y1 - R);
  s.absarc(x1 - R, y1 - R, R, 0, Math.PI / 2, false);
  s.lineTo(PX + N, y1);
  s.absarc(PX, y1, N, 0, Math.PI, true); // top notch, bites downward
  s.lineTo(x0 + R, y1);
  s.absarc(x0 + R, y1 - R, R, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + R);
  s.absarc(x0 + R, y0 + R, R, Math.PI, Math.PI * 1.5, false);
  return s;
}

const STAMP_AT: [number, number] = [-0.72, -0.3];
const STAMP_REST = 0.8;

export default function TicketStub(p: P) {
  const body = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(ticketShape(), { depth: DEPTH, bevelEnabled: true, bevelSize: BEVEL, bevelThickness: BEVEL, bevelSegments: 5, curveSegments: 24 });
    g.translate(0, 0, -DEPTH / 2);
    return g;
  }, []);

  // The git branch on the stub: main line + a fix branch that leaves and merges back.
  const { mainCurve, fixCurve, mainTube, fixTube } = useMemo(() => {
    const z = FACE + 0.02;
    const mainCurve = new THREE.LineCurve3(new THREE.Vector3(0.78, -0.42, z), new THREE.Vector3(0.78, 0.42, z));
    const fixCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.78, -0.26, z),
      new THREE.Vector3(0.96, -0.12, z),
      new THREE.Vector3(1.0, 0.04, z),
      new THREE.Vector3(0.94, 0.2, z),
      new THREE.Vector3(0.78, 0.32, z),
    ]);
    return {
      mainCurve,
      fixCurve,
      mainTube: new THREE.TubeGeometry(mainCurve, 8, 0.035, 12, false),
      fixTube: new THREE.TubeGeometry(fixCurve, 48, 0.035, 12, false),
    };
  }, []);

  const runner = useRef<THREE.Mesh>(null);
  const mergeMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const stamp = useRef<THREE.Group>(null);
  const imprint = useRef<THREE.MeshStandardMaterial>(null);
  const busy = p.mood === 'busy';

  // Idle: a commit light runs up the fix branch and the merge node pulses when it lands;
  // the hanko stamp bobs. Hover lowers the stamp; a click slams it onto the ticket.
  useLoop((m) => {
    const u = cycle(m.t, busy ? 2 : 1);
    if (runner.current) {
      const pt = fixCurve.getPoint(Math.min(1, u * 1.15));
      runner.current.position.copy(pt);
      runner.current.scale.setScalar(u < 0.87 ? 1 : Math.max(0.001, 1 - (u - 0.87) * 7));
    }
    const land = Math.max(blink(m.t, busy ? 0.43 : 0.9, 0.06), busy ? blink(m.t, 0.93, 0.06) : 0);
    if (mergeMat.current) mergeMat.current.emissiveIntensity = 0.25 + land * 1.6 + m.hover * 0.4;
    const press = Math.abs(pressBounce(m.pressAge));
    const slam = Number.isFinite(m.pressAge) ? Math.max(0, 1 - m.pressAge * 2.2) : 0;
    if (stamp.current) {
      const bob = wave(m.t, busy ? 2 : 1) * 0.06;
      const zz = STAMP_REST - m.hover * 0.3 + bob * (1 - m.hover);
      stamp.current.position.z = THREE.MathUtils.lerp(zz, FACE + 0.02, Math.min(1, slam * 1.6));
      stamp.current.rotation.x = wave(m.t, 1, 0.25) * 0.08 * (1 - slam);
    }
    if (imprint.current) imprint.current.emissiveIntensity = 0.15 + press * 2.5;
  });

  const ink = <meshStandardMaterial color={p.ink} roughness={0.55} />;

  return (
    <IconMotion seed={41}>
      <group rotation={[-0.62, 0.32, 0.08]} position={[0, -0.12, 0]} scale={0.98}>
        <mesh geometry={body} castShadow receiveShadow>
          <Surface kind={p.material} c={p.body} />
        </mesh>

        {/* perforation holes down the tear line */}
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[PX, -0.42 + i * 0.14, FACE + 0.002]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.01, 16]} />
            <meshStandardMaterial color={p.ink} roughness={0.8} transparent opacity={0.7} />
          </mesh>
        ))}

        {/* ticket body copy: priority tag, number bar, subject lines */}
        <RoundedBox args={[0.36, 0.13, 0.04]} radius={0.04} smoothness={3} position={[-0.8, 0.38, FACE + 0.02]}>
          <meshPhysicalMaterial color={p.priority} roughness={0.35} clearcoat={0.6} />
        </RoundedBox>
        <RoundedBox args={[0.7, 0.13, 0.04]} radius={0.04} smoothness={3} position={[-0.22, 0.38, FACE + 0.02]}>
          {ink}
        </RoundedBox>
        <RoundedBox args={[1.2, 0.06, 0.03]} radius={0.025} smoothness={3} position={[-0.38, 0.14, FACE + 0.015]}>
          {ink}
        </RoundedBox>
        <RoundedBox args={[0.85, 0.06, 0.03]} radius={0.025} smoothness={3} position={[-0.555, 0.0, FACE + 0.015]}>
          {ink}
        </RoundedBox>

        {/* the hanko imprint the stamp lands on */}
        <mesh position={[STAMP_AT[0], STAMP_AT[1], FACE + 0.006]}>
          <torusGeometry args={[0.15, 0.024, 12, 48]} />
          <meshStandardMaterial ref={imprint} color={p.stamp} emissive={p.stamp} emissiveIntensity={0.15} roughness={0.6} />
        </mesh>
        <mesh position={[STAMP_AT[0], STAMP_AT[1], FACE + 0.004]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.01, 24]} />
          <meshStandardMaterial color={p.stamp} roughness={0.6} />
        </mesh>

        {/* git branch on the stub */}
        <mesh geometry={mainTube}>
          <meshPhysicalMaterial color={p.branch} roughness={0.3} clearcoat={0.8} />
        </mesh>
        <mesh geometry={fixTube}>
          <meshPhysicalMaterial color={p.branch} roughness={0.3} clearcoat={0.8} />
        </mesh>
        {[mainCurve.getPoint(0), fixCurve.getPoint(0.5)].map((v, i) => (
          <mesh key={i} position={v}>
            <sphereGeometry args={[0.075, 24, 24]} />
            <meshPhysicalMaterial color={p.body} roughness={0.3} clearcoat={1} />
          </mesh>
        ))}
        {[mainCurve.getPoint(0), fixCurve.getPoint(0.5)].map((v, i) => (
          <mesh key={`r${i}`} position={v}>
            <torusGeometry args={[0.075, 0.025, 12, 32]} />
            <meshPhysicalMaterial color={p.branch} roughness={0.3} clearcoat={0.8} />
          </mesh>
        ))}
        {/* merge commit: the head that glows when the fix lands */}
        <mesh position={mainCurve.getPoint(1)}>
          <sphereGeometry args={[0.11, 32, 32]} />
          <meshPhysicalMaterial ref={mergeMat} color={p.branch} emissive={p.branch} emissiveIntensity={0.25} roughness={0.25} clearcoat={1} />
        </mesh>
        <mesh ref={runner} position={fixCurve.getPoint(0)}>
          <sphereGeometry args={[0.055, 20, 20]} />
          <meshStandardMaterial color="#FFF6D8" emissive={p.priority} emissiveIntensity={1.4} />
        </mesh>

        {/* hanko stamp, axis along the ticket's normal */}
        <group ref={stamp} position={[STAMP_AT[0], STAMP_AT[1], STAMP_REST]}>
          <group rotation={[Math.PI / 2, 0, 0]}>
            {/* inked rubber face */}
            <mesh position={[0, 0.02, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.2, 0.04, 40]} />
              <meshStandardMaterial color={p.stamp} roughness={0.85} />
            </mesh>
            {/* a squat lacquered hanko body with a pale band */}
            <mesh position={[0, 0.17, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.2, 0.26, 40]} />
              <meshPhysicalMaterial color={p.stamp} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
            </mesh>
            <mesh position={[0, 0.25, 0]}>
              <cylinderGeometry args={[0.185, 0.185, 0.035, 40]} />
              <meshPhysicalMaterial color={p.body} roughness={0.4} clearcoat={0.6} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <sphereGeometry args={[0.17, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshPhysicalMaterial color={p.stamp} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
            </mesh>
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry args={[0.17, 0.18, 0.08, 40]} />
              <meshPhysicalMaterial color={p.stamp} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
