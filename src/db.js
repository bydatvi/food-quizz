import { initializeApp } from 'firebase/app';
import { getDatabase, ref, push, onValue, remove } from 'firebase/database';

const env = import.meta.env;
const cfg = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.VITE_FIREBASE_DATABASE_URL,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID
};

export const hasFirebase = Boolean(cfg.apiKey && cfg.databaseURL);
// Demo mode = localStorage only. Forced on when Firebase keys are missing.
export const isDemo = () => !hasFirebase || localStorage.getItem('fq_demo') === '1';
export const setDemo = (on) => { localStorage.setItem('fq_demo', on ? '1' : '0'); window.location.reload(); };
export const lockKey = () => `fq_lock_${isDemo() ? 'demo' : 'live'}`;

let _db;
const fb = () => (_db ||= getDatabase(initializeApp(cfg)));
const KEY = 'fq_results';
const readLocal = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };

export async function submitResult(r) {
  if (isDemo()) return localStorage.setItem(KEY, JSON.stringify([...readLocal(), r]));
  await push(ref(fb(), 'results'), r);
}

export function subscribe(cb) {
  if (isDemo()) {
    const h = () => cb(readLocal());
    h();
    window.addEventListener('storage', h);
    const t = setInterval(h, 800);
    return () => { window.removeEventListener('storage', h); clearInterval(t); };
  }
  return onValue(ref(fb(), 'results'), (s) => cb(Object.values(s.val() || {})));
}

export async function resetAll() {
  if (isDemo()) return localStorage.removeItem(KEY);
  await remove(ref(fb(), 'results'));
}

// Strict ranking: score DESC, then total time ASC.
export const sortResults = (list) => [...list].sort((a, b) => b.score - a.score || a.time - b.time);
export const fmt = (ms) => (ms / 1000).toFixed(1);
