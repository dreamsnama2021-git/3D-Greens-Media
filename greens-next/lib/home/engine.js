// Homepage scene engine: scroll-driven 3D card ring, glass coin, showreel field, dust, spine / chess.
// It drives the DOM that HomeScene renders (ids + .card elements) and talks to the open page through the bus.
import Lenis from 'lenis';
import { CARDS, N, pad2 } from '@/lib/data';

export function startHome(bus) {
  let stopped = false;
  const openDetail = (i, fromCard) => bus.open(i, fromCard ? cardRect(i) : null);
  const N = CARDS.length;
  const pad2 = n => String(n).padStart(2, "0");
  const STEP = 62;                      // degrees between cards on the ring
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ring = document.getElementById('ring');
  const world = document.getElementById('world');
  const sideList = document.getElementById('sideList');
  const hero2 = document.getElementById('hero2');
  const heroTitle = document.getElementById('heroTitle');
  const coinSlot = document.getElementById('coinSlot'), heroMeta = document.getElementById('heroMeta');
  const heroLines = [...heroTitle.querySelectorAll('.ln')];
  heroLines.forEach(l => l.dataset.text = l.textContent);   // scramble() restores this text
  // lock the headline width so the glitch reveal doesn't shift the coin / layout
  const lockTitle = () => { heroTitle.style.width = ''; heroTitle.style.width = Math.ceil(heroTitle.getBoundingClientRect().width) + 'px'; };
  document.fonts ? document.fonts.ready.then(lockTitle) : lockTitle();
  addEventListener('resize', () => { heroLines.forEach(l => { clearInterval(l._t); l.textContent = l.dataset.text; }); lockTitle(); });
  let heroShown = false, shattered = false;
  const introbg = document.getElementById('introbg');
  const fogtop = document.getElementById('fogtop');
  const outro = document.getElementById('outro');
  const hint = document.getElementById('hint');
  const side = document.getElementById('side');
  const track = document.getElementById('track');

  // Scroll length: 3-screen intro sequence + one screen per card + outro
  const INTRO = 4, OUTRO = 1, PER = 1, LAB = 0;   // chamber scene removed   // LAB: the glass chamber scene after the last card                  // intro now includes a held ABOUT section
  track.style.height = (INTRO + N * PER + LAB + OUTRO) * 100 + 'vh';

  // cards + side menu are rendered by React (HomeScene); the engine only wires them up
  const cardEls = [...ring.querySelectorAll('.card')];
  cardEls.forEach((el, i) => el.addEventListener('click', () => (i === active || Math.abs(i - ringX) < .6 ? openDetail(i, true) : goTo(i))));   // the card in front opens its page (also while the ring is still settling)
  [...sideList.children].forEach((li, i) => li.addEventListener('click', () => goTo(i)));
  const faces = cardEls.map(el => el.querySelector('.face'));
  const cardRect = i => faces[i].getBoundingClientRect();
  // card videos: each loops its own slice of the reel; only the front card plays (saves CPU)
  const cardVids = cardEls.map((el, i) => {
    const v = el.querySelector('.cvid');   // its own short clip (public/clips), looped by the element
    return v;
  });
  const shades = cardEls.map(el => el.querySelector(".shade"));
  const lis = [...sideList.children];

  // One "screen" of scroll, measured as CSS 100vh (what the scroll track is built from). On phones this stays put when the
  // browser bar slides in and out, unlike innerHeight, so the scene no longer jumps back a step when the bar reappears.
  const vhProbe = document.createElement("div");
  vhProbe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;visibility:hidden;pointer-events:none";
  document.body.appendChild(vhProbe);
  let SU = vhProbe.offsetHeight || innerHeight;
  // the real window height for the scene canvases (the stage itself is as tall as the largest screen, see .stage)
  // the scene's height: the screen's full height with the phone's browser bar hidden (100lvh). It stays the same while the
  // bar slides in and out, so the coin, cards and bubbles no longer jump up and down while scrolling; it only changes on a
  // real resize (window resized, phone turned). On desktop it equals the window height.
  const ihProbe = document.createElement('div');
  ihProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';
  document.body.appendChild(ihProbe);
  let IH = ihProbe.offsetHeight || innerHeight;
  const setIH = () => { IH = ihProbe.offsetHeight || innerHeight; document.documentElement.style.setProperty('--ih', IH + 'px'); };
  setIH(); addEventListener('resize', setIH);
  addEventListener("resize", () => { SU = vhProbe.offsetHeight || innerHeight; });

  // A refresh always starts the homepage from the top: the browser would otherwise put it back mid-scene
  // (e.g. on the last card), where the scene starts half set up and looks stuck
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  // Phones and tablets: the page scrolls inside <body> instead of the window. The browser bar then stays put (it only
  // slides away when the window itself scrolls), so the screen never shifts up or changes height on the first scroll.
  // Touch scrolling there is the device's own native scroll; desktop keeps the window + Lenis smooth scroll.
  const touch = matchMedia("(pointer: coarse)").matches;
  if (touch) document.documentElement.classList.add("tscroll");
  const sc = touch ? document.body : null;
  const getY = () => (sc ? sc.scrollTop : scrollY);
  const setY = (y, smooth) => (sc || window).scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
  setY(0);

  // Buttery smooth scrolling (Lenis); falls back to native scroll if the CDN is unavailable
  const lenis = !reduce && !touch ? new Lenis({ lerp: .085, wheelMultiplier: .9, smoothWheel: true }) : null;
  const scrollToY = y => lenis ? lenis.scrollTo(y, { duration: 1.6 }) : setY(y, true);
  function goTo(i) { scrollToY((INTRO + i * PER) * SU); }
  document.getElementById('toStart').addEventListener('click', () => scrollToY(0));
  document.getElementById('logoHome').addEventListener('click', e => { e.preventDefault(); scrollToY(0); });

  // ---- Glass coin + thin glass wire, drawn with real 3D maths on one canvas (smooth at every angle) ----
  const mcv = document.getElementById('medalCv');
  const mctx = mcv.getContext('2d');
  let MDPR = 1;
  function msize() {
    MDPR = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 2);
    mcv.width = innerWidth * MDPR; mcv.height = IH * MDPR;
  }
  msize(); addEventListener('resize', msize);

  const logoImg = new Image();
  let logoDark = null;
  logoImg.onload = () => {                       // dark copy for the extruded sides of the logo
    const c = document.createElement('canvas');
    c.width = logoImg.naturalWidth; c.height = logoImg.naturalHeight;
    const x = c.getContext('2d');
    x.drawImage(logoImg, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(28,40,48,.9)';
    x.fillRect(0, 0, c.width, c.height);
    logoDark = c;
  };
  logoImg.src = '/logo-light.png';

  // Wire: two strands leave the coin's lower edge, bow out, cross below (with depth so it twists as it turns).
  // Units: coin radius = 1, y points down.
  const STRAND_L = [
    [[-0.9, 0.42, 0], [-1.05, 1.55, 0.32], [-0.18, 2.45, 0.3], [0, 3.0, 0]],
    [[0, 3.0, 0], [0.18, 3.55, -0.3], [0.55, 4.2, -0.32], [0.85, 4.95, -0.2]],
  ];
  const STRAND_R = STRAND_L.map(seg => seg.map(([x, y, z]) => [-x, y, -z]));
  const bez = (p, t) => {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [0, 1, 2].map(i => a * p[0][i] + b * p[1][i] + c * p[2][i] + d * p[3][i]);
  };
  const sampleStrand = segs => segs.flatMap((seg, si) =>
    Array.from({ length: 40 }, (_, i) => bez(seg, (i + (si ? 1 : 0)) / 40)));
  const PTS_L = sampleStrand(STRAND_L), PTS_R = sampleStrand(STRAND_R);

  const T = .16, F = 7;                           // coin thickness, camera focal length (units)
  function drawCoin(cx, cy, u, theta, alpha, strandOp) {
    const g = mctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, mcv.width, mcv.height);
    if (alpha <= .01) return;
    cx *= MDPR; cy *= MDPR; u *= MDPR;
    const cs = Math.cos(theta), sn = Math.sin(theta);
    const proj = (x, y, z) => {
      const xr = x * cs + z * sn, zr = -x * sn + z * cs, k = F / (F - zr);
      return [cx + xr * k * u, cy + y * k * u];
    };
    g.globalAlpha = alpha;
    g.lineCap = 'round'; g.lineJoin = 'round';

    // thin glass wire
    if (strandOp > .01) {
      const grad = g.createLinearGradient(0, cy, 0, cy + 4.9 * u);
      grad.addColorStop(0, `rgba(255,236,250,${.9 * strandOp})`);
      grad.addColorStop(.35, `rgba(255,205,238,${.75 * strandOp})`);
      grad.addColorStop(.7, `rgba(215,236,255,${.5 * strandOp})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      for (const pts of [PTS_R, PTS_L]) {
        g.beginPath();
        pts.forEach(([x, y, z], i) => { const [px, py] = proj(x, y, z); i ? g.lineTo(px, py) : g.moveTo(px, py); });
        g.strokeStyle = `rgba(255,220,245,${.08 * strandOp})`; g.lineWidth = u * .07; g.stroke();   // soft glow
        g.strokeStyle = grad; g.lineWidth = u * .026; g.stroke();                                  // glass body
        g.strokeStyle = `rgba(255,255,255,${.85 * strandOp})`; g.lineWidth = u * .008; g.stroke(); // highlight
      }
    }

    // coin: draw a face (ring + glass) on the plane z, foreshortened by the turn
    const faceAt = z => {
      const xr = z * sn, zr = z * cs, k = F / (F - zr);
      return [cx + xr * k * u, cy, k * u];
    };
    const ell = (z, r) => { const [ex, ey, s] = faceAt(z); g.setTransform(cs * s, 0, 0, s, ex, ey); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); };
    const front = cs >= 0 ? T / 2 : -T / 2, back = -front;
    const thin = Math.max(Math.abs(cs), .02);

    // back face (faint)
    ell(back, 1); g.fillStyle = 'rgba(220,235,245,.05)'; g.fill();
    g.lineWidth = .012 / thin; g.strokeStyle = 'rgba(255,255,255,.25)'; g.stroke();

    // glass edge: dense slices from back to front → smooth solid rim
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const z = back + (front - back) * (i / n);
      ell(z, 1);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.lineWidth = Math.max(1.2 * MDPR, u * .02);
      g.strokeStyle = `rgba(200,215,230,${.07 + .05 * (1 - thin)})`;
      g.stroke();
    }

    // logo, extruded inside the glass (dark sides, bright face)
    if (logoImg.complete && logoDark) {
      const lw = 1.22, lh = lw * logoImg.naturalHeight / logoImg.naturalWidth;
      const steps = 6;
      for (let i = 0; i <= steps; i++) {
        const z = (back * .45) + (front * .9 - back * .45) * (i / steps);
        const [ex, ey, s] = faceAt(z);
        g.setTransform(cs * s, 0, 0, s, ex, ey);
        g.globalAlpha = alpha * (i === steps ? .95 : .7);
        g.drawImage(i === steps ? logoImg : logoDark, -lw / 2, -lh / 2, lw, lh);
      }
      g.globalAlpha = alpha;
    }

    // front face: glass fill, rim band, edge lines, moving glints
    const [fx, fy, fs] = faceAt(front);
    g.setTransform(cs * fs, 0, 0, fs, fx, fy);
    const glass = g.createRadialGradient(-.35, -.4, .05, 0, 0, 1);
    glass.addColorStop(0, 'rgba(255,255,255,.06)');
    glass.addColorStop(.6, 'rgba(255,255,255,.012)');
    glass.addColorStop(1, 'rgba(255,255,255,.05)');
    g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fillStyle = glass; g.fill();

    const ga = theta * .9;                                         // glint direction follows the turn
    const rim = g.createLinearGradient(Math.cos(ga), Math.sin(ga), -Math.cos(ga), -Math.sin(ga));
    rim.addColorStop(0, 'rgba(255,255,255,.55)');
    rim.addColorStop(.25, 'rgba(189,247,255,.35)');
    rim.addColorStop(.5, 'rgba(255,209,247,.3)');
    rim.addColorStop(.75, 'rgba(255,246,194,.3)');
    rim.addColorStop(1, 'rgba(201,255,216,.45)');
    g.beginPath(); g.arc(0, 0, .935, 0, Math.PI * 2); g.lineWidth = .12; g.strokeStyle = rim; g.stroke();
    g.lineWidth = .014; g.strokeStyle = 'rgba(255,255,255,.85)';
    g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.stroke();
    g.lineWidth = .01; g.strokeStyle = 'rgba(255,255,255,.5)';
    g.beginPath(); g.arc(0, 0, .875, 0, Math.PI * 2); g.stroke();
    const glintAt = (a0, col, w) => { g.beginPath(); g.arc(0, 0, .96, a0, a0 + .9); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    glintAt(Math.PI * 1.1 + ga, 'rgba(255,255,255,.9)', .035);
    glintAt(Math.PI * .1 + ga, 'rgba(255,150,220,.55)', .03);
    glintAt(Math.PI * .55 + ga, 'rgba(120,230,255,.45)', .03);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
  }

  // ---- Showreel scene (like activetheory.net): the reel fills the background, a 3D field of glossy
  //      bokeh dots floats in front of it with depth parallax, and the ABOUT section slides up over it
  //      as a full-screen dark panel whose top edge is a sloped ledge of particles ----
  const reel = document.getElementById('reel');
  let reelOn = false;
  reel.addEventListener('canplay', () => { reelOn = true; }, { once: true });
  reel.src = '/showreel.mp4';

  const GX = 64, GY = 36;                                   // low-res copy of the frame: soft backdrop + dot colours
  const src = document.createElement('canvas');
  src.width = GX; src.height = GY;
  // `src` stays on the GPU (never read back), so copying the video into it every frame is cheap. The dot colours come
  // from a separate CPU copy (`pick`) refreshed a few times a second: reading pixels stalls the GPU, and Chrome moves
  // any canvas that is read from often off the GPU, which made every video copy slow (the homepage lag).
  const rctx = src.getContext('2d');
  const pick = document.createElement('canvas');
  pick.width = GX; pick.height = GY;
  const pctx = pick.getContext('2d', { willReadFrequently: true });
  let srcData = new Uint8ClampedArray(GX * GY * 4), srcReadAt = -1e9;
  const vcv = document.getElementById('vidCv');
  const vctx = vcv.getContext('2d');
  let VDPR = 1;
  function vsize() { VDPR = Math.min(devicePixelRatio || 1, 1.5); vcv.width = innerWidth * VDPR; vcv.height = IH * VDPR; }
  vsize(); addEventListener('resize', vsize);

  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  // bokeh field: floating clusters + a dense dark mound in the foreground. x: -1..1 (screen half-widths),
  // y: 0..1 (screen heights), z: 0 far → 1 near (bigger, faster parallax)
  const bokeh = [];
  for (let c = 0; c < 10; c++) {
    const cx = Math.random() * 2 - 1, cy = .1 + Math.random() * .65, cz = Math.random();
    for (let i = 0; i < 70; i++) bokeh.push({
      x: cx + gauss() * .16, y: cy + gauss() * .12, z: Math.min(1, Math.max(0, cz + gauss() * .2)),
      tint: [200 + Math.random() * 40, 195 + Math.random() * 40, 70 + Math.random() * 50], mix: .55,
    });
  }
  for (let i = 0; i < 420; i++) bokeh.push({                // foreground mound
    x: Math.random() * 2.3 - 1.15, y: .8 + Math.pow(Math.random(), .7) * .35, z: .55 + Math.random() * .45,
    tint: [70 + Math.random() * 40, 62 + Math.random() * 30, 40 + Math.random() * 20], mix: .35,
  });
  for (let i = 0; i < 200; i++) bokeh.push({                // loose sparkles everywhere
    x: Math.random() * 2.2 - 1.1, y: Math.random() * 1.1, z: Math.random(),
    tint: [225, 220, 140], mix: .6,
  });
  bokeh.forEach(p => { p.r = .8 + Math.random() * 1.6; p.a = .5 + Math.random() * .45; p.ph = Math.random() * 6.28; });
  bokeh.sort((a, b) => a.z - b.z);                          // far → near

  // particles piled along the ledge (top edge of the ABOUT panel)
  const floor = Array.from({ length: 640 }, () => {
    const pick = Math.random();
    return {
      x: Math.random() * 1.1 - .05,
      h: Math.pow(Math.random(), 2.4),                      // height above the edge: dense on the edge, thinning upward
      r: 1 + Math.random() * 3.4,
      col: pick < .7 ? [205 + Math.random() * 40, 200 + Math.random() * 40, 70 + Math.random() * 60]
         : pick < .85 ? [230, 70 + Math.random() * 50, 60] : [235, 235, 240],
      a: .35 + Math.random() * .55, ph: Math.random() * 6.28,
    };
  });

  const ball = (g, x, y, r, R, G, B, al) => {               // small glossy sphere
    g.fillStyle = `rgba(${R | 0},${G | 0},${B | 0},${al})`;
    g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    if (r > 1.6) {
      g.fillStyle = `rgba(255,255,255,${al * .5})`;
      g.beginPath(); g.arc(x - r * .32, y - r * .32, r * .36, 0, 6.283); g.fill();
    }
  };

  function fillSource(now, s) {
    if (reelOn && reel.readyState >= 2) {                // cover-fit the portrait reel into 16:9 (soft backdrop)
      const vw_ = reel.videoWidth, vh_ = reel.videoHeight, cov = Math.max(GX / vw_, GY / vh_);
      rctx.drawImage(reel, (GX - vw_ * cov) / 2, (GY - vh_ * cov) / 2, vw_ * cov, vh_ * cov);
    } else drawReel(now, s);
  }

  let vidCleared = true;
  // op: reel + bokeh visibility · ledgeVH: top edge of the ABOUT panel (in vh, from the top) · aboutOp: panel opacity
  function drawVid(now, s, op, ledgeVH, aboutOp) {
    const g = vctx, W = vcv.width, H = vcv.height, D = VDPR, VH = H / 100;
    g.clearRect(0, 0, W, H);
    vidCleared = false;
    const tt = now * .0007;
    const cam = Math.max(0, s - .2);                         // camera drop since the scene started

    if (op > .01) {
      const ri = Math.min(1, Math.max(0, (s - .5) / .75)), enter = (1 - ri * ri * (3 - 2 * ri)) * H;   // the reel scrolls up from below the screen, slowly, as you scroll
      g.save(); g.translate(0, enter);
      // 1) reel as the full-screen backdrop: soft wide fill + the sharp portrait reel in the middle
      const shiftV = cam * H * .12;
      g.globalAlpha = op;
      g.drawImage(src, -W * .05, -shiftV - H * .05, W * 1.1, H * 1.1);
      if (reelOn && reel.readyState >= 2) {
        const h = H * 1.02, w = h * reel.videoWidth / reel.videoHeight;
        g.globalAlpha = op * .9;
        g.drawImage(reel, (W - w) / 2, (H - h) / 2 - shiftV, w, h);
      }
      g.globalAlpha = 1;
      g.fillStyle = `rgba(6,12,14,${.42 * op})`; g.fillRect(0, 0, W, H);           // moody dim
      const vg = g.createRadialGradient(W / 2, H * .45, H * .2, W / 2, H * .5, W * .7);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${.6 * op})`);
      g.fillStyle = vg; g.fillRect(0, 0, W, H);

      // 2) bokeh dots in front, tinted by the reel behind them; near ones scroll faster (depth parallax)
      if (now - srcReadAt > 500) { pctx.clearRect(0, 0, GX, GY); pctx.drawImage(src, 0, 0); srcData = pctx.getImageData(0, 0, GX, GY).data; srcReadAt = now; }
      const data = srcData;
      for (const p of bokeh) {
        const par = .3 + p.z * 1.1;
        const x = W / 2 + p.x * W * .5 * (.85 + p.z * .3) + Math.sin(tt + p.ph) * (2 + p.z * 4) * D;
        const y = (p.y - cam * .45 * par) * H + Math.cos(tt * 1.2 + p.ph) * 3 * D;
        const r = p.r * (1 + p.z * 3.2) * D;
        if (y < -r || y > H + r || x < -r || x > W + r) continue;
        const gi = Math.min(GX - 1, Math.max(0, x / W * GX | 0)), gj = Math.min(GY - 1, Math.max(0, (y / H) * GY | 0));
        const k = (gj * GX + gi) * 4, m = p.mix;
        ball(g, x, y, r,
          data[k] * (1 - m) + p.tint[0] * m, data[k + 1] * (1 - m) + p.tint[1] * m, data[k + 2] * (1 - m) + p.tint[2] * m,
          p.a * op);
      }
      if (enter > 1) {   // soft top edge while it slides in
        const fe = g.createLinearGradient(0, 0, 0, H * .25); fe.addColorStop(0, "rgba(0,0,0,1)"); fe.addColorStop(1, "rgba(0,0,0,0)");
        g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.fillRect(0, -H, W, H); g.fillStyle = fe; g.fillRect(0, 0, W, H * .25); g.globalCompositeOperation = "source-over";
      }
      g.restore();
    }

    // 3) the ABOUT panel sliding up: full-screen dark section, sloped particle ledge on its top edge
    if (aboutOp > .01 && ledgeVH < 110) {
      const ang = (6 + clamp(s - 1.2, 0, 1) * 3) * Math.PI / 180;
      const baseY = ledgeVH * VH;
      const edgeY = x => baseY + (W / 2 - x) * Math.tan(ang);
      const grad = g.createLinearGradient(0, baseY - 30 * D, 0, baseY + 60 * D);
      grad.addColorStop(0, 'rgba(9,15,17,0)');
      grad.addColorStop(.4, `rgba(9,15,17,${.96 * aboutOp})`);
      grad.addColorStop(1, `rgba(9,15,17,${aboutOp})`);
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(-10, edgeY(-10) - 4 * D); g.lineTo(W + 10, edgeY(W + 10) - 4 * D);
      g.lineTo(W + 10, H + 10); g.lineTo(-10, H + 10); g.closePath(); g.fill();
      for (const f of floor) {
        const x = f.x * W + Math.sin(tt * .8 + f.ph) * 5 * D;
        const y = edgeY(x) - f.h * 22 * VH + Math.cos(tt + f.ph) * 2 * D;
        if (y > H + 10 || y < -10) continue;
        ball(g, x, y, f.r * D * (1 - f.h * .45), f.col[0], f.col[1], f.col[2], f.a * aboutOp * (1 - f.h * .5));
      }
    }
  }
  function clearVid() { if (!vidCleared) { vctx.clearRect(0, 0, vcv.width, vcv.height); vidCleared = true; } }

  // Fallback when showreel.mp4 is missing: animated colour field
  const blobs = Array.from({ length: 7 }, (_, i) => ({ p: i * 1.7, sp: .3 + Math.random() * .5, r: 12 + Math.random() * 20, h: Math.random() * 60 }));
  function drawReel(t, s) {
    const w = GX, h = GY, k = t / 1000;
    const base = 300 - clamp((s - 1.2) / .8, 0, 1) * 185;
    rctx.fillStyle = `hsl(${base - 30},60%,8%)`;
    rctx.fillRect(0, 0, w, h);
    rctx.globalCompositeOperation = 'lighter';
    for (const bl of blobs) {
      const x = w / 2 + Math.sin(k * bl.sp + bl.p) * w * .38;
      const y = h / 2 + Math.cos(k * bl.sp * 1.3 + bl.p) * h * .35;
      const gr = rctx.createRadialGradient(x, y, 0, x, y, bl.r);
      gr.addColorStop(0, `hsla(${base + bl.h - 30},90%,60%,.6)`);
      gr.addColorStop(1, 'hsla(0,0%,0%,0)');
      rctx.fillStyle = gr;
      rctx.fillRect(x - bl.r, y - bl.r, bl.r * 2, bl.r * 2);
    }
    rctx.globalCompositeOperation = 'source-over';
  }

  // Glitch / scramble title when a card becomes active
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*/<>[]_';
  function scramble(h2) {
    const target = h2.dataset.text;
    let f = 0;
    const total = 22;
    clearInterval(h2._t);
    h2._t = setInterval(() => {
      f++;
      h2.textContent = [...target].map((ch, idx) =>
        ch === ' ' || idx / target.length < f / total ? ch : GLYPHS[Math.random() * GLYPHS.length | 0]).join('');
      if (f >= total) { clearInterval(h2._t); h2.textContent = target; }
    }, 35);
  }

  // Spine planes (P copies spread over 180°)
  const P = 8;
  const spineEl = document.getElementById('spine');
  const planes = Array.from({ length: P }, () => {
    const img = document.createElement('img');
    img.src = '/spine.webp'; img.alt = '';
    spineEl.appendChild(img);
    return img;
  });

  // Homepage Option 2: the spine is swapped for the rotating sapphire chess King & Queen, driven frame by frame by the scroll
  const CH_N = 192, chessCv = document.getElementById('chessCv'), chx = chessCv.getContext('2d');
  const chImgs = new Array(CH_N), chOk = new Uint8Array(CH_N);
  let chLoaded = false, chFrame = -1, chDrawn = -1, chW = 0, chH = 0, chD = 1;
  const chessLoad = () => {
    if (chLoaded) return; chLoaded = true;
    const fine = innerWidth < 760 ? 2 : 1;   // phones: every other frame is plenty and halves the download
    const order = []; for (let step = 16; step >= fine; step >>= 1) for (let i = 0; i < CH_N; i += step) if (!order.includes(i)) order.push(i);   // coarse first, then fill in
    let k = 0;
    const next = () => { if (k >= order.length) return; const i = order[k++], im = new Image(); im.decoding = 'async';
      im.onload = () => { chOk[i] = 1; chDrawn = -1; next(); }; im.onerror = next; im.src = '/chess/c' + String(i).padStart(3, '0') + '.webp'; chImgs[i] = im; };
    for (let c = 0; c < 4; c++) next();
  };
  const chessSize = () => { chD = Math.min(devicePixelRatio || 1, 2); chW = chessCv.width = Math.round(innerWidth * chD); chH = chessCv.height = Math.round(IH * chD); chDrawn = -1; };
  chessSize(); addEventListener('resize', chessSize);
  let chLift = 0;
  function drawChess(prog, op, lift) {
    chessCv.style.opacity = op.toFixed(3);
    if (op <= .001) return;
    const f = Math.round(prog * (CH_N - 1));
    let use = -1;                                                  // nearest frame that has loaded
    for (let d = 0; d < CH_N && use < 0; d++) { if (f - d >= 0 && chOk[f - d]) use = f - d; else if (f + d < CH_N && chOk[f + d]) use = f + d; }
    if (use < 0 || (use === chDrawn && Math.abs(lift - chLift) < .5)) return;
    chDrawn = use; chLift = lift;
    const im = chImgs[use], ar = 360 / 560;
    let h = IH * (innerWidth < 760 ? .78 : 1.02), w = h * ar;   // large and centred; contain inside the screen
    if (w > innerWidth * .95) { w = innerWidth * .95; h = w / ar; }
    const x = (innerWidth - w) / 2, y = (IH - h) / 2 + IH * .03 - lift;
    chx.setTransform(chD, 0, 0, chD, 0, 0); chx.clearRect(0, 0, innerWidth, IH);
    chx.drawImage(im, x, y, w, h);
  }

  // Particle stream swirling around the spine (drawn in the same 3D space)
  const cv = document.getElementById('dust');
  const ctx = cv.getContext('2d');
  const HUES = [325, 300, 270, 200, 190, 45];
  let W, H, DPR, parts = [];
  function size() {
    DPR = Math.min(devicePixelRatio || 1, 1.5);   // soft round dots: past 1.5x the extra pixels only cost fill time
    W = cv.width = innerWidth * DPR; H = cv.height = IH * DPR;
    const n = innerWidth < 760 ? 220 : 650;
    if (parts.length === n) return;   // same particles after a resize, so nothing pops
    parts = Array.from({ length: n }, () => {
      const stream = Math.random() < .4;       // a loose stream round the spine; the rest spread wide through the scene
      const hue = HUES[Math.random() * HUES.length | 0], l = [58, 67, 76][Math.random() * 3 | 0];
      return {
        th: Math.random() * Math.PI * 2,
        r: stream ? 150 + Math.random() * 260 : 120 + Math.random() * 900,
        y: (Math.random() - .5) * 1600,
        vy: -(.3 + Math.random() * .9),
        s: stream ? 1.5 + Math.random() * 4.5 : .6 + Math.random() * 1.6,
        col: `hsl(${hue},90%,${l}%)`,           // fixed colour; the alpha goes through globalAlpha (no colour string per dot per frame)
        seed: Math.random() * 10,
        fx: Math.random(), fy: Math.random(), dx: (Math.random() - .5) * .012, dy: -(.004 + Math.random() * .012), fs: 1.3 + Math.random() * 2.6,
        stream
      };
    }).sort((a, b) => (a.col < b.col ? -1 : a.col > b.col ? 1 : 0));   // same colours together: fillStyle changes ~18 times a frame, not 650
  }
  size(); addEventListener('resize', size);

  let dustLast = 0;
  function drawDust(spinRad, camZ, worldY, t, hole, sc = 99, rX = 0, rV = 0) {
    const FLOW = 180, streak = Math.max(-22, Math.min(22, rV * 260 * 1.2));   // the stream travels with the cards; fast card moves pull the dots into short streaks
    ctx.clearRect(0, 0, W, H);
    const P_ = 1300, cxp = W / 2, cyp = H * .45 + (H * .05);
    const bOn = Math.min(1, Math.max(0, (sc - 3.4) / .5)), ga0 = ctx.globalAlpha;   // cards section: bubbles replace the coloured dots
    const gaDots = ga0 * (1 - bOn);
    const dt = Math.min(.1, dustLast ? (t - dustLast) / 1000 : 0); dustLast = t;
    const m = Math.min(1, Math.max(0, (sc - .5) / .5)), me = m * m * (3 - 2 * m);       // 0 = scattered field, 1 = helix stream (fully back before the showreel shows)
    const vis = .07 + .23 * Math.min(1, Math.max(0, sc / .5)), show = Math.round(parts.length * (vis + (1 - vis) * me));   // a few at first, more on scroll
    let lastCol = '';
    const paint = (col, a) => { if (col !== lastCol) { ctx.fillStyle = col; lastCol = col; } ctx.globalAlpha = a; };
    // fully faded out (cards section, or the "Creative Digital Marketing" panel): nothing to draw, skip the 650 dots
    if (gaDots > .005) for (let qi = 0; qi < parts.length; qi++) {
      const q = parts[qi];
      q.fx += q.dx * dt; q.fy += q.dy * dt + Math.sin(t * .0004 + q.seed) * .0004 * dt * 60;   // slow wander, drifting upward
      if (q.fy < -.05) { q.fy = 1.05; q.fx = Math.random(); } if (q.fx < -.05) q.fx = 1.05; else if (q.fx > 1.05) q.fx = -.05;
      if (qi >= show) { if (me <= 0) continue; }
      if (me <= 0) {   // pure field: spread across the whole screen
        const a = (.55 + (q.seed % 1) * .4) * Math.min(1, Math.max(0, (q.fy - .08) / .45));   // rise from below, fade towards the top
        if (a <= .01) continue;
        paint(q.col, gaDots * a);
        ctx.beginPath(); ctx.arc(q.fx * W, q.fy * H, q.fs * DPR * 1.25, 0, 6.283); ctx.fill();
        continue;
      }
      q.y += q.vy;
      if (q.y < -800) q.y = 800;
      const yy = ((q.y - rX * FLOW + 800) % 1600 + 1600) % 1600 - 800;   // scrolls up as the cards advance (wraps round)
      const wave = q.stream ? Math.sin(yy * .006 + q.seed) * 60 : 0;
      const a = q.th + spinRad + yy * .0025 + t * .00012;
      const x3 = Math.cos(a) * (q.r + wave);
      const z3 = Math.sin(a) * (q.r + wave) + camZ;
      const k = P_ / (P_ - z3);
      if (k <= 0) continue;
      let sx = cxp + x3 * k * DPR;
      let sy = cyp + (yy + worldY) * k * DPR;
      if (me < 1) { sx = q.fx * W + (sx - q.fx * W) * me; sy = q.fy * H + (sy - q.fy * H) * me; }   // gathering into the stream
      if (hole && sx > hole.left * DPR && sx < hole.right * DPR && sy > hole.top * DPR && sy < hole.bottom * DPR) continue;   // hidden behind front card
      const rad = (q.fs + (q.s * k - q.fs) * me) * DPR * 1.25, sl = streak * k * DPR * me;
      if (sx < -rad - 30 || sx > W + rad + 30 || sy < -rad - 30 || sy > H + rad + 30) continue;   // off screen
      const depth = Math.min(1, Math.max(.15, (z3 - camZ + 400) / 800));
      paint(q.col, gaDots * (.25 + depth * .6));
      if (Math.abs(sl) > rad * 1.5) {   // motion streak along the travel direction
        ctx.strokeStyle = q.col; ctx.lineWidth = rad * 1.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + sl); ctx.stroke();
      } else { ctx.beginPath(); ctx.arc(sx, sy, rad, 0, 6.283); ctx.fill(); }
    }
    // glossy bubbles (same look as the showreel's) drift through the cards section and travel with the cards
    ctx.globalAlpha = ga0;
    if (bOn > .01) {
      const tt = t * .0007;
      for (const p of cardBubbles) {
        const par = .35 + p.z * .9;                                         // near bubbles travel further (depth)
        let xx = p.x - rX * .42 * par; xx = ((xx + 1.3) % 2.6 + 2.6) % 2.6 - 1.3;   // sideways with the cards, wrapping round
        let yy = p.y - rX * .1 * par - t * .000012 * (.4 + p.z); yy = ((yy + .1) % 1.2 + 1.2) % 1.2 - .1;   // drifts gently up
        const x = W / 2 + xx * W * .5 + Math.sin(tt + p.ph) * (2 + p.z * 4) * DPR, y = yy * H + Math.cos(tt * 1.2 + p.ph) * 3 * DPR;
        const r = p.r * (1 + p.z * 3.2) * DPR;
        if (x < -r || x > W + r || y < -r || y > H + r) continue;   // off screen
        if (cardRects.some(c => x > c.left * DPR - r && x < c.right * DPR + r && y > c.top * DPR - r && y < c.bottom * DPR + r)) continue;   // always behind the cards, never over them
        ball(ctx, x, y, r, p.c[0], p.c[1], p.c[2], p.a * bOn);
      }
    }
  }
  let cardRects = [];

  // ---- The chamber (after the cards): a glass cage on a plinth with cables hanging from its crown, a turning ring of
  //      iridescent particles inside, dark slabs either side, and a water floor that mirrors it all. Scrolling on, the
  //      camera sinks until the water line climbs past the top of the screen and the outro rises out of it. ----
  const lab = document.getElementById('labCv'), lctx = lab.getContext('2d'), labOff = document.createElement('canvas'), loc = labOff.getContext('2d');
  let LW = 0, LH = 0, LD = 1, labWas = false;
  const labSize = () => { LD = Math.min(devicePixelRatio || 1, 1.5); LW = lab.width = labOff.width = Math.round(innerWidth * LD); LH = lab.height = labOff.height = Math.round(IH * LD); };
  labSize(); addEventListener('resize', labSize);
  const RINGP = Array.from({ length: innerWidth < 760 ? 700 : 1300 }, () => {
    const u = Math.random() * 6.283, v = Math.random() * 6.283, w = Math.random();
    return { u, v, rr: .32 + (Math.random() - .5) * .14 * (1 + w), s: .6 + Math.random() * 1.6, h: Math.random() };
  });
  const CABLES = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * 6.283 + Math.random() * .2, sag: .18 + Math.random() * .22, out: 1.5 + Math.random() * 1.4, lift: Math.random() * .3 }));
  const ROCKS = Array.from({ length: 14 }, (_, i) => ({ x: (i / 13) * 2 - 1 + (Math.random() - .5) * .1, w: .06 + Math.random() * .14, h: .015 + Math.random() * .05 }));
  function drawLab(now, t, d) {
    if (t <= .001) { if (labWas) { lctx.clearRect(0, 0, LW, LH); lab.style.opacity = 0; labWas = false; } return; }
    labWas = true;
    const ez = x => x * x * (3 - 2 * x), et = ez(t), ed = ez(d), W = LW, H = LH, D = LD, tt = now / 1000;
    lab.style.opacity = Math.min(1, t * 2.2).toFixed(3);
    const g = loc;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    // camera: the chamber rises in from below, then the camera pushes in and sinks
    const zoom = .86 + et * .14 + ed * .45, rise = (1 - et) * H * .9;
    const cx = W / 2, cy = H * .44 + rise - ed * ed * H * .95, R = Math.min(W * .17, H * .26) * zoom, Hc = R * 1.85;
    const water = cy + Hc * .62;                                                     // water line (scene units)
    // backdrop
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0d1c1f'); bg.addColorStop(.55, '#12262a'); bg.addColorStop(1, '#081012');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const haze = g.createRadialGradient(cx, cy - Hc * .3, R * .2, cx, cy, R * 3.2);
    haze.addColorStop(0, 'rgba(170,220,215,.22)'); haze.addColorStop(1, 'rgba(170,220,215,0)');
    g.fillStyle = haze; g.fillRect(0, 0, W, H);
    // slabs either side (leaning in, lit on the inner edge)
    for (const side of [-1, 1]) {
      const x0 = cx + side * R * 2.3, x1 = cx + side * R * 4.6;
      g.beginPath(); g.moveTo(x0, -H * .1); g.lineTo(x1 + side * R * .6, -H * .1); g.lineTo(x1, water + R * .1); g.lineTo(x0 + side * R * .5, water + R * .1); g.closePath();
      const sg = g.createLinearGradient(x0, 0, x1, 0);
      sg.addColorStop(0, 'rgba(70,96,100,.95)'); sg.addColorStop(.25, 'rgba(34,50,54,.97)'); sg.addColorStop(1, 'rgba(14,22,24,.98)');
      g.fillStyle = sg; g.fill();
      g.strokeStyle = 'rgba(180,220,220,.18)'; g.lineWidth = 1.5 * D; g.stroke();
    }
    // cables: from the crown, sagging out to the slabs
    const topY = cy - Hc / 2, botY = cy + Hc / 2, rot = tt * .12;
    g.lineCap = 'round';
    for (const c of CABLES) {
      const ax = cx + Math.cos(c.a + rot * .2) * R * .9, ay = topY + Math.sin(c.a) * R * .12;
      const side = Math.cos(c.a) >= 0 ? 1 : -1, bx = cx + side * R * (c.out + .9), by = topY - R * (.1 + c.lift);
      const mx = (ax + bx) / 2, my = Math.max(ay, by) + R * c.sag * 2.2;
      g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(mx, my, bx, by);
      g.strokeStyle = 'rgba(10,16,18,.85)'; g.lineWidth = R * .035; g.stroke();
      g.strokeStyle = 'rgba(200,230,225,.35)'; g.lineWidth = R * .01; g.stroke();
    }
    // plinth + base disc
    const ell = (y, rx, ry, fill, stroke, lw) => { g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, 6.283); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
    ell(botY + R * .16, R * 1.35, R * .26, 'rgba(16,24,26,.95)', 'rgba(190,225,225,.3)', 1.5 * D);
    ell(botY + R * .05, R * 1.12, R * .2, 'rgba(30,42,44,.95)', 'rgba(210,240,235,.45)', 1.5 * D);
    // back bars of the cage
    const BARS = 18, bar = (k, front) => {
      const a = k / BARS * 6.283 + rot, x = cx + Math.cos(a) * R, isFront = Math.sin(a) > 0;
      if (isFront !== front) return;
      const zl = Math.sin(a) * .5 + .5;
      g.beginPath(); g.moveTo(x, topY + Math.sin(a) * R * .16); g.lineTo(x, botY + Math.sin(a) * R * .16);
      g.strokeStyle = `rgba(${200 + zl * 40},${230 + zl * 20},${230},${front ? .55 + zl * .35 : .18})`; g.lineWidth = (front ? 2.2 : 1.4) * D * zoom; g.stroke();
    };
    for (let k = 0; k < BARS; k++) bar(k, false);
    ell(topY, R, R * .16, null, 'rgba(200,235,230,.3)', 1.5 * D);
    // the particle ring, turning inside the cage
    g.globalCompositeOperation = 'lighter';
    const ry = Math.sin(tt * .22) * .55, rx = .38 + Math.sin(tt * .31) * .18, cyR = Math.cos(ry), syR = Math.sin(ry), cxR = Math.cos(rx), sxR = Math.sin(rx), RR = R * .95;
    for (const q of RINGP) {
      const u = q.u + tt * .25, r0 = 1 + q.rr * Math.cos(q.v);
      let x = Math.cos(u) * r0 * .55, y = Math.sin(u) * r0 * .55, z = q.rr * Math.sin(q.v) * .55;
      const x1 = x * cyR + z * syR, z1 = -x * syR + z * cyR, y1 = y * cxR - z1 * sxR, z2 = y * sxR + z1 * cxR;
      const k = 3 / (3 - z2), px = cx + x1 * RR * k, py = cy - R * .05 + y1 * RR * k;
      const hue = (q.h * 360 + u * 40 + tt * 30) % 360, a = Math.max(.18, Math.min(.95, .55 + z2 * .6));
      g.fillStyle = `hsla(${hue | 0},85%,72%,${a.toFixed(2)})`;
      const w = q.s * k * D * zoom; g.fillRect(px - w / 2, py - w / 2, w, w);
    }
    g.globalCompositeOperation = 'source-over';
    // front bars + crown + glass sheen
    for (let k = 0; k < BARS; k++) bar(k, true);
    ell(topY, R * 1.04, R * .17, 'rgba(26,36,38,.35)', 'rgba(230,250,245,.7)', 2 * D);
    ell(topY - R * .08, R * .78, R * .12, 'rgba(18,26,28,.9)', 'rgba(220,245,240,.55)', 1.5 * D);
    ell(botY, R * 1.02, R * .17, null, 'rgba(230,250,245,.6)', 2 * D);
    const sheen = g.createLinearGradient(cx - R, 0, cx + R, 0);
    sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(.3, 'rgba(255,255,255,.06)'); sheen.addColorStop(.36, 'rgba(255,255,255,0)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sheen; g.fillRect(cx - R, topY, R * 2, Hc);
    // rocks along the water line
    for (const r of ROCKS) {
      const x = cx + r.x * R * 3.4, w = r.w * R * 3, h = r.h * R * 6;
      g.beginPath(); g.ellipse(x, water, w, h, 0, Math.PI, 0); g.fillStyle = 'rgba(40,58,60,.95)'; g.fill();
      g.strokeStyle = 'rgba(190,225,220,.25)'; g.lineWidth = 1.2 * D; g.stroke();
    }
    // compose: scene above the water, its rippled mirror below
    const L = lctx; L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, W, H);
    const wl = Math.max(0, Math.min(H, water));
    if (wl > 0) L.drawImage(labOff, 0, 0, W, wl, 0, 0, W, wl);
    if (wl < H) {
      L.fillStyle = '#060c0e'; L.fillRect(0, wl, W, H - wl);
      const strip = Math.max(2, Math.round(3 * D));
      L.globalAlpha = .42;
      for (let y = wl; y < H; y += strip) {
        const dy = y - water, sy = water - dy - strip;                                   // mirrored source row
        if (sy < 0) break;
        const off = Math.sin(dy * .045 + tt * 2.2) * (2 + dy * .02) * D;               // ripples grow with distance
        L.drawImage(labOff, 0, sy, W, strip, off, y, W, strip);
      }
      L.globalAlpha = 1;
      const wg = L.createLinearGradient(0, wl, 0, H);
      wg.addColorStop(0, 'rgba(6,12,14,.15)'); wg.addColorStop(1, 'rgba(6,12,14,.85)');
      L.fillStyle = wg; L.fillRect(0, wl, W, H - wl);
      L.fillStyle = 'rgba(210,240,235,.35)'; L.fillRect(0, wl, W, 1.2 * D);              // bright water line
    }
    // diving: the water line climbs past the screen; below it all goes deep and calm for the outro
    if (d > 0) {
      const deep = L.createLinearGradient(0, 0, 0, H);
      deep.addColorStop(0, `rgba(6,12,14,${(ed * .9).toFixed(3)})`); deep.addColorStop(1, `rgba(4,8,10,${Math.min(1, ed * 1.1).toFixed(3)})`);
      L.fillStyle = deep; L.fillRect(0, 0, W, H);
    }
  }
  // soft bubbles like the showreel's: small, see-through, gentle colours, a few loose clusters + scattered singles
  const BUB_COLS = [[214, 204, 140], [196, 160, 214], [168, 128, 200], [214, 140, 176], [150, 186, 222], [200, 204, 212]];
  const bubTint = () => { const c = BUB_COLS[Math.random() * BUB_COLS.length | 0]; return c.map(v => v * (.85 + Math.random() * .2)); };
  const cardBubbles = [], phone = innerWidth < 760;   // phones: a smaller screen needs fewer bubbles to look as full
  for (let c = 0; c < (phone ? 5 : 8); c++) {
    const cx = Math.random() * 2.4 - 1.2, cy = Math.random() * 1.1 - .05, cz = Math.random(), col = BUB_COLS[c % BUB_COLS.length];
    for (let i = 0; i < (phone ? 16 : 26); i++) cardBubbles.push({ x: cx + gauss() * .16, y: cy + gauss() * .1, z: Math.min(1, Math.max(0, cz + gauss() * .2)), ph: Math.random() * 6.28,
      r: .7 + Math.random() * 1.1, a: .38 + Math.random() * .32, c: col.map(v => v * (.85 + Math.random() * .2)) });
  }
  for (let i = 0; i < (phone ? 70 : 150); i++) cardBubbles.push({ x: Math.random() * 2.6 - 1.3, y: Math.random() * 1.2 - .1, z: Math.random(), ph: Math.random() * 6.28,
    r: .8 + Math.random() * 1.5, a: .3 + Math.random() * .32, c: bubTint() });
  cardBubbles.sort((p, q) => p.z - q.z);

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let target = 0, smooth = 0, mx = 0, my = 0, cx = 0, cy = 0, active = -1, lastScroll = 0;

  // Card style toggle: "video" (reel inside each card) or "classic" (code + light streaks); remembered per viewer
  const styleBtns = [...document.querySelectorAll('.cardstyle button')];
  let cardStyle = 'video';
  function setCardStyle(st) {
    cardStyle = st;
    document.body.classList.toggle('cards-classic', st === 'classic');
    styleBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.style === st)));
    cardVids.forEach((v, i) => { if (st === 'video' && i === active) v.play().catch(() => {}); else v.pause(); });
    try { localStorage.setItem('gm-card-style', st); } catch (e) {}
  }
  styleBtns.forEach(b => b.addEventListener('click', () => setCardStyle(b.dataset.style)));
  let savedStyle = null;
  try { savedStyle = localStorage.getItem('gm-card-style'); } catch (e) {}
  setCardStyle('video');   // Classic style removed: the cards always show the reel

  // jump the page underneath straight to card i (no animation) so open/close lines up with it
  function snapToCard(i) {
    const y = (INTRO + i * PER) * SU;
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else setY(y);
    target = y / SU; smooth = target; ringX = i; ringV = 0;
  }
  addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / IH - .5; });
  const read = () => { target = getY() / SU; lastScroll = performance.now(); };
  (sc || window).addEventListener('scroll', read, { passive: true });
  addEventListener('resize', read);
  read();

  // Spring state for the ring (cards + spine rotation)
  let ringX = -1, ringV = 0, heroY = 0, lastShowRing = 0;
  const STIFF = .05, DAMP = .84;           // lower damping = more bounce

  // write a style only when its value changed: the frame used to rewrite every card, plane and shine on every frame
  const setSt = (el, k, v) => { const c = el._st || (el._st = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } };
  const setVar = (el, k, v) => { const c = el._st || (el._st = {}); if (c[k] !== v) { c[k] = v; el.style.setProperty(k, v); } };
  function frame(time) {
    if (lenis) lenis.raf(time);
    if (stopped) return; if (bus.detailFull) { requestAnimationFrame(frame); return; }   // service page covers everything: skip the 3D scene
    // All layout reads happen here, before this frame writes any styles: reading a rectangle after a style write makes
    // the browser redo layout on the spot, every frame. Positions are last frame's, corrected below where it matters.
    const trR = heroTitle.getBoundingClientRect(), slotR = coinSlot.getBoundingClientRect(), metaB = innerWidth < 760 ? heroMeta.getBoundingClientRect().bottom : 0, heroYWas = heroY;
    cardRects = lastShowRing > .05 ? faces.filter((f, i) => +cardEls[i].style.opacity > .15).map(f => f.getBoundingClientRect()) : [];
    const hole = active >= 0 && lastShowRing > .9 ? faces[Math.round(clamp(ringX, 0, N - 1))].getBoundingClientRect() : null;
    const now = performance.now();
    smooth += (target - smooth) * (reduce ? 1 : lenis ? .2 : .075);
    cx += (mx - cx) * .05; cy += (my - cy) * .05;
    const s = smooth;

    // Ring target follows scroll; once scrolling stops it snaps to the nearest card
    let ringTarget = clamp(target - INTRO, -1.2, N - 1 + 1.2) / PER;
    if (now - lastScroll > 260 && ringTarget > -.5 && ringTarget < N - .5) ringTarget = Math.round(ringTarget);
    if (reduce) { ringX = ringTarget; ringV = 0; }
    else { ringV = (ringV + (ringTarget - ringX) * STIFF) * DAMP; ringX += ringV; }

    // Spine turns with the ring (same spring), planes cross-fade so it reads as one rotating object
    const spinAng = -ringX * STEP;
    const weights = planes.map((_, k) => Math.pow(Math.abs(Math.cos((k * 180 / P + spinAng) * Math.PI / 180)), 10));
    const wMax = Math.max(...weights);
    planes.forEach((img, k) => {
      const o = weights[k] / wMax;
      setSt(img, 'visibility', o < .03 ? 'hidden' : 'visible');   // skip invisible planes (perf)
      if (o < .03) return;
      setSt(img, 'transform', `translate(-50%, -50%) rotateY(${(k * 180 / P + spinAng).toFixed(2)}deg)`);
      setSt(img, 'opacity', o.toFixed(3));
    });

    const pos = ringX;
    const introT = clamp((s - 2.85) / 1, 0, 1);             // 0→1 as the cards rise in under the ABOUT text
    const labS = INTRO + (N - 1) * PER + .35;                 // after the last card: cards rise away, the chamber rises in, then the camera sinks below the water
    const labT = 0, dive = 0;   // chamber scene removed: the outro follows the last card again
    const outroT = clamp((s - labS) / (OUTRO * .6), 0, 1);
    const R = Math.min(780, innerWidth * .82);

    // Whole world: camera pulls in after intro, tilts with mouse
    const textOn = 1 - clamp((s - 3.6) / .5, 0, 1);          // ABOUT headline still on screen (cards stay small + low until it leaves)
    const camZ = -600 - (1 - introT) * 250 - outroT * 250 - textOn * 330;   // smaller, lower cards while the headline is parked above
    const worldY = ((1 - introT) * 65 + introT * textOn * 27) * IH / 100 + outroT * -40 - labT * labT * IH * 1.25;   // cards + spine lift away into the chamber's roof   // ring rises from below; sits a little lower under the parked headline
    world.style.transform =
      `translate3d(0, ${worldY}px, ${camZ}px) rotateX(${cy * -5}deg) rotateY(${cx * 8}deg)`;

    // Cards on a helix: previous card sits higher-left, next lower-right
    const showRing = introT * (1 - outroT) * (1 - clamp((labT - .55) / .4, 0, 1));
    cardEls.forEach((el, i) => {
      const d = i - pos;
      const ang = d * STEP;
      const ad = Math.abs(d);
      const y = d * 110 + Math.sin(now / 1400 + i) * 6;
      const tilt = -d * 3 - ringV * 40;
      const op = clamp(1.7 - ad * .56, 0, 1) * showRing;      // cards 3+ away (behind the spine) fade out
      setSt(el, 'visibility', op < .01 ? 'hidden' : 'visible');
      if (op < .01) { setSt(el, 'opacity', '0'); return; }   // hidden cards: nothing else to update
      setSt(el, 'opacity', op.toFixed(3));
      setSt(el, 'transform', `rotateY(${ang.toFixed(2)}deg) translateZ(${R}px) translateY(${y.toFixed(1)}px) rotateY(${(-ang * .15).toFixed(2)}deg) rotateZ(${tilt.toFixed(2)}deg) rotateX(${(ringV * -60).toFixed(2)}deg)`);
      setVar(faces[i], '--sheen', `${clamp(-d * 120, -120, 120).toFixed(0)}%`);
      setSt(shades[i], 'opacity', (Math.min(ad, 2) * .22).toFixed(3));
    });

    const cur = showRing > .5 ? clamp(Math.round(pos), 0, N - 1) : -1;
    if (cur !== active) {
      active = cur;
      cardEls.forEach((el, i) => el.classList.toggle('active', i === active));
      lis.forEach((li, i) => li.classList.toggle('on', i === active));
      cardVids.forEach((v, i) => { if (i === active && cardStyle === 'video') v.play().catch(() => {}); else v.pause(); });
      if (active >= 0 && !reduce) {
        const el = cardEls[active];
        el.classList.remove('glitch'); void el.offsetWidth; el.classList.add('glitch');   // RGB-split title glitch
        scramble(el.querySelector('h2'));
      }
    }

    // ---- Intro sequence (s: 0 → 4) ----
    // 0–1.4    foggy room, glass coin on its wire (turns only when you scroll)
    // 0.25–1.6 showreel gathers out of particles behind the coin
    // 1.4–2.1  camera drops: reel scene slides up and away, ABOUT text rises from below,
    //          coin leaves its wire, turns edge-on and lands big over the headline
    // 2.1–3    about section holds (coin keeps turning slowly)
    // 3–3.5    about slides out, coin flies past camera, spine + cards take over
    const vh = IH / 100, vw = innerWidth / 100;
    const ease = t => t * t * (3 - 2 * t);
    const b = clamp(s - 1, 0, 1);
    const toAbout = ease(clamp((s - 1.3) / .8, 0, 1));                 // coin lands exactly when the text stops
    const e = clamp((s - 3.3) / .4, 0, 1);                  // coin shatters (glitches out) above the first card

    // ABOUT: scrolls in 1:1, holds, then only nudges up and stays on top while the cards rise beneath it
    // then: nudges up while the first card rises beneath it (2.85–3.6), and finally scrolls out the top (3.6–4.1)
    const aboutY0 = s < 2.1 ? (2.1 - s) * 100 : s > 2.85 ? -(ease(clamp((s - 2.85) / .75, 0, 1)) * 24 + ease(clamp((s - 3.6) / .5, 0, 1)) * 80) : 0;
    const aboutFade = innerWidth < 760 ? clamp(-aboutY0 / 12, 0, 1) : 0;
    const hIn = 1 - clamp(aboutY0 / 100, 0, 1);            // 0 = below the screen, 1 = in place (or leaving)
    heroY = aboutY0 * vh;
    hero2.style.transform = `translateY(${heroY}px)`;
    hero2.style.opacity = 1 - aboutFade;
    hero2.style.visibility = Math.abs(aboutY0) >= 100 || aboutFade >= 1 ? 'hidden' : 'visible';
    if (hIn > .55 && !heroShown) { heroShown = true; hero2.classList.add('on'); if (!reduce) heroLines.forEach((l, i) => setTimeout(() => scramble(l), i * 120)); }
    if (hIn < .1 && heroShown) { heroShown = false; hero2.classList.remove('on'); }

    // coin: from its wire (centre) to the headline (lands over the end of the first words)
    const dY = heroY - heroYWas;   // the title and the coin slot move with hero2: shift last frame's rectangles by its move
    const tr = { top: trR.top + dY, height: trR.height, bottom: trR.bottom + dY, left: trR.left, right: trR.right };
    const narrow = innerWidth < 760;
    const slot = { top: slotR.top + dY, bottom: slotR.bottom + dY, left: slotR.left, width: slotR.width, height: slotR.height };
    const below = metaB + dY;   // phones: the coin sits centred in the free space under the text, not over it
    const aboutX = narrow ? innerWidth / 2 : slot.left + slot.width * .3;      // overlaps the last letters, like the reference
    const aboutY = narrow ? (below + IH) / 2 : tr.top + tr.height * .5;
    const startU = Math.min(120, 23 * vw) * (1 + b * .35);
    const aboutU = narrow ? Math.max(40, Math.min(24 * vw, (IH - below) * .3)) : Math.min(slot.width * .66, tr.height * .52, 20 * vh);
    const drop = ease(clamp((s - 2.85) / .6, 0, 1));          // coin slides down off the text into the card ring
    const coinX = (innerWidth / 2 + (aboutX - innerWidth / 2) * toAbout) * (1 - drop) + innerWidth / 2 * drop;
    const coinY = ((IH / 2 - (1 - b) * 6 * vh) * (1 - toAbout) + aboutY * toAbout) * (1 - drop) + IH * .44 * drop;
    // lands edge-on, then turns to face you while the section holds
    const turn = s <= .7 ? ease(clamp(s / .7, 0, 1)) * .5 * Math.PI : s <= 2.1 ? (.5 + (s - .7) / 1.4) * Math.PI : 1.5 * Math.PI + ease(clamp((s - 2.1) / .55, 0, 1)) * .5 * Math.PI + Math.max(0, s - 2.85) * .4 * Math.PI;
    const grow = 1 + .22 * ease(clamp((s - 2.1) / .55, 0, 1));
    const shake = e > 0 && e < 1 ? (Math.random() - .5) * 46 * e : 0;   // glitchy break-up
    if (e > .12 && !shattered) { shattered = true; if (!reduce) heroLines.forEach(l => scramble(l)); }
    if (e === 0) shattered = false;
    const strandOp = 1 - clamp((s - 1.45) / .4, 0, 1);      // wire stays on a little longer as the coin starts down
    drawCoin(coinX + shake, coinY + shake * .3, (startU + (aboutU - startU) * toAbout) * grow * (1 - .3 * drop) * (1 + e * .35), turn, 1 - e, strandOp);

    // ABOUT panel: its sloped top edge rides ~22vh above the headline as it scrolls in, then rises past
    // the top of the screen so the ABOUT section sits full screen over the reel
    const ledgeVH = s < 2.1 ? 22 + (2.1 - s) * 100 : 22 - ease(clamp((s - 2.1) / .35, 0, 1)) * 55;
    const covered = clamp((s - 2.15) / .25, 0, 1);
    const vidIn = clamp((s - .5) / .3, 0, 1), vidOp = vidIn * vidIn * (3 - 2 * vidIn) * (1 - covered);   // intro holds for the first couple of scroll steps, then the reel eases in slowly
    const aboutPanelOp = (ledgeVH < 108 ? 1 : 0) * (1 - clamp((s - 3.6) / .5, 0, 1));   // fades as the cards take over
    if (vidOp > .01 || aboutPanelOp > .01) {
      if (vidOp > .01) {
        if (reelOn && reel.paused) reel.play().catch(() => {});
        fillSource(now, s);
      } else if (reelOn && !reel.paused) reel.pause();
      drawVid(now, s, vidOp, ledgeVH, aboutPanelOp);
    } else {
      clearVid();
      if (reelOn && !reel.paused) reel.pause();                 // save CPU when it's off screen
    }
    // light haze over the reel; gone once the ABOUT panel arrives
    fogtop.style.opacity = (1 - .45 * clamp((s - .3) / .4, 0, 1)) * (1 - clamp((s - 1.4) / .6, 0, 1));

    introbg.style.opacity = 1 - clamp((s - 2.1) / .4, 0, 1);
    spineEl.style.opacity = clamp((s - 3.5) / .6, 0, 1) * (1 - clamp((labT - .3) / .4, 0, 1)) * (1 - outroT);   // no spine behind the chamber or the outro
    if (document.body.classList.contains('home-v2')) {
      if (s > .6 || (reelOn && performance.now() > 4000)) chessLoad();   // after the opening reel has its bandwidth (or once the visitor scrolls)
      const cs = 3.3, ce = labS + .6;                               // the chess turns over the whole cards section
      drawChess(clamp((s - cs) / (ce - cs), 0, 1), +spineEl.style.opacity, labT * labT * IH * 1.25);
    } else if (chessCv.style.opacity !== '0') chessCv.style.opacity = 0;
    const aboutOn = clamp((s - 1.6) / .4, 0, 1) * (1 - clamp((s - 3.4) / .5, 0, 1));
    ctx.globalAlpha = (.35 + .65 * introT) * (1 - aboutOn);   // no particles behind the "Creative Digital Marketing" section
    hint.style.opacity = 1 - clamp(s * 3, 0, 1);
    const sideOp = showRing * clamp((s - 3.6) / .4, 0, 1) * (1 - clamp(labT / .35, 0, 1));   // menu fades in as the cards settle
    side.style.opacity = sideOp; side.style.pointerEvents = sideOp > .05 ? '' : 'none';   // once faded it must not catch clicks (it sits over the outro's Previous button)
    outro.style.opacity = outroT;
    outro.classList.toggle('live', outroT > .6);
    drawLab(now, labT, dive);
    ctx.canvas.style.opacity = (1 - clamp((labT - .4) / .5, 0, 1)) * (1 - outroT);   // no dust/bubbles on the last section
    outro.style.transform = `scale(${.94 + outroT * .06})`;

    lastShowRing = showRing;
    drawDust(spinAng * Math.PI / 180, camZ, worldY, now, hole, s, ringX, ringV);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // what the open page needs from the scene
  bus.cardRect = cardRect;
  bus.snapToCard = snapToCard;
  bus.pauseScene = () => { if (lenis) lenis.stop(); cardVids.forEach(v => v.pause()); if (reelOn) reel.pause(); };
  bus.resumeScene = () => { if (lenis) lenis.start(); if (cardStyle === 'video' && active >= 0) cardVids[active].play().catch(() => {}); };
  bus.scrollToEnd = () => scrollToY((sc || document.documentElement).scrollHeight);
  return () => { stopped = true; if (lenis) lenis.destroy(); };
}
