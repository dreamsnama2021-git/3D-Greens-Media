// One inner page: banner, the page's sections (DETAILS[i].blocks), then the closing section (call to action,
// Previous / Next, footer). Rendered on the server so every page ships its full content; DetailShell adds motion.
import { Fragment } from 'react';
import { CARDS, CLIP_STARTS, CONTACT, DETAILS, tel } from '@/lib/data';
import DetailShell from './DetailShell';
import EndNav from './EndNav';
import Bokeh from '@/components/blocks/Bokeh';
import { Intro, Services, Solutions, Tags, Process, Marquee, Soon, Posts, WebProcess, AboutO2 } from '@/components/blocks/simple';
import { SvShow, PdShow, WebShow } from '@/components/blocks/showcase';
import { CubeWall, Stories } from '@/components/blocks/stories';
import { Faq, Gallery, Careers, Contact, PageStyle, SmHero } from '@/components/blocks/interactive';

// block type → component; `flip` = takes part in the alternating section backgrounds
const BLOCKS = {
  intro: [Intro, true], services: [Services, true], svShow: [SvShow, true], pdShow: [PdShow, true], solutions: [Solutions, true],
  tags: [Tags, true], process: [Process, true], marquee: [Marquee, true], soon: [Soon, true], posts: [Posts, true],
  faq: [Faq, true], gallery: [Gallery, true], careers: [Careers, true], contact: [Contact, true], webshow: [WebShow, true],
  logos: [CubeWall, true], stories: [Stories, false], webprocess: [WebProcess, false], abO2: [AboutO2, false],
};

// the page title, letter by letter (each letter rises in)
const Title = ({ text }) => text.split(' ').map((w, j) => (
  <Fragment key={j}>{j ? ' ' : null}<span style={{ whiteSpace: 'nowrap' }}>{[...w].map((ch, k) => <span key={k} className="ch" style={{ '--i': k }}>{ch}</span>)}</span></Fragment>));

function Hero({ c, d }) {
  const from = CLIP_STARTS[DETAILS.indexOf(d) % CLIP_STARTS.length], isContact = d.slug === 'contact';
  if (d.hero === 'cine') return (
    <section className="p-hero cine">
      <Bokeh />
      <video muted loop playsInline preload="none" src={`/showreel.mp4#t=${from}`} />
      <div className="wrap">
        <div className="ch-top rise"><span className="p-eyebrow">{d.eyebrow}</span><span className="ch-loc">Dahisar · Mumbai</span></div>
        <p className="ch-tag rise d2">Marketing Minds, <em>Digital Solutions</em></p>
        <h1 className="ch-title" id="dTitle" aria-label={c.title}>{[...c.title.toUpperCase()].map((ch, k) => <span key={k} style={{ '--i': k }}>{ch}</span>)}</h1>
        <div className="ch-foot rise d3">
          <div className="ch-stats">{(d.heroStats || []).map(([v, l]) => <span key={l}><b>{v}</b>{l}</span>)}</div>
          <p className="ch-sub">{d.sub}</p>
          <span className="ch-scroll">Scroll to explore<i /></span></div>
      </div>
    </section>);
  if (d.hero === 'web') return (
    <section className="wx-hero" data-wxhero="">
      <div className="wx-bg" aria-hidden="true"><i className="wx-orb o1" /><i className="wx-orb o2" /><i className="wx-orb o3" /><div className="wx-grain" /></div>
      <div className="wrap">
        <span className="p-eyebrow wx-in" style={{ '--d': 0 }}>{d.eyebrow}</span>
        <h1 className="wx-h1" id="dTitle" aria-label="We build websites that grow your business.">
          {'We build websites that'.split(' ').map((w, k) => <Fragment key={k}><span className="wx-w" style={{ '--d': k + 1 }}><span>{w}</span></span>{' '}</Fragment>)}
          {'grow your business.'.split(' ').map((w, k) => <Fragment key={'g' + k}>{k ? ' ' : null}<span className="wx-w" style={{ '--d': k + 6 }}><em>{w}</em></span></Fragment>)}</h1>
        <p className="wx-p wx-in" style={{ '--d': 9 }}>Professional static and e-commerce websites, designed around your customers and built to be fast, secure, mobile-friendly and SEO-ready, so every visit has a better chance of becoming an enquiry or a sale.</p>
      </div>
      <span className="wx-cue" aria-hidden="true"><i /></span>
    </section>);
  if (d.hero === 'social') return <SmHero c={c} d={d} title={<Title text={c.title} />} />;
  if (d.hero === 'soon') return (
    <section className="p-hero soon">
      <Bokeh />
      <video muted loop playsInline preload="auto" src={`/showreel.mp4#t=${from}`} />
      <div className="wrap">
        <span className="p-eyebrow rise">{d.eyebrow}</span>
        <h1 className="p-h1" id="dTitle" aria-label="Coming soon"><Title text="Coming" /> <em><Title text="Soon" /></em></h1>
        <p className="p-lede rise d2">{d.sub}</p>
        {d.soon ? <ul className="soon-tags rise d3">{d.soon.map(t => <li key={t}>{t}</li>)}</ul> : null}
        <div className="p-ctas rise d4"><a className="p-btn primary" href="/contact">Get notified &rarr;</a>
          <a className="p-btn ghost" href={`tel:${tel}`}>Call {CONTACT.phone}</a></div>
      </div>
    </section>);
  if (d.hero === 'none') return <h1 className="sr-only" id="dTitle">{c.title}</h1>;
  return (
    <section className={`p-hero ${d.hero === 'full' ? '' : 'compact'}`}>
      <Bokeh />
      <video muted loop playsInline preload="auto" src={`/showreel.mp4#t=${from}`} />
      <div className="wrap">
        <span className="p-eyebrow rise">{d.eyebrow}</span>
        <h1 className="p-h1" id="dTitle" aria-label={c.title}><Title text={c.title} /></h1>
        <p className="p-lede rise d2">{d.sub}</p>
        {isContact ? null : <div className="p-ctas rise d3"><a className="p-btn primary" href="/contact">Start a project &rarr;</a>
          <a className="p-btn ghost" href={`tel:${tel}`}>Call {CONTACT.phone}</a></div>}
        {d.heroStats ? <div className="p-herostats rise d4">{d.heroStats.map(([v, l]) => <div key={l}><strong>{v}</strong><span>{l}</span></div>)}</div> : null}
      </div>
      {d.hero === 'full' ? <span className="p-scroll">Scroll</span> : null}
    </section>);
}

