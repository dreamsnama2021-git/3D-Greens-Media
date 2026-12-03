'use client';
// Previous / Next picker: the card goes straight to that page, ▾ opens a list of every page.
// Used at the bottom of every page and on the homepage's last section.
import { useEffect, useRef, useState } from 'react';
import { CARDS, N, cxs, LIME } from '@/lib/data';

const order = (start, step, len) => Array.from({ length: len }, (_, k) => (start + step * k + N * N) % N);

function Menu({ list, label, onGo, onHome }) {
  return (
    <div className="p-pnmenu" role="listbox" aria-label={label} data-lenis-prevent="">
      {list.map((k, j) => (
        <button key={k} type="button" role="option" aria-selected={!j} className={j ? undefined : 'sug'} style={cxs(k)} onClick={() => onGo(k)}>
          <i /><span><b>{CARDS[k].title}</b><small>{CARDS[k].label}</small></span>{j ? null : <em>Suggested</em>}
        </button>))}
      {onHome && (
        <button type="button" role="option" aria-selected={false} style={LIME} onClick={onHome}>
          <i /><span><b>Home page</b><small>Back to the start</small></span>
        </button>)}
    </div>
  );
}

function Side({ dir, k, list, open, setOpen, onGo, onHome }) {
  const prev = dir === 'prev';
  return (
    <div className={`p-pnc ${dir}${open ? ' open' : ''}`}>
      <button className="p-pnbtn" type="button" style={cxs(k)} aria-label={`${prev ? 'Previous' : 'Next'} page: ${CARDS[k].title}`} onClick={() => onGo(k)}>
        {prev && <span className="arr">&larr;</span>}
        <span className="t"><small>{prev ? 'Previous' : 'Next'}</small><strong>{CARDS[k].title}</strong></span>
        <span className="chev" aria-hidden="true" />
        {!prev && <span className="arr">&rarr;</span>}
      </button>
      <button className="p-pnopt" type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`Choose a ${prev ? 'previous' : 'next'} page`}
        title="Choose a page" style={cxs(k)} onClick={() => setOpen(open ? null : dir)}>&#9662;</button>
      <Menu list={list} label={prev ? 'Go back to a page' : 'Go on to a page'} onGo={onGo} onHome={onHome} />
    </div>
  );
}

// index: the open page (or null on the homepage). onGo(k) opens page k; onHome closes back to the homepage.
export default function PageNav({ index = null, onGo, onHome, className = 'p-pn rv' }) {
  const [open, setOpen] = useState(null);
  const ref = useRef(null);
  useEffect(() => {   // a click anywhere else or Escape closes the list
    const away = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(null); };
    const key = e => { if (e.key === 'Escape' && open) { e.stopImmediatePropagation(); setOpen(null); } };
    document.addEventListener('click', away); addEventListener('keydown', key, true);
    return () => { document.removeEventListener('click', away); removeEventListener('keydown', key, true); };
  }, [open]);
  const go = k => { setOpen(null); onGo(k); };
  const home = index === null;
  const prev = home ? N - 1 : (index - 1 + N) % N, next = home ? 0 : (index + 1) % N, len = home ? N : N - 1;
  return (
    <nav ref={ref} className={className} aria-label="More pages">
      {index === 0
        ? <div className="p-pnc prev home"><button className="p-pnbtn" type="button" style={LIME} onClick={onHome}>
            <span className="arr">&larr;</span><span className="t"><small>Previous</small><strong>Home page</strong></span></button></div>
        : <Side dir="prev" k={prev} list={order(prev, -1, len)} open={open === 'prev'} setOpen={setOpen} onGo={go} onHome={home ? null : onHome} />}
      <Side dir="next" k={next} list={order(next, 1, len)} open={open === 'next'} setOpen={setOpen} onGo={go} />
    </nav>
  );
}
