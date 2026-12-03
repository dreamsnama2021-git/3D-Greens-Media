'use client';
// Polka-dot bokeh behind a dark section: a few soft coloured dots that float and lean with the pointer.
// Random per visit, so they are made in the browser (more dots for taller sections).
import { useEffect, useRef, useState } from 'react';

const COLS = ['#ff4fa3', '#b46bff', '#3fa9ff', '#66ffe0', '#ffd36b', '#ff7ad9', '#7f8cff', '#b4d82a', '#2fb7c7'];
const R = Math.random;

export default function Bokeh() {
  const ref = useRef(null);
  const [dots, setDots] = useState([]);
  useEffect(() => {
    const h = ref.current?.parentElement?.offsetHeight || 800;
    const n = Math.round(Math.min(28, Math.max(10, h / 40)));
    setDots(Array.from({ length: n }, (_, k) => {
      const big = R() < .4, size = big ? 8 + R() * 8 : 3 + R() * 4;
      return { f: R() < .5, style: { '--x': (R() * 100).toFixed(1) + '%', '--y': (R() * 100).toFixed(1) + '%', '--s': size.toFixed(1) + 'px', '--c': COLS[k % COLS.length],
        '--o': (big ? .7 + R() * .3 : .6 + R() * .4).toFixed(2), '--b': (big && R() < .5 ? 1.5 : 0) + 'px', '--g': big ? 1.6 : .8,
        '--d': (7 + R() * 9).toFixed(1) + 's', '--dl': (-R() * 10).toFixed(1) + 's', '--dx': (R() * 40 - 20).toFixed(0) + 'px', '--dy': (-20 - R() * 40).toFixed(0) + 'px' } };
    }));
  }, []);
  return <div className="bk" aria-hidden="true" ref={ref}>{dots.map((d, k) => <i key={k} className={d.f ? 'f' : undefined} style={d.style} />)}</div>;
}
