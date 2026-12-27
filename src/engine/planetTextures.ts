import * as THREE from 'three';
import type { NaturalSatellite, PlanetBodyId } from '../types/astronomy';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/** Deterministic PRNG so textures remain consistent across reloads */
function createRng(seedInit: number): () => number {
  let s = seedInit >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createGlowSpriteTexture(
  stops: Array<[number, string]>,
  size = 128,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size, size);
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlanetTexture(id: PlanetBodyId): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const [canvas, ctx] = makeCanvas(w, h);
  const rng = createRng(id.charCodeAt(0) * 997 + id.length * 131);

  if (id === 'matahari') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#f97316');
    grad.addColorStop(0.5, '#facc15');
    grad.addColorStop(1, '#ea580c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Plasma granulation cells
    for (let i = 0; i < 900; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 4 + rng() * 18;
      ctx.fillStyle = rng() > 0.45 ? 'rgba(254, 249, 195, 0.28)' : 'rgba(194, 65, 12, 0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sunspots
    for (let i = 0; i < 14; i++) {
      const x = rng() * w;
      const y = h * (0.28 + rng() * 0.44);
      const r = 4 + rng() * 9;
      ctx.fillStyle = 'rgba(124, 45, 18, 0.72)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'merkurius') {
    ctx.fillStyle = '#8b8680';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 550; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 2 + rng() * 22;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(60, 56, 52, 0.35)' : 'rgba(180, 175, 168, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (r > 12) {
        ctx.strokeStyle = 'rgba(214, 211, 209, 0.32)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  } else if (id === 'venus') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#fde68a');
    grad.addColorStop(0.3, '#f59e0b');
    grad.addColorStop(0.55, '#fbbf24');
    grad.addColorStop(0.8, '#d97706');
    grad.addColorStop(1, '#fcd34d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 70; i++) {
      const y = rng() * h;
      const bandH = 6 + rng() * 22;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(254, 243, 199, 0.22)' : 'rgba(180, 83, 9, 0.18)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.33, y + (rng() - 0.5) * 40, w * 0.66, y + (rng() - 0.5) * 40, w, y);
      ctx.lineTo(w, y + bandH);
      ctx.lineTo(0, y + bandH);
      ctx.closePath();
      ctx.fill();
    }
  } else if (id === 'bumi') {
    // Deep ocean gradient
    const ocean = ctx.createLinearGradient(0, 0, 0, h);
    ocean.addColorStop(0, '#1e3a8a');
    ocean.addColorStop(0.5, '#1d4ed8');
    ocean.addColorStop(1, '#172554');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    // Stylized recognizable continents (Americas, Eurasia, Africa, Australia, Indonesia)
    const continents: Array<[number, number, number, number, number, string]> = [
      [0.2, 0.34, 0.09, 0.15, -0.25, '#22c55e'], // North America
      [0.27, 0.62, 0.06, 0.16, 0.2, '#16a34a'], // South America
      [0.53, 0.54, 0.08, 0.17, 0.05, '#ca8a04'], // Africa + Sahara
      [0.52, 0.3, 0.08, 0.09, -0.1, '#22c55e'], // Europe
      [0.68, 0.33, 0.16, 0.13, 0.08, '#15803d'], // Asia
      [0.77, 0.52, 0.06, 0.03, 0.1, '#22c55e'], // Nusantara / SE Asia
      [0.82, 0.68, 0.07, 0.07, -0.1, '#d97706'], // Australia
    ];

    for (const [cx, cy, rx, ry, rot, col] of continents) {
      ctx.save();
      ctx.translate(cx * w, cy * h);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * w, ry * h, 0, 0, Math.PI * 2);
      ctx.fill();
      // Add organic coastline blobs
      for (let k = 0; k < 10; k++) {
        const ang = (k / 10) * Math.PI * 2;
        const bx = Math.cos(ang) * rx * w * (0.6 + rng() * 0.45);
        const by = Math.sin(ang) * ry * h * (0.6 + rng() * 0.45);
        ctx.fillStyle = rng() > 0.3 ? col : '#4ade80';
        ctx.beginPath();
        ctx.arc(bx, by, (0.02 + rng() * 0.035) * w, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Polar ice caps
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h * 0.075);
    ctx.fillRect(0, h * 0.91, w, h * 0.09);
  } else if (id === 'mars') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c2410c');
    grad.addColorStop(0.5, '#ea580c');
    grad.addColorStop(1, '#9a3412');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Dark basaltic plains & craters
    for (let i = 0; i < 240; i++) {
      const x = rng() * w;
      const y = h * (0.12 + rng() * 0.76);
      const r = 4 + rng() * 34;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(124, 45, 18, 0.32)' : 'rgba(251, 146, 60, 0.22)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Valles Marineris canyon scar
    ctx.strokeStyle = 'rgba(67, 20, 7, 0.65)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(w * 0.38, h * 0.52);
    ctx.bezierCurveTo(w * 0.46, h * 0.5, w * 0.55, h * 0.54, w * 0.62, h * 0.51);
    ctx.stroke();

    // Polar ice caps
    ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
    ctx.fillRect(0, 0, w, h * 0.055);
    ctx.fillRect(0, h * 0.945, w, h * 0.055);
  } else if (id === 'jupiter') {
    const belts = [
      '#78350f',
      '#d97706',
      '#fef3c7',
      '#b45309',
      '#fde68a',
      '#9a3412',
      '#fffbeb',
      '#c2410c',
      '#fcd34d',
      '#92400e',
      '#fef3c7',
      '#78350f',
    ];
    const bh = h / belts.length;
    belts.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, idx * bh, w, bh + 2);
    });

    // Turbulent eddies along belt boundaries
    for (let i = 0; i < 160; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 251, 235, 0.24)' : 'rgba(154, 52, 18, 0.24)';
      ctx.beginPath();
      ctx.ellipse(x, y, 16 + rng() * 44, 3 + rng() * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Great Red Spot (Bintik Merah Besar)
    ctx.save();
    ctx.translate(w * 0.55, h * 0.63);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 54, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (id === 'saturnus') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    const stops: Array<[number, string]> = [
      [0, '#713f12'],
      [0.18, '#ca8a04'],
      [0.34, '#fef08a'],
      [0.5, '#fde047'],
      [0.66, '#eab308'],
      [0.84, '#a16207'],
      [1, '#713f12'],
    ];
    for (const [p, c] of stops) grad.addColorStop(p, c);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 65; i++) {
      const y = rng() * h;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(254, 249, 195, 0.16)' : 'rgba(133, 77, 14, 0.14)';
      ctx.fillRect(0, y, w, 2 + rng() * 7);
    }
  } else if (id === 'uranus') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#a5f3fc');
    grad.addColorStop(0.3, '#22d3ee');
    grad.addColorStop(0.7, '#06b6d4');
    grad.addColorStop(1, '#67e8f9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (id === 'neptunus') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1e3a8a');
    grad.addColorStop(0.3, '#2563eb');
    grad.addColorStop(0.55, '#1d4ed8');
    grad.addColorStop(0.8, '#3b82f6');
    grad.addColorStop(1, '#172554');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Great Dark Spot & white methane cirrus streaks
    ctx.fillStyle = 'rgba(23, 37, 84, 0.78)';
    ctx.beginPath();
    ctx.ellipse(w * 0.48, h * 0.58, 42, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(224, 242, 254, 0.75)';
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.ellipse(w * (0.15 + rng() * 0.7), h * (0.2 + rng() * 0.6), 24 + rng() * 45, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'ceres') {
    ctx.fillStyle = '#6b645c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = rng() > 0.55 ? 'rgba(42, 38, 34, 0.4)' : 'rgba(196, 186, 170, 0.28)';
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 4 + rng() * 18, 0, Math.PI * 2);
      ctx.fill();
    }
    // Occator bright salt deposits
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(w * 0.58, h * 0.46, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.61, h * 0.49, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'pluto') {
    ctx.fillStyle = '#8c735b';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(58, 42, 30, 0.35)' : 'rgba(214, 199, 182, 0.25)';
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 6 + rng() * 28, 0, Math.PI * 2);
      ctx.fill();
    }
    // Tombaugh Regio (Heart-shaped glacier)
    ctx.fillStyle = '#f5efe6';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.54, 55, 44, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.56, h * 0.53, 46, 42, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export function createEarthCloudsTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const [canvas, ctx] = makeCanvas(w, h);
  const rng = createRng(7721);

  for (let i = 0; i < 240; i++) {
    const x = rng() * w;
    const y = rng() * h;
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.14 + rng() * 0.26).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 18 + rng() * 56, 5 + rng() * 14, (rng() - 0.5) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

