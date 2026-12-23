import { X } from 'lucide-react';
import { ASTRONOMY_DATA, PLANET_IDS } from '../data/astronomyData';
import type { BodyId } from '../types/astronomy';

interface SizeComparisonModalProps {
  onClose: () => void;
  onSelectPlanet: (id: BodyId) => void;
}

export function SizeComparisonModal({ onClose, onSelectPlanet }: SizeComparisonModalProps) {
  const planetsOnly = PLANET_IDS.filter((id) => id !== 'matahari');
  const jupiterDiameter = ASTRONOMY_DATA.jupiter.diameterKm ?? 139820;
  const earthDiameter = ASTRONOMY_DATA.bumi.diameterKm ?? 12742;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-2xl bg-slate-900 border border-slate-700/80 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold text-amber-400">Perbandingan Skala Asli</span>
            <h3 className="text-base sm:text-lg font-bold text-white">
              Perbandingan Diameter Planet terhadap Bumi &amp; Jupiter
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl border border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Pada simulasi orbit 3D, ukuran planet diperbesar agar terlihat jelas dari jauh. Di bawah
          ini adalah <strong>proporsi diameter asli</strong> masing-masing planet jika disejajarkan
          berdampingan (Matahari berdiameter 109× Bumi atau ~10× Jupiter!). Klik planet mana saja
          untuk langsung mengamatinya di ruang 3D.
        </p>

        {/* Visual Side-by-Side Proportional Circles */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 overflow-x-auto">
          <div className="flex items-end justify-between gap-4 min-w-[560px] pt-4 pb-2 px-2">
            {planetsOnly.map((pid) => {
              const p = ASTRONOMY_DATA[pid];
              const dKm = p.diameterKm ?? 5000;
              // Scale relative to Jupiter = 110px diameter (min 6px so Pluto & Mercury remain crisp)
              const px = Math.max(5, Math.round((dKm / jupiterDiameter) * 116));
              const ratioEarth = (dKm / earthDiameter).toFixed(2);

              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectPlanet(pid);
                  }}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="h-[124px] flex items-center justify-center">
                    <div
                      style={{
                        width: `${px}px`,
                        height: `${px}px`,
                        backgroundColor: p.color,
                        boxShadow: `0 0 18px ${p.color}44`,
                      }}
                      className="rounded-full transition-transform group-hover:scale-110"
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-bold text-slate-100 group-hover:text-sky-300">
                      {p.shortName}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {dKm.toLocaleString('id-ID')} km
                    </div>
                    <div className="text-[11px] text-sky-400">{ratioEarth}× Bumi</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
