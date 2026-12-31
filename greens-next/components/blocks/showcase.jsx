'use client';
// Pinned, scroll-driven showcases: Social Media services, Production carousel, Website types.
// Each card opens a pop-up with our work for it.
import { useEffect, useRef } from 'react';
import { CONTACT, SV_PAL, WORK, pad2, tel } from '@/lib/data';
import { svShowcase, pdCarousel } from '@/lib/fx/showcase';
import { useDetail } from '@/components/detail/DetailShell';
import { Sec, Head, html } from './common';
import Bokeh from './Bokeh';

// Social Media: a particle figure morphs into each service's shape while the cards slide past;
// the card in front opens up as a coloured crystal panel
export function SvShow({ args: [tag, h, p, items] }) {
  const ref = useRef(null), { root, openWork } = useDetail();
  useEffect(() => {
    const sec = ref.current;
    svShowcase(sec, root.current);
    const onWork = e => {
      const k = e.detail, [t, d0, , , img, work, full] = items[k], d = full || d0, list = work || (img ? [img.split('|')[0]] : []);
      if (!list.length) return;
      const plays = list.some(s => /^(yt|ig|vr):|\.mp4$/i.test(s));
      openWork({ kind: 'photos', cls: 'pw sw', color: SV_PAL[k % SV_PAL.length][4], title: t, text: `${d} ${list.every(s => s.startsWith('vr:')) ? 'Drag a view to look around.' : plays ? 'Tap one to play it.' : 'A few pieces we made for our clients.'}`,
        items: list, foot: 'Want work like this for your brand?', cta: 'Start a project' });
    };
    sec.addEventListener('svwork', onWork);
    return () => sec.removeEventListener('svwork', onWork);
  }, []);
  return (
    <section className="sv" data-sv="" style={{ '--n': items.length }} ref={ref}><div className="sv-pin">
      <Bokeh />
      <canvas className="sv-cv" aria-hidden="true" />
      <div className="sv-r">
        <div className="sv-head"><div><span className="p-tag">{tag}</span><h2 className="p-h2" dangerouslySetInnerHTML={html(h)} /></div><p>{p}</p></div>
        <div className="sv-view"><div className="sv-track">
          {items.map(([t, d, pts, shape, img], k) => (
            <article key={k} className={`sv-card${img ? ' has-img' : ''}`} data-svk={k} data-shape={shape} tabIndex={0} style={{ '--k': k }}>
              {img ? <i className="sv-img" aria-hidden="true" style={{ backgroundImage: `url(${img.split('|')[0]})`, backgroundPosition: img.split('|')[1] || 'center' }} /> : null}
              <div className="sv-top"><span className="sv-num">{pad2(k + 1)}</span><span className="sv-arr" aria-hidden="true">&#8599;</span></div>
              <div className="sv-body"><h3>{t}</h3><p>{d}</p><ul>{pts.map(x => <li key={x} dangerouslySetInnerHTML={html(x)} />)}</ul></div>
              <small className="sv-name">{t}</small>
            </article>))}
        </div></div>
        <div className="sv-bar"><span className="sv-count"><b>01</b> / {pad2(items.length)}</span><i className="sv-prog"><i /></i><span className="sv-hint">Scroll</span></div>
      </div>
    </div></section>
  );
}

