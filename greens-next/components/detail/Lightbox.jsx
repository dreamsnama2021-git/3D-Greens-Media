'use client';
// Full-size photo viewer: prev / next (buttons, arrow keys, swipe); a click on the backdrop or Escape closes it.
import { useEffect, useRef, useState } from 'react';
import { pad2 } from '@/lib/data';

export default function Lightbox({ list, at: start = 0, onClose }) {
  const [at, setAt] = useState(start), [dir, setDir] = useState(0), [show, setShow] = useState(false);
  const imgRef = useRef(null), x0 = useRef(null), swiped = useRef(false);
  const n = list.length, nav = n > 1;
  const step = d => { setDir(d); setAt(a => (a + d + n) % n); };
  const close = () => { setShow(false); setTimeout(onClose, 350); };
  useEffect(() => { requestAnimationFrame(() => setShow(true)); }, []);
  useEffect(() => {   // replay the slide-in each time the photo changes
    const im = imgRef.current; if (!im) return;
    im.classList.remove('swap-l', 'swap-r'); void im.offsetWidth;
    if (dir) im.classList.add(dir > 0 ? 'swap-r' : 'swap-l');
  }, [at, dir]);
  useEffect(() => {
    const key = e => {
      if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); }
      if (nav && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.stopImmediatePropagation(); step(e.key === 'ArrowRight' ? 1 : -1); }
    };
    addEventListener('keydown', key, true);
    return () => removeEventListener('keydown', key, true);
  });
  return (
    <div className={`p-lightbox${show ? ' show' : ''}${nav ? ' nav' : ''}`} aria-hidden={!show}
      onClick={e => { if (swiped.current) { swiped.current = false; return; } if (e.target !== imgRef.current) close(); }}
      onPointerDown={e => { x0.current = e.clientX; }}
      onPointerUp={e => { if (x0.current !== null && nav && Math.abs(e.clientX - x0.current) > 50) { swiped.current = true; step(e.clientX < x0.current ? 1 : -1); } x0.current = null; }}>
      <img ref={imgRef} src={list[at]} alt="" />
      <button className="lb-nav prev" type="button" aria-label="Previous photo" onClick={e => { e.stopPropagation(); step(-1); }}>&larr;</button>
      <button className="lb-nav next" type="button" aria-label="Next photo" onClick={e => { e.stopPropagation(); step(1); }}>&rarr;</button>
      <button className="lb-close" type="button" aria-label="Close">&times;</button>
      <span className="lb-count">{nav ? `${pad2(at + 1)} / ${pad2(n)}` : ''}</span>
    </div>
  );
}
