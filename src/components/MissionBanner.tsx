import { CheckCircle2, Compass, X } from 'lucide-react';
import { DISCOVERY_MISSIONS } from '../data/learningActivities';

interface MissionBannerProps {
  missionIndex: number;
  solved: boolean;
  onNext: () => void;
  onClose: () => void;
}

export function MissionBanner({ missionIndex, solved, onNext, onClose }: MissionBannerProps) {
  const mission = DISCOVERY_MISSIONS[missionIndex];

  return (
    <div className="rounded-2xl p-3.5 bg-slate-900/90 border border-sky-500/60 flex flex-wrap items-center justify-between gap-3 shadow-lg">
      <div className="space-y-1 min-w-0 flex-1">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1 text-sky-400">
            <Compass className="w-3.5 h-3.5" />
            Misi Eksplorasi {missionIndex + 1}/{DISCOVERY_MISSIONS.length}
          </span>
          {solved ? (
            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Tepat sekali! Objek berhasil ditemukan!
            </span>
          ) : (
            <span className="text-slate-400 font-normal">
              • Perbesar dan klik objek yang sesuai di ruang 3D!
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm font-medium text-slate-100">{mission.prompt}</p>
      </div>

      <div className="flex items-center gap-2">
        {solved && (
          <button
            type="button"
            onClick={onNext}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition cursor-pointer"
          >
            Misi Berikutnya →
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Misi"
          className="p-1.5 rounded-xl border border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
