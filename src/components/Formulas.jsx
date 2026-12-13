import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FORMULAS } from '../data/formulas.js';
import { useStore, studentOf, finishGame } from '../store.js';
import { Confetti } from './Quiz.jsx';

const SUBJ = [['physics', 'Physics', '⚛️', '#6aa8ff'], ['chemistry', 'Chemistry', '🧪', '#b27cff'], ['biology', 'Biology', '🧬', '#5ee6c8']];
const MODES = [
  ['fill', 'Fill the gaps', 'Drop the missing tiles into the formula.', '🧩'],
  ['match', 'Match pairs', 'Flip cards to pair each formula with its name.', '🃏'],
  ['balance', 'Balance it', 'Set the coefficients so atoms balance. (Chemistry)', '⚖️'],
];
const ROUND = 8, OPS = new Set(['=', '+', '−', '×', '/', '→', ';', '(', ')']);
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const starsFor = (score, total) => (score >= total ? 3 : score >= total * 0.75 ? 2 : score >= total * 0.5 ? 1 : 0);

/* ---------- chemistry: count atoms for the balance mode ---------- */
const SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
function atoms(formula) { // handles subscripts and one level of brackets, e.g. Ca(OH)₂
  const out = {}; const add = (el, n) => { out[el] = (out[el] || 0) + n; };
  const num = (s, i) => { let n = '', j = i; while (j < s.length && SUB[s[j]] !== undefined) n += SUB[s[j++]]; return [n ? +n : 1, j]; };
  const parse = (s, mult) => { let i = 0; while (i < s.length) { const ch = s[i];
    if (ch === '(') { const close = s.indexOf(')', i); const [n, j] = num(s, close + 1); parse(s.slice(i + 1, close), mult * n); i = j; continue; }
    if (/[A-Z]/.test(ch)) { let el = ch; if (s[i + 1] && /[a-z]/.test(s[i + 1])) el += s[++i]; const [n, j] = num(s, i + 1); add(el, n * mult); i = j; continue; }
    i++; } };
  parse(formula.replace(/⁺|⁻|²⁻|·.*/g, ''), 1); return out;
}
function balanceItems() {
  return FORMULAS.filter((f) => f.subject !== 'physics' && f.tokens.includes('→') && !f.tokens.some((t) => /[x½;=]|Energy|ATP|Light|Glucose|Pyruvate|Body/.test(t)) && f.tokens.filter((t) => t !== '+' && t !== '→').every((t) => /^[0-9]*[A-Z]/.test(t)))
    .map((f) => { const sides = [[], []]; let side = 0; f.tokens.forEach((t) => { if (t === '→') side = 1; else if (t !== '+') { const m = t.match(/^(\d*)(.*)$/); sides[side].push({ c: m[1] ? +m[1] : 1, f: m[2] }); } }); return { ...f, sides }; })
    .filter((f) => f.sides[0].length && f.sides[1].length && f.sides.flat().some((x) => x.c > 1));
}
const balanced = (sides, co) => { const tally = (k) => { const t = {}; sides[k].forEach((x, i) => Object.entries(atoms(x.f)).forEach(([e, n]) => { t[e] = (t[e] || 0) + n * co[k][i]; })); return t; }; const L = tally(0), R = tally(1); return Object.keys({ ...L, ...R }).every((e) => L[e] === R[e]); };

