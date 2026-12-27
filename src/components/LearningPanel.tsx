import { useEffect, useRef } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { ASTRONOMY_DATA } from '../data/astronomyData';
import type { BodyId } from '../types/astronomy';

interface LearningPanelProps {
  selectedTopicId: BodyId;
  selectedMoonId: string | null;
  scaleStage: 1 | 2 | 3;
  onSelectObject: (id: BodyId, moonId?: string) => void;
  onSelectMoon: (moonId: string) => void;
}

const STAT_ACCENTS = [
  'from-sky-500/25 border-sky-400/40 text-sky-200',
  'from-violet-500/25 border-violet-400/40 text-violet-200',
  'from-amber-500/25 border-amber-400/40 text-amber-200',
  'from-emerald-500/25 border-emerald-400/40 text-emerald-200',
];

export function LearningPanel({
  selectedTopicId,
  selectedMoonId,
  scaleStage,
  onSelectObject,
  onSelectMoon,
}: LearningPanelProps) {
  const asideRef = useRef<HTMLElement>(null);
  const data = ASTRONOMY_DATA[selectedTopicId];
  const activeMoon =
    data.moons.find((m) => m.id === selectedMoonId) ?? (data.moons.length > 0 ? data.moons[0] : null);

  useEffect(() => {
    asideRef.current?.scrollTo({ top: 0 });
  }, [selectedTopicId]);

  let zoomCta: { label: string; onClick: () => void } | null = null;
  if (selectedTopicId === 'bimasakti') {
    zoomCta = {
      label: 'Terbang ke Tata Surya (Lengan Orion)',
      onClick: () => onSelectObject('tatasurya'),
    };
  } else if (selectedTopicId === 'tatasurya') {
    zoomCta = {
      label: 'Terbang ke Bumi & Bulannya',
      onClick: () => onSelectObject('bumi', 'bulan'),
    };
  } else if (scaleStage < 3) {
    zoomCta = {
      label: `Terbang ke ${data.name} & Bulannya`,
      onClick: () => onSelectObject(selectedTopicId),
    };
  }

  return (
    <aside
      ref={asideRef}
      className="space-card p-4 space-y-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto"
    >
      {/* Hero Header */}
      <div
        key={data.id}
        style={{
          background: `linear-gradient(135deg, ${data.color}45, ${data.color}10 55%, transparent)`,
          borderColor: `${data.color}66`,
        }}
        className="relative rounded-3xl border-2 p-4 overflow-hidden animate-pop-in"
      >
        <div
          aria-hidden
          style={{ backgroundColor: data.color }}
          className="absolute -right-10 -top-10 w-36 h-36 rounded-full opacity-25 blur-2xl"
        />
        <div className="relative flex items-center gap-3">
          <div
            style={{ boxShadow: `0 0 28px ${data.color}88`, borderColor: `${data.color}aa` }}
            className="w-16 h-16 rounded-full bg-[#0b0a24]/70 border-2 flex items-center justify-center text-4xl shrink-0"
          >
            <span className="animate-float inline-block">{data.icon}</span>
          </div>
          <div className="min-w-0">
            <span
              style={{ color: data.color }}
              className="inline-block px-2 py-0.5 rounded-full bg-[#0b0a24]/60 text-[11px] font-extrabold uppercase tracking-wider"
            >
              {data.category}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight mt-1">
              {data.name}
            </h2>
            <p className="text-sm text-white/75 font-semibold leading-snug">{data.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Contextual Zoom CTA */}
      {zoomCta && (
        <button
          type="button"
          onClick={zoomCta.onClick}
          className="btn-chunky [--edge:#312e81] w-full py-3 px-4 rounded-2xl text-sm sm:text-base font-extrabold bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-700 text-white flex items-center justify-center gap-2 cursor-pointer"
        >
          <Search className="w-5 h-5" />
          <span>{zoomCta.label}</span>
        </button>
      )}

      {/* Main Description */}
      <p className="text-sm sm:text-[15px] leading-relaxed text-white/90">{data.desc}</p>

      {/* Physical Metrics 2x2 Grid */}
      <div className="grid grid-cols-2 gap-2">
        {data.stats.map((st, i) => (
          <div
            key={st.label}
            className={`p-3 rounded-2xl bg-gradient-to-br to-transparent border ${STAT_ACCENTS[i % STAT_ACCENTS.length]}`}
          >
            <div className="text-[11px] font-extrabold uppercase tracking-wide opacity-90">
              {st.label}
            </div>
            <div className="font-display text-base sm:text-lg font-semibold text-white mt-0.5 leading-tight">
              {st.value}
            </div>
          </div>
        ))}
      </div>

      {/* Natural Satellites / Sub-Structures Explorer */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-white">🛰️ {data.satHeading}</h3>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-white/10 border border-white/15 text-white/85 text-right">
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
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (m.id === 'orion') {
                        onSelectObject('tatasurya');
                        return;
                      }
                      onSelectMoon(m.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold transition cursor-pointer border-2 ${
                      isSelected
                        ? 'bg-white text-[#1a1440] border-white shadow-md shadow-white/20'
                        : 'bg-white/5 text-white/85 border-white/15 hover:border-white/40'
                    }`}
                  >
                    {m.color && (
                      <span
                        aria-hidden
                        style={{ backgroundColor: m.color }}
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                      />
                    )}
                    {m.name}
                  </button>
                );
              })}
            </div>

            {activeMoon && (
              <div
                key={activeMoon.id}
                className="p-3.5 rounded-2xl bg-[#0b0a24]/70 border-2 border-sky-400/40 space-y-1.5 animate-pop-in"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-display text-base font-semibold text-sky-200">
                    {activeMoon.name}
                  </span>
                  <span className="text-xs font-bold text-white/60">{activeMoon.meta}</span>
                </div>
                <p className="text-sm leading-relaxed text-white/85">{activeMoon.fact}</p>
              </div>
            )}
          </>
        ) : (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border-2 border-amber-400/35 space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-extrabold text-amber-300">🚫 Tidak Punya Satelit Alami</span>
              <span className="font-bold text-white/60">0 Bulan</span>
            </div>
            <p className="text-sm leading-relaxed text-white/80">{data.noMoonReason}</p>
          </div>
        )}
      </section>

      {/* Did You Know Callout */}
      <div className="relative p-4 rounded-2xl bg-gradient-to-br from-yellow-300 to-amber-400 text-amber-950 -rotate-1 shadow-lg shadow-amber-500/20">
        <div className="flex items-center gap-2 font-display text-lg font-bold">
          <span aria-hidden className="text-2xl">
            💡
          </span>
          <span>Tahukah Kamu?</span>
        </div>
        <p className="text-sm font-semibold leading-relaxed mt-1">{data.funFact}</p>
      </div>

      {/* Collapsible Classroom Lessons */}
      {data.lessons && data.lessons.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-white">📚 Pelajari Lebih Lanjut</h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-white/10 border border-white/15 text-white/80">
              {data.lessons.length} Topik
            </span>
          </div>
          <div className="space-y-2">
            {data.lessons.map((lesson) => (
              <details
                key={`${data.id}-${lesson.title}`}
                className="group rounded-2xl bg-white/5 border border-white/12 open:bg-white/[0.08] open:border-amber-300/35 transition-colors"
              >
                <summary className="flex items-center justify-between gap-2 p-3.5 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-sm font-extrabold text-amber-200">
                  <span>{lesson.title}</span>
                  <ChevronDown
                    aria-hidden
                    className="w-4 h-4 shrink-0 text-amber-200/80 transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <p className="px-3.5 pb-3.5 text-sm leading-relaxed text-white/85">{lesson.body}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
}
