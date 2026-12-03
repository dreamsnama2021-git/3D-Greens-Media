// A website we built: screenshot in a browser frame, opens the live site.
export default function SiteCard({ w: [name, domain, url, type, industry, shot] }) {
  return (
    <a className={`pf-card ${type}`} href={url} target="_blank" rel="noopener" aria-label={`Visit ${name} website (opens in a new tab)`}>
      <div className="pf-shot"><div className="ws-bar"><i /><i /><i /><span>{domain}</span></div>
        <div className="pf-img"><img src={`/work/${shot}.webp`} alt={`${name} website home page`} loading="lazy" /></div><span className="pf-sheen" aria-hidden="true" /></div>
      <div className="pf-info"><span className="pf-type">{type === 'ecom' ? 'E-commerce' : 'Static / Business'}</span>
        <h3>{name}</h3><small>{industry}</small><span className="pf-go">Visit website <b>&#8599;</b></span></div>
    </a>
  );
}