/* ================= Fill the gaps ================= */
function FillGame({ pool, onDone }) {
  const qs = useMemo(() => shuffle(pool).slice(0, ROUND).map((f) => {
    const cand = f.tokens.map((t, i) => [t, i]).filter(([t]) => !OPS.has(t));
    const k = Math.min(cand.length, f.tokens.length > 5 ? 3 : f.tokens.length > 2 ? 2 : 1);
    const blanks = shuffle(cand).slice(0, k).map(([, i]) => i).sort((a, b) => a - b);
    const decoys = shuffle(pool.filter((g) => g.id !== f.id).flatMap((g) => g.tokens).filter((t) => !OPS.has(t) && !f.tokens.includes(t))).slice(0, 3);
    return { f, blanks, tray: shuffle([...blanks.map((i) => f.tokens[i]), ...new Set(decoys)]) };
  }), [pool]);
  const [n, setN] = useState(0), [fill, setFill] = useState({}), [state, setState] = useState(null), [score, setScore] = useState(0), [lives, setLives] = useState(3), [combo, setCombo] = useState(0);
  const q = qs[n]; if (!q) return null;
  const nextSlot = q.blanks.find((i) => fill[i] === undefined);
  const place = (tile, k) => { if (state || nextSlot === undefined) return; setFill({ ...fill, [nextSlot]: { tile, k } }); };
  const unplace = (i) => { if (state) return; const c = { ...fill }; delete c[i]; setFill(c); };
  const used = new Set(Object.values(fill).map((x) => x.k));
  const check = () => { const ok = q.blanks.every((i) => fill[i]?.tile === q.f.tokens[i]); setState(ok ? 'ok' : 'bad'); if (ok) { setScore(score + 1); setCombo(combo + 1); } else { setLives(lives - 1); setCombo(0); } };
  const next = () => { if (n + 1 >= qs.length || (state === 'bad' && lives <= 0)) return onDone(score, qs.length); setN(n + 1); setFill({}); setState(null); };
  const full = q.blanks.every((i) => fill[i] !== undefined);
  return (
    <div className="fg">
      <div className="fg-top"><span>Puzzle {n + 1}/{qs.length}</span><span className="hearts">{'❤️'.repeat(Math.max(0, lives))}{'🖤'.repeat(3 - Math.max(0, lives))}</span><span>⭐ {score}{combo > 1 ? ` · 🔥×${combo}` : ''}</span></div>
      <div className="fg-bar"><i style={{ width: (n / qs.length) * 100 + '%' }} /></div>
      <span className="eyebrow">Class {q.f.cls} · {q.f.chapter}</span>
      <h3 className="fg-name">{q.f.name}</h3>
      <div className={'fg-formula ' + (state || '')}>
        {q.f.tokens.map((t, i) => q.blanks.includes(i)
          ? <button key={i} className={'slot ' + (fill[i] ? 'filled ' : '') + (i === nextSlot && !state ? 'next' : '') + (state ? (fill[i]?.tile === t ? ' right' : ' wrong') : '')} onClick={() => unplace(i)}>{state === 'bad' ? t : fill[i]?.tile || '?'}</button>
          : <span key={i} className={OPS.has(t) ? 'op' : 'tk'}>{t}</span>)}
      </div>
      <div className="fg-tray">{q.tray.map((t, k) => <button key={k} className="tile" disabled={used.has(k) || !!state} onClick={() => place(t, k)}>{t}</button>)}</div>
      {Object.keys(q.f.vars || {}).length > 0 && <p className="fg-hint">{Object.entries(q.f.vars).map(([a, b]) => `${a} = ${b}`).join(' · ')}{q.f.unit ? ` · unit: ${q.f.unit}` : ''}</p>}
      {!state ? <button className="cta" disabled={!full} onClick={check}>Check</button>
        : <div className="fg-res"><b className={state}>{state === 'ok' ? (combo > 2 ? 'On fire! 🔥' : 'Correct! ✨') : 'Not quite'}</b><span>{q.f.tokens.join(' ')}</span><button className="cta" onClick={next}>{n + 1 >= qs.length || (state === 'bad' && lives <= 0) ? 'See result' : 'Next puzzle →'}</button></div>}
    </div>);
}

