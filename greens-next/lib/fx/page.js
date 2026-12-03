// Page-wide motion for an open page (the #detail scroll container): smooth scroll, progress bar, hero parallax,
// reveal-on-scroll with count-up numbers, card tilt, process line, section flow, and the homepage-style
// scroll / pointer motion on Clients, Blog, Gallery, Website and About. Returns a cleanup function.
import Lenis from 'lenis';
import { CLIP_STARTS, CLIP_LEN, DETAILS } from '@/lib/data';

const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = t => 1 - Math.pow(1 - t, 3);

export function startPageFx(detailEl, i) {
  const off = [];   // cleanups
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let alive = true;
  off.push(() => { alive = false; });

  // ---- the banner's background reel loops its own slice of the showreel
  const from = CLIP_STARTS[i % CLIP_STARTS.length];
  const dVid = detailEl.querySelector('.p-hero > video');
  if (dVid) {
    on(dVid, 'loadedmetadata', () => { dVid.currentTime = from; }, { once: true });
    on(dVid, 'timeupdate', () => { if (dVid.currentTime > from + CLIP_LEN) dVid.currentTime = from; });
    dVid.play().catch(() => {});
  }

  // ---- page modes (CSS hooks on the container)
  if (detailEl.querySelector('[data-o2]')) detailEl.classList.add('ab-o2');
  if (detailEl.querySelector('[data-smhero]')) detailEl.classList.add('sm-flow');
  if (detailEl.querySelector('[data-wxhero]')) detailEl.classList.add('wx-flow');
  const flow = detailEl.classList.contains('sm-flow') || detailEl.classList.contains('wx-flow');

  // ---- smooth scroll (Lenis on the page container); the Social Media / Website pages glide a little softer
  let dLenis = null;
  if (!reduce) {
    dLenis = new Lenis({ wrapper: detailEl, content: detailEl, lerp: flow ? .065 : .085, wheelMultiplier: flow ? .85 : .9, smoothWheel: true });
    let n = 0;
    const loop = t => { if (!alive) return; if (++n % 30 === 0) dLenis.resize(); dLenis.raf(t); requestAnimationFrame(loop); };   // resize: the page grows as images load
    requestAnimationFrame(loop);
    off.push(() => dLenis.destroy());
  }

  // ---- reveal on scroll + count-up numbers (the Website page replays them every time, down or up)
  const countUp = el => {
    const m = el.dataset.v.match(/^([^\d]*)([\d.]+)(.*)$/);
    if (!m) return;
    const end = parseFloat(m[2]), dec = (m[2].split('.')[1] || '').length, t0 = performance.now();
    const tick = t => { const k = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - k, 3);
      el.innerHTML = m[1] + (end * e).toFixed(dec) + (m[3] ? `<b>${m[3]}</b>` : ''); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const replay = !!detailEl.querySelector('[data-wxhero]');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || (replay && e.intersectionRatio < .18)) { if (replay && e.intersectionRatio === 0) e.target.classList.remove('in'); return; }
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-v]').forEach(countUp);
    if (!replay) io.unobserve(e.target);
  }), { root: detailEl, threshold: replay ? [0, .18] : .18 });
  detailEl.querySelectorAll('.rv').forEach(el => io.observe(el));
  off.push(() => io.disconnect());
  if (replay) {   // the banner's heading words rise again whenever it comes back on screen
    const hio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('go', e.isIntersecting)), { root: detailEl, threshold: .3 });
    detailEl.querySelectorAll('[data-wxhero]').forEach(h => hio.observe(h));
    off.push(() => hio.disconnect());
  }

  // ---- process staircase (Website): blocks rise, objects drop on, arrows draw
  const wpIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); if (!replay) wpIO.unobserve(e.target); }
    else if (replay && e.intersectionRatio === 0) e.target.classList.remove('in');
  }), { root: detailEl, threshold: [0, .25] });
  detailEl.querySelectorAll('[data-wp]').forEach(s => wpIO.observe(s));
  off.push(() => wpIO.disconnect());

  // ---- subtle tilt on cards
  detailEl.querySelectorAll('[data-tilt]').forEach(el => {
    on(el, 'pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 7 + 'deg');
      el.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 6 + 'deg');
    });
    on(el, 'pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });

  // ---- the floating dots lean with the pointer
  on(detailEl, 'pointermove', e => {
    detailEl.style.setProperty('--bmx', (e.clientX / innerWidth * 2 - 1).toFixed(3));
    detailEl.style.setProperty('--bmy', (e.clientY / innerHeight * 2 - 1).toFixed(3));
  }, { passive: true });

  // ---- About: sections reveal as they come up; each scene is sticky and covers the one before it
  const o2IO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o2IO.unobserve(e.target); } }), { root: detailEl, threshold: .2 });
  detailEl.querySelectorAll('.o2-sec').forEach(s => o2IO.observe(s));
  off.push(() => o2IO.disconnect());
  const o2secs = [...detailEl.querySelectorAll('.o2-sec')];
  if (o2secs.length) {
    // a section taller than the screen sticks by its bottom edge so all of it scrolls past before the next one arrives
    o2secs.forEach((s, k) => { s.style.zIndex = k + 1; });
    const stick = () => o2secs.forEach(s => { s.style.top = Math.min(0, innerHeight - s.offsetHeight) + 'px'; });
    stick(); const ro = new ResizeObserver(stick); o2secs.forEach(s => ro.observe(s)); on(window, 'resize', stick);
    off.push(() => ro.disconnect());
    // every reveal plays each time its element comes on screen (rises from below going down, drops from above going up)
    const revIO = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target;
      if (e.isIntersecting) { el.classList.add('vis'); return; }
      el.classList.remove('vis');
      el.dataset.dir = e.boundingClientRect.top < (e.rootBounds ? e.rootBounds.top : 0) ? 'up' : 'down';
    }), { root: detailEl, threshold: .12 });
    detailEl.querySelectorAll('.o2 .o2r').forEach(el => revIO.observe(el));
    off.push(() => revIO.disconnect());
  }

  // ---- homepage-style motion (scroll spring, parallax, tilt-in, pointer lean) on these pages
  const fx = ['our-clients', 'blog', 'gallery', 'website-development', 'about'].includes(DETAILS[i].slug) && !reduce
    ? { s: detailEl.scrollTop, mx: 0, my: 0, smx: 0, smy: 0 } : null;
  if (fx) {
    detailEl.querySelectorAll('.st-head h2').forEach(h => {   // split headings into letters for the build-in
      if (h.classList.contains('p-split')) return;
      let n = 0;
      h.innerHTML = h.innerHTML.split(/(<br>)/).map(part => part === '<br>' ? part
        : [...part].map(ch => ch === ' ' ? ' ' : `<span class="ch" style="--i:${n++}">${ch}</span>`).join('')).join('');
      h.classList.add('p-split'); h.style.setProperty('--k', (.6 / Math.max(1, n - 1)).toFixed(4)); h.setAttribute('aria-label', h.textContent);
    });
    on(detailEl, 'pointermove', e => { fx.mx = e.clientX / innerWidth - .5; fx.my = e.clientY / innerHeight - .5; });
    // crystal tiles + story cards lean toward the cursor, sheen follows
    const SEL = '.p-crys, .st-card, .sp-card, .bn-card, .bl-row, .p-shot, .pf-card, [data-cx], .o2-acard, .ac-tile';
    const lean = (el, e, k) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.setProperty('--hy', x * k + 'deg'); el.style.setProperty('--hx', -y * k + 'deg'); el.style.setProperty('--sh', x * 60 + '%');
    };
    on(detailEl, 'pointerover', e => { const el = e.target.closest(SEL); if (el) el.classList.add('lean'); });
    on(detailEl, 'pointermove', e => {
      const el = e.target.closest(SEL);
      if (el) lean(el, e, el.classList.contains('p-crys') ? 22 : el.matches('.bn-card, .bl-row, .p-shot, .pf-card, [data-cx]') ? 7 : 10);
    });
    on(detailEl, 'pointerout', e => {
      const el = e.target.closest(SEL);
      if (el && !el.contains(e.relatedTarget)) { el.classList.remove('lean'); ['--hx', '--hy', '--sh'].forEach(p => el.style.removeProperty(p)); }
    });
  }

  // ---- section flow (Social Media, Website): each section glides in as it rises; the banner eases back as you scroll past
  if (flow) {
    const hero = detailEl.querySelector('.sm-hero, .wx-hero');
    const secs = [...detailEl.querySelectorAll(':scope > section')].filter(x => x !== hero);
    const last = new Map(), put = (el, k, v) => { const r = v.toFixed(3); if (last.get(el) !== r) { last.set(el, r); el.style.setProperty(k, r); } };
    const step = () => {
      if (!alive) return;
      const vh = innerHeight;
      if (hero) put(hero, '--hp', Math.min(1, Math.max(0, detailEl.scrollTop / Math.max(1, hero.offsetHeight))));
      const remain = Math.max(0, detailEl.scrollHeight - detailEl.clientHeight - detailEl.scrollTop);   // the last sections finish entering by the page end
      for (const x of secs) {
        const r = x.getBoundingClientRect(), seen = vh - r.top;
        put(x, '--ep', Math.min(1, Math.max(0, seen / Math.max(1, Math.min(vh * .65, seen + remain)))));
        put(x, '--xp', Math.min(1, Math.max(0, (vh * .45 - r.bottom) / (vh * .45))));
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---- per-frame: progress bar, solid top bar, hero parallax, process line, then the homepage-style motion
  const bar = detailEl.querySelector('.p-progress'), top = detailEl.querySelector('.p-bar');
  const heroCopy = detailEl.querySelector('.p-hero .wrap'), proc = detailEl.querySelector('[data-process]');
  const steps = proc ? [...proc.querySelectorAll('.p-step')] : [];
  const frame = () => {
    if (!alive) return;
    const st = detailEl.scrollTop, vh = innerHeight;
    if (bar) bar.style.width = (st / Math.max(1, detailEl.scrollHeight - vh) * 100) + '%';
    if (top) top.classList.toggle('solid', st > 40);
    const h = Math.min(1, st / vh);
    if (dVid) dVid.style.transform = `scale(${1.02 + h * .12}) translateY(${h * 60}px)`;
    if (heroCopy) { heroCopy.style.transform = `translateY(${-h * 80}px)`; heroCopy.style.opacity = 1 - h * 1.1; }
    if (proc) {
      const r = proc.getBoundingClientRect(), p = Math.min(1, Math.max(0, (vh * .8 - r.top) / (r.height + vh * .3)));
      proc.style.setProperty('--p', p * 100 + '%');
      steps.forEach((s, k) => s.classList.toggle('on', p >= k / (steps.length - 1) - .02));
    }
    if (fx) motion(detailEl, fx, st, vh);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  return () => off.forEach(f => f());
}

// Homepage-style motion. A spring-smoothed scroll value drives everything, so motion trails the wheel softly;
// the gap between real and smoothed scroll is the "speed" that leans things.
function motion(detailEl, fx, st, vh) {
  fx.s += (st - fx.s) * .1;
  const lag = st - fx.s, vel = Math.max(-40, Math.min(40, lag * .35));
  fx.smx += (fx.mx - fx.smx) * .07; fx.smy += (fx.my - fx.smy) * .07;
  const at = el => { const r = el.getBoundingClientRect(), t = r.top + lag; return { top: t, h: r.height, p: (vh - t) / (vh + r.height) }; };
  const wipe = (sec, t) => {   // slanted top edge that flattens by the time the section is 40% up the screen
    const e = ease(clamp01((vh - t) / (vh * .6)));
    sec.style.clipPath = e < 1 ? `polygon(0 ${(1 - e) * Math.min(280, vh * .38)}px, 100% 0, 100% 100%, 0 100%)` : '';
  };

  // About: stacked scenes — as the next scene slides over the current one, the current one recedes (tips back, darkens)
  if (detailEl.classList.contains('ab-o2')) {
    const secs = [...detailEl.querySelectorAll('.o2-sec')];
    secs.forEach((s, k) => {
      const w = s.querySelector(':scope > .wrap, :scope > .o2-scene'), dim = s.querySelector(':scope > .o2-dim'), nx = secs[k + 1];
      if (!w) return;
      const t0 = s.getBoundingClientRect().top, nt = nx ? nx.getBoundingClientRect().top : Infinity;
      const isIn = s.classList.contains('in');   // hysteresis: nothing flickers mid-scroll, the entrance replays on the way back
      const shown = isIn ? (t0 < vh && nt > 46) : (t0 < vh * .8 && nt > vh * .2);
      if (shown !== isIn) {
        s.classList.toggle('in', shown);
        if (!shown) s.querySelectorAll('.o2r').forEach(el => { el.dataset.dir = t0 < vh * .5 ? 'up' : 'down'; });
      }
      if (innerWidth < 761) { if (w.style.transform) { w.style.transform = ''; if (dim) dim.style.opacity = 0; } return; }   // no stack on phones
      const cover = nx ? s.getBoundingClientRect().bottom - (nx.getBoundingClientRect().top + lag) - 44 : 0;
      const u = clamp01(cover / Math.min(vh, s.offsetHeight)), t = u * u * (3 - 2 * u);
      if (t < .002) { if (w.style.transform) { w.style.transform = ''; if (dim) dim.style.opacity = 0; } return; }
      w.style.transform = `perspective(1400px) translate3d(0, ${-t * 50}px, ${-t * 180}px) rotateX(${t * 7}deg)`;
      if (dim) dim.style.opacity = (t * .7).toFixed(3);
    });
    const scene = detailEl.querySelector('[data-scene]');   // banner layers drift with the pointer
    if (scene) { scene.style.setProperty('--px', (fx.smx * 2).toFixed(3)); scene.style.setProperty('--py', (fx.smy * 2).toFixed(3)); }
    detailEl.querySelectorAll('.o2-photo').forEach(el => {
      const r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      el.style.setProperty('--py', (((r.top + r.height / 2) / vh) - .5) * -70 + lag * -.15 + 'px');
    });
  }

  // Website showcase: the mockups start tucked behind the laptop and fan out as the section comes up
  const wsStage = detailEl.querySelector('.ws-stage');
  if (wsStage && innerWidth > 900) {
    const w = at(wsStage);
    if (!(w.top > vh + 50 || w.top + w.h < -50)) {
      const e = ease(clamp01((vh * .95 - w.top) / (vh * .6))), W = wsStage.clientWidth;
      wsStage.querySelectorAll('.ws-card').forEach(c => {
        const dir = c.classList.contains('static') ? 1 : -1, outer = c.classList.contains('l2') || c.classList.contains('r2');
        const t = ease(clamp01((e - (outer ? .15 : 0)) / .85));
        c.style.translate = t < 1 ? `${dir * (1 - t) * W * (outer ? .36 : .2)}px ${(1 - t) * 40}px ${(1 - t) * -260}px` : '';
        c.style.opacity = t < 1 ? Math.min(1, t * 1.4) : '';
      });
      const lap = wsStage.querySelector('.ws-laptop');
      lap.style.translate = e < 1 ? `0 ${(1 - e) * 90}px` : ''; lap.style.scale = e < 1 ? .85 + e * .15 : '';
      wsStage.style.transform = `rotateX(${-fx.smy * 4 + vel * .08}deg) rotateY(${fx.smx * 6}deg)`;
    }
  }

  // Gallery: photos rise out of depth (outer columns swing in from their side), columns drift at different speeds
  const gal = detailEl.querySelector('.p-gallery');
  if (gal) {
    const g = at(gal), shots = [...gal.querySelectorAll('.p-shot')];
    if (fx.gal !== gal || fx.galW !== innerWidth) {
      fx.gal = gal; fx.galW = innerWidth; const gr = gal.getBoundingClientRect(), mx = (gr.left + gr.right) / 2;
      fx.galGeo = shots.map(sh => { const r = sh.getBoundingClientRect(); return [r.top - gr.top - (parseFloat(sh.style.translate.split(' ')[1]) || 0),
        Math.sign(Math.round((r.left + r.width / 2 - mx) / (r.width * .6)))]; });
    }
    if (!(g.top > vh + 50 || g.top + g.h < -50)) shots.forEach((sh, k) => {
      const [ty, side] = fx.galGeo[k], e = ease(clamp01((vh * 1.05 - (g.top + ty)) / (vh * .5)));
      const par = (side === 0 ? 1 : -1) * (g.p - .5) * 90 + vel * (side === 0 ? .5 : -.5);
      sh.style.translate = `${side * (1 - e) * 120}px ${(1 - e) * 150 + par}px ${(1 - e) * -380}px`;
      sh.style.rotate = e < 1 ? (side ? `0 1 0 ${-side * (1 - e) * 35}deg` : `x ${(1 - e) * 45}deg`) : '';
      sh.style.opacity = e < 1 ? Math.min(1, e * 1.5) : '';
    });
  }

  // Blog: tiles fly in from depth toward their own side, in order
  detailEl.querySelectorAll('.bn-grid, .bl-grid').forEach(grid => {
    const b = at(grid);
    if (b.top > vh + 50 || b.top + b.h < -50) return;
    const enter = clamp01((vh - b.top) / (vh * .8)), bento = grid.classList.contains('bn-grid');
    grid.querySelectorAll('.bn-card, .bl-row').forEach((c, k) => {
      const e = ease(clamp01((enter - .1 - k * .07) / .45));
      const side = (bento ? [-1, -.4, .4, -.2, .2, 1] : [-1, 0, 0, 0, 1, 1])[k] || 0;
      c.style.translate = e < 1 ? `${(1 - e) * side * 260}px ${(1 - e) * 120}px ${(1 - e) * -420}px` : '';
      c.style.rotate = e < 1 ? (side ? `${-side} .4 0 ${(1 - e) * 40}deg` : `x ${(1 - e) * 70}deg`) : '';
      c.style.opacity = e < 1 ? Math.min(1, e * 1.5) : '';
    });
    grid.style.transform = `rotateX(${vel * .1 - fx.smy * 3}deg) rotateY(${fx.smx * 5}deg)`;
  });

  // Clients testimonials: slanted wipe, backdrop parallax, heading builds letter by letter, cards swing in along an arc
  detailEl.querySelectorAll('[data-stories]').forEach(sec => {
    const s = at(sec);
    if (s.top > vh + 50 || s.top + s.h < -50) return;
    wipe(sec, s.top);
    const enter = clamp01((vh - s.top) / (vh * .85));
    const bgs = sec.querySelector('.st-bgs'); if (bgs) bgs.style.transform = `translateY(${(s.p - .5) * 140}px) scale(1.12)`;
    const h = sec.querySelector('.st-head h2'); if (h) h.style.setProperty('--e', ease(clamp01(enter * 1.6 - .1)).toFixed(3));
    sec.querySelectorAll('.st-card').forEach((c, k) => {
      const e = ease(clamp01((enter - .15 - k * .035) / .5));
      c.style.translate = e < 1 ? `${(1 - e) * 520}px ${(1 - e) * 40}px ${(1 - e) * -380}px` : '';
      c.style.rotate = e < 1 ? `y ${(1 - e) * -55}deg` : '';
      c.style.opacity = e < 1 ? Math.min(1, e * 1.6) : '';
    });
    const track = sec.querySelector('.st-track'); if (track) track.style.rotate = `y ${vel * -.12}deg`;
    const sp = sec.querySelector('.sp');
    if (sp && sec.classList.contains('alt')) {
      const e = ease(clamp01(enter * 1.5 - .2));
      sp.style.transform = e < 1 ? `perspective(1600px) translateY(${(1 - e) * 120}px) rotateX(${(1 - e) * 22}deg) scale(${.9 + e * .1})` : '';
      const stage = sp.querySelector('.sp-stage');
      stage.style.setProperty('--fan', ease(clamp01(enter * 1.6 - .5)).toFixed(3));   // cards start stacked, fan out
      stage.style.transform = `perspective(1400px) rotateY(${fx.smx * 8}deg) rotateX(${vel * .15 - fx.smy * 4}deg)`;
    }
  });
}
