import { ASTRONOMY_DATA, NAV_ORDER } from '../data/astronomyData';
import type { BodyId } from '../types/astronomy';

interface SimulationToolbarProps {
  selectedTopicId: BodyId;
  discovered: BodyId[];
  speed: number;
  showLabels: boolean;
  showOrbits: boolean;
  onSelectObject: (id: BodyId) => void;
  onSpeedChange: (speed: number) => void;
  onToggleLabels: (checked: boolean) => void;
  onToggleOrbits: (checked: boolean) => void;
}

const SPEED_OPTIONS = [
  { label: 'Jeda', icon: '⏸️', value: 0 },
  { label: 'Lambat', icon: '🐢', value: 0.5 },
  { label: 'Normal', icon: '🛰️', value: 1 },
  { label: 'Cepat', icon: '🚀', value: 2.5 },
];

function ToggleSwitch({
  label,
  icon,
  checked,
  onChange,
}: {
  label: string;
  icon: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2 text-sm font-bold text-white/90 cursor-pointer"
    >
      <span
        className={`relative w-11 h-6 rounded-full transition-colors ${
          checked ? 'bg-emerald-400' : 'bg-white/20'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : ''
          }`}
        />
      </span>
      <span>
        {icon} {label}
      </span>
    </button>
  );
}

export function SimulationToolbar({
  selectedTopicId,
  discovered,
  speed,
  showLabels,
  showOrbits,
  onSelectObject,
  onSpeedChange,
  onToggleLabels,
  onToggleOrbits,
}: SimulationToolbarProps) {
  return (
    <div className="space-y-4">
      {/* Quick-Jump Destination Cards */}
      <section className="space-card p-4 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-white">🚀 Pilih Tujuan Penjelajahan</h2>
          <span className="text-xs sm:text-sm font-semibold text-indigo-200/70">
            Klik untuk terbang langsung! ✅ = sudah dijelajahi
          </span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {NAV_ORDER.map((id) => {
            const item = ASTRONOMY_DATA[id];
            const active = selectedTopicId === id;
            const visited = discovered.includes(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectObject(id)}
                aria-pressed={active}
                style={
                  active
                    ? {
                        borderColor: item.color,
                        boxShadow: `0 0 18px ${item.color}55, inset 0 0 18px ${item.color}22`,
                        background: `linear-gradient(180deg, ${item.color}33, transparent)`,
                      }
                    : undefined
                }
                className={`group relative flex flex-col items-center gap-1 rounded-2xl border-2 px-1 py-2.5 transition cursor-pointer ${
                  active
                    ? 'scale-[1.03]'
                    : 'border-white/10 bg-white/5 hover:bg-white/10 hover:-translate-y-0.5'
                }`}
              >
                {visited && (
                  <span className="absolute -top-1.5 -right-1.5 text-sm leading-none" aria-label="sudah dijelajahi">
                    ✅
                  </span>
                )}
                <span className="text-2xl sm:text-3xl leading-none transition-transform group-hover:scale-110">
                  {item.icon}
                </span>
                <span
                  className={`text-[11px] sm:text-xs font-extrabold truncate max-w-full ${
                    active ? 'text-white' : 'text-white/80'
                  }`}
                >
                  {item.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Simulation Speed & Display Toggles */}
      <section className="space-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-display font-semibold text-white">🎛️ Kecepatan Orbit</span>
          <div className="inline-flex flex-wrap gap-1.5">
            {SPEED_OPTIONS.map((opt) => {
              const active = speed === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSpeedChange(opt.value)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-sm font-extrabold transition cursor-pointer border ${
                    active
                      ? 'bg-sky-400 text-sky-950 border-sky-200 shadow-md shadow-sky-500/30'
                      : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span aria-hidden>{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-5 flex-wrap">
          <ToggleSwitch label="Label Nama" icon="🏷️" checked={showLabels} onChange={onToggleLabels} />
          <ToggleSwitch label="Garis Orbit" icon="🌀" checked={showOrbits} onChange={onToggleOrbits} />
        </div>
      </section>
    </div>
  );
}