/* ================= Match pairs (memory) ================= */
function MatchGame({ pool, onDone }) {
  const pairs = useMemo(() => shuffle(pool).slice(0, 6), [pool]);
  const cards = useMemo(() => shuffle(pairs.flatMap((f) => [{ id: f.id, kind: 'f', text: f.tokens.join(' ') }, { id: f.id, kind: 'n', text: f.name }])), [pairs]);
  const [open, setOpen] = useState([]), [got, setGot] = useState(new Set()), [moves, setMoves] = useState(0), [t0] = useState(Date.now()), [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(i); }, []);
  const flip = (k) => {
    if (open.length === 2 || open.includes(k) || got.has(cards[k].id)) return;
    const o = [...open, k]; setOpen(o);
    if (o.length === 2) { setMoves(moves + 1); const [a, b] = o.map((x) => cards[x]);
      setTimeout(() => { if (a.id === b.id && a.kind !== b.kind) { const g = new Set(got); g.add(a.id); setGot(g); if (g.size === pairs.length) { const extra = moves + 1 - pairs.length; onDone(extra <= 2 ? 8 : extra <= 5 ? 6 : extra <= 9 ? 4 : 2, 8); } } setOpen([]); }, a.id === b.id ? 350 : 900); }
  };
  const secs = Math.round((Date.now() - t0) / 1000);
  return (
    <div className="fg">
      <div className="fg-top"><span>Pairs {got.size}/{pairs.length}</span><span>Moves {moves}</span><span>⏱ {secs}s</span></div>
      <div className="mg">{cards.map((c, k) => { const up = open.includes(k) || got.has(c.id); return <button key={k} className={'mcard ' + (up ? 'up ' : '') + (got.has(c.id) ? 'done ' : '') + c.kind} onClick={() => flip(k)}><span>{up ? c.text : '?'}</span></button>; })}</div>
      <p className="fg-hint">Find each formula and its name. Fewer moves = more stars.</p>
    </div>);
}

/* ================= Balance the equation ================= */
function BalanceGame({ pool, onDone }) {
  const qs = useMemo(() => shuffle(balanceItems()).slice(0, 6), [pool]);
  const [n, setN] = useState(0), [co, setCo] = useState(null), [state, setState] = useState(null), [score, setScore] = useState(0);
  const q = qs[n];
  useEffect(() => { if (q) setCo(q.sides.map((s) => s.map(() => 1))); }, [n, q]);
  if (!qs.length) return <p className="muted">No equations to balance for this choice. Try Chemistry.</p>;
  if (!q || !co) return null;
  const bump = (k, i, d) => { if (state) return; const c = co.map((r) => r.slice()); c[k][i] = Math.max(1, Math.min(9, c[k][i] + d)); setCo(c); };
  const check = () => { const ok = balanced(q.sides, co); setState(ok ? 'ok' : 'bad'); if (ok) setScore(score + 1); };
  const next = () => { if (n + 1 >= qs.length) return onDone(Math.round(((score) / qs.length) * 8), 8); setN(n + 1); setState(null); };
  const tally = (k) => { const t = {}; q.sides[k].forEach((x, i) => Object.entries(atoms(x.f)).forEach(([e, m]) => { t[e] = (t[e] || 0) + m * co[k][i]; })); return t; };
  const L = tally(0), R = tally(1);
  return (
    <div className="fg">
      <div className="fg-top"><span>Equation {n + 1}/{qs.length}</span><span>⭐ {score}</span></div>
      <div className="fg-bar"><i style={{ width: (n / qs.length) * 100 + '%' }} /></div>
      <span className="eyebrow">Class {q.cls} · {q.chapter}</span><h3 className="fg-name">{q.name}</h3>
      <div className={'bal ' + (state || '')}>{q.sides.map((side, k) => <React.Fragment key={k}>{k === 1 && <span className="op">→</span>}
        {side.map((x, i) => <React.Fragment key={i}>{i > 0 && <span className="op">+</span>}<span className="sp"><span className="coef"><button onClick={() => bump(k, i, 1)}>▲</button><b>{co[k][i]}</b><button onClick={() => bump(k, i, -1)}>▼</button></span><span className="chem">{x.f}</span></span></React.Fragment>)}</React.Fragment>)}</div>
      <div className="atoms">{Object.keys({ ...L, ...R }).map((e) => <span key={e} className={L[e] === R[e] ? 'eq' : 'ne'}>{e}: {L[e] || 0} | {R[e] || 0}</span>)}</div>
      {!state ? <button className="cta" onClick={check}>Check balance</button>
        : <div className="fg-res"><b className={state}>{state === 'ok' ? 'Balanced! ⚖️' : 'Not balanced yet'}</b><span>{q.tokens.join(' ')}</span><button className="cta" onClick={next}>{n + 1 >= qs.length ? 'See result' : 'Next →'}</button></div>}
    </div>);
}

