// A blog article page, laid out like the site's other inner pages: banner (eyebrow, title, meta), cover photo, the article
// text, tags, a call to action, the other articles and the footer. Only the boxed pieces (points, quote, tags, call to
// action, article cards) get the crystal card look.
import { POSTS } from '@/lib/blog';
import { cxs, LIME, slugIndex } from '@/lib/data';
import Bokeh from '@/components/blocks/Bokeh';
import { Footer } from './DetailPage';

const html = s => ({ __html: s });

export default function Article({ post: p }) {
  const more = POSTS.filter(x => x.slug !== p.slug), base = slugIndex('blog');
  return (
    <>
      <section className="p-hero compact ar-hero">
        <Bokeh />
        <div className="wrap ar-wrap">
          <a className="ar-backlink rise" href="/blog">&larr; All articles</a>
          <span className="p-eyebrow rise">{p.tag}</span>
          <h1 className="ar-h1 rise d2" id="dTitle">{p.title}</h1>
          <p className="ar-meta rise d3"><span>{p.author}</span><span>{p.date}</span>{p.read ? <span>{p.read}</span> : null}</p>
        </div>
      </section>
      <section className="p-sec ar-sec">
        <div className="wrap ar-wrap">
          <figure className="ar-cover"><img src={p.img} alt={p.title} /></figure>
          <article className="ar-body">
            {p.blocks.map(([t, v], k) => t === 'ul'
              ? <ul key={k}>{v.map((li, j) => <li key={j} className="ax ax-chip" style={cxs(base + j)} dangerouslySetInnerHTML={html(li)} />)}</ul>
              : t === 'h3' ? <h3 key={k} dangerouslySetInnerHTML={html(v)} />
              : t === 'blockquote' ? <blockquote key={k} className="ax ax-quote" style={LIME} data-cx="" dangerouslySetInnerHTML={html(v)} />
              : <p key={k} dangerouslySetInnerHTML={html(v)} />)}
          </article>
          <ul className="ar-tags">{p.tags.map((t, k) => <li key={t} className="ax ax-tag" style={cxs(base + k)}>#{t}</li>)}</ul>
          <div className="ax ar-cta" style={LIME} data-cx=""><div><h2>Want results like these for <em>your brand</em>?</h2></div>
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
