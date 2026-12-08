import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Safe Chain Link',
  description:
    'Kerf landing-page hero: two chunky interlocked chain links with a shield tag whose check glows safety yellow. The tag swings and the check pulses; hover parts the links, click spins the tag and flashes the check.',
  tags: ['link', 'chain', 'security', 'hero', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  linkColor: color('Links').default('#7FB2FF'),
  tagColor: color('Shield tag').default('#EAF2FF'),
  checkColor: color('Check glow').default('#FFDD00'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', linkColor: '#1B5BD0', tagColor: '#F4F7FF' },
  metal: { material: 'metal', linkColor: '#C9D1DE', tagColor: '#E8C66A', checkColor: '#FFF3B0' },
  glass: { material: 'glass', linkColor: '#BFD8FF', tagColor: '#EAF2FF' },
  brutal: { material: 'glossy', linkColor: '#FF5C8A', tagColor: '#FFE45C', checkColor: '#00D1A0' },
  calm: { mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={0.8} ior={1.4} iridescence={0.35} attenuationColor={c} attenuationDistance={1.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

/** A closed stadium (capsule outline) in the XY plane, as a smooth tube. */
function stadiumTube(len: number, r: number, tube: number) {
  const pts: THREE.Vector3[] = [];
  const n = 24;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n) * Math.PI;
    pts.push(new THREE.Vector3(len / 2 + Math.cos(a) * r, Math.sin(a) * r, 0));
  }
  for (let i = 0; i < n; i++) {
    const a = Math.PI / 2 + (i / n) * Math.PI;
    pts.push(new THREE.Vector3(-len / 2 + Math.cos(a) * r, Math.sin(a) * r, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
  return new THREE.TubeGeometry(curve, 160, tube, 28, true);
}

const LEN = 0.78;
const R = 0.36;
const TUBE = 0.135;

export default function SafeChainLink(p: P) {
  const link = useMemo(() => stadiumTube(LEN, R, TUBE), []);

  const shield = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.36);
    s.bezierCurveTo(0.12, 0.3, 0.24, 0.3, 0.3, 0.3);
    s.lineTo(0.3, 0.02);
    s.bezierCurveTo(0.3, -0.2, 0.14, -0.32, 0, -0.4);
    s.bezierCurveTo(-0.14, -0.32, -0.3, -0.2, -0.3, 0.02);
    s.lineTo(-0.3, 0.3);
    s.bezierCurveTo(-0.24, 0.3, -0.12, 0.3, 0, 0.36);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 6, curveSegments: 24 });
    g.translate(0, 0, -0.05);
    return g;
  }, []);

  const check = useMemo(() => {
    // A chunky check mark outline (two bars meeting at the bottom).
    const s = new THREE.Shape();
    s.moveTo(-0.16, 0.02);
    s.lineTo(-0.05, -0.1);
    s.lineTo(0.17, 0.14);
    s.lineTo(0.12, 0.19);
    s.lineTo(-0.05, 0.01);
    s.lineTo(-0.11, 0.07);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 3 });
    g.translate(0, 0, 0.07);
    return g;
  }, []);

  const linkB = useRef<THREE.Group>(null);
  const tag = useRef<THREE.Group>(null);
  const tagSpin = useRef<THREE.Group>(null);
  const checkMat = useRef<THREE.MeshStandardMaterial>(null);
  const lively = p.mood === 'lively';

  useLoop((m) => {
    const k = lively ? 1 : 0.45;
    // Links breathe apart a hair; hover pulls them further apart.
    if (linkB.current) linkB.current.position.x = 0.42 + (0.5 - 0.5 * wave(m.t, 1, 0.25)) * 0.025 * k + m.hover * 0.07;
    // Tag swings like a pendant (rest pose hangs straight at t = 0).
    if (tag.current) tag.current.rotation.z = wave(m.t, 1) * 0.2 * k + pressBounce(m.pressAge) * 0.5;
    // Click: one full spin of the tag around its hanging axis.
    if (tagSpin.current) {
      const u = Number.isFinite(m.pressAge) ? Math.min(1, m.pressAge / 0.9) : 1;
      tagSpin.current.rotation.y = (1 - Math.pow(1 - u, 3)) * Math.PI * 2;
    }
    if (checkMat.current) {
      const pulse = 0.5 + 0.5 * wave(m.t, 2, 0.25);
      const flash = Math.max(blink(m.t, 0.7, 0.05) * k, Math.abs(pressBounce(m.pressAge)) * 2);
      checkMat.current.emissiveIntensity = 0.16 + pulse * 0.3 * k + m.hover * 0.5 + flash * 1.2;
    }
  });

  return (
    <IconMotion seed={41}>
      <group rotation={[0.1, -0.2, 0.42]} position={[-0.2, 0.32, 0]} scale={0.95}>
        {/* link A: tipped toward the viewer so its opening shows */}
        <group position={[-0.42, 0, 0]}>
          <mesh geometry={link} rotation={[0.55, 0, 0]} castShadow>
            <Surface kind={p.material} c={p.linkColor} />
          </mesh>
        </group>
        {/* link B: turned 90° about its long axis so it threads through A */}
        <group ref={linkB} position={[0.42, 0, 0]}>
          <mesh geometry={link} rotation={[-1.0, 0, 0]} castShadow>
            <Surface kind={p.material} c={p.linkColor} />
          </mesh>
          {/* shield tag hanging from B's far end on a small jump ring */}
          <group position={[LEN / 2 + R + 0.02, 0, 0]} rotation={[0, 0, -0.42]}>
            <group ref={tag}>
              <mesh rotation={[0, Math.PI / 2, 0]} position={[0, -0.02, 0]}>
                <torusGeometry args={[0.09, 0.028, 16, 40]} />
                <meshStandardMaterial color="#C9D1DE" metalness={1} roughness={0.25} />
              </mesh>
              {/* short chain from the jump ring down to the tag */}
              <mesh position={[0, -0.3, 0]}>
                <cylinderGeometry args={[0.018, 0.018, 0.44, 12]} />
                <meshStandardMaterial color="#C9D1DE" metalness={1} roughness={0.25} />
              </mesh>
              <group ref={tagSpin} position={[0, -0.88, 0]}>
                <mesh geometry={shield} castShadow>
                  <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.tagColor} />
                </mesh>
                <mesh geometry={check}>
                  <meshStandardMaterial ref={checkMat} color={p.checkColor} emissive={p.checkColor} emissiveIntensity={0.2} roughness={0.35} />
                </mesh>
                <mesh geometry={check} rotation={[0, Math.PI, 0]}>
                  <meshStandardMaterial color={p.checkColor} emissive={p.checkColor} emissiveIntensity={0.7} roughness={0.35} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
