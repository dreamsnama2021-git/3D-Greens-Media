// Mouse effect Option 2: GPU fluid (stable fluids). Moving the mouse pushes velocity and ink into the fluid; the ink swirls
// (vorticity), keeps flowing after the mouse stops and slowly dissolves. Bubbles spill off the stroke and ride along.
export function startFluid() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const touch = !matchMedia('(pointer: fine)').matches;   // phones / tablets: the finger that scrolls draws the fluid, at a lighter resolution
  const cv = document.createElement('canvas'); cv.id = 'fluid'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) { cv.remove(); return () => {}; }
  gl.getExtension('OES_texture_float_linear');
  const SIM = touch ? 96 : 128, DYE = touch ? 256 : 512;
  const vs = `#version 300 es
    in vec2 aPos; out vec2 vUv, vL, vR, vT, vB; uniform vec2 texel;
    void main(){ vUv = aPos * .5 + .5; vL = vUv - vec2(texel.x, 0.); vR = vUv + vec2(texel.x, 0.); vT = vUv + vec2(0., texel.y); vB = vUv - vec2(0., texel.y); gl_Position = vec4(aPos, 0., 1.); }`;
  const fs = {
    splat: `uniform sampler2D uTarget; uniform float aspect, radius; uniform vec3 color; uniform vec2 point;
      void main(){ vec2 p = vUv - point; p.x *= aspect; vec3 s = exp(-dot(p, p) / radius) * color; o = vec4(texture(uTarget, vUv).xyz + s, 1.); }`,
    advect: `uniform sampler2D uVelocity, uSource; uniform vec2 texel; uniform float dt, dissipation;
      void main(){ vec2 c = vUv - dt * texture(uVelocity, vUv).xy * texel; o = texture(uSource, c) / (1. + dissipation * dt); o.a = 1.; }`,
    divergence: `uniform sampler2D uVelocity;
      void main(){ float L = texture(uVelocity, vL).x, R = texture(uVelocity, vR).x, T = texture(uVelocity, vT).y, B = texture(uVelocity, vB).y;
        vec2 C = texture(uVelocity, vUv).xy; if (vL.x < 0.) L = -C.x; if (vR.x > 1.) R = -C.x; if (vT.y > 1.) T = -C.y; if (vB.y < 0.) B = -C.y;
        o = vec4(.5 * (R - L + T - B), 0., 0., 1.); }`,
    curl: `uniform sampler2D uVelocity;
      void main(){ float L = texture(uVelocity, vL).y, R = texture(uVelocity, vR).y, T = texture(uVelocity, vT).x, B = texture(uVelocity, vB).x; o = vec4(.5 * (R - L - T + B), 0., 0., 1.); }`,
    vorticity: `uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
      void main(){ float L = texture(uCurl, vL).x, R = texture(uCurl, vR).x, T = texture(uCurl, vT).x, B = texture(uCurl, vB).x, C = texture(uCurl, vUv).x;
        vec2 f = .5 * vec2(abs(T) - abs(B), abs(R) - abs(L)); f /= length(f) + .0001; f *= curl * C; f.y *= -1.;
        vec2 v = texture(uVelocity, vUv).xy + f * dt; o = vec4(clamp(v, -1000., 1000.), 0., 1.); }`,
    pressure: `uniform sampler2D uPressure, uDivergence;
      void main(){ float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x, T = texture(uPressure, vT).x, B = texture(uPressure, vB).x, d = texture(uDivergence, vUv).x;
        o = vec4((L + R + B + T - d) * .25, 0., 0., 1.); }`,
    gradient: `uniform sampler2D uPressure, uVelocity;
      void main(){ float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x, T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
        vec2 v = texture(uVelocity, vUv).xy - vec2(R - L, T - B); o = vec4(v, 0., 1.); }`,
    clear: `uniform sampler2D uTexture; uniform float value; void main(){ o = value * texture(uTexture, vUv); }`,
    display: `uniform sampler2D uTexture;
      void main(){ vec3 c = texture(uTexture, vUv).rgb; float a = clamp(max(c.r, max(c.g, c.b)), 0., 1.);
        vec3 col = c / max(a, .0001); o = vec4(col * a * .85, a * .85); }`
  };
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const vsh = compile(gl.VERTEX_SHADER, vs);
  const prog = body => {
    const p = gl.createProgram(); gl.attachShader(p, vsh);
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float; precision highp sampler2D;\nin vec2 vUv, vL, vR, vT, vB; out vec4 o;\n${body}`));
    gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  };
  let P; try { P = Object.fromEntries(Object.entries(fs).map(([k, v]) => [k, prog(v)])); } catch (e) { cv.remove(); return () => {}; }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  const ibuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0);
  const fbo = (w, h) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, f, w, h, tx: [1 / w, 1 / h], bind(unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); return unit; } };
  };
  const dbl = (w, h) => { let a = fbo(w, h), b = fbo(w, h); return { get r() { return a; }, get w() { return b; }, swap() { [a, b] = [b, a]; } }; };
  let simW, simH, dyeW, dyeH, vel, dye, div, curlT, pres;
  const init = () => {
    const ar = innerWidth / innerHeight;
    simW = Math.round(ar >= 1 ? SIM * ar : SIM); simH = Math.round(ar >= 1 ? SIM : SIM / ar);
    dyeW = Math.round(ar >= 1 ? DYE * ar : DYE); dyeH = Math.round(ar >= 1 ? DYE : DYE / ar);
    vel = dbl(simW, simH); dye = dbl(dyeW, dyeH); div = fbo(simW, simH); curlT = fbo(simW, simH); pres = dbl(simW, simH);
  };
  let sw = 0, sh = 0;
  const size = () => {   // the phone browser bar sliding in / out (a small height change) must not wipe the fluid
    if (sw && innerWidth === sw && Math.abs(innerHeight - sh) < 160) return;
    sw = innerWidth; sh = innerHeight;
    const d = touch ? 1 : Math.min(1.5, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; init(); };
  size(); addEventListener('resize', size);
  const blit = target => {
    if (target) { gl.viewport(0, 0, target.w, target.h); gl.bindFramebuffer(gl.FRAMEBUFFER, target.f); }
    else { gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  };
  const use = (pr, texel) => { gl.useProgram(pr.p); if (pr.u.texel) gl.uniform2f(pr.u.texel, texel[0], texel[1]); return pr.u; };
  const COLS = [[0.10, 0.85, 0.75], [0.45, 0.75, 0.12], [0.20, 0.55, 0.95], [0.05, 0.6, 0.65]];
  let ci = 0, px = null, py = null, active = false, idleT = 0, last = performance.now(), running = false;
  const splat = (x, y, dx, dy, col) => {
    let u = use(P.splat, vel.r.tx);
    gl.uniform1i(u.uTarget, vel.r.bind(0)); gl.uniform1f(u.aspect, innerWidth / innerHeight); gl.uniform2f(u.point, x / innerWidth, 1 - y / innerHeight);
    gl.uniform3f(u.color, dx, -dy, 0); gl.uniform1f(u.radius, .0028); blit(vel.w); vel.swap();
    u = use(P.splat, dye.r.tx);
    gl.uniform1i(u.uTarget, dye.r.bind(0)); gl.uniform3f(u.color, col[0], col[1], col[2]); gl.uniform1f(u.radius, .0024); blit(dye.w); dye.swap();
  };
  const step = dt => {
    gl.disable(gl.BLEND);
    let u = use(P.curl, vel.r.tx); gl.uniform1i(u.uVelocity, vel.r.bind(0)); blit(curlT);
    u = use(P.vorticity, vel.r.tx); gl.uniform1i(u.uVelocity, vel.r.bind(0)); gl.uniform1i(u.uCurl, curlT.bind(1)); gl.uniform1f(u.curl, 28); gl.uniform1f(u.dt, dt); blit(vel.w); vel.swap();
    u = use(P.divergence, vel.r.tx); gl.uniform1i(u.uVelocity, vel.r.bind(0)); blit(div);
    u = use(P.clear, pres.r.tx); gl.uniform1i(u.uTexture, pres.r.bind(0)); gl.uniform1f(u.value, .8); blit(pres.w); pres.swap();
    u = use(P.pressure, pres.r.tx); gl.uniform1i(u.uDivergence, div.bind(0));
    for (let i = 0, n = touch ? 10 : 18; i < n; i++) { gl.uniform1i(u.uPressure, pres.r.bind(1)); blit(pres.w); pres.swap(); }
    u = use(P.gradient, vel.r.tx); gl.uniform1i(u.uPressure, pres.r.bind(0)); gl.uniform1i(u.uVelocity, vel.r.bind(1)); blit(vel.w); vel.swap();
    u = use(P.advect, vel.r.tx); gl.uniform1i(u.uVelocity, vel.r.bind(0)); gl.uniform1i(u.uSource, vel.r.bind(0)); gl.uniform1f(u.dt, dt); gl.uniform1f(u.dissipation, .25); blit(vel.w); vel.swap();
    u = use(P.advect, vel.r.tx); gl.uniform1i(u.uVelocity, vel.r.bind(0)); gl.uniform1i(u.uSource, dye.r.bind(1)); gl.uniform1f(u.dt, dt); gl.uniform1f(u.dissipation, .9); blit(dye.w); dye.swap();
  };
  const render = () => {
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const u = use(P.display, [0, 0]); gl.uniform1i(u.uTexture, dye.r.bind(0)); blit(null);
  };
  // bubbles ride on top in a small 2D layer
  const bc = document.createElement('canvas'); bc.id = 'fluid-bubbles'; bc.setAttribute('aria-hidden', 'true'); document.body.appendChild(bc);
  const bx = bc.getContext('2d'); let bdpr = 1;
  const bsize = () => { bdpr = Math.min(touch ? 1.5 : 2, devicePixelRatio || 1); bc.width = innerWidth * bdpr; bc.height = innerHeight * bdpr; }; bsize(); addEventListener('resize', bsize);
  const bubbles = [];
  const frame = now => {
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    if (GM_FX.mode !== '2') { running = false; gl.clearColor(0, 0, 0, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clear(gl.COLOR_BUFFER_BIT); bx.clearRect(0, 0, bc.width, bc.height); bubbles.length = 0; return; }
    step(dt); render();
    bx.setTransform(bdpr, 0, 0, bdpr, 0, 0); bx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i]; b.life -= dt * .7; if (b.life <= 0) { bubbles.splice(i, 1); continue; }
      b.vx *= .95; b.vy = b.vy * .95 - 5 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const a = Math.min(1, b.life * 1.5);
      bx.strokeStyle = `rgba(150,240,255,${(a * .9).toFixed(3)})`; bx.fillStyle = `rgba(120,230,255,${(a * .35).toFixed(3)})`; bx.lineWidth = 1;
      bx.beginPath(); bx.arc(b.x, b.y, b.r, 0, Math.PI * 2); bx.fill(); bx.stroke();
    }
    idleT += dt;
    if (idleT < 6 || bubbles.length) requestAnimationFrame(frame);   // keep flowing a while after the mouse stops, then rest
    else { running = false; render(); }
  };
  const stroke = (x, y) => {
    if (GM_FX.mode !== '2') return;
    if (px === null) { px = x; py = y; return; }
    const dx = x - px, dy = y - py, d = Math.hypot(dx, dy); px = x; py = y;
    if (d < .5) return;
    ci = (ci + d * .004) % COLS.length;
    const c = COLS[Math.floor(ci)], k = .35 + Math.min(1, d / 40) * .5;
    splat(x, y, dx * 6, dy * 6, [c[0] * k, c[1] * k, c[2] * k]);
    const nb = Math.min(6, 1 + Math.floor(d / 10));
    for (let i = 0; i < nb; i++) {
      const ang = Math.atan2(dy, dx) + (Math.random() < .5 ? 1 : -1) * Math.PI / 2 + (Math.random() - .5), v = 15 + Math.random() * 55;
      bubbles.push({ x: x + Math.cos(ang) * (8 + Math.random() * 20), y: y + Math.sin(ang) * (8 + Math.random() * 20), vx: Math.cos(ang) * v + dx * .5, vy: Math.sin(ang) * v + dy * .5, r: 1.5 + Math.random() * 3.5, life: 1 });
    }
    if (bubbles.length > 300) bubbles.splice(0, bubbles.length - 300);
    idleT = 0;
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') stroke(e.clientX, e.clientY); }, { passive: true });
  if (touch) {   // a finger scrolling or swiping the page drags the ink along
    addEventListener('touchstart', e => { const t = e.touches[0]; if (t) { px = t.clientX; py = t.clientY; } }, { passive: true });
    addEventListener('touchmove', e => { const t = e.touches[0]; if (t) stroke(t.clientX, t.clientY); }, { passive: true });
  }
  addEventListener('gmfx', e => { if (e.detail !== '2') { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); bx.clearRect(0, 0, bc.width, bc.height); init(); } });
  return () => { cv.remove(); bc.remove(); };
}