/* ================= Page ================= */
export default function Formulas({ go }) {
  const s = useStore(), st = studentOf(s);
  const classes = st ? st.classes : [9, 10];
  const [subj, setSubj] = useState('physics'), [cls, setCls] = useState(classes.includes(s.cls) ? s.cls : 0), [mode, setMode] = useState(null), [result, setResult] = useState(null), [round, setRound] = useState(0);
  const pool = useMemo(() => FORMULAS.filter((f) => f.subject === subj && (cls ? f.cls === cls : classes.includes(f.cls))), [subj, cls, classes.join()]);
  const key = `${subj}-${cls || 'all'}-${mode}`;
  const done = (score, total) => { const stars = starsFor(score, total); finishGame(key, stars, score * 15 + stars * 25); setResult({ score, total, stars }); };
  const start = (m) => { setMode(m); setResult(null); setRound(round + 1); };
  const sheet = useRef(null);
  return (
    <main className="formulas">
      <div className="lib-h"><span className="eyebrow">Formula Puzzles · CBSE 2026–27</span><h1>Play with <em>formulas</em></h1><p className="muted">Every formula and key equation of Class {classes.join(' & ')} Physics, Chemistry and Biology, turned into puzzles. Earn XP and stars.</p></div>
      <div className="seg big subj">{SUBJ.map(([k, l, i, c]) => <button key={k} className={subj === k ? 'on' : ''} style={{ '--c': c }} onClick={() => { setSubj(k); setMode(null); }}>{i} {l}</button>)}</div>
      <div className="seg cls">{[[0, 'Both classes'], ...classes.map((c) => [c, 'Class ' + c])].map(([c, l]) => <button key={c} className={cls === c ? 'on' : ''} onClick={() => { setCls(c); setMode(null); }}>{l}</button>)}</div>
      {!mode && <div className="fm-modes">{MODES.filter(([m]) => m !== 'balance' || subj === 'chemistry').map(([m, l, d, i]) => { const best = s.games?.[`${subj}-${cls || 'all'}-${m}`] || 0; return (
        <button key={m} className="card glass fm-mode" onClick={() => start(m)}><span className="fi">{i}</span><h3>{l}</h3><p>{d}</p><span className="stars-s">{'★'.repeat(best)}{'☆'.repeat(3 - best)}</span></button>); })}</div>}
      {!mode && <div className="fm-list card glass"><h3>Formula sheet · {pool.length} formulas</h3><div className="fm-grid">{pool.map((f) => <div key={f.id} className="fm-row"><span>{f.name}</span><b>{f.tokens.join(' ')}</b></div>)}</div></div>}
      {mode && <div className="v-sheet glass static fm-play" ref={sheet}>
        <div className="row" style={{ justifyContent: 'space-between' }}><button className="ghost" onClick={() => setMode(null)}>← All games</button><span className="eyebrow">{MODES.find((x) => x[0] === mode)[1]}</span></div>
        {result ? <div className="fm-result">{result.stars >= 2 && <Confetti />}<h2>{result.stars === 3 ? 'Formula master!' : result.stars ? 'Well played!' : 'Keep practising'}</h2><div className="big-stars">{'★'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)}</div><p>{result.score} / {result.total} · +{result.score * 15 + result.stars * 25} XP</p><div className="row"><button className="cta" onClick={() => start(mode)}>Play again</button><button className="ghost" onClick={() => setMode(null)}>Choose another game</button></div></div>
          : mode === 'fill' ? <FillGame key={round} pool={pool} onDone={done} /> : mode === 'match' ? <MatchGame key={round} pool={pool} onDone={done} /> : <BalanceGame key={round} pool={pool} onDone={done} />}
      </div>}
    </main>);
}
