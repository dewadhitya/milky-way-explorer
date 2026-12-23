import { X } from 'lucide-react';
import { DISCOVERY_MISSIONS } from '../data/learningActivities';
import { Confetti } from './Confetti';

interface MissionBannerProps {
  missionIndex: number;
  solved: boolean;
  completedMissions: number[];
  onNext: () => void;
  onClose: () => void;
}

export function MissionBanner({
  missionIndex,
  solved,
  completedMissions,
  onNext,
  onClose,
}: MissionBannerProps) {
  const mission = DISCOVERY_MISSIONS[missionIndex];

  return (
    <div
      className={`relative overflow-hidden rounded-3xl p-[2px] animate-pop-in ${
        solved
          ? 'bg-gradient-to-r from-emerald-400 via-lime-300 to-emerald-400'
          : 'bg-gradient-to-r from-emerald-400/80 via-sky-400/60 to-violet-400/80'
      }`}
    >
      {solved && <Confetti key={missionIndex} />}
      <div className="relative rounded-[1.4rem] bg-[#0f1a33]/95 p-4 flex flex-wrap items-center gap-4">
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${
            solved ? 'bg-emerald-400/25' : 'bg-sky-400/15'
          }`}
        >
          <span className="animate-float inline-block">{solved ? '🏆' : '🎯'}</span>
        </div>

        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-display font-semibold text-emerald-300">
              Misi {missionIndex + 1} dari {DISCOVERY_MISSIONS.length}
            </span>
            <span className="flex items-center gap-1" aria-hidden>
              {DISCOVERY_MISSIONS.map((_, i) => (
                <span
                  key={i}
                  className={`h-2 rounded-full transition-all ${
                    i === missionIndex ? 'w-5' : 'w-2'
                  } ${
                    completedMissions.includes(i)
                      ? 'bg-emerald-400'
                      : i === missionIndex
                        ? 'bg-sky-300'
                        : 'bg-white/20'
                  }`}
                />
              ))}
            </span>
          </div>
          <p className="text-sm sm:text-base font-bold text-white leading-snug">{mission.prompt}</p>
          <p
            className={`text-xs sm:text-sm font-bold ${solved ? 'text-emerald-300' : 'text-white/60'}`}
          >
            {solved
              ? '🎉 Hebat! Objeknya berhasil kamu temukan!'
              : '💡 Petunjuk: perbesar lalu klik objek yang tepat di ruang 3D.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {solved && (
            <button
              type="button"
              onClick={onNext}
              className="btn-chunky [--edge:#047857] px-4 py-2 rounded-2xl text-sm font-extrabold bg-emerald-400 text-emerald-950 cursor-pointer"
            >
              Misi Berikutnya →
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Misi"
            className="p-2 rounded-xl bg-white/5 border border-white/15 text-white/70 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
