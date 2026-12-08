'use client';
// Work pop-up: a grid of our work for one service (photos that open in the lightbox) or one kind of website
// (live-site cards). Opens over the page; the backdrop, × or Escape closes it.
import { useEffect, useRef, useState } from 'react';
import { useDetail } from './DetailShell';
import SiteCard from '@/components/blocks/SiteCard';

// kind: 'photos' | 'sites'; cls: extra class on the modal; color: accent (--c)
// a photo that fails to load (a dropped request, or opened mid-deploy) is fetched again once, a moment later
const retryImg = e => { const i = e.currentTarget; if (i.dataset.retry) return; i.dataset.retry = 1; setTimeout(() => { i.src = i.src.split("?")[0] + "?r=" + Date.now(); }, 800); };

// one reel: its poster with a play button; tapping swaps in the video (with sound) and pauses any other reel playing
function Reel({ src, label }) {
  const [on, setOn] = useState(false);
  const poster = src.replace(/\.mp4$/, '.jpg');
  if (on) return <video src={src} poster={poster} controls autoPlay playsInline preload="auto" aria-label={label}
    onPlay={e => e.currentTarget.closest('.wk-grid').querySelectorAll('video').forEach(v => v !== e.currentTarget && v.pause())} />;
  return <button type="button" className="rl-btn" aria-label={`Play ${label}`} onClick={() => setOn(true)}>
    <img src={poster} alt="" loading="lazy" onError={retryImg} /><span className="rl-play" aria-hidden="true">&#9654;</span></button>;
}

export default function WorkModal({ kind, cls = '', color, title, text, items, foot, cta, onClose }) {
  const { openLightbox } = useDetail();
  const [show, setShow] = useState(false);
  const closeRef = useRef(null), lbOpen = useRef(false);
  const close = () => { setShow(false); setTimeout(onClose, 400); };
  useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => setShow(true))); closeRef.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const key = e => { if (e.key === 'Escape' && !document.querySelector('.p-lightbox.show')) { e.stopImmediatePropagation(); close(); } };
    addEventListener('keydown', key, true);
    return () => removeEventListener('keydown', key, true);
  });
  return (
    <div className={`wk-modal ${cls}${show ? ' show' : ''}`} style={color ? { '--c': color } : undefined} role="dialog" aria-modal="true" aria-label={title}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="wk-box" data-lenis-prevent="">
        <button ref={closeRef} className="wk-close" type="button" aria-label="Close" onClick={close}>&times;</button>
        <div className="wk-head"><span className="wk-dot" /><div><h3>{title} <b>{items.length}</b></h3><p>{text}</p></div></div>
        <div className={`wk-grid${kind === 'photos' ? ' pw-grid' : kind === 'reels' ? ' pw-grid rl-grid' : ''}`}>
          {kind === 'reels'
            ? items.map((src, j) => <div key={j} className="wk-item pw-item rl-item" style={{ '--k': j }}><Reel src={src} label={`${title} ${j + 1}`} /></div>)
            : kind === 'photos'
            ? items.map((src, j) => (
              <button key={j} type="button" className="wk-item pw-item" style={{ '--k': j }} aria-label={`Open image ${j + 1}`} onClick={() => openLightbox(items, j)}>
                <img src={src} alt={`${title} ${j + 1}`} loading="lazy" onError={retryImg} /><span className="pw-zoom" aria-hidden="true">&#10530;</span></button>))
            : items.map((w, j) => <div key={j} className="wk-item" style={{ '--k': j }}><SiteCard w={w} /></div>)}
        </div>
        <div className="wk-foot"><span>{foot}</span><a className="p-btn primary" href="/contact" onClick={close}>{cta} &rarr;</a></div>
      </div>
    </div>
  );
}
