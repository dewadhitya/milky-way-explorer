import { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, GraduationCap, Scale } from 'lucide-react';
import { ASTRONOMY_DATA, NAV_ORDER } from './data/astronomyData';
import { DISCOVERY_MISSIONS, getExplorerRank } from './data/learningActivities';
import type { MilkyWayEngine } from './engine/MilkyWayEngine';
import type { BodyId, ExplorerRank, PlanetBodyId } from './types/astronomy';
import { SpaceViewport } from './components/SpaceViewport';
import { SimulationToolbar } from './components/SimulationToolbar';
import { LearningPanel } from './components/LearningPanel';
import { MissionBanner } from './components/MissionBanner';
import { QuizModal } from './components/QuizModal';
import { SizeComparisonModal } from './components/SizeComparisonModal';
import { ScaleJourney } from './components/ScaleJourney';
import { ExplorerBadge } from './components/ExplorerBadge';
import { Confetti } from './components/Confetti';

const DISCOVERED_STORAGE_KEY = 'mwe:discovered';

function loadDiscovered(): BodyId[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(DISCOVERED_STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((id): id is BodyId => NAV_ORDER.includes(id as BodyId))
      : [];
  } catch {
    return [];
  }
}

function mergeDiscovered(current: BodyId[], incoming: BodyId[]): BodyId[] {
  const extra = incoming.filter((id) => !current.includes(id));
  return extra.length > 0 ? [...current, ...extra] : current;
}

