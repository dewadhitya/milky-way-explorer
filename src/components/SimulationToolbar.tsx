import { ASTRONOMY_DATA, NAV_ORDER } from '../data/astronomyData';
import type { BodyId } from '../types/astronomy';

interface SimulationToolbarProps {
  selectedTopicId: BodyId;
  speed: number;
  showLabels: boolean;
  showOrbits: boolean;
  onSelectObject: (id: BodyId) => void;
  onSpeedChange: (speed: number) => void;
  onToggleLabels: (checked: boolean) => void;
  onToggleOrbits: (checked: boolean) => void;
}

const SPEED_OPTIONS = [
  { label: 'Jeda', value: 0 },
  { label: '0.5×', value: 0.5 },
  { label: '1×', value: 1 },
  { label: '2.5×', value: 2.5 },
];

export function SimulationToolbar({
  selectedTopicId,
  speed,
  showLabels,
  showOrbits,
  onSelectObject,
  onSpeedChange,
  onToggleLabels,
  onToggleOrbits,
}: SimulationToolbarProps) {
  return (
    <div className="space-y-2.5">
      {/* Simulation Speed & Display Toggles */}
      <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-400 font-medium">Kecepatan Orbit:</span>
          <div className="inline-flex rounded-xl border border-slate-700/80 overflow-hidden bg-slate-950">
            {SPEED_OPTIONS.map((opt, idx) => {
              const active = speed === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSpeedChange(opt.value)}
                  className={`px-3 py-1.5 transition cursor-pointer ${
                    idx > 0 ? 'border-l border-slate-800' : ''
                  } ${
                    active
                      ? 'bg-sky-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:bg-slate-800/70'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <label className="flex items-center gap-1.5 text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showLabels}
              onChange={(e) => onToggleLabels(e.target.checked)}
              className="accent-sky-400 rounded cursor-pointer"
            />
            <span>Label Nama</span>
          </label>
          <label className="flex items-center gap-1.5 text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showOrbits}
              onChange={(e) => onToggleOrbits(e.target.checked)}
              className="accent-sky-400 rounded cursor-pointer"
            />
            <span>Garis Orbit</span>
          </label>
        </div>
      </div>

      {/* Quick-Jump Object Strip */}
      <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">Navigasi Cepat Objek Astronomi</span>
          <span className="text-slate-400 hidden sm:inline">Klik objek untuk terbang langsung</span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 whitespace-nowrap">
          {NAV_ORDER.map((id) => {
            const item = ASTRONOMY_DATA[id];
            const active = selectedTopicId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectObject(id)}
                className={`px-3 py-1.5 rounded-xl text-xs transition flex items-center gap-1.5 shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-sky-500 text-slate-950 font-bold border-sky-400 shadow-md shadow-sky-500/20'
                    : 'bg-slate-950/80 text-slate-200 border-slate-800 hover:border-slate-600 font-medium'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
