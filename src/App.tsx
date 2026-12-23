import { useCallback, useRef, useState } from 'react';
import { Compass, GraduationCap, Scale } from 'lucide-react';
import { ASTRONOMY_DATA } from './data/astronomyData';
import { DISCOVERY_MISSIONS } from './data/learningActivities';
import type { MilkyWayEngine } from './engine/MilkyWayEngine';
import type { BodyId, PlanetBodyId } from './types/astronomy';
import { SpaceViewport } from './components/SpaceViewport';
import { SimulationToolbar } from './components/SimulationToolbar';
import { LearningPanel } from './components/LearningPanel';
import { MissionBanner } from './components/MissionBanner';
import { QuizModal } from './components/QuizModal';
import { SizeComparisonModal } from './components/SizeComparisonModal';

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
  const [missionSolved, setMissionSolved] = useState(false);

  const [quizOpen, setQuizOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const checkMission = useCallback(
    (topicId: BodyId, moonId: string | null) => {
      if (!missionOpen || missionSolved) return;
      const m = DISCOVERY_MISSIONS[missionIndex];
      if (m.moonId) {
        if (topicId === m.targetId && moonId === m.moonId) {
          setMissionSolved(true);
        }
      } else if (topicId === m.targetId) {
        setMissionSolved(true);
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

  const scaleBadgeLabel =
    scaleStage === 1
      ? 'Skala 1: Galaksi Bimasakti (~105.700 thn cahaya)'
      : scaleStage === 2
        ? 'Skala 2: Sistem Tata Surya (~80 SA)'
        : `Skala 3: Sistem ${ASTRONOMY_DATA[focusPlanetId].name} & Satelit Alami`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-3 py-3 sm:px-5 sm:py-4">
      <div className="max-w-7xl mx-auto space-y-3.5">
        {/* Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/90">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                Milky Way Explorer 3D
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300">
                {scaleBadgeLabel}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Media Pembelajaran Interaktif — Eksplorasi 3D dari Galaksi Bimasakti hingga Planet
              &amp; Satelit Alaminya
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 text-amber-300 hover:border-amber-400/60 transition cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Skala Ukuran</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMissionOpen((o) => !o);
                setMissionSolved(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                missionOpen
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Misi Cari Objek</span>
            </button>

            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition shadow-md shadow-sky-500/20 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Kuis Pembelajaran</span>
            </button>
          </div>
        </header>

        {/* Active Classroom Discovery Mission */}
        {missionOpen && (
          <MissionBanner
            missionIndex={missionIndex}
            solved={missionSolved}
            onNext={() => {
              setMissionIndex((i) => (i + 1) % DISCOVERY_MISSIONS.length);
              setMissionSolved(false);
            }}
            onClose={() => setMissionOpen(false)}
          />
        )}

        {/* Main Two-Column Responsive Layout */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 space-y-3 min-w-0">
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

            <p className="text-xs text-slate-500 px-1">
              *Catatan Pembelajaran: Jarak orbit dan ukuran bola planet pada ruang 3D menggunakan
              skala visual terkompresi agar seluruh planet serta satelit alaminya mudah diamati.
              Gunakan tombol <strong className="text-slate-400">Skala Ukuran</strong> di kanan atas
              untuk melihat perbandingan diameter asli.
            </p>
          </div>

          <div className="lg:col-span-4 min-w-0">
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
