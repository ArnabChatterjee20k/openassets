import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Ask Key',
  description: 'Project card for the shortcut that asks your question: a big glossy keycap with a glowing return arrow that presses itself.',
  tags: ['card', 'keyboard', 'shortcut', 'return key', 'feature'],
};

export const schema = beamSchema({ name: 'Ask Key' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'quick-capture': { name: 'Quick Capture' },
  'command-bar': { name: 'Command Bar' },
  'yellow-dot': { lightMode: 'custom', light: '#FFDD00' },
  matte: { finish: 'matte', name: 'Shortcuts' },
  chrome: { finish: 'chrome', name: 'Keymap' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6EAF1" metalness={0.78} roughness={0.36} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Rounded square outline, `s` across. */
const ring = (s: number, r: number, n = 10) => {
  const out: [number, number][] = [];
  const h = s / 2 - r;
  for (const [cx, cy, a0] of [[h, h, 0], [-h, h, 90], [-h, -h, 180], [h, -h, 270]])
    for (let i = 0; i <= n; i++) {
      const a = ((a0 + (i / n) * 90) * Math.PI) / 180;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  return out;
};

/** A real keycap: a tapered, lofted body with a softly dished top. */
function keycap() {
  // [size, corner radius, height]: skirt, taper, rounded shoulder, then the dish.
  const levels: [number, number, number][] = [[1.66, 0.2, 0], [1.7, 0.22, 0.05], [1.62, 0.23, 0.3], [1.42, 0.25, 0.74], [1.37, 0.26, 0.84], [1.29, 0.27, 0.9], [1.19, 0.27, 0.91], [1.05, 0.27, 0.885], [0.75, 0.24, 0.855], [0.4, 0.16, 0.84], [0.02, 0.008, 0.835]];
  const rings = levels.map(([s, r]) => ring(s, r));
  const n = rings[0].length;
  const pos: number[] = [], idx: number[] = [];
  rings.forEach((pts, k) => pts.forEach(([x, y]) => pos.push(x, levels[k][2], -y)));
  for (let k = 0; k < rings.length - 1; k++)
    for (let i = 0; i < n; i++) {
      const a = k * n + i, b = k * n + ((i + 1) % n), c = a + n, d = b + n;
      idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export default function AskKey(p: P) {
  const light = beamLight(p).color;
  const cap = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const under = useRef<THREE.MeshStandardMaterial>(null);
  const body = useMemo(keycap, []);
  const arrow = useMemo(() => {
    const t = 0.055;
    const s = new THREE.Shape();
    // Up from the tail, along the shaft, then the head.
    const pts: [number, number][] = [[0.42, 0.34], [0.42, -0.06 - t], [-0.18, -0.06 - t], [-0.18, -0.26], [-0.42, -0.06], [-0.18, 0.14], [-0.18, -0.06 + t], [0.42 - t * 2, -0.06 + t], [0.42 - t * 2, 0.34]];
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.02, bevelSegments: 4 });
  }, []);

  // The key presses itself once a loop and the light runs hotter as it bottoms out.
  useLoop((m) => {
    const down = Math.max(blink(m.t, 0.3, 0.09), blink(m.t, 0.55, 0.07) * 0.7, Math.max(0, pressBounce(m.pressAge)) * 1.3);
    if (cap.current) cap.current.position.y = -down * 0.2;
    if (glow.current) glow.current.emissiveIntensity = 0.7 + down * 1.6 + m.hover * 0.7 + (wave(m.t, 1) * 0.5 + 0.5) * 0.4;
    if (under.current) under.current.emissiveIntensity = 1 + down * 2.2 + m.hover * 0.6;
  });

  return (
    <IconMotion seed={19}>
      <group rotation={[0.98, -0.34, 0.06]} position={[0, -0.34, 0]} scale={0.98}>
        {/* switch plate with the light leaking out under the key */}
        <mesh position={[0, -0.2, 0]} rotation={[0, Math.PI / 4, 0]}>
          <cylinderGeometry args={[1.16, 1.26, 0.14, 4, 1]} />
          <meshStandardMaterial color="#23252C" roughness={0.45} metalness={0.4} />
        </mesh>
        <mesh position={[0, -0.1, 0]} rotation={[0, Math.PI / 4, 0]}>
          <cylinderGeometry args={[1.08, 1.08, 0.07, 4, 1]} />
          <meshStandardMaterial ref={under} color={light} emissive={light} emissiveIntensity={1} />
        </mesh>
        <group ref={cap}>
          <mesh geometry={body}><Shell finish={p.finish} /></mesh>
          <mesh geometry={arrow} position={[0.02, 0.845, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
