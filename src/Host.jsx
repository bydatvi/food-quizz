import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { subscribe, resetAll, sortResults, fmt, isDemo, setDemo, hasFirebase } from './db';

const TOTAL = 26;
const MEDAL = { 1: ['#F4B41A', '🥇', 'h-56'], 2: ['#C9CED6', '🥈', 'h-40'], 3: ['#CD7F32', '🥉', 'h-32'] };

export default function Host() {
  const [all, setAll] = useState([]);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => subscribe(setAll), []);

  const ranked = sortResults(all);
  const top = ranked.slice(0, 3);
  const url = window.location.origin + '/';

  const reveal = () => {
    setRevealed(true);
    const fire = (ratio, o) => confetti({ origin: { y: 0.7 }, particleCount: Math.floor(220 * ratio), ...o });
    setTimeout(() => { fire(0.3, { spread: 26, startVelocity: 55 }); fire(0.4, { spread: 100, decay: 0.91 }); fire(0.3, { spread: 120, startVelocity: 25 }); }, 1800);
  };

  const reset = async () => {
    const pin = import.meta.env.VITE_HOST_PIN;
    if (pin && window.prompt('Enter host PIN to reset the leaderboard') !== pin) return;
    if (!window.confirm('Delete ALL results? This cannot be undone.')) return;
    await resetAll(); setRevealed(false);
  };

  return (
    <main className="min-h-screen px-6 py-8 text-cream max-w-6xl mx-auto">
      <header className="flex flex-wrap items-center gap-8">
        <div className="bg-cream p-3 rounded-2xl"><QRCodeSVG value={url} size={150} fgColor="#1B1C4B" bgColor="#FFF8EE" /></div>
        <div className="flex-1 min-w-[260px]">
          <h1 className="font-display font-extrabold text-5xl leading-none">Flavors of the World Quiz</h1>
          <p className="mt-2 text-saffron font-display text-xl font-semibold">Scan to join: {url.replace(/^https?:\/\//, '')}</p>
          <p className="mt-1 text-2xl font-bold">{all.length} / {TOTAL} finished</p>
        </div>
        <div className="flex flex-col gap-2">
          <button onClick={reveal} className="rounded-2xl bg-terracotta px-6 py-3 font-display font-extrabold text-xl active:scale-95 transition">Reveal winners</button>
          <button onClick={reset} className="rounded-2xl border-2 border-cream/40 px-6 py-2 font-bold hover:bg-cream/10">Reset leaderboard</button>
        </div>
      </header>

      {revealed && top.length > 0 && (
        <section className="mt-10 flex items-end justify-center gap-3 sm:gap-6">
          {[top[1], top[0], top[2]].map((p, k) => {
            if (!p) return <div key={k} className="w-28 sm:w-44" />;
            const place = [2, 1, 3][k]; const [color, emoji, h] = MEDAL[place];
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: place === 3 ? 0 : place === 2 ? 0.7 : 1.4, type: 'spring' }}
                className="w-28 sm:w-44 text-center">
                <p className="text-4xl">{emoji}</p>
                <p className="font-display font-extrabold text-xl truncate">{p.name}</p>
                <p className="font-bold">{p.score}/6 · {fmt(p.time)}s</p>
                <div className={`mt-2 ${h} rounded-t-2xl grid place-items-start justify-center pt-3 font-display font-extrabold text-5xl text-indigo-deep`} style={{ background: color }}>{place}</div>
              </motion.div>
            );
          })}
        </section>
      )}

      <section className="mt-10 bg-cream rounded-3xl p-4 text-indigo-deep">
        <h2 className="font-display font-extrabold text-2xl px-2 pb-2">All players</h2>
        <ol className="max-h-[50vh] overflow-y-auto divide-y divide-indigo/10">
          {ranked.length === 0 && <li className="p-4 font-bold">Waiting for the first finisher. Scan the QR code to play.</li>}
          {ranked.map((p, n) => (
            <motion.li layout key={p.id} className="flex items-center gap-3 px-2 py-3">
              <span className="w-9 font-display font-extrabold text-xl">{n + 1}</span>
              <span className="flex-1 font-bold truncate">{p.name}</span>
              <span className="font-bold">{p.score}/6</span>
              <span className="w-20 text-right font-display font-extrabold text-terracotta">{fmt(p.time)}s</span>
            </motion.li>
          ))}
        </ol>
      </section>

      <label className="mt-6 flex items-center gap-3 text-sm text-cream/80">
        <input type="checkbox" className="h-5 w-5 accent-saffron" checked={isDemo()} disabled={!hasFirebase} onChange={(e) => setDemo(e.target.checked)} />
        Demo mode (localStorage){!hasFirebase && ' — Firebase keys not set'}
      </label>
    </main>
  );
}
