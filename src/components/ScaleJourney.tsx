import { Fragment } from 'react';
import { ASTRONOMY_DATA } from '../data/astronomyData';
import type { BodyId, PlanetBodyId } from '../types/astronomy';

interface ScaleJourneyProps {
  scaleStage: 1 | 2 | 3;
  focusPlanetId: PlanetBodyId;
  onSelectObject: (id: BodyId) => void;
}

export function ScaleJourney({ scaleStage, focusPlanetId, onSelectObject }: ScaleJourneyProps) {
  const focus = ASTRONOMY_DATA[focusPlanetId];
  const steps: { stage: 1 | 2 | 3; icon: string; title: string; sub: string; target: BodyId }[] = [
    { stage: 1, icon: '🌌', title: 'Galaksi', sub: '~105.700 thn cahaya', target: 'bimasakti' },
    { stage: 2, icon: '☀️', title: 'Tata Surya', sub: '~80 SA', target: 'tatasurya' },
    { stage: 3, icon: focus.icon, title: focus.shortName, sub: '& satelit alami', target: focusPlanetId },
  ];

  return (
    <nav aria-label="Level skala" className="flex items-center gap-1.5 sm:gap-2 min-w-0 w-full sm:w-auto">
      {steps.map((step, i) => {
        const active = step.stage === scaleStage;
        const passed = step.stage < scaleStage;
        return (
          <Fragment key={step.stage}>
            {i > 0 && (
              <span
                aria-hidden
                className={`h-1 w-3 sm:w-8 rounded-full shrink-0 ${
                  passed || active ? 'bg-gradient-to-r from-fuchsia-400 to-sky-400' : 'bg-white/15'
                }`}
              />
            )}
            <button
              type="button"
              onClick={() => onSelectObject(step.target)}
              aria-current={active ? 'step' : undefined}
              className={`flex flex-1 sm:flex-none flex-col sm:flex-row items-center gap-1 sm:gap-2 rounded-2xl px-2 py-1.5 sm:px-3 sm:py-2 text-center sm:text-left transition cursor-pointer border min-w-0 ${
                active
                  ? 'bg-gradient-to-br from-fuchsia-500 to-indigo-500 border-fuchsia-300/70 shadow-lg shadow-fuchsia-500/30 animate-pulse-ring'
                  : passed
                    ? 'bg-emerald-500/15 border-emerald-400/40 hover:bg-emerald-500/25'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
              }`}
            >
              <span className="text-xl sm:text-2xl leading-none">{step.icon}</span>
              <span className="min-w-0 max-w-full">
                <span
                  className={`block text-[10px] font-extrabold uppercase tracking-wider ${
                    active ? 'text-fuchsia-100' : passed ? 'text-emerald-300' : 'text-indigo-300/80'
                  }`}
                >
                  Level {step.stage} {passed && '✓'}
                </span>
                <span className="block font-display font-semibold text-sm sm:text-base leading-tight text-white truncate">
                  {step.title}
                </span>
                <span className="hidden md:block text-[11px] text-white/70 leading-tight">
                  {step.sub}
                </span>
              </span>
            </button>
          </Fragment>
        );
      })}
    </nav>
  );
}
