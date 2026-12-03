'use client';
// Small interactive sections: FAQ, gallery grid, careers tabs, contact page (three layouts), the Production page style
// switch and the Social Media banner.
import { useEffect, useRef, useState } from 'react';
import { CONTACT, pad2, tel } from '@/lib/data';
import { useDetail } from '@/components/detail/DetailShell';
import { Sec, Head } from './common';
import Bokeh from './Bokeh';

const read = (key, def) => { try { return localStorage.getItem(key) || def; } catch (e) { return def; } };
const save = (key, v) => { try { localStorage.setItem(key, v); } catch (e) {} };
const mailto = (subject, body) => { location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; };
const MAP = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

// FAQ: one answer open at a time
export function Faq({ alt, args: [items] }) {
  const ref = useRef(null);
  const onToggle = e => {
    if (!e.currentTarget.open) return;
    ref.current.querySelectorAll('details[open]').forEach(d => { if (d !== e.currentTarget) d.open = false; });
  };
  return (
    <Sec alt={alt}>
      <Head tag="FAQ" h="Frequently asked <em>questions</em>." />
      <div className="p-faq" ref={ref}>
        {items.map(([q, a], k) => <details key={k} className="rv" name="p-faq" style={{ '--d': k }} open={k === 0} onToggle={onToggle}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </Sec>
  );
}

// Gallery: photos open in the lightbox (prev / next through the set)
export function Gallery({ alt, args: [tag, imgs] }) {
  const { openLightbox } = useDetail();
  return (
    <Sec alt={alt}>
      <Head tag={tag} h="Behind the <em>scenes</em>." />
      <div className="p-gallery">
        {imgs.map((src, k) => (
          <figure key={k} className="p-shot" data-zoom={src} tabIndex={0} role="button" aria-label={`Open moment ${k + 1}`}
            onClick={() => openLightbox(imgs, k)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(imgs, k); } }}>
            <img src={src} alt={`Greens Media moment ${k + 1}`} loading="lazy" />
            <span className="p-shine" aria-hidden="true" /><figcaption><span>{pad2(k + 1)}</span><b>&#10530;&nbsp; View</b></figcaption>
          </figure>))}
      </div>
    </Sec>
  );
}

// Careers & Programs: two crystal tab cards (Join Our Team · Certificate Program) and the chosen tab's panel below
export function Careers({ alt, args: [oh, op, ph, pp, mods, status] }) {
  const [tab, setTab] = useState('jobs');
  const tabs = [['jobs', 'Join Our Team', 'See current openings &amp; apply', 'View Openings', { '--ca': 'rgba(62,82,10,.58)', '--cb': 'rgba(12,16,4,.8)', '--rim': '#b4d82a', '--cg': 'rgba(180,216,42,.3)', '--cs': '#c6ea3c' }],
    ['program', 'Certificate Program', 'Upskill with our professional courses', 'Explore Program', { '--ca': 'rgba(70,30,100,.55)', '--cb': 'rgba(28,10,44,.72)', '--rim': '#7a4bb0', '--cg': 'rgba(200,110,255,.25)', '--cs': '#ff7ad9' }]];
  const refs = useRef([]);
  return (
    <Sec alt={alt} cls="cr-sec">
      <div className="cr" data-cr="">
        <div className="cr-head rv"><h2 className="cr-title">Careers &amp; <em>Programs</em></h2><p>Explore career opportunities and professional certificate programs at <em>Greens Media</em>.</p></div>
        <div className="cr-tabs rv" style={{ '--d': 1 }} role="tablist" aria-label="Careers and programs">
          {tabs.map(([id, b, small, go, style], k) => (
            <button key={id} ref={el => { refs.current[k] = el; }} type="button" role="tab" className={`cr-tab${tab === id ? ' on' : ''}`} aria-selected={tab === id} aria-controls={`cr-${id}`}
              tabIndex={tab === id ? 0 : -1} style={style} onClick={() => setTab(id)}
              onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = (k + 1) % 2; refs.current[n].focus(); setTab(tabs[n][0]); } }}>
              <span className="t"><b>{b}</b><small dangerouslySetInnerHTML={{ __html: small }} /></span><span className="go">{go} <i>&rarr;</i></span></button>))}
        </div>
        <div className="cr-panels rv" style={{ '--d': 2 }}>
          <div className={`cr-panel${tab === 'jobs' ? ' on' : ''}`} id="cr-jobs" role="tabpanel" hidden={tab !== 'jobs'} style={{ '--ca': 'rgba(62,82,10,.5)', '--cb': 'rgba(12,16,4,.78)', '--rim': '#b4d82a', '--cg': 'rgba(180,216,42,.25)', '--cs': '#c6ea3c' }}>
            <span className="cr-ic" aria-hidden="true">&#128188;</span><h3>{oh}</h3><p>{op}</p>
            <a className="p-btn primary" href={`mailto:${CONTACT.email}?subject=Resume%20%E2%80%93%20Greens%20Media`}>Email Resume &rarr;</a></div>
          <div className={`cr-panel${tab === 'program' ? ' on' : ''}`} id="cr-program" role="tabpanel" hidden={tab !== 'program'} style={{ '--ca': 'rgba(70,30,100,.5)', '--cb': 'rgba(28,10,44,.78)', '--rim': '#7a4bb0', '--cg': 'rgba(200,110,255,.22)', '--cs': '#ff7ad9' }}>
            <span className="cr-badge">{status}</span><span className="cr-ic" aria-hidden="true">&#127891;</span><h3>{ph}</h3><p>{pp}</p>
            <ol className="cr-mods">{mods.map((m, k) => <li key={k}><b>{pad2(k + 1)}</b>{m}</li>)}</ol>
            <a className="p-btn primary" href="/contact">Enquire now &rarr;</a></div>
        </div>
      </div>
    </Sec>
  );
}

