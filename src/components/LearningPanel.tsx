import { Lightbulb, Search } from 'lucide-react';
import { ASTRONOMY_DATA } from '../data/astronomyData';
import type { BodyId } from '../types/astronomy';

interface LearningPanelProps {
  selectedTopicId: BodyId;
  selectedMoonId: string | null;
  scaleStage: 1 | 2 | 3;
  onSelectObject: (id: BodyId, moonId?: string) => void;
  onSelectMoon: (moonId: string) => void;
}

export function LearningPanel({
  selectedTopicId,
  selectedMoonId,
  scaleStage,
  onSelectObject,
  onSelectMoon,
}: LearningPanelProps) {
  const data = ASTRONOMY_DATA[selectedTopicId];
  const activeMoon =
    data.moons.find((m) => m.id === selectedMoonId) ?? (data.moons.length > 0 ? data.moons[0] : null);

  return (
    <aside className="rounded-2xl bg-slate-900/85 border border-slate-800 p-4 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="min-w-0">
          <span className="inline-block text-xs font-semibold text-sky-400 uppercase tracking-wider">
            {data.category}
          </span>
          <h2 className="text-xl font-bold text-white mt-0.5">{data.name}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{data.subtitle}</p>
        </div>
        <div
          style={{ borderColor: `${data.color}66` }}
          className="w-11 h-11 rounded-2xl bg-slate-950 border flex items-center justify-center text-xl shrink-0"
        >
          {data.icon}
        </div>
      </div>

      {/* Contextual Zoom CTA */}
      {selectedTopicId === 'bimasakti' && (
        <button
          type="button"
          onClick={() => onSelectObject('tatasurya')}
          className="w-full py-2.5 px-3.5 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>Perbesar ke Sistem Tata Surya (Lengan Orion)</span>
        </button>
      )}
      {selectedTopicId === 'tatasurya' && (
        <button
          type="button"
          onClick={() => onSelectObject('bumi', 'bulan')}
          className="w-full py-2.5 px-3.5 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>Perbesar ke Bumi &amp; Satelit Alaminya</span>
        </button>
      )}
      {selectedTopicId !== 'bimasakti' && selectedTopicId !== 'tatasurya' && scaleStage < 3 && (
        <button
          type="button"
          onClick={() => onSelectObject(selectedTopicId)}
          className="w-full py-2.5 px-3.5 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>Perbesar ke {data.name} &amp; Bulannya</span>
        </button>
      )}

      {/* Main Description */}
      <p className="text-xs sm:text-sm leading-relaxed text-slate-200">{data.desc}</p>

      {/* Physical Metrics 2x2 Grid */}
      <div className="grid grid-cols-2 gap-2">
        {data.stats.map((st) => (
          <div
            key={st.label}
            className="p-2.5 rounded-xl bg-slate-950/85 border border-slate-800/90"
          >
            <div className="text-xs text-slate-400">{st.label}</div>
            <div className="text-xs sm:text-sm font-bold text-slate-100 mt-0.5">{st.value}</div>
          </div>
        ))}
      </div>

      {/* Natural Satellites / Sub-Structures Explorer */}
      <div className="space-y-2.5 pt-2.5 border-t border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-100">{data.satHeading}</h3>
          <span className="px-2.5 py-0.5 rounded-full text-xs bg-slate-950 border border-slate-800 text-slate-300">
            {data.satTotal}
          </span>
        </div>

        {data.moons.length > 0 ? (
          <>
            <div className="flex flex-wrap gap-1.5">
              {data.moons.map((m) => {
                const isSelected = activeMoon?.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      if (m.id === 'orion') {
                        onSelectObject('tatasurya');
                        return;
                      }
                      onSelectMoon(m.id);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs transition cursor-pointer border ${
                      isSelected
                        ? 'bg-sky-500 text-slate-950 font-bold border-sky-400'
                        : 'bg-slate-950 text-slate-200 border-slate-800 hover:border-slate-600 font-medium'
                    }`}
                  >
                    {m.orbitDist ? `🛰️ ${m.name}` : m.name}
                  </button>
                );
              })}
            </div>

            {activeMoon && (
              <div className="p-3 rounded-xl bg-slate-950/90 border border-sky-500/50 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-sky-300">{activeMoon.name}</span>
                  <span className="text-xs font-mono text-slate-400">{activeMoon.meta}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-200">{activeMoon.fact}</p>
              </div>
            )}
          </>
        ) : (
          <div className="p-3 rounded-xl bg-slate-950/90 border border-amber-500/35 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-300">Tidak Memiliki Satelit Alami</span>
              <span className="font-mono text-slate-400">0 Bulan</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">{data.noMoonReason}</p>
          </div>
        )}
      </div>

      {/* Did You Know Callout */}
      <div className="p-3 rounded-xl bg-sky-950/30 border border-sky-500/25 space-y-1">
        <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Tahukah Kamu?</span>
        </div>
        <p className="text-xs leading-relaxed text-slate-300">{data.funFact}</p>
      </div>
    </aside>
  );
}
