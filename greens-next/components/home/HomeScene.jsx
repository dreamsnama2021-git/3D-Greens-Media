'use client';
// The homepage: a scroll-driven 3D scene that stays mounted under every page (pages open over it and
// close back into their card). The markup is React; lib/home/engine.js animates it.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CARDS, CLIP_STARTS, CODE, DETAILS, N, pad2 } from '@/lib/data';
import { bus } from '@/lib/bus';
import PageNav from '@/components/PageNav';
import GrowChat from './GrowChat';
import Intro from './Intro';

function Card({ c, i }) {
  // the card's own photo or short clip (lib/data.js CARDS media); a photo card keeps a <video> without a source, so it
  // just shows the photo and the engine's play/pause calls do nothing
  const m = c.media || {}, poster = m.poster || m.img || `/posters/c${pad2(i % CLIP_STARTS.length + 1)}.webp`;
  const clip = m.img ? undefined : m.clip || `/clips/c${pad2(i % CLIP_STARTS.length + 1)}.mp4`;
  return (
    <div className="card" style={{ '--tint-a': c.a, '--tint-b': c.b, '--rim': c.rim, '--glow': c.glow }}>
      {[6, 14].map(z => <div key={z} className="edge" style={{ transform: `translateZ(-${z}px)` }} />)}
      <div className="face">
        <div className="shade" />
        {/* poster + background: the card shows its frame even before (or if) the video can be decoded */}
        <video className="cvid" muted loop playsInline preload={i === 0 ? 'auto' : 'none'} poster={poster} style={{ background: `url("${poster}") center/cover` }} src={clip} />
        <div className="tint" />
        <div className="code">{CODE.slice(i % 3).concat(CODE.slice(0, i % 3)).join('\n')}</div>
        <span className="streak" style={{ top: '30%', color: c.streaks[0], background: c.streaks[0], transform: 'rotate(-14deg)' }} />
        <span className="streak" style={{ top: '44%', color: c.streaks[1], background: c.streaks[1], transform: 'rotate(-17deg)' }} />
        <span className="num">{pad2(i + 1)} / {pad2(N)}</span>
        <div>
          <img className="brand" src="/logo-light.png" alt="" />
          <span className="label">{c.label}</span>
          <h2 data-text={c.title} className={c.title.length > 11 ? 'long' : undefined}>{c.title}</h2>
          <span className="cursor" />
        </div>
        <p>{c.text}</p>
      </div>
    </div>
  );
}

export default function HomeScene() {
  const router = useRouter();
  const [chat, setChat] = useState(false);
  useEffect(() => {
    bus.navigate = href => router.push(href, { scroll: false });
    bus.open = (i, rect) => { bus.clipFrom = rect; bus.depth = 0; bus.navigate('/' + DETAILS[i].slug); };
    let stop = () => {};
    import('@/lib/home/engine').then(m => { stop = m.startHome(bus); });
    // load every page ahead of time once the homepage has settled, so a tap on a card opens its page at once
    // instead of waiting to download it first (that wait was over a second on phones)
    const idle = window.requestIdleCallback || (f => setTimeout(f, 1500));
    const pre = idle(() => DETAILS.forEach(d => router.prefetch('/' + d.slug)), { timeout: 4000 });
    return () => stop();
  }, [router]);

  return (
    <>
      <div className="stage">
        <div className="introbg" id="introbg"><div className="rays" /></div>
        <canvas className="vidcv" id="vidCv" aria-hidden="true" />
        <video id="reel" muted loop playsInline preload="auto" hidden />
        <div className="fogtop" id="fogtop"><div className="fog" /></div>
        <canvas id="chessCv" aria-hidden="true" />
        <div className="world" id="world">
          <div className="spine" id="spine" role="img" aria-label="Glowing 3D spine — the backbone of your brand" />
          <div className="ring" id="ring">{CARDS.map((c, i) => <Card key={i} c={c} i={i} />)}</div>
        </div>
        <canvas id="dust" />
        <canvas id="labCv" aria-hidden="true" />
        <div className="vignette" />
      </div>

      <nav>
        <a className="logo" href="/" id="logoHome"><img src="/logo-light.png" alt="" /><span>GREENS <em>MEDIA</em></span></a>
        <div className="navr">
          <div className="pill"><a href="/" onClick={e => e.preventDefault()}>Work</a><i /><a href="/contact" onClick={e => { e.preventDefault(); bus.open(DETAILS.findIndex(d => d.slug === 'contact'), null); }}>Contact</a></div>
          <button className="tostart" id="toStart"><b>&laquo;</b> — To the start</button>
        </div>
      </nav>

      <aside className="side" id="side">
        <h3>What are you looking for?</h3>
        <ul id="sideList">{CARDS.map((c, i) => <li key={i}>{c.title}</li>)}</ul>
        <a className="cta" href="/contact" aria-haspopup="dialog" aria-expanded={chat} onClick={e => { e.preventDefault(); setChat(c => !c); }}>Grow with us...</a>
      </aside>
      <Intro />
      <GrowChat open={chat} onClose={() => setChat(false)} />
      {/* phones and portrait tablets hide the side panel (and its "Grow with us..." button): a floating button opens the same chat */}
      <button type="button" className={`gc-fab${chat ? ' on' : ''}`} aria-label={chat ? 'Close chat' : 'Grow with us: chat with Greens Media'} aria-haspopup="dialog" aria-expanded={chat} onClick={() => setChat(c => !c)}>
        <svg className="gc-fab-chat" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" /><circle cx="8.5" cy="9.5" r="1.1" /><circle cx="12" cy="9.5" r="1.1" /><circle cx="15.5" cy="9.5" r="1.1" /></svg>
        <svg className="gc-fab-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>

      <section className="hero2" id="hero2">
        <h1 id="heroTitle"><span className="ln">Creative</span><br /><span className="ln">Digital</span><br /><em className="ln">Marketing</em></h1>
        <div className="coin-slot" id="coinSlot" aria-hidden="true" />
        <div className="meta" id="heroMeta">
          <p className="ln"><b>Greens Media</b> · Best digital marketing agency in Mumbai</p>
          <p className="ln">We are a full-suite digital marketing agency based in Dahisar, Mumbai.</p>
          <p className="ln">Focused on strategically optimizing brands with creative solutions.</p>
        </div>
      </section>
      <canvas className="medalcv" id="medalCv" role="img" aria-label="Greens Media glass logo" />

      <div className="overlay" id="outro" style={{ opacity: 0 }}>
        <div id="book">
          <h2>Your brand.<br /><em>Lit up.</em></h2>
          <a className="btn" href="/contact" onClick={e => { e.preventDefault(); bus.open(DETAILS.findIndex(d => d.slug === 'contact'), null); }}>Get your free growth audit</a>
        </div>
        <PageNav className="p-pn outro-pn" onGo={k => bus.open(k, null)} />
      </div>

      <div className="hint" id="hint">Scroll</div>
      <div className="track" id="track" />
    </>
  );
}
