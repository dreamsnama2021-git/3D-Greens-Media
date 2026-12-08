'use client';
// "Grow with us..." chat: three quick questions (name, service, goal), then the conversation moves to WhatsApp
// with the answers already typed in. Scripted on the page itself, nothing is sent anywhere until WhatsApp opens.
import { useEffect, useRef, useState } from 'react';
import { tel } from '@/lib/data';

const WA = 'https://wa.me/' + tel.replace(/\D/g, '');
const SERVICES = ['Social Media', 'Website', 'Production', 'Something else'];

export default function GrowChat({ open, onClose }) {
  const [msgs, setMsgs] = useState([]);
  const [step, setStep] = useState(0);            // 0 name · 1 service · 2 goal · 3 done
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const ans = useRef({});
  const listRef = useRef(null), inputRef = useRef(null);

  const bot = (t, delay = 650) => { setTyping(true); setTimeout(() => { setTyping(false); setMsgs(m => [...m, { me: false, t }]); }, delay); };
  useEffect(() => {   // first open: greet
    if (open && !msgs.length) bot("Hi! 👋 Welcome to Greens Media. What's your name?", 500);
    if (open) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 300);
  }, [open]);
  useEffect(() => { const l = listRef.current; if (l) l.scrollTop = l.scrollHeight; }, [msgs, typing]);
  useEffect(() => {
    if (!open) return;
    const key = e => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open, onClose]);

  const waLink = () => {
    const a = ans.current;
    return `${WA}?text=${encodeURIComponent(`Hi Greens Media! I'm ${a.name}. I'm interested in ${a.service}.\n${a.goal}`)}`;
  };
  const send = raw => {
    const t = (raw ?? text).trim();
    if (!t || step > 2 || typing) return;
    setMsgs(m => [...m, { me: true, t }]); setText('');
    if (step === 0) { ans.current.name = t.split(/\s+/).slice(0, 3).join(' '); bot(`Nice to meet you, ${ans.current.name}! What can we help you with?`); setStep(1); }
    else if (step === 1) { ans.current.service = t; bot('Great choice. Tell us a little about your business or what you want to achieve.'); setStep(2); }
    else {
      ans.current.goal = t; setStep(3);
      bot(`Thanks, ${ans.current.name}! Opening WhatsApp so our team can reply to you right away…`, 500);
      window.open(waLink(), '_blank', 'noopener');   // inside the tap itself, so the browser lets it open
    }
  };

  return (
    <div className={`gc${open ? ' open' : ''}`} role="dialog" aria-label="Chat with Greens Media" aria-hidden={!open}>
      <div className="gc-head">
        <span className="gc-av" aria-hidden="true">GM</span>
        <div><b>Greens Media</b><small><i />Usually replies on WhatsApp in minutes</small></div>
        <button type="button" className="gc-x" aria-label="Close chat" onClick={onClose}>&times;</button>
      </div>
      <div className="gc-list" ref={listRef} data-lenis-prevent="">
        {msgs.map((m, k) => <p key={k} className={`gc-m${m.me ? ' me' : ''}`}>{m.t}</p>)}
        {typing && <p className="gc-m gc-typing" aria-label="Typing"><i /><i /><i /></p>}
        {step === 1 && !typing && <div className="gc-chips">{SERVICES.map(s => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}</div>}
        {step === 3 && !typing && <a className="gc-wa" href={waLink()} target="_blank" rel="noopener">Continue on WhatsApp &rarr;</a>}
      </div>
      <form className="gc-in" onSubmit={e => { e.preventDefault(); send(); }}>
        <input ref={inputRef} value={text} onChange={e => setText(e.target.value)} disabled={step > 2} maxLength={300}
          placeholder={step === 0 ? 'Your name' : step === 1 ? 'Pick one above or type…' : step === 2 ? 'Your business or goal' : 'Continue on WhatsApp'} aria-label="Your message" />
        <button type="submit" aria-label="Send" disabled={step > 2 || !text.trim()}>&#10148;</button>
      </form>
    </div>
  );
}
