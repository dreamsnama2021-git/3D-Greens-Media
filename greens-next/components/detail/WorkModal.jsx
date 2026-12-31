'use client';
// Work pop-up: a grid of our work for one service or one kind of website (live-site cards). Opens over the page;
// the backdrop, × or Escape closes it.
//   kind 'photos' takes a mixed list: photos (open in the lightbox), our own reels (*.mp4), YouTube videos ('yt:ID'),
//   Instagram reels ('ig:ID') and 360° tours ('vr:URL'). Videos load only when tapped; tours show by themselves.
import { useEffect, useRef, useState } from 'react';
import { useDetail } from './DetailShell';
import SiteCard from '@/components/blocks/SiteCard';

// a photo that fails to load (a dropped request, or opened mid-deploy) is fetched again once, a moment later
const retryImg = e => { const i = e.currentTarget; if (i.dataset.retry) return; i.dataset.retry = 1; setTimeout(() => { i.src = i.src.split('?')[0] + '?r=' + Date.now(); }, 800); };
const typeOf = s => s.startsWith('yt:') ? 'yt' : s.startsWith('ig:') ? 'ig' : s.startsWith('vr:') ? 'vr' : /\.mp4$/i.test(s) ? 'mp4' : 'img';
// stop whatever else is playing in the pop-up when one item starts
const pauseOthers = el => el.closest('.wk-grid')?.querySelectorAll('video').forEach(v => v !== el && v.pause());

// a 360° tour: shows by itself while its tile is on screen (off screen it is dropped, phones can only run a few at once).
// A clear layer over it keeps the pop-up scrolling; it lifts when the mouse rests on the tile, or on a tap, so the tour can be turned.
function Tour({ src, label }) {
  const box = useRef(null), rest = useRef(0);
  const [near, setNear] = useState(false), [live, setLive] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { setNear(e.isIntersecting); if (!e.isIntersecting) setLive(false); }, { rootMargin: '120px 0px' });
    io.observe(box.current);
    return () => { io.disconnect(); clearTimeout(rest.current); };
  }, []);
  const wait = e => { if (e.pointerType !== 'mouse') return; clearTimeout(rest.current); rest.current = setTimeout(() => setLive(true), 350); };
  return (
    <div ref={box} className="vr-box" onPointerLeave={e => { clearTimeout(rest.current); if (e.pointerType === 'mouse') setLive(false); }}>
      <span className="vr-wait" aria-hidden="true">360°</span>
      {near && <iframe src={src.slice(3)} title={label} allow="fullscreen; gyroscope; accelerometer" allowFullScreen />}
      {!live && <div className="vr-hold" onPointerEnter={wait} onPointerMove={wait} onWheel={() => clearTimeout(rest.current)} onClick={() => setLive(true)} />}
    </div>
  );
}

// one item that plays: a cover with a play button; tapping swaps in the player
function Playable({ src, type, label }) {
  const [on, setOn] = useState(false), [noCover, setNoCover] = useState(false);
  const id = src.slice(3);
  if (on) {
    if (type === 'mp4') return <video src={src} poster={src.replace(/\.mp4$/i, '.jpg')} controls controlsList="nodownload" onContextMenu={e => e.preventDefault()} autoPlay playsInline preload="auto" aria-label={label} onPlay={e => pauseOthers(e.currentTarget)} />;
    const url = type === 'yt' ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`
      : `https://www.instagram.com/reel/${id}/embed/`;
    return <iframe src={url} title={label} allow="autoplay; fullscreen; picture-in-picture; encrypted-media; gyroscope; accelerometer" allowFullScreen loading="lazy" />;
  }
  const cover = type === 'mp4' ? src.replace(/\.mp4$/i, '.jpg') : type === 'yt' ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
    : type === 'ig' && !noCover ? `/reels/${id}.jpg` : null;   // the reel's own cover, saved in public/reels (Instagram's image links expire); none saved: the coloured placeholder
  return (
    <button type="button" className={`rl-btn rl-${type}`} aria-label={`Play ${label}`} onClick={() => setOn(true)}>
      {cover ? <img src={cover} alt="" loading="lazy" onError={type === 'ig' ? () => setNoCover(true) : retryImg} />
        : <span className="rl-ph" aria-hidden="true"><b>Reel</b><small>Instagram</small></span>}
      <span className="rl-play" aria-hidden="true">▶</span>
    </button>
  );
}

export default function WorkModal({ kind, cls = '', color, title, text, items, foot, cta, onClose }) {
  const { openLightbox } = useDetail();
  const [show, setShow] = useState(false);
  const closeRef = useRef(null);
  const close = () => { setShow(false); setTimeout(onClose, 400); };
  useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => setShow(true))); closeRef.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const key = e => { if (e.key === 'Escape' && !document.querySelector('.p-lightbox.show')) { e.stopImmediatePropagation(); close(); } };
    addEventListener('keydown', key, true);
    return () => removeEventListener('keydown', key, true);
  });
  const photos = kind === 'photos';
  const types = photos ? items.map(typeOf) : [];
  const images = photos ? items.filter((_, j) => types[j] === 'img') : [];
  // grid shape follows what is in it: tall reels, wide videos / tours, or photos
  const grid = !photos ? '' : types.every(t => t === 'mp4' || t === 'ig') ? ' pw-grid rl-grid'
    : types.every(t => t === 'yt' || t === 'vr') ? ' pw-grid vd-grid' : ' pw-grid';
  return (
    <div className={`wk-modal ${cls}${show ? ' show' : ''}`} style={color ? { '--c': color } : undefined} role="dialog" aria-modal="true" aria-label={title}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="wk-box" data-lenis-prevent="">
        <button ref={closeRef} className="wk-close" type="button" aria-label="Close" onClick={close}>&times;</button>
        <div className="wk-head"><span className="wk-dot" /><div><h3>{title} <b>{items.length}</b></h3><p>{text}</p></div></div>
        <div className={`wk-grid${grid}`}>
          {photos
            ? items.map((src, j) => types[j] === 'img'
              ? <button key={j} type="button" className="wk-item pw-item" style={{ '--k': Math.min(j, 12) }} aria-label={`Open image ${j + 1}`} onClick={() => openLightbox(images, images.indexOf(src))}>
                  <img src={src} alt={`${title} ${j + 1}`} loading="lazy" decoding="async" onError={retryImg} /><span className="pw-zoom" aria-hidden="true">&#10530;</span></button>
              : <div key={j} className={`wk-item pw-item rl-item is-${types[j]}`} style={{ '--k': Math.min(j, 12) }}>{types[j] === 'vr' ? <Tour src={src} label={`${title} ${j + 1}`} /> : <Playable src={src} type={types[j]} label={`${title} ${j + 1}`} />}</div>)
            : items.map((w, j) => <div key={j} className="wk-item" style={{ '--k': j }}><SiteCard w={w} /></div>)}
        </div>
        <div className="wk-foot"><span>{foot}</span><a className="p-btn primary" href="/contact" onClick={close}>{cta} &rarr;</a></div>
      </div>
    </div>
  );
}
