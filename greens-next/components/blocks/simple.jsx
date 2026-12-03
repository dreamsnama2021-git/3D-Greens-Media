// Page sections without their own interactivity (reveals and tilt come from the page motion in lib/fx/page.js).
import { DETAILS, LOGOS, PROCESS, CARDS, STATS, TEAM, R2, pad2, logoSrc, cxs } from '@/lib/data';
import { Sec, Head, html } from './common';
import Bokeh from './Bokeh';

export function Intro({ alt, args: [tag, h, paras, checks, layout = ''] }) {
  return (
    <Sec alt={alt}>
      <div className={`p-intro${layout ? ' ' + layout : ''}`}>
        <div><span className="p-tag rv">{tag}</span><h2 className="p-h2 rv" style={{ '--d': 1 }} dangerouslySetInnerHTML={html(h)} /></div>
        <div>
          {paras.map((p, k) => [k ? <br key={'b' + k} /> : null, <p key={k} className="rv" style={{ '--d': k + 1 }} dangerouslySetInnerHTML={html(p)} />])}
          <ul className="p-checks">{checks.map((x, k) => <li key={k} className="rv" style={{ '--d': k + 3 }} dangerouslySetInnerHTML={html(x)} />)}</ul>
        </div>
      </div>
    </Sec>
  );
}

export function Services({ alt, args: [tag, h, p, items] }) {
  return (
    <Sec alt={alt}>
      <Head tag={tag} h={h} p={p} />
      <div className="p-cards" style={{ '--cols': items.length % 3 === 0 ? 3 : items.length === 4 ? 2 : 3 }}>
        {items.map(([t, txt, go], k) => {
          const inner = <><span className="p-num">{pad2(k + 1)}</span><h3 dangerouslySetInnerHTML={html(t)} /><p dangerouslySetInnerHTML={html(txt)} />{go ? <span className="more">Explore &rarr;</span> : null}</>;
          return go
            ? <a key={k} href={'/' + DETAILS[go].slug} className="p-card rv" data-tilt="" style={{ '--d': k }}>{inner}</a>
            : <article key={k} className="p-card rv" data-tilt="" style={{ '--d': k }}>{inner}</article>;
        })}
      </div>
    </Sec>
  );
}

export function Solutions({ alt, args: [tag, h, items] }) {
  return (
    <Sec alt={alt}>
      <Head tag={tag} h={h} />
      <div className="p-solutions">
        {items.map(([t, txt, tags], k) => (
          <article key={k} className="p-solution rv" data-tilt="" style={{ '--d': k }}>
            <span className="p-num">{pad2(k + 1)}</span><h3>{t}</h3><p>{txt}</p>
            <div className="p-tags">{tags.map(x => <span key={x}>{x}</span>)}</div>
          </article>))}
      </div>
    </Sec>
  );
}

export function Tags({ alt, args: [groups] }) {
  return (
    <Sec alt={alt}>
      <div className="p-taggroups">
        {groups.map(([h, items], k) => (
          <div key={k} className="p-taggroup rv" style={{ '--d': k }}><h3>{h}</h3>
            <div className="p-tags">{items.map((x, j) => <span key={j} style={{ '--t': j }}>{x}</span>)}</div></div>))}
      </div>
    </Sec>
  );
}

export function Process({ alt }) {
  return (
    <Sec alt={alt}>
      <Head tag="Our creative process" h="Crafting digital <em>excellence</em>." p="A proven four-step process that takes your brand from strategy to measurable growth." />
      <div className="p-process" data-process=""><span className="bar" />
        {PROCESS.map(([t, p], k) => <div key={k} className="p-step rv" style={{ '--d': k }}><i>{pad2(k + 1)}</i><h3>{t}</h3><p>{p}</p></div>)}
      </div>
    </Sec>
  );
}

export function Marquee({ alt }) {
  return (
    <Sec alt={alt}>
      <Head tag="Our clients" h="Trusted by <em>170+</em> brands across industries." />
      <div className="p-marquee rv"><div className="p-track" style={{ animationDuration: `${LOGOS.length * 2.6}s` }}>
        {LOGOS.concat(LOGOS).map(([nm, file], k) => <div key={k} className="p-logo" title={nm}><img src={logoSrc(file)} alt={nm} loading="lazy" /></div>)}
      </div></div>
    </Sec>
  );
}

