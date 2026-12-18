'use client';
// Opening of the homepage: on a dark screen the GM logo draws itself line by line (with a counter under it),
// fills with fine diagonal hatching, a ring and light rays burst out around it, then everything shrinks onto the
// glass coin, where the real logo sits, and the site shows. The timing is pure CSS (app/globals.css, .intro), so
// the screen clears even if the script never runs; the script only places it over the coin, counts, and lets a
// tap, scroll or key skip it.
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { GM_W, GM_H, GM_G, GM_M } from '@/lib/home/gm-paths';

const R = 305;    // the coin's rim in logo units (the coin's logo is 1.22 coin radii wide: 372 / 1.22)
const RAYS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2 + (i % 2 ? .12 : 0), r1 = R * 1.32, r2 = R * (i % 2 ? 1.7 : 1.55), w = i % 3 === 0 ? .2 : .13;
  const p = (r, t) => `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`;
  // a bracket that bows inward, like ( ) around the ring, alternating with longer swept strokes
  return i % 2
    ? `M${p(r1, a - w)}Q${p(r1 * .86, a)} ${p(r1, a + w)}`
    : `M${p(r1 * .98, a - .03)}Q${p((r1 + r2) / 2, a + .16)} ${p(r2, a + .05)}`;
});
const ARCS = [[-.5, .5, 1.95], [2.64, 3.64, 1.95], [1.2, 1.94, 2.25], [4.34, 5.08, 2.25]].map(([a, b, k]) => {
  const p = t => `${(Math.cos(t) * R * k).toFixed(1)} ${(Math.sin(t) * R * k).toFixed(1)}`;
  return `M${p(a)}A${R * k} ${R * k} 0 0 1 ${p(b)}`;
});

export default function Intro() {
  const home = usePathname() === '/';
  const [on, setOn] = useState(home);
  const el = useRef(null), num = useRef(null);

  useEffect(() => {
    if (!on) return;
    const root = el.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setOn(false); return; }
    // same spot and size as the coin when the page opens (lib/home/engine.js: startU, coinY at the top)
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;top:0;height:100lvh;width:0;visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
    const place = () => {
      const IH = probe.offsetHeight || innerHeight, u = Math.min(120, 23 * innerWidth / 100);
      // the coin's canvas spans the page without the scrollbar (desktop), so its centre is half of clientWidth
      root.style.setProperty('--cx', document.documentElement.clientWidth / 2 + 'px');
      root.style.setProperty('--cy', IH / 2 - 6 * IH / 100 + 'px');
      root.style.setProperty('--k', (1.22 * u / GM_W).toFixed(4));
    };
    place(); addEventListener('resize', place);
    // counter under the logo: /00 → /100, then >>>
    const t0 = performance.now(); let raf;
    const count = () => {
      const t = (performance.now() - t0) / 1000, n = Math.min(100, Math.round(Math.max(0, t - .15) / 1.45 * 100));
      if (num.current) num.current.textContent = n < 100 ? '/' + String(n).padStart(2, '0') : '>>>';
      if (t < 2.2) raf = requestAnimationFrame(count);
    };
    raf = requestAnimationFrame(count);
    // hold the page still while it plays; any scroll, tap or key skips to the site
    const skip = e => { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); root.classList.add('skip'); };
    const opt = { capture: true, passive: false };
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, skip, opt));
    const done = () => setOn(false);
    const end = setTimeout(done, 3600);
    root.addEventListener('animationend', e => { if (e.target === root) done(); });
    return () => {
      cancelAnimationFrame(raf); clearTimeout(end); removeEventListener('resize', place); probe.remove();
      ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(t => removeEventListener(t, skip, opt));
    };
  }, [on]);

  if (!on) return null;
  const V = 760;   // half the drawing's size in logo units (room for the rays)
  return (
    <div className="intro" ref={el} aria-hidden="true">
      <div className="in-box">
        <svg className="in-svg" viewBox={`${-V} ${-V} ${V * 2} ${V * 2}`}>
          <defs>
            <pattern id="inHatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
              <line x1="0" y1="0" x2="0" y2="4.2" stroke="currentColor" strokeWidth="1.7" />
            </pattern>
            <clipPath id="inClipG"><path d={GM_G} /></clipPath>
            <clipPath id="inClipM"><path d={GM_M} /></clipPath>
          </defs>
          <g className="in-rays">{RAYS.map((d, i) => <path key={i} d={d} className={i % 2 ? 'b' : 'a'} />)}</g>
          <g className="in-arcs">{ARCS.map((d, i) => <path key={i} d={d} />)}</g>
          <circle className="in-ring" r={R} pathLength="1" />
          <g transform={`translate(${-GM_W / 2} ${-GM_H / 2})`}>
            <g className="in-hatch">
              <rect className="g" width={GM_W} height={GM_H} fill="url(#inHatch)" clipPath="url(#inClipG)" />
              <rect className="m" width={GM_W} height={GM_H} fill="url(#inHatch)" clipPath="url(#inClipM)" />
            </g>
            <path className="in-line g" d={GM_G} pathLength="1" />
            <path className="in-line m" d={GM_M} pathLength="1" />
            <image className="in-logo" href="/logo-light.png" width={GM_W} height={GM_H} />
          </g>
        </svg>
      </div>
      <span className="in-num" ref={num}>/00</span>
    </div>
  );
}
