# Milky Way Explorer (`milky-way-explorer`)

An interactive 3D astronomy learning application built with **Three.js, React, TypeScript, and Tailwind CSS** for exploring the cosmos across three continuous scales—from our home galaxy down to individual planets and their natural satellites.

**Live Demo:** https://milky-way-explorer.tower-building-game.workers.dev

## Multi-Scale 3D Exploration

1. **Scale 1 — The Milky Way Galaxy (`~105,700 light-years`)**
   3D barred spiral galaxy (*SBbc*) visualization powered by 14,000+ GPU particles, H-II emission nebulae, the central supermassive black hole **Sagittarius A\***, four primary spiral arms, and our Solar System's location inside the **Orion Spur**.
2. **Scale 2 — The Solar System (`~80 AU`)**
   Seamless zoom transition from the Orion Spur into the **Sun**, all **8 planets**, the **3D Asteroid Belt**, and **Pluto (Dwarf Planet)** orbiting at relative Keplerian speeds.
3. **Scale 3 — Planetary Systems & Natural Satellites**
   Close-up 3D procedural planet globes featuring realistic sunlight & atmospheric shading, axial tilts, rotating cloud layers, 3D planetary rings (**Saturn** & **Uranus**), and clickable 3D orbits of major **natural satellites** (including retrograde **Triton**, hazy **Titan**, volcanic **Io**, icy **Europa**, **Ganymede**, **Phobos & Deimos**, **Charon**, and more).

## Educational Features

- **Scientific Fact Cards & Metrics**: Astronomical classifications, real physical measurements, scientific explanations for moonless inner planets (Mercury & Venus), and *"Did You Know?"* highlights (presented in Indonesian for classroom learning).
- **True Planet Size Comparison**: Proportional side-by-side diameter comparison of all planets relative to Earth and Jupiter.
- **Discovery Missions**: Interactive exploration challenges prompting learners to locate specific planets or moons in 3D space based on scientific clues.
- **Interactive Astronomy Quiz**: Multiple-choice evaluation with live scoring, detailed scientific explanations, and one-click camera jumps to inspect the corresponding 3D celestial body.

## Tech Stack

- **3D Rendering**: [Three.js](https://threejs.org/) (WebGL, GPU particle systems, procedural `CanvasTexture` planetary maps, 3D raycasting)
- **Frontend**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Styling & Icons**: [Tailwind CSS v4](https://tailwindcss.com/) + [Lucide Icons](https://lucide.dev/)
- **Bundler**: [Vite](https://vite.dev/)

## Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Type-check and build for production:

```bash
npm run build
npm run preview
```

Deploy to Cloudflare Workers (Static Assets):

```bash
npm run deploy
```

