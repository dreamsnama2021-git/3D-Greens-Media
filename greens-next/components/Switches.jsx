'use client';
// Mouse effect: the GPU fluid that follows the cursor (formerly "Option 2"; the plain option and the switch were removed).
// Runs only with a real mouse and when the visitor has not asked for reduced motion.
import { useEffect } from 'react';

export default function Switches() {
  useEffect(() => {
    window.GM_FX = { mode: '2' };
    const ok = !matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(pointer: fine)').matches;
    let stop = () => {};
    if (ok) import('@/lib/fx/fluid').then(f => { stop = f.startFluid(); });
    return () => stop();
  }, []);
  return null;
}
