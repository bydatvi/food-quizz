import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QUESTIONS } from './questions';
import { submitResult, subscribe, isDemo, setDemo, hasFirebase, lockKey, sortResults, fmt } from './db';

const LETTERS = ['A', 'B', 'C', 'D'];
const readLock = () => { try { return JSON.parse(localStorage.getItem(lockKey()) || 'null'); } catch { return null; } };

export default function Student() {
  const [me, setMe] = useState(readLock);
  const [stage, setStage] = useState(me ? 'done' : 'home');
  const [name, setName] = useState('');
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [all, setAll] = useState(null);
  const t0 = useRef(0);

  useEffect(() => subscribe(setAll), []);
  // If the host reset the leaderboard, release this browser's lock so it can play again.
  useEffect(() => {
    if (me && all && !all.some((r) => r.id === me.id)) { localStorage.removeItem(lockKey()); setMe(null); setStage('home'); setI(0); setScore(0); setPicked(null); }
  }, [all]); // eslint-disable-line

  const start = () => {
    if (!name.trim()) return;
    t0.current = Date.now();
    setStage('quiz');
  };

  const answer = (idx) => {
    if (picked !== null) return;
    const end = Date.now();
    const ok = idx === QUESTIONS[i].answer;
    const ns = score + (ok ? 1 : 0);
    const last = i === QUESTIONS.length - 1;
    setPicked(idx); setScore(ns);
    if (last) {
      const r = { id: crypto.randomUUID?.() || String(end) + Math.random(), name: name.trim().slice(0, 30), score: ns, time: end - t0.current, at: end };
      localStorage.setItem(lockKey(), JSON.stringify(r));
      submitResult(r);
      setMe(r);
    }
    setTimeout(() => { if (last) setStage('done'); else { setI(i + 1); setPicked(null); } }, 800);
  };

  const ranked = all ? sortResults(all) : [];
  const rank = me ? ranked.findIndex((r) => r.id === me.id) + 1 : 0;

  return (
    <main className="min-h-screen max-w-md mx-auto px-5 py-6 flex flex-col text-cream">
      <AnimatePresence mode="wait">
        {stage === 'home' && (
          <motion.section key="home" exit={{ opacity: 0 }} className="flex-1 flex flex-col justify-center gap-6">
            <div>
              <p className="font-display text-saffron text-xl font-semibold">6 questions · fastest correct wins</p>
              <h1 className="font-display font-extrabold text-5xl leading-[1.02] mt-2">Flavors of the World Quiz</h1>
              <p className="mt-3 text-cream/80">Italy, Japan and Mexico on one plate. Your time starts when you tap the button.</p>
            </div>
            <div className="bg-cream rounded-3xl p-5 text-indigo-deep">
              <label className="font-bold" htmlFor="nm">Your name or nickname</label>
              <input id="nm" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && start()}
                placeholder="e.g. Aysel M." className="mt-2 w-full rounded-2xl border-2 border-indigo/20 bg-white px-4 py-3 text-lg outline-none focus:border-terracotta" />
              <button onClick={start} disabled={!name.trim()}
                className="mt-4 w-full rounded-2xl bg-terracotta text-cream font-display font-extrabold text-2xl py-4 active:scale-95 transition disabled:opacity-40">Start Quiz</button>
            </div>
            <label className="flex items-center gap-3 text-sm text-cream/80">
              <input type="checkbox" className="h-5 w-5 accent-saffron" checked={isDemo()} disabled={!hasFirebase} onChange={(e) => setDemo(e.target.checked)} />
              Demo mode (saves in this browser only){!hasFirebase && ' — Firebase keys not set'}
            </label>
          </motion.section>
        )}

        {stage === 'quiz' && (
          <motion.section key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col gap-5">
            <div>
              <div className="flex justify-between font-display font-semibold text-saffron"><span>Question {i + 1} of {QUESTIONS.length}</span><span>{score} correct</span></div>
              <div className="mt-2 h-2 rounded-full bg-cream/20"><motion.div className="h-2 rounded-full bg-saffron" animate={{ width: `${(i / QUESTIONS.length) * 100}%` }} /></div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={i} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col gap-4">
                <h2 className="font-display font-extrabold text-2xl leading-tight">{QUESTIONS[i].q}</h2>
                <div className="flex flex-col gap-3 mt-1">
                  {QUESTIONS[i].options.map((o, idx) => {
                    const correct = idx === QUESTIONS[i].answer;
                    const show = picked !== null;
                    const cls = !show ? 'bg-cream text-indigo-deep' : correct ? 'bg-green-500 text-white' : picked === idx ? 'bg-red-600 text-white' : 'bg-cream/40 text-indigo-deep/60';
                    return (
                      <motion.button key={idx} onClick={() => answer(idx)} whileTap={{ scale: 0.97 }}
                        animate={show && picked === idx && !correct ? { x: [0, -10, 10, -8, 8, 0] } : {}} transition={{ duration: 0.4 }}
                        className={`flex items-center gap-3 text-left rounded-2xl px-4 py-4 min-h-[64px] text-lg font-bold ${cls}`}>
                        <span className="shrink-0 grid place-items-center h-9 w-9 rounded-full bg-saffron text-indigo-deep font-display font-extrabold">{LETTERS[idx]}</span>
                        <span>{o}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.section>
        )}

        {stage === 'done' && me && (
          <motion.section key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex-1 flex flex-col justify-center gap-5 text-center">
            <p className="font-display text-saffron text-xl font-semibold">Well done, {me.name}!</p>
            <div className="bg-cream rounded-3xl p-6 text-indigo-deep">
              <p className="font-display font-extrabold text-6xl">{me.score}/{QUESTIONS.length}</p>
              <p className="font-bold">Correct</p>
              <p className="mt-4 font-display font-extrabold text-4xl text-terracotta">{fmt(me.time)} seconds</p>
              <p className="font-bold">Total time</p>
            </div>
            <div className="bg-saffron text-indigo-deep rounded-3xl p-5">
              <p className="font-bold">Your live rank</p>
              <p className="font-display font-extrabold text-5xl">{rank ? `#${rank}` : '…'}</p>
              {rank > 0 && <p>of {ranked.length} finished so far</p>}
            </div>
            <p className="text-cream/70 text-sm">Watch the big screen for the winners. Your answers are locked in.</p>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
