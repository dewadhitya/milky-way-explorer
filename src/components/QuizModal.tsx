import { useState } from 'react';
import { RotateCcw, Telescope } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/learningActivities';
import type { BodyId } from '../types/astronomy';
import { Confetti } from './Confetti';
import { ModalShell } from './ModalShell';

interface QuizModalProps {
  onClose: () => void;
  onJumpToObject: (id: BodyId, moonId?: string) => void;
}

const OPTION_STYLES = [
  { shape: '▲', base: 'bg-rose-700 [--edge:#4c0519]' },
  { shape: '◆', base: 'bg-sky-700 [--edge:#082f49]' },
  { shape: '●', base: 'bg-amber-800 [--edge:#451a03]' },
  { shape: '■', base: 'bg-emerald-700 [--edge:#022c22]' },
];

function getResult(score: number, total: number) {
  const ratio = score / total;
  if (ratio >= 0.85) return { stars: 3, title: 'Luar Biasa! Kamu Ahli Astronomi!', icon: '🏆' };
  if (ratio >= 0.6) return { stars: 2, title: 'Keren! Sedikit lagi jadi ahli!', icon: '🌟' };
  if (ratio >= 0.3) return { stars: 1, title: 'Bagus! Ayo jelajahi lagi!', icon: '🚀' };
  return { stars: 0, title: 'Tetap semangat, Penjelajah!', icon: '💪' };
}

export function QuizModal({ onClose, onJumpToObject }: QuizModalProps) {
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const total = QUIZ_QUESTIONS.length;
  const q = QUIZ_QUESTIONS[qIdx];
  const isCorrect = chosen === q.answer;

  const handleChoose = (idx: number) => {
    if (chosen !== null) return;
    setChosen(idx);
    if (idx === q.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (qIdx < total - 1) {
      setQIdx((i) => i + 1);
      setChosen(null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setQIdx(0);
    setScore(0);
    setChosen(null);
    setFinished(false);
  };

  if (finished) {
    const result = getResult(score, total);
    return (
      <ModalShell icon="🎓" eyebrow="Hasil Kuis" title="Kuis Selesai!" onClose={onClose}>
        {result.stars >= 2 && <Confetti />}
        <div className="text-center space-y-3 py-2">
          <div className="text-6xl animate-float inline-block">{result.icon}</div>
          <div className="flex justify-center gap-2 text-4xl" aria-label={`${result.stars} dari 3 bintang`}>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`animate-pop-in ${i < result.stars ? '' : 'grayscale opacity-30'}`}
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                ⭐
              </span>
            ))}
          </div>
          <p className="font-display text-2xl font-bold text-white">{result.title}</p>
          <p className="text-base font-bold text-white/80">
            Skor kamu: <span className="text-amber-300 text-xl">{score}</span> dari {total} soal
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={handleRestart}
            className="btn-chunky [--edge:#831843] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-base font-extrabold bg-gradient-to-r from-pink-700 to-fuchsia-700 text-white cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Main Lagi
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-chunky [--edge:#312e81] px-5 py-2.5 rounded-2xl text-base font-extrabold bg-indigo-500 text-white cursor-pointer"
          >
            Lanjut Menjelajah 🚀
          </button>
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell icon="🧠" eyebrow="Kuis Seru" title="Bimasakti, Planet & Satelit" onClose={onClose}>
      {chosen !== null && isCorrect && <Confetti key={qIdx} />}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-sm font-extrabold">
          <span className="text-white/75">
            Soal {qIdx + 1} / {total}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
            ⭐ {score} poin
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-pink-400 to-fuchsia-500 transition-[width] duration-500"
            style={{ width: `${((qIdx + (chosen !== null ? 1 : 0)) / total) * 100}%` }}
          />
        </div>
      </div>

      <p key={qIdx} className="font-display text-lg sm:text-xl font-semibold text-white leading-snug animate-pop-in">
        {q.q}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {q.options.map((opt, idx) => {
          const style = OPTION_STYLES[idx % OPTION_STYLES.length];
          let state = 'btn-chunky';
          let mark = '';
          if (chosen !== null) {
            if (idx === q.answer) {
              state = 'ring-4 ring-white scale-[1.02]';
              mark = '✅';
            } else if (idx === chosen) {
              state = 'ring-4 ring-rose-300/70 animate-shake';
              mark = '❌';
            } else {
              state = 'opacity-35';
            }
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleChoose(idx)}
              disabled={chosen !== null}
              className={`${style.base} ${state} relative w-full min-h-16 text-left px-3.5 py-3 rounded-2xl text-sm sm:text-[15px] font-extrabold text-white flex items-center gap-3 transition cursor-pointer disabled:cursor-default`}
            >
              <span aria-hidden className="w-8 h-8 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                {style.shape}
              </span>
              <span className="flex-1 leading-snug">{opt}</span>
              {mark && <span className="text-xl shrink-0">{mark}</span>}
            </button>
          );
        })}
      </div>

      {chosen !== null && (
        <div
          className={`p-4 rounded-2xl border-2 space-y-3 animate-pop-in ${
            isCorrect ? 'bg-emerald-500/10 border-emerald-400/50' : 'bg-rose-500/10 border-rose-400/50'
          }`}
        >
          <p className="text-sm leading-relaxed text-white/90">
            <strong className={`font-display text-base ${isCorrect ? 'text-emerald-300' : 'text-rose-300'}`}>
              {isCorrect ? '🎉 Benar sekali! ' : '😅 Hampir! '}
            </strong>
            {q.exp}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpToObject(q.target, q.moon);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold bg-white/5 border border-white/20 text-sky-200 hover:border-sky-300 transition cursor-pointer"
            >
              <Telescope className="w-4 h-4" />
              <span>Lihat di 3D</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="btn-chunky [--edge:#831843] px-5 py-2 rounded-2xl text-sm font-extrabold bg-gradient-to-r from-pink-700 to-fuchsia-700 text-white cursor-pointer"
            >
              {qIdx < total - 1 ? 'Soal Berikutnya →' : 'Lihat Hasil 🏁'}
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
