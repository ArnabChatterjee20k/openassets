import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Trust Seal',
  description:
    'Doorlist hero object: a thick scalloped seal with a raised check and ribbon tails, swept by an ultraviolet scan ring. Idles with a slow scan and a glint; hover speeds the scan, a click stamps it.',
  tags: ['verified', 'seal', 'trust', 'security', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('glossy'),
  sealColor: color('Seal').default('#B026FF'),
  faceColor: color('Seal face').default('#EBCCFF'),
  checkColor: color('Check').default('#3A0066'),
  ribbonColor: color('Ribbons').default('#FF2E88'),
  scanColor: color('Scan light').default('#FF2E88'),
  mood: select(['calm', 'busy'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', sealColor: '#C98BFF', faceColor: '#FBEFFF', ribbonColor: '#FF6FB0' },
  gold: { material: 'metal', sealColor: '#D9B25C', faceColor: '#F3E6C4', checkColor: '#2A1F0A', ribbonColor: '#1C1C20', scanColor: '#FFE8A8' },
  glass: { material: 'glass', sealColor: '#D8B4FF', faceColor: '#FBEFFF', scanColor: '#B026FF' },
  acid: { sealColor: '#C6FF00', faceColor: '#F0FFE0', checkColor: '#0B0B0B', ribbonColor: '#FF00E5', scanColor: '#00F0FF', mood: 'busy' },
  busy: { mood: 'busy' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.15} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={1.2} ior={1.4} iridescence={0.5} attenuationColor={c} attenuationDistance={1.6} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
  }
}

const bevel = (depth: number, size: number, seg = 6) => ({ depth, bevelEnabled: true, bevelSize: size, bevelThickness: size, bevelSegments: seg, curveSegments: 48 });

export default function TrustSeal(p: P) {
  const geo = useMemo(() => {
    // Scalloped seal: a circle with 12 soft lobes.
    const seal = new THREE.Shape();
    const N = 240;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const r = 0.9 + 0.06 * Math.cos(a * 12);
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) seal.moveTo(x, y);
      else seal.lineTo(x, y);
    }
    const sealG = new THREE.ExtrudeGeometry(seal, { ...bevel(0.22, 0.07), curveSegments: 4 });
    sealG.translate(0, 0, -0.11);

    // A thick check mark as one outline (no seams).
    const ck = new THREE.Shape();
    ck.moveTo(-0.36, 0.04);
    ck.lineTo(-0.1, -0.22);
    ck.lineTo(0.38, 0.28);
    ck.lineTo(0.27, 0.38);
    ck.lineTo(-0.1, 0.0);
    ck.lineTo(-0.25, 0.15);
    ck.closePath();
    const ckG = new THREE.ExtrudeGeometry(ck, bevel(0.08, 0.035, 5));
    ckG.translate(0, 0, 0);

    // Ribbon tail with a V notch.
    const rb = new THREE.Shape();
    rb.moveTo(-0.17, 0.2);
    rb.lineTo(0.17, 0.2);
    rb.lineTo(0.17, -0.55);
    rb.lineTo(0, -0.42);
    rb.lineTo(-0.17, -0.55);
    rb.closePath();
    const rbG = new THREE.ExtrudeGeometry(rb, bevel(0.06, 0.025, 4));
    return { sealG, ckG, rbG };
  }, []);

  const scan = useRef<THREE.Group>(null);
  const scanMat = useRef<THREE.MeshStandardMaterial>(null);
  const check = useRef<THREE.Mesh>(null);
  const checkMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const sealGroup = useRef<THREE.Group>(null);
  const busy = p.mood === 'busy';

  // Idle: the scan ring sweeps down the seal and back, the check glints once per loop.
  // Hover: faster scan, brighter ring. Click: the seal stamps forward and the check flashes.
  useLoop((m) => {
    const speed = busy || m.hover > 0.5 ? 2 : 1;
    if (scan.current) {
      scan.current.position.y = 0.05 - wave(m.t, speed, 0.25) * 0.95;
      const k = 1 + m.hover * 0.06;
      scan.current.scale.set(k, k, k);
    }
    const press = pressBounce(m.pressAge);
    if (scanMat.current) scanMat.current.emissiveIntensity = 1.6 + m.hover * 1.6 + Math.abs(press) * 3;
    if (checkMat.current) checkMat.current.emissiveIntensity = blink(m.t, 0.72, 0.05) * 0.9 + Math.abs(press) * 1.6;
    if (check.current) check.current.position.z = 0.24 + Math.max(0, press) * 0.12;
    if (sealGroup.current) {
      // a slow quarter-turn wobble around the face normal so the scallops catch light
      sealGroup.current.rotation.z = wave(m.t, 1, 0.1) * 0.05 + (busy ? cycle(m.t, 1) * 0 : 0);
      sealGroup.current.position.z = -Math.max(0, press) * 0.15;
    }
  });

  return (
    <IconMotion seed={41} float={0.06} sway={0.1}>
      <group rotation={[0.08, -0.32, 0]} position={[0, 0.12, 0]}>
        {/* ribbons behind */}
        <mesh geometry={geo.rbG} position={[-0.42, -0.78, -0.16]} rotation={[0, 0, 0.36]}>
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.ribbonColor} />
        </mesh>
        <mesh geometry={geo.rbG} position={[0.42, -0.78, -0.16]} rotation={[0, 0, -0.36]}>
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.ribbonColor} />
        </mesh>

        <group ref={sealGroup}>
          <mesh geometry={geo.sealG}>
            <Surface kind={p.material} c={p.sealColor} />
          </mesh>
          {/* raised face disc with a rolled rim */}
          <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.6, 0.62, 0.06, 96]} />
            <Surface kind={p.material === 'glass' ? 'glossy' : p.material === 'metal' ? 'metal' : 'clay'} c={p.faceColor} />
          </mesh>
          <mesh position={[0, 0, 0.22]}>
            <torusGeometry args={[0.65, 0.04, 20, 120]} />
            <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.sealColor} />
          </mesh>
          <mesh ref={check} geometry={geo.ckG} position={[0, -0.02, 0.24]}>
            <meshPhysicalMaterial ref={checkMat} color={p.checkColor} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} emissive={p.scanColor} emissiveIntensity={0} />
          </mesh>
        </group>

        {/* scan ring: a thin glowing hoop that sweeps over the seal */}
        <group ref={scan}>
          <mesh rotation={[Math.PI / 2 - 0.12, 0, 0]}>
            <torusGeometry args={[1.12, 0.022, 16, 160]} />
            <meshStandardMaterial ref={scanMat} color={p.scanColor} emissive={p.scanColor} emissiveIntensity={1.6} roughness={0.4} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
