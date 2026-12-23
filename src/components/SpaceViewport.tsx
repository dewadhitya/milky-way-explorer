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

const HUD_PILL =
  'rounded-2xl bg-[#120f33]/85 border border-white/15 backdrop-blur-md shadow-lg shadow-black/30';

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
    <div className="rounded-[1.75rem] p-[2px] bg-gradient-to-br from-fuchsia-500/70 via-indigo-400/40 to-sky-400/70 shadow-2xl shadow-violet-900/50">
      <div className="relative rounded-[1.65rem] overflow-hidden bg-[#05051a]">
        {/* Top Floating Breadcrumb & Back HUD */}
        <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <nav
            aria-label="Posisi saat ini"
            className={`${HUD_PILL} flex items-center gap-1.5 px-3 py-2 text-sm font-bold pointer-events-auto`}
          >
            <button
              type="button"
              onClick={() => onSelectObject('bimasakti')}
              className="text-sky-300 hover:text-sky-100 transition cursor-pointer"
            >
              🌌 Bimasakti
            </button>
            {scaleStage >= 2 && (
              <>
                <span className="text-white/40">›</span>
                <button
                  type="button"
                  onClick={() => onSelectObject('tatasurya')}
                  className="text-amber-300 hover:text-amber-100 transition cursor-pointer"
                >
                  ☀️ Tata Surya
                </button>
              </>
            )}
            {scaleStage === 3 && (
              <>
                <span className="text-white/40">›</span>
                <span className="text-white">
                  {focusPlanet.icon} {focusPlanet.name}
                </span>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 pointer-events-auto">
            {scaleStage > 1 && (
              <button
                type="button"
                onClick={() => onSelectObject(scaleStage === 3 ? 'tatasurya' : 'bimasakti')}
                className="btn-chunky [--edge:#3730a3] inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl text-sm font-extrabold bg-indigo-500 text-white cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{scaleStage === 3 ? 'Ke Tata Surya' : 'Ke Bimasakti'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => engineRef.current?.resetCameraAngle()}
              title="Kembalikan sudut kamera 3D"
              className={`${HUD_PILL} inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-white/85 hover:text-white transition cursor-pointer`}
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Reset Sudut</span>
            </button>
          </div>
        </div>

        {/* Three.js WebGL Mount Container */}
        <div
          ref={containerRef}
          className="w-full h-[400px] sm:h-[500px] lg:h-[560px] cursor-grab active:cursor-grabbing touch-none"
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
                borderColor: lb.highlighted ? lb.color : `${lb.color}66`,
                boxShadow: lb.highlighted ? `0 0 16px ${lb.color}66` : undefined,
                color: lb.color,
              }}
              className={`absolute top-0 left-0 pointer-events-auto px-3 py-1 rounded-full text-xs sm:text-sm border-2 backdrop-blur-sm transition-shadow cursor-pointer whitespace-nowrap text-center ${
                lb.highlighted
                  ? 'bg-[#120f33]/95 font-extrabold'
                  : 'bg-[#0b0a24]/75 font-bold hover:bg-[#120f33]/95'
              }`}
            >
              <div>{lb.title}</div>
              {lb.subtitle && (
                <div className="text-[11px] font-semibold text-white/75 leading-tight">
                  {lb.subtitle}
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Bottom Floating Zoom Controls & Gesture Hint */}
        <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-end justify-between gap-2 pointer-events-none">
          <div
            className={`${HUD_PILL} flex items-center gap-2 px-2.5 py-2 text-white pointer-events-auto`}
          >
            <button
              type="button"
              onClick={() => engineRef.current?.adjustZoom(-16)}
              aria-label="Perkecil Zoom"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <label className="flex items-center gap-2 text-sm font-bold">
              <span aria-hidden className="hidden sm:inline">
                🔭
              </span>
              <span className="sr-only">Zoom</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(zoom)}
                onChange={(e) => engineRef.current?.setZoom(Number(e.target.value))}
                className="w-28 sm:w-48 accent-fuchsia-400 cursor-pointer"
              />
            </label>
            <button
              type="button"
              onClick={() => engineRef.current?.adjustZoom(16)}
              aria-label="Perbesar Zoom"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <ul
            className={`${HUD_PILL} hidden md:flex items-center gap-3 px-3.5 py-2 text-xs font-bold text-white/85`}
          >
            <li>🖱️ Scroll/cubit = zoom</li>
            <li>✋ Geser = putar</li>
            <li>👆 Klik = info</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
