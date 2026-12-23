import { useState } from 'react';
import { Telescope, X } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/learningActivities';
import type { BodyId } from '../types/astronomy';

interface QuizModalProps {
  onClose: () => void;
  onJumpToObject: (id: BodyId, moonId?: string) => void;
}

export function QuizModal({ onClose, onJumpToObject }: QuizModalProps) {
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);

  const q = QUIZ_QUESTIONS[qIdx];

  const handleChoose = (idx: number) => {
    if (chosen !== null) return;
    setChosen(idx);
    if (idx === q.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (qIdx < QUIZ_QUESTIONS.length - 1) {
      setQIdx((i) => i + 1);
      setChosen(null);
    } else {
      setQIdx(0);
      setScore(0);
      setChosen(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700/80 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold text-sky-400">Evaluasi Media Pembelajaran</span>
            <h3 className="text-base sm:text-lg font-bold text-white">
              Kuis Bimasakti, Planet &amp; Satelit Alami
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl border border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            Soal {qIdx + 1} dari {QUIZ_QUESTIONS.length}
          </span>
          <span className="font-bold text-slate-200">
            Skor: {score} / {QUIZ_QUESTIONS.length}
          </span>
        </div>

        <p className="text-sm sm:text-base font-semibold text-slate-100 leading-snug">{q.q}</p>

        <div className="space-y-2">
          {q.options.map((opt, idx) => {
            let style =
              'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-600 font-medium';
            if (chosen !== null) {
              if (idx === q.answer) {
                style = 'bg-emerald-950/50 border-emerald-400 text-emerald-300 font-bold';
              } else if (idx === chosen) {
                style = 'bg-rose-950/50 border-rose-400 text-rose-300 font-semibold';
              } else {
                style = 'bg-slate-950/50 border-slate-800/60 text-slate-500';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleChoose(idx)}
                className={`w-full text-left p-3 rounded-xl text-xs sm:text-sm border transition cursor-pointer ${style}`}
              >
                {String.fromCharCode(65 + idx)}. {opt}
              </button>
            );
          })}
        </div>

        {chosen !== null && (
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <p className="text-xs leading-relaxed text-slate-200">
              <strong className={chosen === q.answer ? 'text-emerald-400' : 'text-rose-400'}>
                {chosen === q.answer ? '✅ Jawaban Benar! ' : '❌ Kurang Tepat. '}
              </strong>
              {q.exp}
            </p>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToObject(q.target, q.moon);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 text-sky-300 hover:border-sky-500 transition cursor-pointer"
              >
                <Telescope className="w-3.5 h-3.5" />
                <span>Lihat Objek di 3D</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition cursor-pointer"
              >
                {qIdx < QUIZ_QUESTIONS.length - 1 ? 'Soal Berikutnya →' : 'Ulangi Kuis ↻'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