// ---- Contact page: Option 1 (cards + form + map), Option 2 (three-step enquiry), Option 3 (giant CONTACT, glowing lines)
const Arrow = () => <svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg>;
const Lines = ({ side }) => {
  const a = `ct3g${side}a`, b = `ct3g${side}b`;
  return (
    <svg className={`ct3-lines ${side}`} viewBox="0 0 330 240" aria-hidden="true"><defs>
      <linearGradient id={a} gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="106" y2="122"><stop offset="0" stopColor="#dff0e8" stopOpacity=".15" /><stop offset=".25" stopColor="#eef8f3" stopOpacity=".8" /><stop offset="1" stopColor="#cfe0d8" stopOpacity=".22" /></linearGradient>
      <linearGradient id={b} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="280" y2="0"><stop offset="0" stopColor="#cfe0d8" stopOpacity=".18" /><stop offset=".3" stopColor="#ffffff" stopOpacity=".95" /><stop offset=".5" stopColor="#dff0e8" stopOpacity=".45" /><stop offset="1" stopColor="#cfe0d8" stopOpacity=".22" /></linearGradient></defs>
      <path className="base" stroke={`url(#${a})`} d="M-10 22 Q10 22 26 38 L101 117" /><path className="base" stroke={`url(#${b})`} d="M-10 98 L70 176 Q84 190 104 190 L273 190" />
      <path className="run" d="M-10 98 L70 176 Q84 190 104 190 L273 190" /><circle cx="106" cy="122" r="6.5" /><circle cx="280" cy="190" r="6.5" /></svg>
  );
};

