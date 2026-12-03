// Social Media "Our services" showcase (particle figure that morphs per service while the cards slide past) and
// Production "What we offer" carousel (hologram panels on a turning arc over a projector beam). Both are pinned and
// driven by the page scroll; clicking a card fires svwork / pdwork on the section so the page can open the work popup.
import { SV_PAL, pad2 } from '@/lib/data';

function svShapes(N) {
  const R = Math.random, out = {};
  const make = f => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const [x, y, z] = f(i); a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; } return a; };
  const jit = v => v + (R() - .5) * .04;
  const onSeg = (a, b) => { const t = R(); return [jit(a[0] + (b[0] - a[0]) * t), jit(a[1] + (b[1] - a[1]) * t), jit(a[2] + (b[2] - a[2]) * t)]; };
  const poly = (pts, z) => { const k = Math.floor(R() * pts.length), a = pts[k], b = pts[(k + 1) % pts.length]; return onSeg([a[0], a[1], z], [b[0], b[1], z]); };
  out.sphere = make(i => { const k = i + .5, phi = Math.acos(1 - 2 * k / N), th = Math.PI * (1 + Math.sqrt(5)) * k, r = .95 + (R() - .5) * .06;
    return [r * Math.cos(th) * Math.sin(phi), r * Math.cos(phi), r * Math.sin(th) * Math.sin(phi)]; });
  out.grid = make(() => {   // a 3 × 3 grid of posts, two thin layers
    const c = Math.floor(R() * 3), r = Math.floor(R() * 3), s = .56, g = .08, x0 = -.9 + c * (s + g), y0 = -.9 + r * (s + g), z = (R() < .5 ? -.06 : .06);
    if (R() < .55) { const side = Math.floor(R() * 4), t = R(); return [side === 0 ? x0 + t * s : side === 1 ? x0 + s : side === 2 ? x0 + t * s : x0, side === 0 ? y0 : side === 1 ? y0 + t * s : side === 2 ? y0 + s : y0 + t * s, z].map(jit); }
    return [x0 + R() * s, y0 + R() * s, z * .5]; });
  out.play = make(() => {   // phone frame with a play triangle, extruded
    const z = (R() - .5) * .3;
    if (R() < .45) return poly([[-.55, -1], [.55, -1], [.55, 1], [-.55, 1]], z);
    const a = [-.22, -.32], b = [-.22, .32], c = [.34, 0]; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    return [a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0]), a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]), z].map(jit); });
  out.chart = make(() => {   // four rising bars and an arrow
    if (R() < .25) { const t = R(); return [jit(-.95 + t * 1.9), jit(-.55 + t * 1.45), jit(0)]; }
    const b = Math.floor(R() * 4), h = .45 + b * .42, x0 = -.9 + b * .48, w = .32, d = .32, f = Math.floor(R() * 3);
    return f === 0 ? [x0 + R() * w, -1 + R() * h, jit(d / 2)] : f === 1 ? [x0 + R() * w, -1 + h, (R() - .5) * d] : [x0 + w, -1 + R() * h, (R() - .5) * d]; });
  out.cube = make(() => {
    const s = .72, e = R() < .6; const v = [R() < .5 ? -s : s, R() < .5 ? -s : s, R() < .5 ? -s : s], ax = Math.floor(R() * 3);
    if (e) { v[ax] = (R() * 2 - 1) * s; return v.map(jit); }
    v[ax] = v[ax] < 0 ? -s : s; v[(ax + 1) % 3] = (R() * 2 - 1) * s; v[(ax + 2) % 3] = (R() * 2 - 1) * s; return v; });
  out.vr = make(() => {   // headset: rounded visor, two lenses, a strap
    const r = R();
    if (r < .45) { const t = R() * Math.PI * 2; return [jit(Math.cos(t) * .95), jit(Math.sin(t) * .5), jit((R() - .5) * .35)]; }
    if (r < .8) { const t = R() * Math.PI * 2, cx = R() < .5 ? -.42 : .42; return [jit(cx + Math.cos(t) * .26), jit(Math.sin(t) * .26), .2]; }
    const t = R() * Math.PI; return [jit(Math.cos(t) * .95), jit(.05), jit(-Math.sin(t) * .8)]; });
  out.star = make(() => {   // five-point star, extruded
    const pts = []; for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? .42 : 1; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const z = (R() - .5) * .3;
    if (R() < .6) return poly(pts, z);
    const k = Math.floor(R() * 10), a = pts[k], b = pts[(k + 1) % 10]; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    return [a[0] * u + b[0] * v, a[1] * u + b[1] * v, z]; });
  return out;
}
export function svShowcase(sec, detailEl) {
  const cv = sec.querySelector('.sv-cv'), ctx = cv.getContext('2d'), pin = sec.querySelector('.sv-pin'), track = sec.querySelector('.sv-track');
  const cards = [...sec.querySelectorAll('.sv-card')], n = cards.length, N = innerWidth < 760 ? 800 : 1400;
  const S = svShapes(N), shapes = cards.map(c => S[c.dataset.shape] || S.sphere);
  cards.forEach((c, k) => { const [a, b, rim, g, cs] = SV_PAL[k % SV_PAL.length]; c.style.cssText += `;--ca:${a};--cb:${b};--rim:${rim};--cg:${g};--cs:${cs}`;
    const open = () => { const r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight;
      detailEl.scrollTo({ top: detailEl.scrollTop + r.top + span * (k / Math.max(1, n - 1)) + 2, behavior: 'smooth' });
      sec.dispatchEvent(new CustomEvent('svwork', { detail: k })); };   // the popup is built where the lightbox lives
    c.addEventListener('click', open);
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }); });
  const cur = new Float32Array(S.sphere);
  // hand-over (after the reference reel): a particle sphere sits in the section above; as the page scrolls it glides down
  // into the showcase's canvas and morphs into the first service's shape, then the showcase takes over as before
  // With no overview between them (Social Media), the sphere comes straight out from behind the banner's bottom edge.
  const prev = sec.previousElementSibling, slotHost = prev && prev.querySelector('.p-intro > div');
  const heroEl = detailEl.querySelector('.p-hero'), afterHero = !slotHost && prev === heroEl;
  let slot = null, ov = null, octx = null;
  if (slotHost || afterHero) {
    if (slotHost) { slot = document.createElement('div'); slot.className = 'sv-orb-slot'; slot.setAttribute('aria-hidden', 'true'); slotHost.appendChild(slot); }
    ov = document.createElement('canvas'); ov.className = 'sv-orb-ov'; ov.setAttribute('aria-hidden', 'true');
    if (slotHost) prev.appendChild(ov); else sec.prepend(ov);   // above the section's background, under its text
    octx = ov.getContext('2d');
  }
  // the resting spot just under the banner when there is no overview slot
  const slotRect = () => {
    if (slot) return slot.getBoundingClientRect();
    const hb = heroEl.getBoundingClientRect().bottom, s = Math.min(320, Math.max(220, innerHeight * .3)), tc = heroEl.querySelector('.sm-copy');
    const tr = tc && tc.offsetParent ? tc.getBoundingClientRect() : null, cx = tr ? tr.left + tr.width / 2 : innerWidth / 2;
    return { left: cx - s / 2, top: hb + innerHeight * .06, width: s, height: s, bottom: hb + innerHeight * .06 + s };
  };
  const orb = new Float32Array(N * 3), scat = new Float32Array(N * 3);
  for (let k = 0; k < N; k++) { const q = S.sphere; scat[k * 3] = q[k * 3] * 2.3; scat[k * 3 + 1] = q[k * 3 + 1] * .12 - .55 - Math.random() * .25; scat[k * 3 + 2] = q[k * 3 + 2] * .5; }   // a low, wide drift of dust: where the sphere gathers from
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const cols = cards.map((c, k) => hex(SV_PAL[k % SV_PAL.length][4]));
  let p = 0, ps = 0, rot = 0, mx = 0, my = 0, smx = 0, smy = 0, last = performance.now(), W = 0, H = 0, dpr = 1;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  size(); addEventListener('resize', size);
  pin.addEventListener('pointermove', e => { const r = pin.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; });
  const step = (cw, gap) => cw + gap;
  const frame = now => {
    if (!sec.isConnected) { if (ov) ov.remove(); return; }
    const dt = Math.min(.25, (now - last) / 1000); last = now;   // real frame time, so slow frames still catch up
    const r = sec.getBoundingClientRect(), vh = innerHeight, mobile = innerWidth <= 860;
    if (ov) {
      if (!ov.isConnected) { ov = null; }
      else {
        const sr = slotRect(), handing = r.top > 0 && sr.bottom > -vh && sr.top < vh * 2;
        const OW = innerWidth, odpr = Math.min(2, devicePixelRatio || 1);
        if (ov.width !== Math.round(OW * odpr) || ov.height !== Math.round(vh * odpr)) { ov.width = Math.round(OW * odpr); ov.height = Math.round(vh * odpr); }
        octx.setTransform(odpr, 0, 0, odpr, 0, 0); octx.clearRect(0, 0, OW, vh);
        sec.classList.toggle('sv-handing', handing);
        if (handing) {
          const cr = cv.getBoundingClientRect();
          const t = Math.min(1, Math.max(0, 1 - r.top / (vh * .85))), e = t * t * (3 - 2 * t);
          // rise: as the banner scrolls away the sphere gathers out of its bottom edge and climbs to its place in the overview
          const hb = heroEl ? heroEl.getBoundingClientRect().bottom : 0, ra = Math.min(1, Math.max(0, (vh - hb) / (vh * .95))), ea = ra * ra * (3 - 2 * ra) * ra;   // lingers at the banner edge first, then climbs
          const tc = heroEl && heroEl.querySelector('.sm-copy'), tr = tc && tc.offsetParent ? tc.getBoundingClientRect() : null;   // it rises from under the text column
          const sx0 = tr ? tr.left + tr.width / 2 : sr.left + sr.width / 2;
          const ax0 = sx0 + (sr.left + sr.width / 2 - sx0) * ea, ay0 = hb + (sr.top + sr.height / 2 - hb) * ea, ax1 = cr.left + cr.width / 2, ay1 = cr.top + cr.height / 2;
          const ox = ax0 + (ax1 - ax0) * e, oy = ay0 + (ay1 - ay0) * e;
          const sc0 = Math.min(sr.width, sr.height) * .42, sc1 = Math.min(cr.width, cr.height) * .34, sc = sc0 + (sc1 - sc0) * e;
          const A = S.sphere, B = shapes[0];
          for (let k = 0; k < N * 3; k++) { const a0 = scat[k] + (A[k] - scat[k]) * ea; orb[k] = a0 + (B[k] - a0) * e; }
          const c0 = [196, 255, 120], c1 = cols[0], col = c0.map((v, k) => Math.round(v + (c1[k] - v) * e));
          if (!(r.bottom > -50 && r.top < vh + 50)) { smx += (mx - smx) * Math.min(1, dt * 3); smy += (my - smy) * Math.min(1, dt * 3); rot += dt * .35; }   // else the showcase block below advances them
          const ay = Math.sin(rot) * .7 + smx * .5 + (1 - e) * rot * .6, ax = -.18 + Math.sin(rot * .7) * .12 + smy * .3,
            cyy = Math.cos(ay), syy = Math.sin(ay), cxx = Math.cos(ax), sxx = Math.sin(ax);
          const spread = 1 + Math.sin(e * Math.PI) * .18;   // the cloud loosens a little mid-flight, like it's being carried
          octx.save(); if (hb > 0) { octx.beginPath(); octx.rect(0, hb, OW, vh - hb); octx.clip(); }   // it comes out from under the banner, never over it
          const fade = Math.min(1, ra * 2.2); if (slot) slot.style.setProperty('--orb', (ea * (1 - e)).toFixed(2));
          octx.globalCompositeOperation = 'lighter';
          for (let k = 0; k < N; k++) {
            const x = orb[k * 3] * spread, y = orb[k * 3 + 1] * spread, z = orb[k * 3 + 2] * spread;
            const x1 = x * cyy + z * syy, z1 = -x * syy + z * cyy, y1 = y * cxx - z1 * sxx, z2 = y * sxx + z1 * cxx;
            const pr = 2.6 / (2.6 + z2), px = ox + x1 * sc * pr, py = oy - y1 * sc * pr, a = Math.max(.15, Math.min(1, .65 + z2 * -.45));
            const w = (k % 7 === 0 ? 2.8 : 1.7) * pr;
            octx.fillStyle = k % 5 === 0 ? `rgba(255,255,255,${(a * .9 * fade).toFixed(2)})` : `rgba(${col[0]},${col[1]},${col[2]},${(a * fade).toFixed(2)})`;
            octx.fillRect(px - w / 2, py - w / 2, w, w);
          }
          octx.globalCompositeOperation = 'source-over'; octx.restore();
        }
      }
    }
    if (r.bottom > -50 && r.top < vh + 50) {
      if (!W || cv.clientWidth !== W) size();
      p = mobile ? ((performance.now() / 4000) % n) : Math.min(1, Math.max(0, -r.top / Math.max(1, sec.offsetHeight - vh))) * (n - 1);
      ps += (p - ps) * Math.min(1, dt * 7);
      const i0 = Math.max(0, Math.min(n - 1, Math.floor(ps))), i1 = Math.min(n - 1, i0 + 1), f = ps - i0, e = f * f * (3 - 2 * f);
      const A = shapes[i0], B = shapes[i1];
      for (let k = 0; k < N * 3; k++) cur[k] = A[k] + (B[k] - A[k]) * e;   // the figure is exactly the blend of the two shapes either side
      const ca = cols[i0], cb = cols[i1], col = ca.map((v, k) => Math.round(v + (cb[k] - v) * e));
      // cards: slide, the one in front opens; colour + progress follow
      if (!mobile) {
        const cw = cards[0].offsetWidth, gap = 18; track.style.transform = `translate3d(${(-ps * step(cw, gap)).toFixed(1)}px,0,0)`;
        cards.forEach((c, k) => { const d = k - ps; c.style.setProperty('--on', Math.max(0, 1 - Math.abs(d) * 1.6).toFixed(3)); c.style.setProperty('--vis', d < 0 ? Math.max(0, 1 + d * 2.2).toFixed(3) : 1); });
      }
      const on = Math.round(ps), hexc = SV_PAL[on % SV_PAL.length][4];
      pin.style.setProperty('--svc', hexc); sec.querySelector('.sv-prog').parentElement.style.setProperty('--svp', (ps / Math.max(1, n - 1)).toFixed(3));
      const cnt = sec.querySelector('.sv-count b'); if (cnt.textContent !== pad2(on + 1)) cnt.textContent = pad2(on + 1);
      // draw the figure
      smx += (mx - smx) * Math.min(1, dt * 3); smy += (my - smy) * Math.min(1, dt * 3); rot += dt * .35;
      const ay = Math.sin(rot) * .7 + smx * .5, ax = -.18 + Math.sin(rot * .7) * .12 + smy * .3,   /* sways, so flat shapes stay readable */ cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const sc = Math.min(W, H) * .34, ox = W / 2, oy = H / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      if (!(ov && r.top > 0)) for (let k = 0; k < N; k++) {
        const x = cur[k * 3], y = cur[k * 3 + 1], z = cur[k * 3 + 2];
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const pr = 2.6 / (2.6 + z2), px = ox + x1 * sc * pr, py = oy - y1 * sc * pr, a = Math.max(.15, Math.min(1, .65 + z2 * -.45));
        const w = (k % 7 === 0 ? 2.8 : 1.7) * pr;
        ctx.fillStyle = k % 5 === 0 ? `rgba(255,255,255,${(a * .9).toFixed(2)})` : `rgba(${col[0]},${col[1]},${col[2]},${a.toFixed(2)})`;
        ctx.fillRect(px - w / 2, py - w / 2, w, w);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// ---- "What we offer" carousel: panels sit on an arc (STEP° apart); scroll turns the arc so each service comes to the
//      front in turn; the beam and glow take the front panel's colour; the panels rise out of the beam as it arrives ----
export function pdCarousel(sec, detailEl) {
  const pin = sec.querySelector('.pd-pin'), ring = sec.querySelector('.pd-ring'), beam = sec.querySelector('.pd-beam'), proj = sec.querySelector('.pd-proj'), stage = sec.querySelector('.pd-stage'), panels = [...sec.querySelectorAll('.pd-panel')], navs = [...sec.querySelectorAll('[data-pdgo]')];
  const n = panels.length, STEP = 40;
  panels.forEach((el, k) => { const [a, b, rim, g, cs] = SV_PAL[k % SV_PAL.length]; el.style.cssText += `;--ca:${a};--cb:${b};--rim:${rim};--cg:${g};--cs:${cs}`; });
  const goTo = k => { const r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight;
    detailEl.scrollTo({ top: detailEl.scrollTop + r.top + span * (k / Math.max(1, n - 1)) + 2, behavior: 'smooth' }); };
  const openWork = k => { goTo(k); sec.dispatchEvent(new CustomEvent('pdwork', { detail: k })); };   // the popup itself is built where the lightbox lives
  panels.forEach((el, k) => { el.addEventListener('click', () => openWork(k)); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWork(k); } }); });
  navs.forEach(b => b.addEventListener('click', () => openWork(+b.dataset.pdgo)));
  let ps = 0, last = performance.now(), mx = 0, my = 0, smx = 0, smy = 0, front = -1, beamFit = '';
  const modeBtns = [...sec.querySelectorAll('[data-pdmode]')];   // Option 1 (centred) / Option 2 (split), remembered per browser
  const setMode = m => { sec.classList.toggle('split', m === 'split'); modeBtns.forEach(b => b.classList.toggle('on', b.dataset.pdmode === m)); beamFit = ''; try { localStorage.setItem('gm-prod-layout', m); } catch (e) {} };
  modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.pdmode)));
  { let m = 'center'; try { m = localStorage.getItem('gm-prod-layout') || m; } catch (e) {} setMode(m); }
  pin.addEventListener('pointermove', e => { const r = pin.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; });
  const frame = now => {
    if (!sec.isConnected) return;
    const dt = Math.min(.25, (now - last) / 1000); last = now;
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom > -50 && r.top < vh + 50) {
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, sec.offsetHeight - vh))) * (n - 1);
      ps += (p - ps) * Math.min(1, dt * 6);
      const en = Math.min(1, Math.max(0, 1 - r.top / (vh * .7)));   // arrival: panels rise out of the beam
      smx += (mx - smx) * Math.min(1, dt * 3); smy += (my - smy) * Math.min(1, dt * 3);
      const pw = panels[0].offsetWidth, R = pw / (2 * Math.tan(STEP / 2 * Math.PI / 180)) * 1.08;
      ring.style.transform = `translateZ(${-R}px) rotateX(${(-4 + smy * 4).toFixed(2)}deg) rotateY(${(smx * 6).toFixed(2)}deg) scale(${(.6 + en * .4).toFixed(3)})`;
      pin.style.setProperty('--en', en.toFixed(3));
      panels.forEach((el, k) => {
        const a = (k - ps) * STEP, d = Math.abs(a) / STEP;
        el.style.transform = `rotateY(${a.toFixed(2)}deg) translateZ(${R.toFixed(1)}px) translateY(${((1 - en) * 120).toFixed(1)}px)`;
        el.style.opacity = (Math.max(0, Math.min(1, 1.9 - d)) * en).toFixed(3);
        el.style.filter = `brightness(${Math.max(.45, 1 - d * .35).toFixed(3)})`;
        el.style.setProperty('--lit', Math.max(0, 1 - d * 1.5).toFixed(3));
      });
      const f = Math.round(ps);
      // beam: fixed over the projector (never follows the turning cards); its size is taken from a card resting in front,
      // so its top meets that card's straight bottom edge (inside the rounded corners); only its colour changes on scroll
      {
        const sr = stage.getBoundingClientRect(), pr = proj.getBoundingClientRect(), ff = Math.max(0, Math.min(n - 1, f));
        if (Math.abs(ps - Math.round(ps)) < .02 || !beamFit) { const cr = panels[ff].getBoundingClientRect(); beamFit = String(cr.width - 2 * 16 * cr.width / Math.max(1, panels[ff].offsetWidth)); }
        const i0 = Math.max(0, Math.min(n - 1, Math.floor(ps))), i1 = Math.min(n - 1, i0 + 1);
        const low = Math.max(panels[i0].getBoundingClientRect().bottom, panels[i1].getBoundingClientRect().bottom);   // the card nearest the beam
        const top = low - sr.top - 2, bottom = pr.top + pr.height * .5 - sr.top;
        beam.style.top = top.toFixed(1) + 'px'; beam.style.bottom = 'auto';
        beam.style.width = (+beamFit).toFixed(1) + 'px'; beam.style.height = Math.max(0, bottom - top).toFixed(1) + 'px';
      }
      if (f !== front) { front = f; sec.style.setProperty('--pc', SV_PAL[f % SV_PAL.length][4]); navs.forEach((b, k) => b.classList.toggle('on', k === f)); }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
