// Remotion entry for the openfeed reel (bundled by reels/render.ts).
import { useEffect, useState } from 'react';
import { Composition, continueRender, delayRender, registerRoot } from 'remotion';
import '@/lib/font-css';
import type { ReelProps } from '../types';
import { Reel } from './Reel';
import { FPS, H, W, reelDuration } from './timing';

/** Hold rendering until the web fonts are in. */
function FontGate(props: ReelProps) {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    document.fonts.ready.then(() => continueRender(handle));
  }, [handle]);
  return <Reel {...props} />;
}

const placeholder: ReelProps = { date: '2026-01-01', title: 'Preview', segments: [] };

function Root() {
  return (
    <Composition
      id="OpenfeedReel"
      component={FontGate}
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={FPS}
      defaultProps={placeholder}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.max(FPS, reelDuration(props.segments)) })}
    />
  );
}

registerRoot(Root);
