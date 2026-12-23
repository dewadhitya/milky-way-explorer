import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Minus, Plus, RotateCcw } from 'lucide-react';
import { ASTRONOMY_DATA } from '../data/astronomyData';
import { MilkyWayEngine } from '../engine/MilkyWayEngine';
import type { BodyId, PlanetBodyId, ProjectedLabel } from '../types/astronomy';

interface SpaceViewportProps {
  engineRef: React.MutableRefObject<MilkyWayEngine | null>;
  zoom: number;
  scaleStage: 1 | 2 | 3;
  focusPlanetId: PlanetBodyId;
  onSelectObject: (id: BodyId, moonId?: string) => void;
  onZoomChange: (zoom: number, stage: 1 | 2 | 3) => void;
}

export function SpaceViewport({
  engineRef,
  zoom,
  scaleStage,
  focusPlanetId,
  onSelectObject,
  onZoomChange,
}: SpaceViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);

  // Keep latest callbacks in ref so Three.js instance never needs recreation
  const cbRef = useRef({ onSelectObject, onZoomChange });
  cbRef.current = { onSelectObject, onZoomChange };

  useEffect(() => {
    if (!containerRef.current) return;
    const engine = new MilkyWayEngine(containerRef.current, {
      onSelectObject: (id, moonId) => cbRef.current.onSelectObject(id, moonId),
      onZoomChange: (z, st) => cbRef.current.onZoomChange(z, st),
      onLabelsProject: (projected) => setLabels(projected),
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [engineRef]);

  const focusPlanet = ASTRONOMY_DATA[focusPlanetId];

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-xl">
      {/* Top Floating Breadcrumb & Back HUD */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <nav className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs bg-slate-950/80 border border-slate-700/70 text-slate-200 backdrop-blur-md pointer-events-auto">
          <button
            type="button"
            onClick={() => onSelectObject('bimasakti')}
            className="font-semibold text-sky-300 hover:text-sky-200 transition cursor-pointer"
          >
            🌌 Bimasakti
          </button>
          {scaleStage >= 2 && (
            <>
              <span className="text-slate-500">›</span>
              <button
                type="button"
                onClick={() => onSelectObject('tatasurya')}
                className="font-semibold text-amber-300 hover:text-amber-200 transition cursor-pointer"
              >
                ☀️ Tata Surya
              </button>
            </>
          )}
          {scaleStage === 3 && (
            <>
              <span className="text-slate-500">›</span>
              <span className="font-bold text-white">
                {focusPlanet.icon} {focusPlanet.name}
              </span>
            </>
          )}
        </nav>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          {scaleStage > 1 && (
            <button
              type="button"
              onClick={() => onSelectObject(scaleStage === 3 ? 'tatasurya' : 'bimasakti')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-slate-950/80 border border-slate-700/70 text-slate-100 hover:bg-slate-900/90 backdrop-blur-md transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{scaleStage === 3 ? 'Ke Tata Surya' : 'Ke Bimasakti'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => engineRef.current?.resetCameraAngle()}
            title="Reset Sudut Kamera 3D"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs bg-slate-950/75 border border-slate-700/60 text-slate-300 hover:text-white backdrop-blur-md transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Sudut</span>
          </button>
        </div>
      </div>

      {/* Three.js WebGL Mount Container */}
      <div
        ref={containerRef}
        className="w-full h-[380px] sm:h-[490px] lg:h-[540px] cursor-grab active:cursor-grabbing touch-none"
      />

      {/* 3D Projected Interactive Labels Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        {labels.map((lb) => (
          <button
            key={lb.key}
            type="button"
            onClick={() => onSelectObject(lb.targetId, lb.moonId)}
            style={{
              transform: `translate3d(${lb.x}px, ${lb.y}px, 0) translate(-50%, -50%)`,
              borderColor: lb.highlighted ? lb.color : `${lb.color}55`,
              color: lb.color,
            }}
            className={`absolute top-0 left-0 pointer-events-auto px-2.5 py-1 rounded-lg text-xs border backdrop-blur-sm transition-shadow cursor-pointer whitespace-nowrap ${
              lb.highlighted
                ? 'bg-slate-900/95 font-bold shadow-lg shadow-sky-500/20'
                : 'bg-slate-950/75 font-semibold hover:bg-slate-900/95'
            }`}
          >
            <div>{lb.title}</div>
            {lb.subtitle && (
              <div className="text-[11px] font-normal text-slate-300 leading-tight">
                {lb.subtitle}
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Bottom Floating Zoom Controls & Gesture Hint */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/85 border border-slate-700/70 text-slate-200 backdrop-blur-md pointer-events-auto">
          <button
            type="button"
            onClick={() => engineRef.current?.adjustZoom(-16)}
            aria-label="Perkecil Zoom"
            className="w-6 h-6 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <label className="flex items-center gap-2 text-xs">
            <span className="hidden sm:inline text-slate-400 font-medium">Zoom</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(zoom)}
              onChange={(e) => engineRef.current?.setZoom(Number(e.target.value))}
              className="w-28 sm:w-44 accent-sky-400 cursor-pointer"
            />
          </label>
          <button
            type="button"
            onClick={() => engineRef.current?.adjustZoom(16)}
            aria-label="Perbesar Zoom"
            className="w-6 h-6 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="hidden md:block px-3 py-1.5 rounded-xl text-xs bg-slate-950/75 border border-slate-800/80 text-slate-300 backdrop-blur-md">
          Scroll / cubit untuk zoom • Geser untuk putar 3D • Klik planet / bulan untuk detail
        </div>
      </div>
    </div>
  );
}