// Production "What we offer": tall hologram panels on a curved 3D carousel over a glowing projector
export function PdShow({ args: [h, items] }) {
  const ref = useRef(null), { root, openWork } = useDetail();
  useEffect(() => {
    const sec = ref.current;
    pdCarousel(sec, root.current);
    const onWork = e => {
      const k = e.detail, [a, b, d0, , , work, full] = items[k], d = full || d0;
      openWork({ kind: 'photos', cls: 'pw', color: SV_PAL[k % SV_PAL.length][4], title: `${a} ${b}`, text: `${d} ${work.some(s => /^(yt|ig|vr):|\.mp4$/i.test(s)) ? 'Tap a video to play it.' : 'A few moments from our shoots.'}`,
        items: work, foot: 'Planning a shoot?', cta: 'Book a shoot' });
    };
    sec.addEventListener('pdwork', onWork);
    return () => sec.removeEventListener('pdwork', onWork);
  }, []);
  return (
    <section className="pd" data-pd="" style={{ '--n': items.length }} ref={ref}><div className="pd-pin">
      <Bokeh />
      <div className="pd-head"><span className="p-tag">Production</span><h2 className="p-h2" dangerouslySetInnerHTML={html(h)} />
        <p className="pd-lede">Photo shoots, video shoots, after movies and video reviews — planned, shot and edited in-house. Scroll to turn the carousel, or pick a service to see the work.</p></div>
      <div className="pd-stage"><div className="pd-ring">
        {items.map(([a, b, d, img, feats], k) => (
          <article key={k} className="pd-panel" data-pdk={k} tabIndex={0} style={{ '--k': k }}>
            <div className="pd-face"><span className="pd-kick">Greens Media · Production</span>
              <h3><b>{a}</b> <span>{b}</span></h3><p>{d}</p>
              <div className="pd-img"><img src={img} alt={`${a} ${b}`} loading="lazy" /><i aria-hidden="true" /></div>
              <ul>{feats.map(([ic, t], j) => <li key={j} dangerouslySetInnerHTML={html(`<i aria-hidden="true">${ic}</i>${t}`)} />)}</ul>
              <span className="pd-foot">Plan · Shoot · Edit · Deliver</span></div>
          </article>))}
      </div>
        <span className="pd-beam" aria-hidden="true" /><span className="pd-proj" aria-hidden="true"><i /></span></div>
      <div className="pd-nav">{items.map(([a, b], k) => <button key={k} type="button" data-pdgo={k}><b>{pad2(k + 1)}</b><span>{a} {b}</span><i aria-hidden="true">View work &#8599;</i></button>)}</div>
    </div></section>
  );
}

// Website page: the two kinds of website. Pointing at a side's label brings its mockups forward; clicking a side
// opens a pop-up with every website of that kind we built
const WORK_INFO = {
  static: ['Static / Business Websites', 'Brand sites, portfolios and lead-generation websites for B2B companies, real estate, manufacturers and services.'],
  ecom: ['E-commerce Websites', 'Online stores with catalogue, cart & checkout and payments — for B2C brands, fashion, beauty, gadgets and more.'] };
const Bar = ({ url }) => <div className="ws-bar"><i /><i /><i /><span>{url}</span></div>;
const MOCKS = {
  harbour: <><Bar url="harbourlogistics.in" /><div className="ws-site ws-corp"><nav><b>Harbour</b><span>About</span><span>Services</span><span>Contact</span></nav>
    <h4>Global Shipping<br />Partners</h4><p>Freight, customs &amp; warehousing across 40+ ports.</p><em className="ws-cta">Get a quote</em>
    <div className="ws-stats"><span><b>25+</b>Years</span><span><b>40</b>Ports</span><span><b>1.2k</b>Clients</span></div></div></>,
  ideal: <><Bar url="idealbuilders.co.in" /><div className="ws-site ws-estate"><nav><b>Ideal Builders</b><span>Projects</span><span>Enquire</span></nav>
    <div className="ws-towers"><i /><i /><i /><i /></div><h4>Spaces Built<br />to Last</h4><em className="ws-cta">Book a site visit</em>
    <form><span>Name</span><span>Phone</span><b>Send</b></form></div></>,
  jewel: <><Bar url="thordiam.com/shop" /><div className="ws-site ws-shop ws-jewel"><nav><b>Thordiam</b><span>Rings</span><span>Necklaces</span><span className="ws-cart">&#128722;<sup>2</sup></span></nav>
    <h4>Diamonds for<br />every day</h4><div className="ws-grid">{[['Solitaire ring', '₹24,999'], ['Pendant', '₹12,499'], ['Studs', '₹8,999']].map(([n, p], k) =>
      <div key={k}><span className={`ws-prod p${k}`} /><small>{n}</small><b>{p}</b><em>Add to cart</em></div>)}</div></div></>,
  kloth: <><Bar url="kloth.store" /><div className="ws-site ws-shop ws-kloth"><nav><b>KLOTH</b><span>Men</span><span>Women</span><span className="ws-cart">&#128722;<sup>3</sup></span></nav>
    <div className="ws-banner"><h4>Summer<br />Collection 2026</h4><em className="ws-cta">Shop now</em></div><div className="ws-grid">{[['Linen shirt', '₹1,499'], ['Chinos', '₹1,999'], ['Tee', '₹699']].map(([n, p], k) =>
      <div key={k}><span className={`ws-prod q${k}`} /><small>{n}</small><b>{p}</b></div>)}</div>
    <div className="ws-pay"><span>UPI</span><span>Cards</span><span>COD</span></div></div></>,
};

export function WebShow({ alt }) {
  const { openWork } = useDetail(), wsRef = useRef(null);
  const open = type => {
    const [title, text] = WORK_INFO[type];
    openWork({ kind: 'sites', cls: type, title, text, items: WORK.filter(w => w[3] === type), foot: 'Want one like these?', cta: 'Get a free quote' });
  };
  const hl = (side, on) => wsRef.current?.classList.toggle('hl-' + side, on);
  const label = side => ({ 'data-side': side, role: 'button', tabIndex: 0, 'aria-haspopup': 'dialog',
    onPointerEnter: () => hl(side, true), onPointerLeave: () => hl(side, false), onClick: () => open(side),
    onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(side); } } });
  const card = (key, pos, tag) => (
    <figure className={`ws-card ${pos}`} data-ws={key} onClick={() => open(pos.startsWith('ecom') ? 'ecom' : 'static')}>
      <div className="ws-float">{MOCKS[key]}</div><figcaption>{tag}</figcaption></figure>);
  return (
    <Sec alt={alt} cls="ws-sec">
      <Head tag="Website types" h="Two kinds of website, <em>one team</em>." />
      <div className="ws" ref={wsRef}>
        <div className="ws3">
          <span className="ws3-q" aria-hidden="true">?</span><span className="ws3-glow a" aria-hidden="true" /><span className="ws3-glow b" aria-hidden="true" />
          {[1, 2, 3].map(k => <span key={k} className={`ws3-cube c${k}`} aria-hidden="true"><img src="/logo-light.png" alt="" /></span>)}
          <div className="ws3-head"><h3>Still without a<b>website?</b></h3><p><em>Greens Media</em> builds <em>websites</em> that grow your business</p></div>
          <div className="ws3-scene">
            <div className="ws3-frame" data-tag="Static / Business website"><div className="ws3-site">
              <nav><img src="/logo.png" alt="" /><span>Home</span><span>Services</span><span>Work</span><span>Contact</span></nav>
              <span className="ws3-pill">Business website</span>
              <h4>Grow Your Brand<br />With A <i>Smart Website</i></h4>
              <p>Fast, mobile-friendly and SEO-ready pages that turn visitors into enquiries.</p>
              <b className="ws3-btn">Get a free quote</b></div></div>
            <div className="ws3-phone p1" data-tag="E-commerce website"><div className="ws3-ui shop">
              <header><b>KLOTH</b><span>&#128722;<sup>3</sup></span></header>
              <h5>Shop the<br />new drop</h5>
              <div className="ws3-prod"><span /><div><small>Linen shirt</small><b>₹1,499</b></div><em>Add to cart</em></div>
              <div className="ws3-big"><b>100%</b>SECURE CHECKOUT<small>UPI · Cards · COD</small></div></div></div>
            <div className="ws3-phone p2"><div className="ws3-ui lead">
              <h5>Enquiry<br />received <i>&#10003;</i></h5><p>We’ll call you back within 1 hour.</p>
              <span className="ws3-field">Name</span><span className="ws3-field">Phone</span><b className="ws3-btn">Send</b></div></div>
            <div className="ws3-chip k1"><b>39%</b><small>Conversion boost</small><i /></div>
            <div className="ws3-chip k2"><b>&#128722; Order placed</b><small>₹2,499 · just now</small></div>
          </div>
          <div className="ws3-contact">
            <a href="https://www.greensmedia.co.in/" target="_blank" rel="noopener"><span className="ic">&#127760;</span><span><small>Visit our website</small>greensmedia.co.in</span></a>
            <a href={`tel:${tel}`}><span className="ic">&#9990;</span><span><small>Call us</small>{CONTACT.phone}</span></a>
            <a href={`mailto:${CONTACT.email}`}><span className="ic">&#9993;</span><span><small>Email us</small>{CONTACT.email}</span></a>
          </div>
        </div>
        <div className="ws-labels">
          <div className="ws-label static" {...label('static')}><span className="ws-dot" /><div><b>Static / Business Websites</b><small>Brand sites · portfolios · lead forms · B2B, real estate, manufacturers</small><em className="ws-view">View our websites &rarr;</em></div></div>
          <div className="ws-label ecom" {...label('ecom')}><div><b>E-commerce Websites</b><small>Catalogue · cart &amp; checkout · payments · B2C, fashion, jewellery, FMCG</small><em className="ws-view">View our Website &rarr;</em></div><span className="ws-dot" /></div>
        </div>
        <div className="ws-stage">
          <span className="ws-pillar l" aria-hidden="true" /><span className="ws-pillar r" aria-hidden="true" /><span className="ws-floor" aria-hidden="true" />
          <span className="ws-ring" aria-hidden="true" />
          {card('ideal', 'static l2', 'Real estate')}{card('harbour', 'static l1', 'Corporate / B2B')}
          <div className="ws-laptop"><div className="ws-screen"><video src="/showreel.mp4" muted loop playsInline autoPlay preload="metadata" /></div><div className="ws-base" /><div className="ws-plinth" aria-hidden="true" /></div>
          {card('jewel', 'ecom r1', 'Jewellery store')}{card('kloth', 'ecom r2', 'Fashion store')}
        </div>
      </div>
    </Sec>
  );
}
