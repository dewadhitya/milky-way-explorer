import { ASTRONOMY_DATA, PLANET_IDS } from '../data/astronomyData';
import type { BodyId } from '../types/astronomy';
import { ModalShell } from './ModalShell';

interface SizeComparisonModalProps {
  onClose: () => void;
  onSelectPlanet: (id: BodyId) => void;
}

export function SizeComparisonModal({ onClose, onSelectPlanet }: SizeComparisonModalProps) {
  const planetsOnly = PLANET_IDS.filter((id) => id !== 'matahari');
  const jupiterDiameter = ASTRONOMY_DATA.jupiter.diameterKm ?? 139820;
  const earthDiameter = ASTRONOMY_DATA.bumi.diameterKm ?? 12742;

  return (
    <ModalShell
      icon="📏"
      eyebrow="Perbandingan Skala Asli"
      title="Seberapa Besar Planet-Planet Itu?"
      maxWidth="max-w-4xl"
      onClose={onClose}
    >
      <p className="text-sm sm:text-base text-white/85 leading-relaxed">
        Di ruang 3D, ukuran planet diperbesar supaya mudah dilihat. Di bawah ini adalah{' '}
        <strong className="text-amber-300">ukuran diameter aslinya</strong> jika dijajarkan. Klik
        planet mana saja untuk langsung mengunjunginya!
      </p>

      <div className="flex items-center gap-3 p-3 rounded-2xl bg-amber-400/15 border-2 border-amber-400/40">
        <span className="text-3xl" aria-hidden>
          ☀️
        </span>
        <p className="text-sm font-bold text-amber-100 leading-snug">
          Matahari terlalu besar untuk muat di sini! Diameternya 109× Bumi atau sekitar 10× Jupiter
          😮
        </p>
      </div>

      {/* Visual Side-by-Side Proportional Spheres */}
      <div className="p-4 rounded-3xl bg-[#05051a]/80 border border-white/10 overflow-x-auto">
        <div className="flex items-end justify-between gap-4 min-w-[700px] pt-4 pb-2 px-2">
          {planetsOnly.map((pid) => {
            const p = ASTRONOMY_DATA[pid];
            const dKm = p.diameterKm ?? 5000;
            // Scale relative to Jupiter = 130px diameter (min 6px so Pluto & Mercury remain visible)
            const px = Math.max(6, Math.round((dKm / jupiterDiameter) * 130));
            const ratioEarth = (dKm / earthDiameter).toLocaleString('id-ID', {
              maximumFractionDigits: 2,
            });

            return (
              <button
                key={pid}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectPlanet(pid);
                }}
                className="group flex flex-col items-center gap-2 cursor-pointer rounded-2xl p-1.5 hover:bg-white/5 transition"
              >
                <div
                  style={p.ringType === 'saturn' ? { minWidth: `${Math.round(px * 2)}px` } : undefined}
                  className="h-[140px] flex items-center justify-center relative"
                >
                  <div
                    style={{
                      width: `${px}px`,
                      height: `${px}px`,
                      background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.6), transparent 38%), radial-gradient(circle at 50% 50%, ${p.color} 55%, #0b0a24 120%)`,
                      boxShadow: `0 0 22px ${p.color}55`,
                    }}
                    className="rounded-full transition-transform group-hover:scale-110"
                  />
                  {p.ringType && (
                    <div
                      aria-hidden
                      style={{
                        width: `${px * 1.9}px`,
                        height: `${px * 0.45}px`,
                        borderColor: `${p.color}aa`,
                      }}
                      className={`absolute rounded-[50%] border-2 pointer-events-none ${
                        p.ringType === 'uranus' ? 'rotate-[80deg] opacity-50' : '-rotate-12'
                      }`}
                    />
                  )}
                </div>
                <div className="text-center">
                  <div className="text-sm font-extrabold text-white group-hover:text-fuchsia-300">
                    {p.shortName}
                  </div>
                  <div className="text-[11px] font-semibold text-white/55 whitespace-nowrap">
                    {dKm.toLocaleString('id-ID')} km
                  </div>
                  <div className="mt-0.5 inline-block px-1.5 rounded-full bg-sky-400/15 text-[11px] font-extrabold text-sky-300 whitespace-nowrap">
                    {ratioEarth}× Bumi
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
}
