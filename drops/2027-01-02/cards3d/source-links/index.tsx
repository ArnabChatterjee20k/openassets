import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Source Links',
  description: 'Project card for linked sources: three heavy chain links, the middle one glowing, because every answer is joined to the note it came from.',
  tags: ['card', 'links', 'chain', 'sources', 'citation', 'feature'],
};

export const schema = beamSchema({ name: 'Source Links' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  backlinks: { name: 'Backlinks' },
  'share-link': { name: 'Share Link' },
  'yellow-dot': { lightMode: 'custom', light: '#FFDD00' },
  matte: { finish: 'matte', name: 'Citations' },
  chrome: { finish: 'chrome', name: 'Connected Notes' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6EAF1" metalness={0.78} roughness={0.36} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** A racetrack path: the centre line of one link, lying in x/y. */
class Track extends THREE.Curve<THREE.Vector3> {
  constructor(private half: number, private r: number) {
    super();
  }
  getPoint(t: number, out = new THREE.Vector3()) {
    const { half, r } = this;
    const straight = half * 2, bend = Math.PI * r, total = 2 * (straight + bend);
    let d = (((t % 1) + 1) % 1) * total;
    if (d < straight) return out.set(-half + d, r, 0);
    d -= straight;
    if (d < bend) return out.set(half + Math.sin(d / r) * r, Math.cos(d / r) * r, 0);
    d -= bend;
    if (d < straight) return out.set(half - d, -r, 0);
    d -= straight;
    return out.set(-half - Math.sin(d / r) * r, -Math.cos(d / r) * r, 0);
  }
}

/** Distance between links: inner length of a link, less one thickness of wire. */
const GAP = 1.1;

export default function SourceLinks(p: P) {
  const light = beamLight(p).color;
  const links = useRef<(THREE.Group | null)[]>([]);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const geo = useMemo(() => new THREE.TubeGeometry(new Track(0.28, 0.4), 160, 0.118, 28, true), []);

  // The chain pulls taut and slackens; the middle link brightens as it takes the strain.
  useLoop((m) => {
    const pull = wave(m.t, 2) * 0.03 + Math.max(0, pressBounce(m.pressAge)) * 0.12;
    const [a, b, c] = links.current;
    if (a) {
      a.position.x = -GAP - pull;
      a.rotation.x = -0.45 + wave(m.t, 1, 0.1) * 0.14;
    }
    if (b) b.rotation.x = 0.85 + wave(m.t, 1, 0.4) * 0.1 + pressBounce(m.pressAge) * 0.5;
    if (c) {
      c.position.x = GAP + pull;
      c.rotation.x = -0.45 + wave(m.t, 1, 0.7) * 0.14;
    }
    if (glow.current) glow.current.emissiveIntensity = 0.6 + (wave(m.t, 2) * 0.5 + 0.5) * 0.9 + m.hover * 0.9;
  });

  return (
    <IconMotion seed={57}>
      <group rotation={[0.1, -0.32, 0.36]} position={[0, -0.12, 0]} scale={0.98}>
        {[-GAP, 0, GAP].map((x, i) => (
          <group key={x} ref={(el) => void (links.current[i] = el)} position={[x, 0, 0]} rotation={[i === 1 ? 0.85 : -0.45, 0, 0]}>
            <mesh geometry={geo}>
              {i === 1 ? <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.25} /> : <Shell finish={p.finish} />}
            </mesh>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