export function Soon({ alt, args: [h, p] }) {
  return (
    <Sec alt={alt}>
      <div className="p-empty rv"><span className="p-tag">Coming soon</span><h3>{h}</h3><p>{p}</p><a className="p-btn primary" href="/contact">Get in touch &rarr;</a></div>
    </Sec>
  );
}

// Blog: posts go in groups of 6, alternating two layouts — A (bento): tall tile left + right, two small on top in the
// middle, a wide + small below; B (feature): one big feature left, a list of three, two stacked tiles right.
// Posts without a url are upcoming topics: shown, but not linked.
export function Posts({ alt, args: [posts] }) {
  const Link = ({ url, ex, cls, children }) => url
    ? <a className={cls} href={url} target="_blank" rel="noopener" title={ex}>{children}</a>
    : <div className={`${cls} soon`}>{children}</div>;
  const tile = ([tag, h, meta, img, ex, url], cls, key) => (
    <Link key={key} url={url} ex={ex} cls={`bn-card ${cls}`}>
      <div className="bn-img" style={{ backgroundImage: `url('${img}')` }} /><span className="bn-sheen" />
      <div className="bn-copy"><span className="bn-tag">{tag}</span><h3>{h}</h3><span className="bn-meta">{meta}</span>
        {url ? <span className="bn-go" aria-hidden="true">&rarr;</span> : null}</div>
    </Link>);
  const row = ([tag, h, meta, img, ex, url], key) => (
    <Link key={key} url={url} ex={ex} cls="bl-row">
      <span className="bl-thumb" style={{ backgroundImage: `url('${img}')` }} />
      <span className="bl-text"><span className="bl-tag">{tag}</span><strong>{h}</strong><small>&#9719; {meta}</small></span>
    </Link>);
  const groups = [];
  for (let g = 0; g < posts.length; g += 6) groups.push(posts.slice(g, g + 6));
  return (
    <Sec alt={alt}>
      <Head tag="Latest articles" h="Insights & <em>case studies</em>." />
      {groups.map((grp, g) => g % 2 === 0
        ? <div key={g} className="bn-grid">{grp.map((p, k) => tile(p, `bn-${k + 1}`, k))}</div>
        : <div key={g} className="bl-grid">{grp[0] ? tile(grp[0], 'bl-feat', 'f') : null}
            <div className="bl-list">{grp.slice(1, 4).map((p, k) => row(p, k))}</div>
            <div className="bl-side">{grp.slice(4, 6).map((p, k) => tile(p, 'bl-stack', k))}</div></div>)}
    </Sec>
  );
}