/**
 * Generates concentric ring texture matching RingGeometry default planar UVs:
 * outerRadius maps to UV radius 0.5 from center (256, 256).
 */
export function createPlanetaryRingTexture(
  type: 'saturn' | 'uranus',
  innerRatio: number,
): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, c * innerRatio, c, c, c);

  if (type === 'saturn') {
    grad.addColorStop(0, 'rgba(120, 100, 75, 0)');
    grad.addColorStop(0.08, 'rgba(160, 140, 105, 0.28)'); // C Ring
    grad.addColorStop(0.24, 'rgba(245, 224, 178, 0.85)'); // B Ring inner
    grad.addColorStop(0.54, 'rgba(254, 240, 198, 0.92)'); // B Ring peak
    grad.addColorStop(0.62, 'rgba(20, 20, 30, 0.08)'); // Cassini Division!
    grad.addColorStop(0.68, 'rgba(232, 212, 168, 0.72)'); // A Ring
    grad.addColorStop(0.92, 'rgba(205, 185, 145, 0.45)');
    grad.addColorStop(1, 'rgba(180, 160, 120, 0)');
  } else {
    grad.addColorStop(0, 'rgba(165, 243, 252, 0)');
    grad.addColorStop(0.35, 'rgba(165, 243, 252, 0.18)');
    grad.addColorStop(0.65, 'rgba(207, 250, 254, 0.48)');
    grad.addColorStop(0.85, 'rgba(103, 232, 249, 0.25)');
    grad.addColorStop(1, 'rgba(103, 232, 249, 0)');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMoonTexture(moon: NaturalSatellite): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const [canvas, ctx] = makeCanvas(w, h);
  const rng = createRng(moon.id.charCodeAt(0) * 313 + moon.name.length * 71);

  ctx.fillStyle = moon.color || '#cbd5e1';
  ctx.fillRect(0, 0, w, h);

  if (moon.effect === 'io_volcanic') {
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = rng() > 0.35 ? 'rgba(234, 88, 12, 0.45)' : 'rgba(63, 98, 18, 0.35)';
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 3 + rng() * 12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (moon.effect === 'europa_ice') {
    ctx.strokeStyle = 'rgba(154, 52, 18, 0.42)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 28; i++) {
      ctx.beginPath();
      ctx.moveTo(rng() * w, rng() * h);
      ctx.lineTo(rng() * w, rng() * h);
      ctx.stroke();
    }
  } else if (moon.effect === 'titan_haze') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#c2410c');
    g.addColorStop(0.5, '#fb923c');
    g.addColorStop(1, '#ea580c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else {
    for (let i = 0; i < 95; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(30, 41, 59, 0.25)' : 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 2 + rng() * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
