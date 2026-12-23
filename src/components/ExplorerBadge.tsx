import { NAV_ORDER } from '../data/astronomyData';
import { getExplorerRank } from '../data/learningActivities';

interface ExplorerBadgeProps {
  discoveredCount: number;
}

export function ExplorerBadge({ discoveredCount }: ExplorerBadgeProps) {
  const total = NAV_ORDER.length;
  const { rank, next } = getExplorerRank(discoveredCount);
  const percent = Math.round((discoveredCount / total) * 100);

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 px-3 py-2 w-full sm:w-auto sm:min-w-[240px]">
      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-amber-300 to-orange-500 flex items-center justify-center text-2xl shadow-lg shadow-amber-500/30 shrink-0">
        {rank.icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-display font-semibold text-amber-200 leading-tight">{rank.title}</span>
          <span className="text-xs font-extrabold text-white/80">
            {discoveredCount}/{total}
          </span>
        </div>
        <div
          className="mt-1 h-2 rounded-full bg-white/10 overflow-hidden"
          role="progressbar"
          aria-valuenow={discoveredCount}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-label="Objek yang sudah dijelajahi"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 via-pink-400 to-fuchsia-500 transition-[width] duration-700"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="mt-0.5 text-[11px] text-white/60 leading-tight">
          {next
            ? `${next.min - discoveredCount} objek lagi menuju ${next.title} ${next.icon}`
            : 'Semua objek sudah kamu jelajahi! 🎉'}
        </div>
      </div>
    </div>
  );
}