// Website page: the process staircase — four crystal blocks rise, each with its object dropping on, arrows draw between
export function WebProcess() {
  const steps = [
    ['01', 'Research', 'Your business, audience &amp; competitors', <span className="wp-mag"><i /></span>],
    ['02', 'Planning', 'Sitemap, content &amp; wireframes', <><span className="wp-note"><i /><i /><i /><b /></span><span className="wp-pen" /></>],
    ['03', 'Design &amp; Build', 'UI design, then a fast responsive build', <span className="wp-lap"><span className="sc"><i /><i /><i /></span><span className="kb" /></span>],
    ['04', 'Launch &amp; Growth', 'Go live, SEO &amp; analytics', <><span className="wp-ph"><span className="sc"><i /><i /><i /><i /></span></span><span className="wp-ico a">in</span><span className="wp-ico b">&#9679;</span><span className="wp-ico c">&#9650;</span></>]];
  return (
    <section className="wp crystal" data-wp="">
      <Bokeh />
      <div className="wrap">
        <div className="wp-head"><h2>Our Website<br /><em>Process</em></h2><p>From first idea to a live, growing website — every step is intentional.</p></div>
        <div className="wp-stage">
          <svg className="wp-arrows" viewBox="0 0 100 52" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="wpa" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="currentColor" /></marker></defs>
            <path d="M17 27 C 17 21, 22 18.5, 28 19.6" pathLength="1" markerEnd="url(#wpa)" /><path d="M41 18.8 C 41 12.8, 46 10.3, 52 11.4" pathLength="1" markerEnd="url(#wpa)" /><path d="M65 10.6 C 65 4.6, 70 2.1, 76 3.2" pathLength="1" markerEnd="url(#wpa)" /></svg>
          {steps.map(([n, t, d, obj], k) => (
            <div key={k} className="wp-step" tabIndex={0} style={{ '--k': k, '--ca': CARDS[k].a, '--cb': CARDS[k].b, '--rim': CARDS[k].rim, '--cg': CARDS[k].glow, '--cs': CARDS[k].streaks[0] }}>
              <div className="wp-obj">{obj}</div>
              <div className="wp-box"><span className="wp-top" /><span className="wp-side" />
                <div className="wp-front"><b>{n}</b><h3 dangerouslySetInnerHTML={html(t)} /><small dangerouslySetInnerHTML={html(d)} /><i /></div></div>
            </div>))}
          <ul className="wp-points">
            <li><span>&#9678;</span>Data-driven<br />strategy</li><li><span>&#9998;</span>Creative<br />execution</li><li><span>&#9889;</span>Smarter<br />growth</li></ul>
        </div>
      </div>
    </section>
  );
}

// About: dark / cream scenes joined by soft waves, stacked so each one slides over the last —
// hero (laptop + growth panels), who we are, vision & mission, services arc, experts & team
export function AboutO2() {
  const wave = dark => <svg className="o2-wave" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 C 300 0, 620 0, 900 50 S 1300 120, 1440 40 L1440 110 L0 110Z" fill={dark ? '#0d0b09' : '#f4eee5'} /></svg>;
  const dim = <span className="o2-dim" aria-hidden="true" />;
  const arc = [['Social Media', 'Marketing', 'Instagram, Facebook &amp; LinkedIn growth.', '&#128227;', 'social-media'],
    ['Web Design &amp;', 'Development', 'Fast, mobile-friendly, SEO-ready sites.', '&#128187;', 'website-development'],
    ['SEO', 'Optimization', 'Rank higher on Google. Get found.', '&#128200;', 'website-development'],
    ['Branding &amp;', 'Graphic Design', 'Logos, creatives &amp; brand identity.', '&#9999;&#65039;', 'social-media'],
    ['Content', 'Creation', 'Reels, videos &amp; shoots that convert.', '&#127916;', 'production']];
  return (
    <div className="o2" data-o2="">
      <section className="o2-sec dark o2-hero o2-hero3" aria-label="About Greens Media">
        <Bokeh />
        <div className="hs-side"><p className="hs-atag">Digital Marketing Agency in <em>Mumbai</em></p>
          <h1 className="hs-abt"><span className="sr-only">About Greens Media — digital marketing agency in Dahisar, Mumbai</span>{'ABOUT'.split('').map((ch, i) => <span key={i} style={{ '--i': i }} aria-hidden="true">{ch}</span>)}</h1>
          <p className="hs-sub">Greens Media is a full-service digital marketing agency in Dahisar, Mumbai — helping brands grow with SEO, social media marketing, website development and performance advertising.</p></div>
        <div className="o2-scene" data-scene="">
          <span className="hs-glow" aria-hidden="true" /><span className="hs-streak a" aria-hidden="true" /><span className="hs-streak b" aria-hidden="true" /><span className="hs-grid" aria-hidden="true" />
          <div className="hs-layer" style={{ '--z': .25 }} aria-hidden="true"><span className="hs-desk" /></div>
          <div className="hs-layer" style={{ '--z': .6 }}>
            <div className="hs-lap" aria-label="Laptop showing brand growth"><div className="hs-scr">
              <div className="hs-side"><i /><i /><i /><i /><i /></div>
              <div className="hs-main"><b>BRAND<br />GROWTH</b>
                <svg className="hs-chart" viewBox="0 0 200 120" aria-hidden="true"><g className="bars"><rect x="20" y="80" width="22" height="40" /><rect x="55" y="62" width="22" height="58" /><rect x="90" y="44" width="22" height="76" /><rect x="125" y="22" width="22" height="98" /><rect x="160" y="6" width="22" height="114" /></g>
                  <path className="ln" d="M10 96 L 52 70 L 86 80 L 124 46 L 160 34 L 192 6" pathLength="1" /><path className="ar" d="M180 6 L192 6 L190 18" /></svg></div></div>
              <span className="hs-base" /></div>
            <span className="hs-plant p1" aria-hidden="true">&#129716;</span><span className="hs-plant p2" aria-hidden="true">&#129716;</span>
            <span className="hs-mug" aria-hidden="true"><img src="/logo-light.png" alt="" /><i /></span>
          </div>
          <div className="hs-layer" style={{ '--z': 1 }}>
            <div className="hs-pn social" style={{ '--d': 0 }}><h4>Social Media</h4><b>+150%</b><span className="hs-tag" />
              <div className="hs-ic"><i className="ig" /><i className="fb">f</i><i className="li">in</i><i className="yt">&#9654;</i></div></div>
            <div className="hs-pn web" style={{ '--d': 1 }}><h4>Website Development</h4><div className="hs-site"><span className="hd" /><span className="im a" /><span className="im b" /><span className="tx" /><span className="tx s" /><span className="bt" /></div></div>
            <div className="hs-pn ads" style={{ '--d': 2 }}><h4>Ad Campaigns</h4><b>+200%</b><div className="hs-bars">{[18, 26, 22, 34, 30, 46, 54, 70, 88].map((h, k) => <i key={k} style={{ '--h': h + '%' }} />)}</div></div>
            <div className="hs-pn seo" style={{ '--d': 3 }}><h4>SEO Growth</h4><svg viewBox="0 0 200 80" aria-hidden="true"><path className="ar" d="M4 70 L 30 58 L 52 64 L 78 44 L 100 50 L 128 30 L 152 36 L 196 6" pathLength="1" /></svg><b>+180%</b></div>
          </div>
        </div>
        {dim}
      </section>

      <section className="o2-sec light" id="o2-who">{wave(false)}<div className="wrap o2-2col">
        <div className="o2-copy o2r"><span className="o2-kick">Who we are</span><h2>Ideas With Purpose.<br />Creativity <em>With Impact.</em></h2>
          <p>Greens Media (formerly Dreamsnama) is a full-service <strong>digital marketing agency in Mumbai</strong>, based in Dahisar East. We deliver 360° digital marketing — from <strong>website design &amp; development</strong> and <strong>SEO services</strong> to <strong>social media marketing</strong>, video production and high-converting Meta &amp; Google ad campaigns.</p>
          <p>Every project starts with research into your business, audience and competitors. We pair creative storytelling with data-driven strategy, so your brand earns attention, generates quality leads and grows measurably — whether you are a startup, a local business or an established B2B or B2C brand.</p>
          <div className="o2-stats">{[STATS.clients, STATS.sites, STATS.creatives].map(([v, l]) => <span key={l}><b>{v}</b>{l}</span>)}</div>
        </div>
        <div className="o2-photo xt o2r" style={{ '--d': 2, '--ca': 'rgba(62,82,10,.58)', '--cb': 'rgba(12,16,4,.8)', '--rim': '#b4d82a', '--cg': 'rgba(180,216,42,.3)', '--cs': '#c6ea3c' }}><img src={`${R2}home/online-strategy-media-marketing-icons.jpg`} alt="Greens Media team planning a digital marketing strategy in Mumbai" loading="lazy" /></div>
      </div>{dim}</section>

      <section className="o2-sec dark o2-vm"><Bokeh />{wave(true)}<div className="wrap o2-vmlay">
        <div className="o2-vmleft">
          <div className="o2r"><span className="o2-kick">Our direction</span><h2>Vision &amp; <em>Mission</em></h2><p className="o2-vmsub">The purpose behind every campaign, website and creative we deliver.</p></div>
          <article className="o2-glass xt o2r" style={{ '--d': 2, ...cxs(0) }}><span className="o2-ic"><svg viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" /><circle cx="12" cy="12" r="3.2" /></svg></span>
            <h3>Our Vision</h3><p>To be Mumbai’s most trusted digital marketing partner — helping every brand we work with build a strong, recognisable and profitable presence online.</p></article></div>
        <figure className="o2-vmimg o2r o2-sharp" style={{ '--d': 1 }}><img src="/about/vm-globe.webp" alt="A glowing globe on a pedestal surrounded by social media and growth icons" loading="lazy" />
          <svg className="o2-orbits" viewBox="0 0 1402 1122" preserveAspectRatio="none" aria-hidden="true"><defs>
            <ellipse id="o2r1" cx="755" cy="515" rx="500" ry="125" transform="rotate(5 755 515)" pathLength="1000" />
            <ellipse id="o2r2" cx="735" cy="650" rx="400" ry="82" transform="rotate(3 735 650)" pathLength="1000" />
            <ellipse id="o2r3" cx="720" cy="560" rx="445" ry="100" transform="rotate(-4 720 560)" pathLength="1000" />
            <mask id="o2behind" maskUnits="userSpaceOnUse"><rect width="1402" height="1122" fill="#fff" /><circle cx="700" cy="492" r="292" fill="#000" /></mask>
            <clipPath id="o2front"><rect x="0" y="492" width="1402" height="630" /></clipPath><clipPath id="o2globe"><circle cx="700" cy="492" r="292" /></clipPath>
          </defs>
            {[1, 2, 3].map(k => (
              <g key={k} className={`o2-ring r${k}`}><g mask="url(#o2behind)"><use href={`#o2r${k}`} className="tail" /><use href={`#o2r${k}`} className="head" /></g>
                <g clipPath="url(#o2front)"><g clipPath="url(#o2globe)"><use href={`#o2r${k}`} className="tail" /><use href={`#o2r${k}`} className="head" /></g></g></g>))}
          </svg></figure>
        <article className="o2-glass xt o2-vmright o2r" style={{ '--d': 3, ...cxs(1) }}><span className="o2-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /><path d="M12 12l8-8M17 4h3v3" /></svg></span>
          <h3>Our Mission</h3><p>To grow businesses with creative, results-driven digital marketing — combining SEO, social media, websites and paid ads into strategies that deliver measurable ROI.</p></article>
      </div>{dim}</section>

      <section className="o2-sec light o2-arc">{wave(false)}
        <span className="o2-deco star s1" aria-hidden="true">&#9733;</span><span className="o2-deco star s2" aria-hidden="true">&#9733;</span>
        <span className="o2-deco heart h1" aria-hidden="true">&#10084;</span><span className="o2-deco heart h2" aria-hidden="true">&#10084;</span>
        <div className="wrap">
          <div className="o2-arcHead o2r"><span className="o2-kick">Our digital marketing services</span><h2>Take Your Business<br /><em>Forward Online</em></h2><i />
            <p>From <b>search engine optimisation</b> and <b>social media management</b> to <b>website development</b>, branding and content production — integrated digital marketing services built to increase visibility, traffic and conversions.</p></div>
          <div className="o2-arcStage" data-arc="">
            <svg className="o2-arcBeam" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="o2beam" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".3" stopColor="#e9ffb0" /><stop offset=".7" stopColor="#ffffff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
              <path d="M0 410 C 220 400, 420 330, 600 230 S 880 60, 1000 20" pathLength="1" /></svg>
            {arc.map(([a, b, t, ic, slug], k) => (
              <a key={k} className="o2-acard xt" href={'/' + slug} style={{ '--k': k, '--b': [7, 14, 22, 31, 41][k] + '%', ...cxs(k) }}><img className="o2-amark" src="/logo-light.png" alt="" />
                <h3><span dangerouslySetInnerHTML={html(a)} /><br /><em>{b}</em></h3><small dangerouslySetInnerHTML={html(t)} /><span className="o2-aic" aria-hidden="true" dangerouslySetInnerHTML={html(ic)} />
                {k === 0 ? <span className="o2-asoc"><i>&#9673;</i><i>f</i><i>&#9834;</i><i>in</i><i>&#9654;</i></span> : null}</a>))}
          </div>
        </div>{dim}</section>

      <section className="o2-sec dark o2-people"><Bokeh />{wave(true)}<div className="wrap">
        <div className="o2-phead o2r"><div><span className="o2-kick">Experts &amp; team</span><h2>Expert Minds.<br /><em>One Team, One Vision.</em></h2></div>
          <div><p>A dedicated in-house team of digital strategists, designers, video editors and social media specialists — trusted by 170+ brands to plan, create and manage their digital marketing.</p>
            <a className="o2-btn lime" href="/career">Join our team <b>&rarr;</b></a></div></div>
        <div className="o2-bento">
          {TEAM.slice(0, 2).map(([n, r, ph], k) => (
            <figure key={n} className="o2-lead xt o2r" style={{ '--d': k + 1, ...cxs(k ? 1 : 0) }} data-cx=""><span className="o2-lph"><img src={`${R2}team/${ph}.png`} alt={n} loading="lazy" /></span>
              <span className="o2-ltag">Leadership</span><figcaption><b>{n}</b>{r}</figcaption></figure>))}
          <div className="o2-roster o2r" style={{ '--d': 5 }}><div className="o2-rtrack">
            {[...TEAM.slice(2), ...TEAM.slice(2)].map(([n, r, ph], k) => {
              const dup = k >= TEAM.length - 2;   // the second copy keeps the loop seamless; screen readers skip it
              return <figure key={k} className="o2-mem xt" style={cxs(k)} aria-hidden={dup || undefined}>
                <span><img src={`${R2}team/${ph}.png`} alt={dup ? '' : n} loading="lazy" /></span><figcaption><b>{n}</b>{r}</figcaption></figure>;
            })}
          </div></div>
        </div>
      </div>{dim}</section>
    </div>
  );
}

