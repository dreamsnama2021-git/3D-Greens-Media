'use client';
// Floating option switch (remembered per browser):
//  · Mouse: Option 1 (plain) / Option 2 (GPU fluid that follows the cursor)
import { useEffect, useState } from 'react';

const read = (key, def) => { try { return localStorage.getItem(key) || def; } catch (e) { return def; } };
const save = (key, v) => { try { localStorage.setItem(key, v); } catch (e) {} };

export default function Switches() {
  const [fx, setFx] = useState(null);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const m = read('gm-cursor-fx', '1');
    window.GM_FX = { mode: m }; setFx(m);
    const ok = !matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(pointer: fine)').matches;
    setFine(ok);
    let stop = () => {};
    if (ok) import('@/lib/fx/fluid').then(f => { stop = f.startFluid(); });
    return () => stop();
  }, []);
  useEffect(() => {
    if (!fx) return;
    window.GM_FX = { mode: fx }; save('gm-cursor-fx', fx);
    dispatchEvent(new CustomEvent('gmfx', { detail: fx }));
  }, [fx]);

  return (
    <>
      {fine && (
        <div className="fx-switch" role="group" aria-label="Mouse effect">
          <span>Mouse</span>
          {['1', '2'].map(m => <button key={m} type="button" className={fx === m ? 'on' : undefined} onClick={() => setFx(m)}>Option {m}</button>)}
        </div>)}
    </>
  );
}