function Footer() {
  return (
    <footer className="p-foot">
      <div className="cols">
        <div><img src="/logo-light.png" alt="Greens Media" /><p style={{ marginTop: 14 }}>Best digital marketing agency in Mumbai.<br />{CONTACT.address}</p></div>
        <div><h4>Get in touch</h4><p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><br /><a href={`tel:${tel}`}>{CONTACT.phone}</a><br />
          <a href="https://www.instagram.com/greensmedia_/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.facebook.com/greensmedia.in" target="_blank" rel="noopener">Facebook</a> · <a href="https://www.linkedin.com/company/greensmedia/" target="_blank" rel="noopener">LinkedIn</a></p></div>
        <div><h4>Explore</h4><div className="links">{CARDS.map((x, k) => <a key={k} href={'/' + DETAILS[k].slug}>{x.title}</a>)}</div></div>
      </div>
      <div className="legal"><span>© 2026 Greens Media. All rights reserved.</span><span>Dahisar East, Mumbai</span></div>
    </footer>
  );
}

export default function DetailPage({ index }) {
  const c = CARDS[index], d = DETAILS[index], isContact = d.slug === 'contact';
  let flip = false;
  const body = d.blocks.map(([type, ...args], k) => {
    const [Block, flips] = BLOCKS[type];
    if (flips) flip = !flip;
    return <Block key={k} args={args} alt={!flip} />;
  });
  return (
    <DetailShell index={index}>
      <Hero c={c} d={d} />
      {d.pageStyle ? <PageStyle /> : null}
      {body}
      <section className="p-sec">
        <Bokeh />
        <div className="wrap">
          {isContact || d.noCta ? null : <div className="p-cta rv"><div><h2>Ready to grow your brand with <em>Greens Media</em>?</h2>
            <p>Tell us about your goals — we’ll get back with a plan.</p></div>
            <div className="p-ctas"><a className="p-btn primary" href="/contact">Get in touch &rarr;</a></div></div>}
          <EndNav index={index} />
          <Footer />
        </div>
      </section>
    </DetailShell>
  );
}
