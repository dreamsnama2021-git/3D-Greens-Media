// A blog article page in the site's crystal look: the title on a crystal panel, the cover in a crystal frame, each part of
// the article (heading + its text) on its own tinted crystal box, points as crystal chips, the quote as a lime crystal,
// then tags, a call to action, the other articles and the footer
import { POSTS } from '@/lib/blog';
import { cxs, LIME, slugIndex } from '@/lib/data';
import Bokeh from '@/components/blocks/Bokeh';
import { Footer } from './DetailPage';

const html = s => ({ __html: s });

// split the article into parts: an intro (before the first heading), then one part per heading
const parts = blocks => blocks.reduce((acc, b) => {
  if (b[0] === 'h3' || !acc.length) acc.push({ h: b[0] === 'h3' ? b[1] : null, body: [] });
  if (b[0] !== 'h3') acc[acc.length - 1].body.push(b);
  return acc;
}, []);

const Block = ([t, v], k) => t === 'ul'
  ? <ul key={k} className="ax-points">{v.map((li, j) => <li key={j} className="ax ax-chip" style={{ '--j': j }} dangerouslySetInnerHTML={html(li)} />)}</ul>
  : t === 'blockquote' ? <blockquote key={k} className="ax ax-quote" style={LIME} data-cx=""><span className="ax-qm" aria-hidden="true">&ldquo;</span><p dangerouslySetInnerHTML={html(v)} /></blockquote>
  : <p key={k} dangerouslySetInnerHTML={html(v)} />;

export default function Article({ post: p }) {
  const more = POSTS.filter(x => x.slug !== p.slug), base = slugIndex('blog');
  return (
    <>
      <section className="p-hero compact ar-hero">
        <Bokeh />
        <div className="wrap ar-wrap">
          <a className="ar-backlink rise" href="/blog">&larr; All articles</a>
          <div className="ax ax-title rise d2" style={cxs(base)} data-cx="">
            <img className="ax-mark" src="/logo-light.png" alt="" />
            <span className="p-eyebrow">{p.tag}</span>
            <h1 className="ar-h1" id="dTitle">{p.title}</h1>
            <p className="ar-meta"><span>{p.author}</span><span>{p.date}</span>{p.read ? <span>{p.read}</span> : null}</p>
          </div>
        </div>
      </section>
      <section className="p-sec ar-sec">
        <Bokeh />
        <div className="wrap ar-wrap">
          <figure className="ax ax-cover rv" style={cxs(base + 1)}><img src={p.img} alt={p.title} /></figure>
          <article className="ar-body">
            {parts(p.blocks).map((pt, k) => {
              // a closing line on its own (no heading, after the quote) stays plain text under the boxes
              if (!pt.h && k > 0) return <div key={k} className="ar-plain">{pt.body.map(Block)}</div>;
              const quote = pt.body.findIndex(b => b[0] === 'blockquote');
              const inBox = quote < 0 ? pt.body : pt.body.slice(0, quote), after = quote < 0 ? [] : pt.body.slice(quote);
              return (
                <div key={k} className="ar-part">
                  {inBox.length ? <section className={`ax ax-box rv${pt.h ? '' : ' intro'}`} style={cxs(base + k)} data-cx="">
                    {pt.h ? <h3><span className="ax-num">{String(k).padStart(2, '0')}</span><span dangerouslySetInnerHTML={html(pt.h)} /></h3> : null}
                    {inBox.map(Block)}
                  </section> : pt.h ? <h3 className="ar-h3" dangerouslySetInnerHTML={html(pt.h)} /> : null}
                  {after.map(Block)}
                </div>);
            })}
          </article>
          <ul className="ar-tags">{p.tags.map((t, k) => <li key={t} className="ax ax-tag" style={cxs(base + k)}>#{t}</li>)}</ul>
          <div className="ax ar-cta rv" style={LIME} data-cx=""><div><h2>Want results like these for <em>your brand</em>?</h2>
            <p>Tell us about your goals — we’ll get back with a plan.</p></div>
            <a className="p-btn primary" href="/contact">Let’s talk &rarr;</a></div>
          {more.length ? <div className="ar-more"><span className="p-tag">More articles</span>
            <div className="ar-mgrid">{more.map((m, k) => (
              <a key={m.slug} className="ax ar-mcard" href={'/blog/' + m.slug} style={cxs(base + 3 + k)} data-cx="">
                <span className="ar-mimg" style={{ backgroundImage: `url('${m.img}')` }} />
                <span className="ar-mtext"><small>{m.tag} · {m.date}</small><strong>{m.title}</strong><em>Read article &rarr;</em></span></a>))}
            </div></div> : null}
        </div>
      </section>
      <section className="p-sec"><Bokeh /><div className="wrap"><Footer /></div></section>
    </>
  );
}