export function App() {
  const engineRef = useRef<MilkyWayEngine | null>(null);

  const [zoom, setZoom] = useState(0);
  const [scaleStage, setScaleStage] = useState<1 | 2 | 3>(1);
  const [selectedTopicId, setSelectedTopicId] = useState<BodyId>('bimasakti');
  const [focusPlanetId, setFocusPlanetId] = useState<PlanetBodyId>('bumi');
  const [selectedMoonId, setSelectedMoonId] = useState<string | null>('sgra');

  const [speed, setSpeed] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [showOrbits, setShowOrbits] = useState(true);

  const [missionOpen, setMissionOpen] = useState(false);
  const [missionIndex, setMissionIndex] = useState(0);
  const [completedMissions, setCompletedMissions] = useState<number[]>([]);
  const missionSolved = completedMissions.includes(missionIndex);

  const [quizOpen, setQuizOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const [discovered, setDiscovered] = useState<BodyId[]>(loadDiscovered);
  const [rankUp, setRankUp] = useState<ExplorerRank | null>(null);
  const rankRef = useRef(getExplorerRank(discovered.length).rank);

  useEffect(() => {
    setDiscovered((prev) => (prev.includes(selectedTopicId) ? prev : [...prev, selectedTopicId]));
  }, [selectedTopicId]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== DISCOVERED_STORAGE_KEY) return;
      setDiscovered((prev) => mergeDiscovered(prev, loadDiscovered()));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    // Merge with stored progress first so discoveries from other tabs are never overwritten.
    const merged = mergeDiscovered(discovered, loadDiscovered());
    try {
      localStorage.setItem(DISCOVERED_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Storage may be unavailable (private mode); progress simply won't persist.
    }
    if (merged !== discovered) {
      setDiscovered(merged);
      return;
    }
    const { rank } = getExplorerRank(discovered.length);
    if (rank !== rankRef.current) {
      rankRef.current = rank;
      setRankUp(rank);
    }
  }, [discovered]);

  useEffect(() => {
    if (!rankUp) return;
    const timer = setTimeout(() => setRankUp(null), 4000);
    return () => clearTimeout(timer);
  }, [rankUp]);

  const checkMission = useCallback(
    (topicId: BodyId, moonId: string | null) => {
      if (!missionOpen || missionSolved) return;
      const m = DISCOVERY_MISSIONS[missionIndex];
      const solved = m.moonId
        ? topicId === m.targetId && moonId === m.moonId
        : topicId === m.targetId;
      if (solved) {
        setCompletedMissions((prev) => (prev.includes(missionIndex) ? prev : [...prev, missionIndex]));
      }
    },
    [missionOpen, missionSolved, missionIndex],
  );

  const handleSelectObject = useCallback(
    (id: BodyId, moonId?: string) => {
      setSelectedTopicId(id);
      const moons = ASTRONOMY_DATA[id].moons;
      const resolvedMoon = moonId ?? (moons.length > 0 ? moons[0].id : null);
      setSelectedMoonId(resolvedMoon);

      if (id !== 'bimasakti' && id !== 'tatasurya') {
        setFocusPlanetId(id);
      }

      engineRef.current?.setFocusTarget(id, resolvedMoon);
      checkMission(id, resolvedMoon);
    },
    [checkMission],
  );

  const handleSelectMoon = useCallback(
    (moonId: string) => {
      setSelectedMoonId(moonId);
      engineRef.current?.setSelectedMoon(moonId);
      checkMission(selectedTopicId, moonId);
    },
    [selectedTopicId, checkMission],
  );

  const handleZoomChange = useCallback(
    (nextZoom: number, nextStage: 1 | 2 | 3) => {
      setZoom(nextZoom);
      setScaleStage((prevStage) => {
        if (prevStage !== nextStage) {
          if (nextStage === 1) {
            setSelectedTopicId('bimasakti');
            setSelectedMoonId('sgra');
          } else if (nextStage === 2) {
            setSelectedTopicId((cur) => (cur === 'bimasakti' ? 'tatasurya' : cur));
          } else if (nextStage === 3) {
            setSelectedTopicId(focusPlanetId);
            const moons = ASTRONOMY_DATA[focusPlanetId].moons;
            setSelectedMoonId(moons.length > 0 ? moons[0].id : null);
          }
        }
        return nextStage;
      });
    },
    [focusPlanetId],
  );

  return (
    <div className="relative min-h-screen text-slate-100 px-3 py-3 sm:px-5 sm:py-5">
      <div aria-hidden className="starfield" />

      <div className="relative z-10 max-w-7xl mx-auto space-y-4">
        {/* Top Header */}
        <header className="space-card px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-sky-500 flex items-center justify-center text-3xl shadow-lg shadow-violet-500/40 shrink-0">
              <span className="animate-float inline-block">🚀</span>
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gradient-cosmic leading-none">
                Milky Way Explorer
              </h1>
              <p className="text-xs sm:text-sm text-indigo-200/80 mt-1 font-semibold">
                Petualangan 3D dari Galaksi Bimasakti sampai bulan-bulan planet ✨
              </p>
            </div>
          </div>

          <ExplorerBadge discoveredCount={discovered.length} />
        </header>

        {/* Scale level stepper & learning activities */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ScaleJourney
            scaleStage={scaleStage}
            focusPlanetId={focusPlanetId}
            onSelectObject={(id) => handleSelectObject(id)}
          />

          <div className="grid grid-cols-3 gap-2 w-full sm:w-auto sm:flex sm:items-center">
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="btn-chunky [--edge:#b45309] inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-2 rounded-2xl text-sm font-extrabold bg-amber-400 text-amber-950 cursor-pointer"
            >
              <Scale className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">Skala</span>
              <span className="hidden sm:inline">Skala Ukuran</span>
            </button>

            <button
              type="button"
              onClick={() => setMissionOpen((o) => !o)}
              aria-pressed={missionOpen}
              className={`btn-chunky [--edge:#047857] inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-2 rounded-2xl text-sm font-extrabold cursor-pointer ${
                missionOpen
                  ? 'bg-emerald-300 text-emerald-950 ring-2 ring-white/70'
                  : 'bg-emerald-400 text-emerald-950'
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">Misi</span>
              <span className="hidden sm:inline">Misi Cari Objek</span>
            </button>

            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="btn-chunky [--edge:#831843] inline-flex items-center justify-center gap-1.5 px-2 sm:px-4 py-2 rounded-2xl text-sm font-extrabold bg-gradient-to-r from-pink-700 to-fuchsia-700 text-white cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Kuis Seru!</span>
            </button>
          </div>
        </div>

        {/* Active Classroom Discovery Mission */}
        {missionOpen && (
          <MissionBanner
            missionIndex={missionIndex}
            solved={missionSolved}
            completedMissions={completedMissions}
            onNext={() => setMissionIndex((i) => (i + 1) % DISCOVERY_MISSIONS.length)}
            onReplay={() => {
              setMissionIndex(0);
              setCompletedMissions([]);
            }}
            onClose={() => setMissionOpen(false)}
          />
        )}

        {/* Main Two-Column Responsive Layout */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 space-y-4 min-w-0">
            <SpaceViewport
              engineRef={engineRef}
              zoom={zoom}
              scaleStage={scaleStage}
              focusPlanetId={focusPlanetId}
              onSelectObject={handleSelectObject}
              onZoomChange={handleZoomChange}
            />

            <SimulationToolbar
              selectedTopicId={selectedTopicId}
              discovered={discovered}
              speed={speed}
              showLabels={showLabels}
              showOrbits={showOrbits}
              onSelectObject={(id) => handleSelectObject(id)}
              onSpeedChange={(s) => {
                setSpeed(s);
                engineRef.current?.setSpeed(s);
              }}
              onToggleLabels={(checked) => {
                setShowLabels(checked);
                engineRef.current?.setShowLabels(checked);
              }}
              onToggleOrbits={(checked) => {
                setShowOrbits(checked);
                engineRef.current?.setShowOrbits(checked);
              }}
            />

            <p className="flex gap-2 text-xs sm:text-sm text-indigo-200/70 px-1 leading-relaxed">
              <span aria-hidden>📏</span>
              <span>
                <strong className="text-indigo-100">Catatan:</strong> jarak orbit dan ukuran planet
                di ruang 3D sengaja diperkecil/diperbesar agar semua planet dan bulannya mudah
                diamati. Tekan tombol <strong className="text-amber-300">Skala Ukuran</strong> untuk
                melihat perbandingan diameter aslinya.
              </span>
            </p>
          </div>

          <div className="lg:col-span-4 min-w-0 lg:sticky lg:top-4">
            <LearningPanel
              selectedTopicId={selectedTopicId}
              selectedMoonId={selectedMoonId}
              scaleStage={scaleStage}
              onSelectObject={handleSelectObject}
              onSelectMoon={handleSelectMoon}
            />
          </div>
        </main>
      </div>

      {rankUp && (
        <div
          role="status"
          className="fixed top-4 left-1/2 z-[60] animate-slide-down rounded-3xl bg-gradient-to-r from-amber-400 via-pink-500 to-fuchsia-600 p-[2px] shadow-2xl shadow-fuchsia-500/40"
        >
          <div className="relative overflow-hidden flex items-center gap-3 rounded-3xl bg-[#1a1440] px-5 py-3">
            <Confetti />
            <span className="text-4xl animate-float">{rankUp.icon}</span>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Naik Pangkat! 🎉
              </div>
              <div className="font-display text-xl font-bold text-white">{rankUp.title}</div>
            </div>
          </div>
        </div>
      )}

      {quizOpen && (
        <QuizModal
          onClose={() => setQuizOpen(false)}
          onJumpToObject={(id, moon) => handleSelectObject(id, moon)}
        />
      )}

      {compareOpen && (
        <SizeComparisonModal
          onClose={() => setCompareOpen(false)}
          onSelectPlanet={(id) => handleSelectObject(id)}
        />
      )}
    </div>
  );
}
