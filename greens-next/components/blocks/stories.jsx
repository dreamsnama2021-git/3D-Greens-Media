'use client';
// Clients page: the 3D logo cube wall and the testimonial sections (video stories + written reviews).
import { useEffect, useRef, useState } from 'react';
import { LOGOS, LOGO_WHITE, STORY_SETS, logoSrc, pad2 } from '@/lib/data';
import { useDetail } from '@/components/detail/DetailShell';
import { Sec } from './common';

const rnd = k => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // stable pseudo-random per cube

// Every client logo on a white 3D cube. When the wall comes into view the cubes tumble in scattered and spinning,
// then settle into one block; the best-known brands take the boxes nearest you. The block turns toward the pointer.
const PHONE_N = 20;   // logos shown on phones before "See more"
export function CubeWall({ alt }) {
  const wallRef = useRef(null), { root } = useDetail();
  // phones show the first PHONE_N logos; "See more" opens the whole wall (and "See less" folds it back)
  const allRef = useRef(false), rebuildRef = useRef(null), [all, setAll] = useState(false);
  useEffect(() => {
    const wall = wallRef.current, sec = wall.closest('section');
    let built = 0, shown = false;
    const face = (cls, l) => `<div class="cb-f ${cls}${l && LOGO_WHITE.has(l[1]) ? ' dk' : ''}">${l ? `<img src="${logoSrc(l[1])}" alt="${l[0]}" loading="lazy" draggable="false">` : ''}</div>`;
    const build = () => {
      const W = wall.clientWidth || innerWidth - 40, n = innerWidth < 520 && !allRef.current ? Math.min(PHONE_N, LOGOS.length) : LOGOS.length;
      const cols = W < 520 ? 4 : W < 900 ? 8 : 11, rows = Math.ceil(n / cols);   // phones: 4 bigger boxes a row so every logo reads
      const G = 1.14;   // spacing per box (box + gap)
      const s = Math.min(150, Math.max(46, W / (cols * G + (W < 520 ? 1.3 : 2.4))));   // every column fits inside the wall, nothing cut at the sides
      // a straight, even grid seen face on: same depth for every box, rows and columns in line, the last row centred
      const midC = (cols - 1) / 2, midR = (rows - 1) / 2;
      const lastN = n - (rows - 1) * cols, lastShift = (cols - lastN) / 2 * s * G;
      wall.style.setProperty('--s', s + 'px'); wall.style.height = (rows * G + 1.9) * s + 'px';
      const slots = [], focR = Math.min(midR, 1.5);   // the famous brands (top of LOGOS) gather near the top middle, seen first
      for (let k = 0; k < n; k++) {
        const c = k % cols, r = Math.floor(k / cols), nx = (c - midC) / (midC + .5), ny = (r - midR) / (midR + .5);
        const fy = (r - focR) / (midR + .5);
        slots.push({ k, x: (c - midC) * s * G + (r === rows - 1 ? lastShift : 0), y: (r - midR) * s * G, d: nx * nx + ny * ny * .8, p: nx * nx + fy * fy * 1.6 });
      }
      slots.sort((a, b) => a.p - b.p);   // nearest the top-middle first: the top of LOGOS takes those boxes, and the first 12 step out
      const FRONT = 12;                  // the famous brands (larger logos)
      let out = '';
      slots.forEach(({ k, x, y }, i) => {
        const z = 0;
        out += `<div class="cb${i < FRONT ? ' top' : ''}" data-x="${x}" data-y="${y}" data-z="${z}" data-k="${k}"><div class="cb-in">
          ${face('fr', LOGOS[i])}${face('rt')}${face('lf')}${face('tp')}${face('bt')}</div></div>`;
      });
      wall.innerHTML = `<div class="cb-scene">${out}</div><span class="cb-haze" aria-hidden="true"></span>`;
      built = W;
    };
    const place = assemble => {
      const H = wall.clientHeight, W = wall.clientWidth;
      wall.querySelectorAll('.cb').forEach(cb => {
        const k = +cb.dataset.k, x = +cb.dataset.x, y = +cb.dataset.y, z = +cb.dataset.z;
        if (!assemble) {   // scattered: floating above and around, different sizes, spun
          cb.style.transition = 'none'; cb.style.setProperty('--o', 0); cb.style.setProperty('--od', '0ms');
          cb.style.transform = `translate3d(${x * .5 + (rnd(k + 1) - .5) * W * .9}px, ${(rnd(k + 2) - .75) * H * 1.3}px, ${z - 200 - rnd(k + 3) * 700}px)
            rotateX(${(rnd(k + 4) - .5) * 720}deg) rotateY(${(rnd(k + 5) - .5) * 720}deg) rotateZ(${(rnd(k + 6) - .5) * 240}deg) scale(${.45 + rnd(k + 7) * .9})`;
        } else {
          const delay = Math.round(rnd(k + 8) * 900 + k * 18);
          cb.style.transition = `transform 1.6s cubic-bezier(.22,1.12,.36,1) ${delay}ms`; cb.style.setProperty('--od', delay + 'ms');
          cb.style.setProperty('--o', 1);
          cb.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)`;
        }
      });
    };
    rebuildRef.current = () => { build(); place(false); void wall.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => place(true))); };
    const play = () => { place(false); void wall.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => place(true))); };
    build(); place(false);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !shown) { shown = true; play(); } }), { root: root.current, threshold: .15 });
    io.observe(wall);
    const r = wall.getBoundingClientRect();
    if (r.top < innerHeight * .85 && r.bottom > 0) { shown = true; requestAnimationFrame(play); }
    const onResize = () => { if (Math.abs(wall.clientWidth - built) < 60) return; build(); place(true); };
    const onMove = e => {
      const sc = wall.querySelector('.cb-scene'); if (!sc) return;
      sc.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3)); sc.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
    };
    addEventListener('resize', onResize); sec.addEventListener('pointermove', onMove);
    return () => { io.disconnect(); removeEventListener('resize', onResize); sec.removeEventListener('pointermove', onMove); };
  }, []);
  const toggle = () => {
    allRef.current = !allRef.current; setAll(allRef.current); rebuildRef.current?.();
    if (!allRef.current) wallRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });   // folding back: return to the top of the wall
  };
  return <Sec alt={alt} cls="p-wallsec cubes" bokeh={false}><div className="cb-wall" aria-label="Our clients" ref={wallRef} />
    {LOGOS.length > PHONE_N ? <div className="cb-more"><button type="button" className="p-btn primary" onClick={toggle} aria-expanded={all}>
      {all ? <>See less &uarr;</> : <>See more ({LOGOS.length - PHONE_N}) &darr;</>}</button></div> : null}</Sec>;
}

const Spark = ({ d }) => <svg viewBox="0 0 120 40" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const initials = s => (s.t1[0] + (s.t2 ? s.t2[0] : '')).toUpperCase();

// Testimonials. Video stories: a spotlight row (centre card big, neighbours smaller). Written reviews: a row of glass
// cards. Selecting a card (arrows / pager / hover) swaps the full-bleed backdrop; clicking plays the video or opens the review.
export function Stories({ args: [key] }) {
  const set = STORY_SETS[key], items = set.items, written = key === 'written';
  const ref = useRef(null), [open, setOpen] = useState(null);
  const selRef = useRef(null);
  useEffect(() => {
    const st = ref.current;
    const cards = [...st.querySelectorAll('.st-card')], bgs = [...st.querySelectorAll('.st-bg')], track = st.querySelector('.st-track');
    const spCards = [...st.querySelectorAll('.sp-card')], pages = [...st.querySelectorAll('[data-go-story]')];
    const cur = st.querySelector('.st-cur'), round = st.querySelector('.st-round');
    let sel = 0;
    const select = (k, slide = true) => {
      sel = (k + items.length) % items.length;
      cards.forEach((c, i) => { c.classList.toggle('on', i === sel); c.style.setProperty('--ry', (i - sel) * -4 + 'deg'); });
      bgs.forEach((b, i) => b.classList.toggle('on', i === sel));
      pages.forEach(p => p.classList.toggle('on', +p.dataset.goStory === sel));
      spCards.forEach((c, i) => {   // spotlight: centre card big, neighbours smaller to the sides (shortest way round)
        let d = i - sel; const n = items.length;
        if (d > n / 2) d -= n; if (d < -n / 2) d += n;
        const a = Math.abs(d), w = c.offsetWidth || 280, gap = w * .08;
        const x = Math.sign(d) * (a ? w * .925 + gap + (a - 1) * (w * .775 + gap) : 0);
        c.style.transform = `translateX(calc(${x}px * var(--fan, 1))) rotateY(${-Math.sign(d) * Math.min(a, 2) * 9}deg) scale(${[1, .85, .7][Math.min(a, 2)]})`;
        c.style.opacity = a > 2 ? 0 : a === 2 ? .45 : 1; c.style.zIndex = 10 - a;
        c.classList.toggle('on', !d); c.style.pointerEvents = a > 2 ? 'none' : '';
      });
      cur.textContent = pad2(sel + 1);
      if (written) round.textContent = initials(items[sel]);
      else round.style.backgroundImage = `url('${items[sel].poster}')`;
      if (slide && cards.length > 1) {   // keep the selected card in view (slide the row, never past the last card)
        const step = cards[1].offsetLeft - cards[0].offsetLeft, view = st.querySelector('.st-view').clientWidth;
        const max = Math.max(0, track.scrollWidth - view + 24);
        // wide rows keep one card before the selected one; narrow (phone) rows centre the selected card itself
        const narrow = view < step * 1.8, want = narrow ? sel * step - (view - cards[0].offsetWidth) / 2 : Math.max(0, sel - 1) * step;
        track.style.transform = `translateX(${-Math.min(max, Math.max(0, want))}px)`;
      }
    };
    selRef.current = { select: k => select(k), get sel() { return sel; } };
    if (!written) st.classList.add('alt');   // video stories use the Spotlight layout only
    requestAnimationFrame(() => select(0));
  }, []);
  const sel = () => selRef.current?.sel ?? 0, select = k => selRef.current?.select(k);
  const play = k => {
    setOpen(k);
    ref.current.closest('.detail')?.querySelector('.p-hero > video')?.pause();
  };
  useEffect(() => {
    if (open === null) return;
    const key = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); setOpen(null); } };
    addEventListener('keydown', key, true);
    return () => removeEventListener('keydown', key, true);
  }, [open]);
  const s = open !== null ? items[open] : null;
  const step = d => select(sel() + d);

  return (
    <section className={`st${written ? ' st-written' : ''}`} data-stories={key} ref={ref}>
      <div className="st-bgs">{items.map((it, k) => <div key={k} className={`st-bg${k ? '' : ' on'}`} style={{ backgroundImage: `url('${it.poster}')` }} />)}</div>
      <div className="wrap">
        <div className="st-head rv"><h2 dangerouslySetInnerHTML={{ __html: set.title.replace(' ', '<br>') }} /><div className="st-headr"><p>{set.tagline}</p></div></div>
        {!written && (
          <div className="sp"><span className="sp-pill">{set.title}</span>
            <h2 className="sp-h"><span>Real Stories,</span> Real Outcomes</h2>
            <div className="sp-stage">{items.map((it, k) => (
              <article key={k} className="sp-card" data-sp={k} tabIndex={0} role="button" aria-label={`Play ${it.t1} ${it.t2} testimonial`} style={{ '--g1': it.g1, '--g2': it.g2 }}
                onClick={() => (k === sel() ? play(k) : select(k))}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(k); play(k); } }}>
                <span className="sp-edge e2" /><span className="sp-edge" /><div className="sp-face">
                  <div className="sp-img" style={{ backgroundImage: `url('${it.poster}')` }} /><span className="sp-play" aria-hidden="true">&#9654;</span>
                  <div className="sp-chip"><span className="sp-ico" aria-hidden="true">&#9654;</span><div><strong>{it.t1} {it.t2}</strong><small>{it.sub} · watch the full story</small></div></div></div>
              </article>))}</div>
            <div className="sp-nav"><button className="sp-arrow" type="button" aria-label="Previous" onClick={() => step(-1)}>&larr;</button>
              <div className="sp-dots">{items.map((_, k) => <button key={k} type="button" data-go-story={k} aria-label={`Story ${k + 1}`} onClick={() => select(k)} />)}</div>
              <button className="sp-arrow" type="button" aria-label="Next" onClick={() => step(1)}>&rarr;</button></div>
          </div>)}
        <div className="st-viewwrap">
          <button className="st-arrow st-side prev" type="button" aria-label="Previous" onClick={() => step(-1)}>&larr;</button>
          <div className="st-view"><div className="st-track">{items.map((it, k) => (
            <article key={k} className={`st-card${k ? '' : ' on'}`} data-story={k} tabIndex={0} role="button" aria-label={`${written ? 'Read' : 'Play'} ${it.t1} ${it.t2} testimonial`}
              style={{ '--g1': it.g1, '--g2': it.g2 }}
              onMouseEnter={() => selRef.current && selRef.current.select(k)}
              onClick={() => { select(k); play(k); }}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(k); } }}>
              <div className="st-top"><div className="st-img" style={{ backgroundImage: `url('${it.poster}')` }} />
                <span className="st-avatar" style={written ? undefined : { backgroundImage: `url('${it.poster}')` }}>{written ? initials(it) : ''}</span>
                <h3>{it.t1}{it.t2 ? <><br />{it.t2}</> : null}</h3><span className="st-sub">{it.sub}</span></div>
              <div className="st-glass">{written
                ? <><p className="st-excerpt">&ldquo;{it.quote}&rdquo;</p><span className="st-play">&#10077;&nbsp; Read full review</span></>
                : <span className="st-play">&#9654;&nbsp; Watch story</span>}</div>
            </article>))}</div></div>
          <button className="st-arrow st-side next" type="button" aria-label="Next" onClick={() => step(1)}>&rarr;</button>
        </div>
        <div className="st-bar rv">
          <div className="st-stat"><span className="st-spark"><Spark d="M2 34 C 18 30 22 12 38 14 S 58 30 72 20 S 96 4 118 8" /></span><strong>170<small>+</small></strong><span>Happy clients</span></div>
          <div className="st-stat"><span className="st-spark"><Spark d="M2 30 L 22 24 L 34 28 L 52 14 L 70 18 L 90 6 L 118 10" /></span><strong>{items.length}</strong><span>{set.counter}</span></div>
          {written ? <span className="st-round st-initials">{initials(items[0])}</span> : <span className="st-round" style={{ backgroundImage: `url('${items[0].poster}')` }} />}
          <div className="st-pager">{written ? <a className="p-btn primary st-next-cta" href="/contact">You could be next &rarr;</a> : null}
            <span className="st-cur">01</span><i />{items.map((_, k) => <button key={k} type="button" data-go-story={k} className={k ? undefined : 'on'} onClick={() => select(k)}>{pad2(k + 1)}</button>)}
            <small>{set.title}</small></div>
        </div>
      </div>
      <div className={`st-modal${s ? ' show' : ''}`} aria-hidden={!s} onClick={e => { if (e.target === e.currentTarget) setOpen(null); }}>
        <button className="st-close" type="button" aria-label="Close" onClick={() => setOpen(null)}>&times;</button>
        <div className="st-modal-box">{s ? (s.video
          ? <video src={s.video} poster={s.poster} controls controlsList="nodownload" onContextMenu={e => e.preventDefault()} autoPlay playsInline />
          : <blockquote>&ldquo;{s.quote}&rdquo;<footer>{s.t1} {s.t2} · {s.sub}</footer></blockquote>) : null}</div>
      </div>
    </section>
  );
}
