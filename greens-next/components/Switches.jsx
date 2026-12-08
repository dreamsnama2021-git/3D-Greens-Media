'use client';
// Mouse effect: the GPU fluid that follows the cursor (formerly "Option 2"; the plain option and the switch were removed).
// Follows the mouse; on phones and tablets it follows the finger while scrolling. Off when reduced motion is asked for.
import { useEffect } from 'react';

export default function Switches() {
  useEffect(() => {
    window.GM_FX = { mode: '2' };
    const ok = !matchMedia('(prefers-reduced-motion: reduce)').matches;   // mouse, or on phones the finger that scrolls
    let stop = () => {};
    if (ok) import('@/lib/fx/fluid').then(f => { stop = f.startFluid(); });
    return () => stop();
  }, []);
  return null;
}
