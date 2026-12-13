import { useSyncExternalStore } from 'react';
import { CONFIG } from './config.js';
import { TOPICS, CLASSES } from './data/topics.js';

const LEVELS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
const blank = () => ({ student: null, games: {}, role: 'student', name: 'Student', cls: 10, xp: 0, done: {}, scores: {}, tests: {}, streak: 0, lastDay: '', feedback: [], notes: [], teacherUnlock: false, seen: {} });
let state; try { state = { ...blank(), ...JSON.parse(localStorage.getItem(CONFIG.storageKey) || '{}') }; } catch (e) { state = blank(); }
const subs = new Set();
const save = () => { try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(state)); } catch (e) {} };
export const set = (patch) => { state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }; save(); subs.forEach((f) => f()); };
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
export const getState = () => state;
export const reset = () => { state = blank(); save(); subs.forEach((f) => f()); };

export const levelOf = (xp) => { let l = 0; while (l + 1 < LEVELS.length && xp >= LEVELS[l + 1]) l++; const a = LEVELS[l], b = LEVELS[l + 1] ?? a + 1000; return { level: l + 1, into: xp - a, need: b - a, pct: Math.min(1, (xp - a) / (b - a)) }; };
export const byClass = (c, sub) => TOPICS.filter((t) => t.cls === c && (!sub || t.sub === sub));
/** The named student account in use (e.g. Sanvi), or null. */
export const studentOf = (s) => (s.student ? CONFIG.students.find((x) => x.id === s.student) || null : null);
export const visibleClasses = (s) => { const st = studentOf(s); return st ? CLASSES.filter((c) => st.classes.includes(c)) : CLASSES; };
export const subjectsOf = (c) => ['bio', 'che', 'phy'].filter((k) => TOPICS.some((t) => t.cls === c && t.sub === k));
export function isUnlocked(s, t) {
  const st = studentOf(s);
  if (st) return st.classes.includes(t.cls); // full access to the student's own classes, nothing else
  if (s.teacherUnlock) return true;
  const list = byClass(t.cls, t.sub), i = list.findIndex((x) => x.id === t.id);
  return i <= 0 || !!s.done[list[i - 1].id];
}
export const classDone = (s, c) => byClass(c).every((t) => s.done[t.id]);
export const testUnlocked = (s, c) => { const st = studentOf(s); return st ? st.classes.includes(c) : s.teacherUnlock || classDone(s, c); };
export function signInStudent(id) {
  const st = CONFIG.students.find((x) => x.id === id); if (!st) return false;
  set((s) => ({ student: st.id, name: st.name, role: 'student', cls: st.classes.includes(s.cls) ? s.cls : st.classes[0] }));
  return true;
}
export const signOutStudent = () => set({ student: null, name: 'Student' });
export function finishGame(key, stars, xp) {
  set((s) => ({ xp: s.xp + xp, games: { ...s.games, [key]: Math.max(s.games?.[key] || 0, stars) } }));
}
export function completeTopic(id, score, total) {
  set((s) => {
    const first = !s.done[id], pass = score >= Math.ceil(total * 0.75);
    const today = new Date().toDateString(), y = new Date(Date.now() - 864e5).toDateString();
    const streak = s.lastDay === today ? s.streak : s.lastDay === y ? s.streak + 1 : 1;
    const gain = score * 20 + (pass && first ? 50 : 0);
    return { xp: s.xp + gain, done: pass ? { ...s.done, [id]: true } : s.done, scores: { ...s.scores, [id]: Math.max(s.scores[id] || 0, score) }, streak, lastDay: today };
  });
  return score >= Math.ceil(total * 0.75);
}
export function finishTest(cls, correct, total, won) {
  set((s) => ({ xp: s.xp + (won ? 150 + correct * 25 : correct * 10), tests: { ...s.tests, [cls]: Math.max(s.tests[cls] || 0, won ? correct : 0), ...(won ? {} : {}) } }));
}
export const myTopics = (s) => { const st = studentOf(s); return st ? TOPICS.filter((t) => st.classes.includes(t.cls)) : TOPICS; };
export const progressPct = (s) => { const l = myTopics(s); return Math.round((l.filter((t) => s.done[t.id]).length / l.length) * 100); };
export { CLASSES };