function Contact3() {
  const [msg, setMsg] = useState('');
  const submit = e => {
    e.preventDefault();
    const f = e.currentTarget, bad = [...f.querySelectorAll('[required]')].find(x => !x.checkValidity());
    if (bad) { setMsg('Please add your name, a valid email and a message.'); bad.focus(); return; }
    const fd = new FormData(f);
    mailto('Website enquiry – ' + fd.get('name'), `Name: ${fd.get('name')}\nEmail: ${fd.get('email')}\n\n${fd.get('msg')}`);
    setMsg('Opening your email app — just hit send.');
  };
  const card = (d, href, ic, b, small, ext) => (
    <a className="ct3-card ct3-in" style={{ '--d': d }} href={href} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>
      <span className="ic" aria-hidden="true">{ic}</span><span className="tx"><b>{b}</b><small>{small}</small></span><span className="go" aria-hidden="true"><Arrow /></span></a>);
  return (
    <div className="ct3" data-ct3="">
      <span className="ct3-glow" aria-hidden="true" />
      <Lines side="l" /><Lines side="r" />
      <div className="ct3-word" aria-hidden="true">Contact</div>
      <div className="ct3-grid">
        <div className="ct3-side">
          <span className="ct3-pill ct3-in" style={{ '--d': 0 }}><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z" /></svg></i>Contact</span>
          <h1 className="ct3-h ct3-in" style={{ '--d': 1 }}>Get in touch</h1>
          <p className="ct3-sub ct3-in" style={{ '--d': 2 }}>Have questions or ready to grow your brand online? Tell us what you need — we’ll get back with a plan.</p>
          <div className="ct3-cards">
            {card(3, `mailto:${CONTACT.email}`, <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5 12 13l8.5-6.5" /></svg>, 'Email us', CONTACT.email)}
            {card(4, `tel:${tel}`, <svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z" /></svg>, 'Call us', CONTACT.phone)}
            {card(5, MAP(CONTACT.address), <svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>, 'Our location', CONTACT.address, true)}
          </div>
        </div>
        <form className="ct3-form ct3-in" style={{ '--d': 3 }} noValidate onSubmit={submit}>
          <input name="name" required autoComplete="name" placeholder="Name" aria-label="Name" />
          <input name="email" type="email" required autoComplete="email" placeholder="Email" aria-label="Email" />
          <textarea name="msg" required placeholder="Message" aria-label="Message" />
          <button type="submit">Submit</button>
          <p className="ct3-msg" role="status" aria-live="polite">{msg}</p>
        </form>
      </div>
    </div>
  );
}

function Contact2({ opts }) {
  const [at, setAt] = useState(0), [msg, setMsg] = useState(''), [time, setTime] = useState('--:--'), [copied, setCopied] = useState('Copy');
  const formRef = useRef(null);
  useEffect(() => {
    let t;
    const tick = () => { setTime(new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' })); t = setTimeout(tick, 15000); };
    tick(); return () => clearTimeout(t);
  }, []);
  const show = k => { setAt(k); setMsg(''); };
  const ok = k => {
    const f = formRef.current;
    if (k === 0 && !f.querySelector('[name=topic]:checked')) { setMsg('Pick at least one service.'); return false; }
    if (k === 2) { const bad = [...f.querySelectorAll('[data-step="3"] [required]')].find(x => !x.checkValidity()); if (bad) { setMsg('Please add your name, a valid email and a short message.'); bad.focus(); return false; } }
    return true;
  };
  const submit = e => {
    e.preventDefault();
    if (at < 2) { if (ok(at)) show(at + 1); return; }
    if (!ok(2)) return;
    const fd = new FormData(formRef.current), topics = fd.getAll('topic').join(', ');
    mailto('Website enquiry – ' + topics, `Name: ${fd.get('name')}\nEmail: ${fd.get('email')}\nPhone: ${fd.get('phone') || '-'}\nRequirement: ${topics}\nBudget: ${fd.get('budget') || '-'}\n\n${fd.get('msg')}`);
    setMsg('Opening your email app — just hit send. Or call us on ' + CONTACT.phone + '.');
  };
  const copy = e => {
    e.preventDefault(); e.stopPropagation();
    (navigator.clipboard ? navigator.clipboard.writeText(CONTACT.email) : Promise.reject()).then(() => setCopied('Copied ✓'), () => setCopied('Select it'));
    setTimeout(() => setCopied('Copy'), 1800);
  };
  const step = k => `ct2-step${at === k ? ' on' : ''}`;
  return (
    <div className="ct2" data-ct2="">
      <div className="ct2-grid">
        <div className="ct2-side">
          <span className="p-tag">Contact us</span>
          <h1 className="ct2-h">Let’s make your brand <em>impossible</em> to ignore.</h1>
          <p className="ct2-lede">Tell us what you’re building — a website, a social presence, a shoot. We’ll come back with a plan, not a pitch.</p>
          <p className="ct2-time"><i aria-hidden="true" /><span>It’s <b data-cttime="">{time}</b> in Mumbai</span></p>
          <div className="ct2-quick">
            <a className="ct2-q" href={`mailto:${CONTACT.email}`}><span className="ic" aria-hidden="true">✉</span><small>Email us</small><b>{CONTACT.email}</b><button type="button" className="ct2-copy" onClick={copy}>{copied}</button></a>
            <a className="ct2-q" href={`tel:${tel}`}><span className="ic" aria-hidden="true">☏</span><small>Call us</small><b>{CONTACT.phone}</b><span className="go" aria-hidden="true">↗</span></a>
            <a className="ct2-q wide" href={MAP(CONTACT.address)} target="_blank" rel="noopener"><span className="ic" aria-hidden="true">⌖</span><small>Visit the studio</small><b>{CONTACT.address}</b><span className="go" aria-hidden="true">↗</span></a>
          </div>
        </div>
        <form className="ct2-form" noValidate ref={formRef} onSubmit={submit} data-at={at} style={{ '--ctp': ((at + 1) / 3).toFixed(3) }}>
          <div className="ct2-top"><span className="ct2-stepno">Step <b data-ctno="">{at + 1}</b> of 3</span><span className="ct2-bar"><i /></span></div>
          <fieldset className={step(0)} data-step="1"><legend>What can we help with?</legend><p className="ct2-hint">Pick one or more.</p>
            <div className="ct2-chips">{opts.map(o => <label key={o} className="ct2-chip"><input type="checkbox" name="topic" value={o} /><span>{o}</span></label>)}</div></fieldset>
          <fieldset className={step(1)} data-step="2" onChange={() => setTimeout(() => setAt(a => (a === 1 ? 2 : a)), 260)}><legend>What’s your budget?</legend><p className="ct2-hint">A rough range helps us shape the plan.</p>
            <div className="ct2-chips">{['Under ₹25k', '₹25k – ₹50k', '₹50k – ₹1L', '₹1L +', 'Not sure yet'].map(o => <label key={o} className="ct2-chip"><input type="radio" name="budget" value={o} /><span>{o}</span></label>)}</div></fieldset>
          <fieldset className={step(2)} data-step="3"><legend>How do we reach you?</legend>
            <div className="ct2-fields">
              <label className="ct2-f"><input name="name" required autoComplete="name" placeholder=" " /><span>Your name</span></label>
              <label className="ct2-f"><input name="email" type="email" required autoComplete="email" placeholder=" " /><span>Email</span></label>
              <label className="ct2-f"><input name="phone" type="tel" autoComplete="tel" placeholder=" " /><span>Phone (optional)</span></label>
              <label className="ct2-f wide"><textarea name="msg" rows={4} required placeholder=" " /><span>Tell us a little about the project</span></label>
            </div></fieldset>
          <p className="ct2-msg" role="status" aria-live="polite">{msg}</p>
          <div className="ct2-nav"><button type="button" className="p-btn ghost ct2-back" onClick={() => show(Math.max(0, at - 1))}>&larr; Back</button>
            <button type="button" className="p-btn primary" onClick={() => { if (ok(at)) show(Math.min(2, at + 1)); }}>Next &rarr;</button>
            <button type="submit" className="p-btn primary ct2-send">Send message &rarr;</button></div>
        </form>
      </div>
      <div className="ct2-map"><iframe title="Greens Media studio on Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${encodeURIComponent(CONTACT.address)}&z=15&output=embed`} />
        <div className="ct2-pin"><span className="p-tag">Our studio</span><b>Dahisar East, Mumbai</b><p>{CONTACT.address}</p><a className="p-btn primary" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(CONTACT.address)}`} target="_blank" rel="noopener">Get directions &rarr;</a></div></div>
    </div>
  );
}

function Contact1({ opts }) {
  const [msg, setMsg] = useState('');
  const submit = e => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { setMsg('Please fill in your name, a valid email, a requirement and a short message.'); form.reportValidity(); return; }
    const f = Object.fromEntries(new FormData(form));
    mailto('Website enquiry – ' + f.topic, `Name: ${f.name}\nEmail: ${f.email}\nPhone: ${f.phone || '-'}\nRequirement: ${f.topic}\nBudget: ${f.budget || '-'}\n\n${f.msg}`);
    setMsg('Opening your email app — just hit send. Or call us on ' + CONTACT.phone + '.');
  };
  return (
    <div className="p-contact">
      <div className="p-cinfo">
        <a className="p-ccard rv" href={`mailto:${CONTACT.email}`}><span className="ic">✉</span><span><small>Email</small><b>{CONTACT.email}</b></span></a>
        <a className="p-ccard rv" style={{ '--d': 1 }} href={`tel:${tel}`}><span className="ic">☏</span><span><small>Phone</small><b>{CONTACT.phone}</b></span></a>
        <a className="p-ccard rv" style={{ '--d': 2 }} href={MAP(CONTACT.address)} target="_blank" rel="noopener"><span className="ic">⌖</span><span><small>Studio</small><b>{CONTACT.address}</b></span></a>
        <div className="p-map rv" style={{ '--d': 3 }}><iframe title="Greens Media on Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(CONTACT.address)}&z=15&output=embed`} /></div>
      </div>
      <form className="p-form rv" style={{ '--d': 1 }} noValidate onSubmit={submit}>
        <h3>Send a message</h3>
        <label>Name<input name="name" required autoComplete="name" /></label>
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" /></label>
        <label>Requirement<select name="topic" required defaultValue=""><option value="">Select</option>{opts.map(o => <option key={o}>{o}</option>)}</select></label>
        <label className="wide">Your budget (optional)<input name="budget" /></label>
        <label className="wide">Message<textarea name="msg" rows={5} required /></label>
        <button className="p-btn primary" type="submit">Send message &rarr;</button>
        <p className="p-formmsg" role="status" aria-live="polite">{msg}</p>
      </form>
    </div>
  );
}

// the layout switch is remembered per browser; Options 2 and 3 restyle the whole page (classes on the page container)
export function Contact({ alt, args: [opts] }) {
  const { root } = useDetail();
  const [mode, setMode] = useState('1');
  useEffect(() => { setMode(read('gm-contact', '1')); }, []);
  useEffect(() => {
    const el = root.current; if (!el) return;
    el.classList.toggle('ct-v2', mode === '2'); el.classList.toggle('ct-v3', mode === '3'); save('gm-contact', mode);
  }, [mode]);
  return (
    <Sec alt={alt}>
      <div className="st-switch ct-switch" role="group" aria-label="Contact page style">
        {['1', '2', '3'].map(m => <button key={m} type="button" className={mode === m ? 'on' : undefined} onClick={() => { setMode(m); root.current.scrollTop = 0; }}>Option {m}</button>)}
      </div>
      <Contact3 />
      <Contact2 opts={opts} />
      <Contact1 opts={opts} />
    </Sec>
  );
}

// Production: page style switch — Option 1 (plain) / Option 2 (crystal backdrop) / Option 3 (glass)
export function PageStyle() {
  const { root } = useDetail();
  const [m, setM] = useState(null);
  useEffect(() => { setM(read('gm-prod-page', 'base')); }, []);
  useEffect(() => {
    if (!m) return;
    const el = root.current;
    el.classList.toggle('pg-crystal', m === 'crystal'); el.classList.toggle('pg-glass', m === 'glass'); el.classList.remove('pg-base');
    save('gm-prod-page', m);
  }, [m]);
  return (
    <>
      <div className="pg-cry" aria-hidden="true"><i className="au a1" /><i className="au a2" /><i className="au a3" /><i className="sh s1" /><i className="sh s2" /><i className="sh s3" /><i className="ln" /><i className="gl" /><b className="cr c1"><u /></b><b className="cr c2"><u /></b><b className="cr c3"><u /></b></div>
      <div className="ab-switch pg-switch" role="group" aria-label="Page style"><span>Page</span>
        {[['base', 1], ['crystal', 2], ['glass', 3]].map(([k, n]) => <button key={k} type="button" className={m === k ? 'on' : undefined} onClick={() => setM(k)}>Option {n}</button>)}
      </div>
    </>
  );
}

// Social Media banner: an interactive "social universe" — a phone with a live, auto-scrolling feed and a like counter,
// crystal cards floating around it in 3D, platform icons orbiting, notifications popping in. The scene tilts with the
// mouse; a click anywhere sends hearts flying and adds a like. Option 2 shows the showreel instead.
const FEED = [['/gallery/g02.jpg', 'Award night with the team ✨', '2.4k'], ['/gallery/g05.jpg', 'Festive celebrations 🎉', '1.8k'], ['/gallery/g12.jpg', 'Team Greens Media 💚', '3.1k'],
  ['/gallery/g07.jpg', 'Weekend offsite 🌊', '980'], ['/gallery/g11.jpg', 'Behind the edit 🎬', '1.2k'], ['/gallery/g03.jpg', 'With our clients 🤝', '2.0k']];
const EMO = ['❤️', '💖', '🔥', '👍', '😍', '💚', '✨', '🎉'];
const NOTES = [['❤', 'Riya liked your post'], ['👤', '+128 new followers'], ['💬', '“Love this!” — Aman'], ['🔁', 'Your reel was shared 42 times'], ['📈', 'Reach up 150% this week'], ['⭐', 'New 5-star Google review']];

export function SmHero({ c, d, title }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('1');
  useEffect(() => { setMode(read('gm-sm-banner', '1')); }, []);
  useEffect(() => {
    const vid = ref.current.querySelector('.sm-media video');
    if (mode === '2') { vid.preload = 'auto'; vid.play().catch(() => {}); } else vid.pause();
    save('gm-sm-banner', mode);
  }, [mode]);
  useEffect(() => {
    const hero = ref.current, vid = hero.querySelector('.sm-media video'), media = hero.querySelector('.sm-media');
    const scene = hero.querySelector('.sm-scene'), burst = hero.querySelector('.sm-burst'), countEl = hero.querySelector('[data-smcount]'), toasts = hero.querySelector('.sm-toasts');
    const v2 = () => hero.classList.contains('v2');
    vid.addEventListener('canplay', () => { if (v2() && vid.paused) vid.play().catch(() => {}); });
    let likes = 12480;
    const showCount = () => { countEl.textContent = likes.toLocaleString('en-IN'); countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump'); setTimeout(() => countEl.classList.remove('bump'), 260); };
    const move = e => {
      const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
      if (v2()) { media.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg'); media.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg'); }
      scene.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg'); scene.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      scene.style.setProperty('--mx', x.toFixed(3)); scene.style.setProperty('--my', y.toFixed(3));
    };
    const leave = () => { media.style.setProperty('--ry', 0); media.style.setProperty('--rx', 0); ['--rx', '--ry', '--mx', '--my'].forEach(v => scene.style.setProperty(v, 0)); };
    const click = e => {
      if (e.target.closest('a, button') || v2()) return;   // hearts belong to Option 1
      const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      for (let k = 0; k < 9; k++) {
        const f = document.createElement('span'); f.className = 'sm-fly'; f.textContent = EMO[(Math.random() * EMO.length) | 0];
        f.style.cssText = `left:${x}px;top:${y}px;--dx:${(Math.random() * 220 - 110).toFixed(0)}px;--dy:${(-90 - Math.random() * 200).toFixed(0)}px;--r:${(Math.random() * 60 - 30).toFixed(0)}deg;--s:${(16 + Math.random() * 18).toFixed(0)}px;--t:${(1.1 + Math.random() * .7).toFixed(2)}s`;
        burst.appendChild(f); setTimeout(() => f.remove(), 2000);
      }
      likes += 1; showCount();
    };
    hero.addEventListener('pointermove', move); hero.addEventListener('pointerleave', leave); hero.addEventListener('click', click);
    let ni = 0;
    const tick = setInterval(() => {
      likes += 1 + ((Math.random() * 4) | 0); showCount();
      if (ni % 2 === 0) {
        const [ic, txt] = NOTES[(ni / 2) % NOTES.length], t = document.createElement('div'); t.className = 'sm-toast'; t.innerHTML = `<i>${ic}</i>${txt}`;
        toasts.appendChild(t); setTimeout(() => t.remove(), 3700);
        while (toasts.children.length > 2) toasts.firstChild.remove();
      }
      ni++;
    }, 1600);
    return () => { clearInterval(tick); hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave); hero.removeEventListener('click', click); };
  }, []);
  const post = ([img, cap, likes], k) => (
    <article key={k} className="sm-post"><header><i /><b>greensmedia</b><small>Mumbai</small></header>
      <div className="sm-pimg" style={{ backgroundImage: `url('${img}')` }} /><footer><span>&#9825; &#128172; &#10148;</span><b>{likes} likes</b><p>{cap}</p></footer></article>);
  const orb = (cls, label, txt) => <span className={`sm-orb ${cls}`} aria-hidden="true" title={label}>{txt}</span>;
  return (
    <section className={`p-hero sm-hero${mode === '2' ? ' v2' : ''}`} data-smhero="" ref={ref}>
      <Bokeh />
      <div className="st-switch sm-switch" role="group" aria-label="Banner style">
        {['1', '2'].map(m => <button key={m} type="button" className={mode === m ? 'on' : undefined} onClick={() => setMode(m)}>Option {m}</button>)}
      </div>
      <figure className="sm-media"><video muted loop playsInline preload="none" poster="/gallery/g12.jpg" src="/showreel.mp4#t=10" />
        <figcaption><i>&#9654;</i>Our work, in motion</figcaption></figure>
      <div className="wrap sm-grid">
        <div className="sm-copy">
          <span className="p-eyebrow rise">{d.eyebrow}</span>
          <h1 className="p-h1" id="dTitle" aria-label={c.title}>{title}</h1>
          <p className="p-lede rise d2">{d.sub}</p>
          <p className="sm-short rise d2">Content that stops the scroll.<br />Campaigns that <em>convert</em>.</p>
          <div className="p-ctas rise d3"><a className="p-btn primary" href="/contact">Start a project &rarr;</a>
            <a className="p-btn ghost" href={`tel:${tel}`}>Call {CONTACT.phone}</a></div>
          {d.heroStats ? <div className="p-herostats rise d4">{d.heroStats.map(([v, l]) => <div key={l}><strong>{v}</strong><span>{l}</span></div>)}</div> : null}
          <span className="sm-hint rise d4">&#10084; Tap anywhere to like</span>
        </div>
        <div className="sm-stage" aria-hidden="true">
          <div className="sm-scene">
            <div className="sm-ring" />
            {orb('ig', 'Instagram', '◉')}{orb('fb', 'Facebook', 'f')}{orb('li', 'LinkedIn', 'in')}{orb('yt', 'YouTube', '▶')}{orb('wa', 'WhatsApp', '✆')}
            <div className="sm-phone" style={{ '--z': 40 }}><span className="sm-notch" />
              <div className="sm-feed"><div className="sm-track">{FEED.map(post)}{FEED.map((p, k) => post(p, k + FEED.length))}</div></div>
              <div className="sm-likebar"><span className="sm-heart">&#10084;</span><b data-smcount="">12,480</b><small>likes today</small></div></div>
            <div className="sm-card c-post" style={{ '--z': 90 }}><div className="sm-cimg" style={{ backgroundImage: "url('/gallery/g12.jpg')" }} /><b>&#10084; 2.4k</b><small>Post engagement</small></div>
            <div className="sm-card c-reel" style={{ '--z': 70 }}><span className="sm-play">&#9654;</span><b>48.2k</b><small>Reel views</small></div>
            <div className="sm-card c-reach" style={{ '--z': 110 }}><svg viewBox="0 0 120 50"><path d="M2 46 L22 38 L40 40 L58 26 L76 30 L96 12 L118 4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength="1" /></svg><b>+150%</b><small>Reach this month</small></div>
            <div className="sm-card c-ads" style={{ '--z': 60 }}><b>4.8%</b><small>Ad CTR</small><i><u style={{ '--h': '40%' }} /><u style={{ '--h': '62%' }} /><u style={{ '--h': '50%' }} /><u style={{ '--h': '78%' }} /><u style={{ '--h': '96%' }} /></i></div>
            <div className="sm-toasts" />
          </div>
        </div>
      </div>
      <div className="sm-burst" aria-hidden="true" />
    </section>
  );
}
