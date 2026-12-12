'use client';
// The open page: a full-screen layer over the homepage scene that grows out of the card that was clicked and
// shrinks back into it on close. Holds the top bar, the page's motion (lib/fx/page.js), the photo lightbox and
// the work pop-up, and routes in-page links (/contact, /about …) through the app.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CARDS, DETAILS, slugIndex } from '@/lib/data';
import { bus } from '@/lib/bus';
import { startPageFx } from '@/lib/fx/page';
import Lightbox from './Lightbox';
import WorkModal from './WorkModal';

const Ctx = createContext(null);
export const useDetail = () => useContext(Ctx);

export default function DetailShell({ index, children }) {
  const ref = useRef(null);
  const [lb, setLb] = useState(null);      // { list, at }
  const [work, setWork] = useState(null);  // work pop-up contents
  const d = DETAILS[index], c = CARDS[index], isContact = d.slug === 'contact';

  const clip = r => {
    const el = ref.current;
    el.style.setProperty('--ct', r ? r.top + 'px' : '50%'); el.style.setProperty('--cl', r ? r.left + 'px' : '50%');
    el.style.setProperty('--cr', r ? (innerWidth - r.right) + 'px' : '50%'); el.style.setProperty('--cb', r ? (innerHeight - r.bottom) + 'px' : '50%');
  };

  // close back into this page's card on the homepage
  const close = useCallback(() => {
    const el = ref.current; if (!el || bus.detailOpen !== index) return;
    bus.detailOpen = -1; bus.detailFull = false; bus.depth = 0;
    el.scrollTop = 0;
    clip(bus.fromCard && bus.cardRect ? bus.cardRect(index) : null);   // back into its card only if it grew out of it
    el.classList.remove('open');
    el.querySelectorAll('video').forEach(v => v.pause());
    setTimeout(() => { document.documentElement.style.overflow = ''; bus.resumeScene(); bus.navigate('/'); }, 900);
  }, [index]);
  // open another page in place of this one
  const go = useCallback(k => { if (k === index && location.pathname.replace(/\/$/, '') === '/' + DETAILS[k].slug) return; bus.depth++; bus.navigate('/' + DETAILS[k].slug); }, [index]);
  const back = useCallback(() => { if (bus.depth > 0) { bus.depth--; history.back(); } else close(); }, [close]);

  // open: grow out of the card (or the middle of the screen); swapping from another page shows at once
  useEffect(() => {
    const el = ref.current;
    const swap = bus.detailOpen >= 0, from = bus.clipFrom; bus.clipFrom = null;
    // opened from a card: it shrinks back into that card on close. Opened any other way (header link, a shared link, another
    // page): the homepage underneath stays where it was, so closing returns there instead of jumping to this page's card
    bus.fromCard = !swap && !!from;
    bus.detailOpen = index;
    bus.pauseScene(); document.documentElement.style.overflow = 'hidden';
    let t;
    if (swap) { el.style.transition = 'none'; el.classList.add('open'); void el.offsetWidth; el.style.transition = ''; bus.detailFull = true; }
    else {
      bus.detailFull = false; clip(from);
      void el.offsetWidth; el.classList.add('open');
      t = setTimeout(() => { if (bus.detailOpen === index) bus.detailFull = true; }, 950);
    }
    el.querySelector('.p-back')?.focus({ preventScroll: true });
    const stop = startPageFx(el, index);
    return () => { clearTimeout(t); stop(); };
  }, [index]);

  // in-page links to other pages go through the app (the page swaps in place); Escape closes the page
  useEffect(() => {
    const el = ref.current;
    const onClick = e => {
      const a = e.target.closest('a[href^="/"]');
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
      const href = a.getAttribute('href'), k = slugIndex(href.slice(1));
      if (/^\/blog\/[\w-]+\/?$/.test(href)) { e.preventDefault(); setWork(null); setLb(null); bus.depth++; bus.navigate(href); return; }   // a blog article opens in place
      if (k < 0) return;
      e.preventDefault(); setWork(null); setLb(null); go(k);
    };
    const onKey = e => { if (e.key === 'Escape' && bus.detailOpen === index) close(); };
    el.addEventListener('click', onClick); addEventListener('keydown', onKey);
    return () => { el.removeEventListener('click', onClick); removeEventListener('keydown', onKey); };
  }, [index, go, close]);

  const api = { root: ref, index, go, close, openLightbox: (list, at = 0) => setLb({ list, at }), openWork: setWork };
  return (
    <Ctx.Provider value={api}>
      <section className="detail" id="detail" role="dialog" aria-modal="true" aria-labelledby="dTitle" data-lenis-prevent=""
        style={{ '--tint-a': c.a, '--tint-b': c.b, '--rim': c.rim, '--glow': c.glow }} ref={ref}>
        <div className="p-progress" />
        <header className="p-bar">
          <div className="p-left"><button className="p-back" type="button" onClick={back}>&larr; Back</button>
            <span className="p-crumb">Greens Media / {d.crumb} / <b>{c.title}</b></span></div>
          {!isContact && <a className="p-talk" href="/contact">Let’s talk</a>}
        </header>
        {/* the GM mark: a small, slowly turning 3D logo that sits in the corner of every inner page */}
        <div className="gm-wm" aria-hidden="true">
          <div className="gm-wm-r">
            {[0, 1, 2, 3, 4, 5, 6].map(i => <img key={i} src="/logo-light.png" alt="" style={{ '--z': i }} />)}
          </div>
        </div>
        {children}
        {lb && <Lightbox {...lb} onClose={() => setLb(null)} />}
        {work && <WorkModal {...work} onClose={() => setWork(null)} />}
      </section>
    </Ctx.Provider>
  );
}
