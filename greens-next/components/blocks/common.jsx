// Building blocks shared by the page sections.
import Bokeh from './Bokeh';

// trusted copy from lib/data that carries inline markup (<em>, &amp;, <br>)
export const html = s => ({ __html: s });

// a standard page section; sections alternate between two backgrounds (alt)
export function Sec({ alt, cls = '', bokeh = true, children }) {
  return (
    <section className={`p-sec${alt ? ' alt' : ''} ${cls}`}>
      {bokeh && <Bokeh />}
      <div className="wrap">{children}</div>
    </section>
  );
}

// section heading: tag, title and an optional line of copy
export function Head({ tag, h, p = '' }) {
  return (
    <div className={`p-head${p ? '' : ' single'}`}>
      <div><span className="p-tag rv">{tag}</span><h2 className="p-h2 rv" style={{ '--d': 1 }} dangerouslySetInnerHTML={html(h)} /></div>
      {p ? <p className="rv" style={{ '--d': 2 }} dangerouslySetInnerHTML={html(p)} /> : null}
    </div>
  );
}
