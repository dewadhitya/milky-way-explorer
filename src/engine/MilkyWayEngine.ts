import * as THREE from 'three';
import { ASTRONOMY_DATA, PLANET_IDS } from '../data/astronomyData';
import type { BodyId, PlanetBodyId, ProjectedLabel } from '../types/astronomy';
import {
  createEarthCloudsTexture,
  createGlowSpriteTexture,
  createMoonTexture,
  createPlanetTexture,
  createPlanetaryRingTexture,
} from './planetTextures';

export interface EngineCallbacks {
  onSelectObject: (id: BodyId, moonId?: string) => void;
  onZoomChange: (zoom: number, scaleStage: 1 | 2 | 3) => void;
  onLabelsProject: (labels: ProjectedLabel[]) => void;
}

interface MoonNode {
  id: string;
  name: string;
  color: string;
  orbitDist: number;
  speed: number;
  incl: number;
  phase0: number;
  mesh: THREE.Mesh;
  orbitLine: THREE.LineLoop;
}

interface PlanetNode {
  id: PlanetBodyId;
  root: THREE.Group;
  tiltGroup: THREE.Group;
  globe: THREE.Mesh;
  clouds?: THREE.Mesh;
  orbitLine?: THREE.LineLoop;
  orbitR: number;
  orbitSpeed: number;
  rotationSpeed: number;
  visualSize: number;
  phase0: number;
  moons: MoonNode[];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

export class MilkyWayEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private raycaster = new THREE.Raycaster();

  // Groups
  private galaxyPivot = new THREE.Group(); // Centered at Sagittarius A*
  private solarGroup = new THREE.Group(); // Centered at World (0, 0, 0) = Sun!
  private galaxyStarMat!: THREE.PointsMaterial;
  private galaxyNebulaMat!: THREE.PointsMaterial;
  private galaxyCoreSprite!: THREE.Sprite;
  private sunBeaconSprite!: THREE.Sprite;
  private asteroidMat!: THREE.PointsMaterial;

  // Galaxy landmark local coords relative to Sagittarius A*
  private galWorldScale = 22;
  private sgrAWorldPos = new THREE.Vector3();
  private perseusLocal = new THREE.Vector3();
  private scutumLocal = new THREE.Vector3();
  private haloLocal = new THREE.Vector3();

  // Planets & clickable meshes
  private planetNodes = new Map<PlanetBodyId, PlanetNode>();
  private pickableMeshes: THREE.Object3D[] = [];

  // Camera & Simulation State
  private zoom = 0;
  private targetZoom = 0;
  private yaw = 0.45;
  private pitch = 0.72; // ~41 deg above plane
  private focusPlanetId: PlanetBodyId = 'bumi';
  private selectedTopicId: BodyId = 'bimasakti';
  private selectedMoonId: string | null = null;

  private speedMult = 1;
  private showLabels = true;
  private showOrbits = true;
  private simTime = 18.4;
  private lastScaleStage: 1 | 2 | 3 = 1;

  // Interaction state
  private activePointers = new Map<number, { x: number; y: number }>();
  private pointerDownOrigin: { x: number; y: number; moved: boolean } | null = null;
  private lastPinchDist: number | null = null;
  private resizeObserver: ResizeObserver;
  private rafId = 0;
  private lastFrameTime = performance.now();
  private disposed = false;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    const rect = container.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#040711');

    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.05, 30000);

    this.buildBackgroundSkybox();
    this.buildMilkyWayGalaxy();
    this.buildSolarSystem();
    this.bindEvents();

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.animate(performance.now());
  }

  // ===========================================================================
  // PUBLIC CONTROLS FOR REACT UI
  // ===========================================================================
  public setZoom(z: number): void {
    this.targetZoom = clamp(z, 0, 100);
  }

  public adjustZoom(delta: number): void {
    this.targetZoom = clamp(this.targetZoom + delta, 0, 100);
  }

  public setFocusTarget(id: BodyId, moonId: string | null = null): void {
    this.selectedTopicId = id;
    this.selectedMoonId = moonId;

    if (id === 'bimasakti') {
      this.targetZoom = 0;
    } else if (id === 'tatasurya') {
      this.targetZoom = 38;
    } else {
      this.focusPlanetId = id;
      this.targetZoom = id === 'matahari' ? 76 : 85;
    }
  }

  public setSelectedMoon(moonId: string | null): void {
    this.selectedMoonId = moonId;
  }

  public setSpeed(mult: number): void {
    this.speedMult = mult;
  }

  public setShowLabels(show: boolean): void {
    this.showLabels = show;
    if (!show) this.callbacks.onLabelsProject([]);
  }

  public setShowOrbits(show: boolean): void {
    this.showOrbits = show;
  }

  public setPitchDegrees(deg: number): void {
    this.pitch = clamp(((90 - deg) * Math.PI) / 180, 0.08, 1.52);
  }

  public resetCameraAngle(): void {
    this.yaw = 0.45;
    this.pitch = 0.72;
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  // ===========================================================================
  // SCENE CONSTRUCTION
  // ===========================================================================
  private buildBackgroundSkybox(): void {
    const count = 2200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    let seed = 44551;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const u = rand();
      const v = rand();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = 9000 + rand() * 3000;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tint = 0.78 + rand() * 0.22;
      colors[i * 3] = tint * 0.92;
      colors[i * 3 + 1] = tint * 0.95;
      colors[i * 3 + 2] = 1.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 24,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });

    this.scene.add(new THREE.Points(geo, mat));
  }

  private buildMilkyWayGalaxy(): void {
    let seed = 882311;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const gauss = () => {
      let u = 0;
      let v = 0;
      while (u === 0) u = rand();
      while (v === 0) v = rand();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };

    const barAngle = 0.28;
    const spiral = (base: number, r0: number, k: number, phi: number) => {
      const r = r0 * Math.exp(k * phi);
      const th = base + phi;
      return { r, x: r * Math.cos(th), z: r * Math.sin(th) };
    };

    // Sun's local position in Orion Spur relative to Sagittarius A*
    const orionBase = barAngle + 1.92;
    const sunPt = spiral(orionBase, 0.22, 0.28, 1.62); // r ~ 0.52 (scaled by 100 * galWorldScale)
    const unit = 100 * this.galWorldScale;

    // Position galaxyPivot so that Orion Spur Sun lands right on World (0, 0, 0)!
    this.sgrAWorldPos.set(-sunPt.x * unit, 0, -sunPt.z * unit);
    this.galaxyPivot.position.copy(this.sgrAWorldPos);

    const perPt = spiral(barAngle + Math.PI, 0.19, 0.29, 3.15);
    const scuPt = spiral(barAngle, 0.19, 0.29, 2.85);
    this.perseusLocal.set(perPt.x * unit, 0, perPt.z * unit);
    this.scutumLocal.set(scuPt.x * unit, 0, scuPt.z * unit);
    this.haloLocal.set(-0.62 * unit, 0.24 * unit, 0.55 * unit);

    // 1. 12,500 GPU Stars (Bulge, Bar, 4 Spiral Arms, Orion Spur, Halo)
    const starPositions: number[] = [];
    const starColors: number[] = [];
    const pushStar = (nx: number, ny: number, nz: number, r: number, g: number, b: number) => {
      starPositions.push(nx * unit, ny * unit, nz * unit);
      starColors.push(r, g, b);
    };

    // Bulge & Bar
    for (let i = 0; i < 2600; i++) {
      if (i < 1100) {
        const rad = Math.abs(gauss()) * 0.11;
        const th = rand() * Math.PI * 2;
        pushStar(
          Math.cos(th) * rad,
          gauss() * 0.052 * Math.exp(-rad * 4),
          Math.sin(th) * rad * 0.8,
          1.0,
          0.86 + rand() * 0.1,
          0.62 + rand() * 0.2,
        );
      } else {
        const along = gauss() * 0.155;
        const across = gauss() * 0.046;
        const bx = along * Math.cos(barAngle) - across * Math.sin(barAngle);
        const bz = along * Math.sin(barAngle) + across * Math.cos(barAngle);
        pushStar(bx, gauss() * 0.03, bz, 1.0, 0.82 + rand() * 0.14, 0.56 + rand() * 0.22);
      }
    }

    // 4 Logarithmic Spiral Arms
    const armDefs = [
      { base: barAngle, r0: 0.19, k: 0.29, maxP: 4.55, count: 2500 },
      { base: barAngle + Math.PI, r0: 0.19, k: 0.29, maxP: 4.55, count: 2500 },
      { base: barAngle + 1.45, r0: 0.21, k: 0.285, maxP: 4.15, count: 1700 },
      { base: barAngle + Math.PI + 1.45, r0: 0.21, k: 0.285, maxP: 4.15, count: 1700 },
    ];

    const nebPositions: number[] = [];
    const nebColors: number[] = [];

    for (const arm of armDefs) {
      for (let i = 0; i < arm.count; i++) {
        const phi = Math.pow(rand(), 0.88) * arm.maxP;
        const pt = spiral(arm.base, arm.r0, arm.k, phi);
        if (pt.r > 1.08) continue;
        const spread = 0.018 + pt.r * 0.062;
        const nx = pt.x + gauss() * spread;
        const nz = pt.z + gauss() * spread;
        const ny = gauss() * (0.014 + pt.r * 0.01);
        const fade = clamp(1.12 - pt.r * 0.45, 0.35, 1);

        if (rand() < 0.65) {
          // Young blue-white OB spiral stars
          pushStar(nx, ny, nz, 0.65 * fade, 0.84 * fade, 1.0 * fade);
        } else {
          // Warm disk stars
          pushStar(nx, ny, nz, 1.0 * fade, 0.9 * fade, 0.72 * fade);
        }
      }

      // Soft H-II pink & blue emission nebulae puffs along arm spine
      for (let j = 0; j < 75; j++) {
        const phi = (j / 75) * arm.maxP + rand() * 0.1;
        const pt = spiral(arm.base, arm.r0, arm.k, phi);
        if (pt.r > 1.02) continue;
        const sp = 0.025 + pt.r * 0.04;
        nebPositions.push((pt.x + gauss() * sp) * unit, gauss() * 0.012 * unit, (pt.z + gauss() * sp) * unit);
        const isPink = rand() < 0.36 && pt.r > 0.25 && pt.r < 0.88;
        if (isPink) {
          nebColors.push(0.95, 0.35, 0.68);
        } else {
          nebColors.push(0.32, 0.56, 0.95);
        }
      }
    }

    // Orion Spur stars
    for (let i = 0; i < 480; i++) {
      const pt = spiral(orionBase, 0.22, 0.28, 1.12 + rand() * 1.1);
      pushStar(
        pt.x + gauss() * 0.024,
        gauss() * 0.011,
        pt.z + gauss() * 0.024,
        0.72,
        0.88,
        1.0,
      );
    }

    // Diffuse Galactic Halo
    for (let i = 0; i < 900; i++) {
      const rad = Math.pow(rand(), 0.7) * 1.02;
      const th = rand() * Math.PI * 2;
      pushStar(Math.cos(th) * rad, gauss() * 0.14, Math.sin(th) * rad, 0.85, 0.78, 0.65);
    }

    const starSprite = createGlowSpriteTexture([
      [0, 'rgba(255,255,255,1)'],
      [0.25, 'rgba(240,248,255,0.82)'],
      [0.6, 'rgba(160,200,255,0.22)'],
      [1, 'rgba(80,120,255,0)'],
    ]);

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));

    this.galaxyStarMat = new THREE.PointsMaterial({
      size: 46,
      map: starSprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.galaxyPivot.add(new THREE.Points(starGeo, this.galaxyStarMat));

    const nebGeo = new THREE.BufferGeometry();
    nebGeo.setAttribute('position', new THREE.Float32BufferAttribute(nebPositions, 3));
    nebGeo.setAttribute('color', new THREE.Float32BufferAttribute(nebColors, 3));

    this.galaxyNebulaMat = new THREE.PointsMaterial({
      size: 260,
      map: starSprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.galaxyPivot.add(new THREE.Points(nebGeo, this.galaxyNebulaMat));

    // Sagittarius A* Golden Bulge Glow Sprite
    const coreTex = createGlowSpriteTexture([
      [0, 'rgba(255, 252, 235, 1)'],
      [0.22, 'rgba(255, 210, 130, 0.85)'],
      [0.55, 'rgba(235, 140, 65, 0.26)'],
      [1, 'rgba(160, 70, 20, 0)'],
    ]);
    this.galaxyCoreSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coreTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.galaxyCoreSprite.scale.set(960, 960, 1);
    this.galaxyPivot.add(this.galaxyCoreSprite);

    // Pulsing Solar System Beacon at World (0,0,0) visible from Galactic scale
    const beaconTex = createGlowSpriteTexture([
      [0, 'rgba(255, 255, 220, 1)'],
      [0.32, 'rgba(253, 224, 71, 0.9)'],
      [0.68, 'rgba(245, 158, 11, 0.3)'],
      [1, 'rgba(245, 158, 11, 0)'],
    ]);
    this.sunBeaconSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: beaconTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.sunBeaconSprite.scale.set(170, 170, 1);
    this.scene.add(this.sunBeaconSprite);

    this.scene.add(this.galaxyPivot);
  }

  private buildSolarSystem(): void {
    // Sunlight at (0, 0, 0) + balanced ambient fill for classroom clarity
    const sunLight = new THREE.PointLight('#fffbeb', 2.8, 0, 0);
    sunLight.position.set(0, 0, 0);
    this.solarGroup.add(sunLight);

    const ambient = new THREE.AmbientLight('#cbd5e1', 0.58);
    this.solarGroup.add(ambient);

    const hemi = new THREE.HemisphereLight('#e0f2fe', '#1e1b4b', 0.35);
    this.solarGroup.add(hemi);

    const phaseSeeds: Record<PlanetBodyId, number> = {
      matahari: 0,
      merkurius: 0.8,
      venus: 2.35,
      bumi: 4.15,
      mars: 5.5,
      ceres: 1.15,
      jupiter: 0.65,
      saturnus: 2.7,
      uranus: 4.6,
      neptunus: 1.4,
      pluto: 3.5,
    };

    const sphereGeo = new THREE.SphereGeometry(1, 56, 56);
    const moonSphereGeo = new THREE.SphereGeometry(1, 28, 28);

    for (const pid of PLANET_IDS) {
      const data = ASTRONOMY_DATA[pid];
      const orbitR = data.orbitR ?? 0;
      const visualSize = data.visualSize ?? 1;

      const root = new THREE.Group();
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = THREE.MathUtils.degToRad(data.axialTiltDeg ?? 0);
      root.add(tiltGroup);

      // Planet Globe Mesh
      const tex = createPlanetTexture(pid);
      const mat =
        pid === 'matahari'
          ? new THREE.MeshBasicMaterial({ map: tex })
          : new THREE.MeshStandardMaterial({
              map: tex,
              roughness: pid === 'bumi' ? 0.62 : 0.78,
              metalness: 0.04,
            });

      const globe = new THREE.Mesh(sphereGeo, mat);
      globe.scale.setScalar(visualSize);
      globe.userData = { pickType: 'planet', planetId: pid };
      tiltGroup.add(globe);
      this.pickableMeshes.push(globe);

      // Sun Corona Glow
      if (pid === 'matahari') {
        const coronaTex = createGlowSpriteTexture([
          [0, 'rgba(255, 255, 225, 1)'],
          [0.24, 'rgba(253, 224, 71, 0.85)'],
          [0.55, 'rgba(249, 115, 22, 0.35)'],
          [1, 'rgba(234, 88, 12, 0)'],
        ]);
        const corona = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: coronaTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        corona.scale.setScalar(visualSize * 4.4);
        root.add(corona);
      }

      // Earth rotating cloud sphere + blue atmosphere rim
      let clouds: THREE.Mesh | undefined;
      if (pid === 'bumi') {
        const cloudTex = createEarthCloudsTexture();
        clouds = new THREE.Mesh(
          sphereGeo,
          new THREE.MeshStandardMaterial({
            map: cloudTex,
            transparent: true,
            opacity: 0.82,
            depthWrite: false,
          }),
        );
        clouds.scale.setScalar(visualSize * 1.022);
        tiltGroup.add(clouds);
      }

      // Planetary 3D Rings (Saturn & Uranus)
      if (data.ringType === 'saturn' || data.ringType === 'uranus') {
        const innerR = data.ringType === 'saturn' ? visualSize * 1.32 : visualSize * 1.45;
        const outerR = data.ringType === 'saturn' ? visualSize * 2.42 : visualSize * 1.95;
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 96);
        const ringTex = createPlanetaryRingTexture(data.ringType, innerR / outerR);
        const ringMesh = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({
            map: ringTex,
            side: THREE.DoubleSide,
            transparent: true,
            depthWrite: false,
          }),
        );
        ringMesh.rotation.x = Math.PI / 2;
        tiltGroup.add(ringMesh);
      }

      // Solar Orbit LineLoop
      let orbitLine: THREE.LineLoop | undefined;
      if (orbitR > 0) {
        const pts: THREE.Vector3[] = [];
        const segs = 128;
        for (let s = 0; s < segs; s++) {
          const th = (s / segs) * Math.PI * 2;
          const yOff = data.isDwarf ? Math.sin(th) * orbitR * 0.08 : 0;
          pts.push(new THREE.Vector3(Math.cos(th) * orbitR, yOff, Math.sin(th) * orbitR));
        }
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const lineMat = new THREE.LineBasicMaterial({
          color: data.isDwarf ? '#c084fc' : '#64748b',
          transparent: true,
          opacity: data.isDwarf ? 0.32 : 0.38,
        });
        orbitLine = new THREE.LineLoop(lineGeo, lineMat);
        this.solarGroup.add(orbitLine);
      }

      // Natural Satellites (3D Orbiting Moons)
      const moonNodes: MoonNode[] = [];
      const orbitingMoons = data.moons.filter((m) => m.orbitDist !== undefined);

      orbitingMoons.forEach((m, idx) => {
        const mOrbitR = (m.orbitDist ?? 2) * visualSize * 1.15;
        const mSize = (m.size ?? 0.25) * Math.max(0.95, visualSize * 0.55);
        const mTex = createMoonTexture(m);

        const mMesh = new THREE.Mesh(
          moonSphereGeo,
          new THREE.MeshStandardMaterial({
            map: mTex,
            roughness: 0.8,
            metalness: 0.05,
          }),
        );
        mMesh.scale.setScalar(mSize);
        mMesh.userData = { pickType: 'moon', planetId: pid, moonId: m.id };
        root.add(mMesh);
        this.pickableMeshes.push(mMesh);

        // Titan orange haze halo
        if (m.effect === 'titan_haze') {
          const haze = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: createGlowSpriteTexture([
                [0, 'rgba(251, 146, 60, 0.55)'],
                [0.6, 'rgba(234, 88, 12, 0.25)'],
                [1, 'rgba(234, 88, 12, 0)'],
              ]),
              transparent: true,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          );
          haze.scale.setScalar(2.8);
          mMesh.add(haze);
        }

        // Moon Orbit Track around parent planet
        const mPts: THREE.Vector3[] = [];
        const incl = m.incl ?? 0;
        for (let s = 0; s < 72; s++) {
          const th = (s / 72) * Math.PI * 2;
          mPts.push(
            new THREE.Vector3(
              Math.cos(th) * mOrbitR,
              Math.sin(th) * mOrbitR * incl,
              Math.sin(th) * mOrbitR,
            ),
          );
        }
        const mLine = new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(mPts),
          new THREE.LineBasicMaterial({
            color: m.speed && m.speed < 0 ? '#f472b6' : '#7dd3fc',
            transparent: true,
            opacity: 0.36,
          }),
        );
        root.add(mLine);

        moonNodes.push({
          id: m.id,
          name: m.name,
          color: m.color ?? '#e2e8f0',
          orbitDist: mOrbitR,
          speed: m.speed ?? 1,
          incl,
          phase0: idx * 1.65 + 0.5,
          mesh: mMesh,
          orbitLine: mLine,
        });
      });

      this.solarGroup.add(root);
      this.planetNodes.set(pid, {
        id: pid,
        root,
        tiltGroup,
        globe,
        clouds,
        orbitLine,
        orbitR,
        orbitSpeed: data.orbitSpeed ?? 0,
        rotationSpeed: data.rotationSpeed ?? 0.5,
        visualSize,
        phase0: phaseSeeds[pid],
        moons: moonNodes,
      });
    }

    // 3D Asteroid Belt (between Mars r=24.8 and Jupiter r=35.5)
    const astCount = 900;
    const astPos = new Float32Array(astCount * 3);
    let aSeed = 19283;
    const aRand = () => {
      aSeed = (aSeed * 1664525 + 1013904223) >>> 0;
      return aSeed / 4294967296;
    };
    for (let i = 0; i < astCount; i++) {
      const r = 28.4 + aRand() * 3.8;
      const th = aRand() * Math.PI * 2;
      astPos[i * 3] = Math.cos(th) * r;
      astPos[i * 3 + 1] = (aRand() - 0.5) * 1.1;
      astPos[i * 3 + 2] = Math.sin(th) * r;
    }
    const astGeo = new THREE.BufferGeometry();
    astGeo.setAttribute('position', new THREE.BufferAttribute(astPos, 3));
    const astTex = createGlowSpriteTexture(
      [
        [0, 'rgba(226, 232, 240, 1)'],
        [0.55, 'rgba(148, 163, 184, 0.9)'],
        [1, 'rgba(148, 163, 184, 0)'],
      ],
      32,
    );
    this.asteroidMat = new THREE.PointsMaterial({
      color: '#cbd5e1',
      map: astTex,
      size: 0.34,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      alphaTest: 0.05,
    });
    const astBelt = new THREE.Points(astGeo, this.asteroidMat);
    astBelt.name = 'asteroidBelt';
    this.solarGroup.add(astBelt);

    this.scene.add(this.solarGroup);
  }

  // ===========================================================================
  // ANIMATION, MULTI-SCALE CAMERA & 3D LABEL PROJECTION
  // ===========================================================================
  private animate = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;

    // Smooth zoom damping
    if (Math.abs(this.targetZoom - this.zoom) > 0.01) {
      this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 6.5);
    } else {
      this.zoom = this.targetZoom;
    }

    const stage: 1 | 2 | 3 = this.zoom < 28 ? 1 : this.zoom < 66 ? 2 : 3;
    if (stage !== this.lastScaleStage || Math.abs(this.targetZoom - this.zoom) > 0.05) {
      this.lastScaleStage = stage;
      this.callbacks.onZoomChange(this.zoom, stage);
    }

    // Advance orbital time
    if (this.speedMult > 0) {
      this.simTime += dt * this.speedMult * 0.45;
    }

    // Update all planetary & natural satellite 3D positions
    const showSolarLayer = this.zoom > 16;
    this.solarGroup.visible = showSolarLayer;

    const solarFade = smoothstep(16, 28, this.zoom);
    this.asteroidMat.opacity = 0.65 * solarFade;
    const belt = this.solarGroup.getObjectByName('asteroidBelt');
    if (belt && this.speedMult > 0) {
      belt.rotation.y += dt * this.speedMult * 0.04;
    }

    const moonVisibility = smoothstep(58, 72, this.zoom);

    for (const [pid, node] of this.planetNodes) {
      if (node.orbitR > 0) {
        const ang = node.phase0 + this.simTime * node.orbitSpeed;
        const isDwarf = ASTRONOMY_DATA[pid].isDwarf;
        node.root.position.set(
          Math.cos(ang) * node.orbitR,
          isDwarf ? Math.sin(ang) * node.orbitR * 0.08 : 0,
          Math.sin(ang) * node.orbitR,
        );
      }

      if (this.speedMult > 0) {
        node.globe.rotation.y += dt * node.rotationSpeed * Math.min(2, this.speedMult);
        if (node.clouds) {
          node.clouds.rotation.y += dt * node.rotationSpeed * 1.18 * Math.min(2, this.speedMult);
        }
      }

      if (node.orbitLine) {
        node.orbitLine.visible = this.showOrbits && showSolarLayer;
        const mat = node.orbitLine.material as THREE.LineBasicMaterial;
        const isFocused = this.selectedTopicId === pid;
        mat.opacity = (isFocused ? 0.75 : 0.32) * solarFade * (1 - moonVisibility * 0.65);
      }

      const isFocusedPlanet = pid === this.focusPlanetId && moonVisibility > 0.02;
      for (const m of node.moons) {
        m.mesh.visible = isFocusedPlanet;
        m.orbitLine.visible = isFocusedPlanet && this.showOrbits;
        if (isFocusedPlanet) {
          const mAng = m.phase0 + this.simTime * m.speed * 1.6;
          m.mesh.position.set(
            Math.cos(mAng) * m.orbitDist,
            Math.sin(mAng) * m.orbitDist * m.incl,
            Math.sin(mAng) * m.orbitDist,
          );
          m.mesh.rotation.y = -mAng;
          const mLineMat = m.orbitLine.material as THREE.LineBasicMaterial;
          mLineMat.opacity = (this.selectedMoonId === m.id ? 0.88 : 0.34) * moonVisibility;
        }
      }
    }

    // Galaxy opacity & beacon pulse
    const galFade = 1 - smoothstep(20, 34, this.zoom) * 0.72;
    this.galaxyStarMat.opacity = 0.95 * galFade;
    this.galaxyNebulaMat.opacity = 0.24 * galFade;
    (this.galaxyCoreSprite.material as THREE.SpriteMaterial).opacity = 0.9 * (1 - smoothstep(20, 32, this.zoom));

    const beaconFade = 1 - smoothstep(18, 28, this.zoom);
    this.sunBeaconSprite.visible = beaconFade > 0.01;
    if (this.sunBeaconSprite.visible) {
      const pulse = 1 + 0.2 * Math.sin(now * 0.004);
      this.sunBeaconSprite.scale.setScalar(165 * pulse);
      (this.sunBeaconSprite.material as THREE.SpriteMaterial).opacity = beaconFade;
    }

    const beltFade = this.focusPlanetId === 'ceres' ? 1 - smoothstep(64, 78, this.zoom) * 0.72 : 1;
    this.asteroidMat.opacity = 0.7 * beltFade;

    // =========================================================================
    // SEAMLESS 3-SCALE CAMERA TRAJECTORY
    // =========================================================================
    const focusNode = this.planetNodes.get(this.focusPlanetId) ?? this.planetNodes.get('bumi')!;
    const galToSunT = smoothstep(2, 28, this.zoom);
    const sunToPlanetT = smoothstep(56, 74, this.zoom);

    const lookTarget = new THREE.Vector3()
      .copy(this.sgrAWorldPos)
      .multiplyScalar(1 - galToSunT)
      .addScaledVector(focusNode.root.position, sunToPlanetT);

    // Continuous piecewise-exponential camera distance:
    // zoom 0 -> 3350 (Full Milky Way)
    // zoom 34 -> 135 (Full Solar System)
    // zoom 60 -> 42  (Inner Solar System)
    // zoom 76..100 -> focusPlanet.visualSize * (10.5 .. 4.4)
    let camDist: number;
    if (this.zoom <= 34) {
      const t = this.zoom / 34;
      camDist = 3350 * Math.pow(135 / 3350, t);
    } else if (this.zoom <= 62) {
      const t = (this.zoom - 34) / 28;
      camDist = 135 * Math.pow(44 / 135, t);
    } else {
      const closeStart = Math.max(8, focusNode.visualSize * 10.5);
      const closeEnd = Math.max(4.2, focusNode.visualSize * 4.5);
      const blendToPlanet = smoothstep(62, 76, this.zoom);
      const postClose = smoothstep(76, 100, this.zoom);
      const planetDist = closeStart * (1 - postClose) + closeEnd * postClose;
      camDist = 44 * (1 - blendToPlanet) + planetDist * blendToPlanet;
    }

    const horiz = camDist * Math.sin(this.pitch);
    const vert = camDist * Math.cos(this.pitch);
    this.camera.position.set(
      lookTarget.x + horiz * Math.sin(this.yaw),
      lookTarget.y + vert,
      lookTarget.z + horiz * Math.cos(this.yaw),
    );
    this.camera.lookAt(lookTarget);

    // Dynamic depth frustum prevents z-fighting across 6 orders of magnitude
    this.camera.near = Math.max(0.03, camDist * 0.0025);
    this.camera.far = Math.max(16000, camDist * 10);
    this.camera.updateProjectionMatrix();

    this.renderer.render(this.scene, this.camera);

    if (this.showLabels) {
      this.projectLabels();
    }
  };

  private projectLabels(): void {
    const rect = this.container.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (!w || !h) return;

    const labels: ProjectedLabel[] = [];
    const tempV = new THREE.Vector3();

    const pushProjected = (
      worldPos: THREE.Vector3,
      yOffsetPx: number,
      item: Omit<ProjectedLabel, 'x' | 'y'>,
    ) => {
      tempV.copy(worldPos).project(this.camera);
      if (tempV.z > 1 || tempV.z < -1) return;
      const sx = (tempV.x * 0.5 + 0.5) * w;
      const sy = (-tempV.y * 0.5 + 0.5) * h + yOffsetPx;
      if (sx < 16 || sx > w - 16 || sy < 24 || sy > h - 24) return;
      labels.push({ ...item, x: sx, y: sy });
    };

    if (this.zoom < 26) {
      // Skala 1: Milky Way Landmarks
      pushProjected(new THREE.Vector3(0, 0, 0), -26, {
        key: 'gal-sun',
        targetId: 'tatasurya',
        title: '☀️ Tata Surya Kita',
        subtitle: 'Klik untuk Zoom ke Lengan Orion',
        color: '#fde047',
        highlighted: true,
      });
      pushProjected(this.sgrAWorldPos, -24, {
        key: 'gal-sgra',
        targetId: 'bimasakti',
        moonId: 'sgra',
        title: 'Sagittarius A* (Inti)',
        color: '#ffd98e',
      });
      pushProjected(this.perseusLocal.clone().add(this.sgrAWorldPos), 14, {
        key: 'gal-perseus',
        targetId: 'bimasakti',
        moonId: 'perseus',
        title: 'Lengan Perseus',
        color: '#93c5fd',
      });
      pushProjected(this.scutumLocal.clone().add(this.sgrAWorldPos), 14, {
        key: 'gal-scutum',
        targetId: 'bimasakti',
        moonId: 'scutum',
        title: 'Lengan Scutum–Centaurus',
        color: '#c4b5fd',
      });
      pushProjected(this.haloLocal.clone().add(this.sgrAWorldPos), -12, {
        key: 'gal-halo',
        targetId: 'bimasakti',
        moonId: 'halo',
        title: 'Halo & Gugus Bola',
        color: '#a5f3fc',
      });
    } else if (this.zoom < 68) {
      // Skala 2: Solar System Planets
      for (const pid of PLANET_IDS) {
        const node = this.planetNodes.get(pid)!;
        const data = ASTRONOMY_DATA[pid];
        pushProjected(node.root.position, 18, {
          key: `pl-${pid}`,
          targetId: pid,
          title: data.shortName,
          color: data.color,
          highlighted: this.selectedTopicId === pid,
        });
      }
    } else {
      // Skala 3: Focused Planet + Natural Satellites
      const node = this.planetNodes.get(this.focusPlanetId)!;
      const data = ASTRONOMY_DATA[this.focusPlanetId];
      pushProjected(
        node.root.position.clone().add(new THREE.Vector3(0, node.visualSize * 1.45, 0)),
        -18,
        {
          key: `focus-${node.id}`,
          targetId: node.id,
          title: data.name,
          subtitle: data.satTotal,
          color: data.color,
        },
      );

      const moonWorld = new THREE.Vector3();
      for (const m of node.moons) {
        m.mesh.getWorldPosition(moonWorld);
        pushProjected(moonWorld, 16, {
          key: `moon-${m.id}`,
          targetId: node.id,
          moonId: m.id,
          title: m.name,
          color: this.selectedMoonId === m.id ? '#38bdf8' : '#e2e8f0',
          highlighted: this.selectedMoonId === m.id,
        });
      }
    }

    this.callbacks.onLabelsProject(labels);
  }

  // ===========================================================================
  // INPUT EVENTS (DRAG, PINCH-ZOOM, WHEEL, RAYCASTER PICKING)
  // ===========================================================================
  private bindEvents(): void {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dom.setPointerCapture(e.pointerId);
      if (this.activePointers.size === 1) {
        this.pointerDownOrigin = { x: e.clientX, y: e.clientY, moved: false };
      } else if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.pointerDownOrigin) this.pointerDownOrigin.moved = true;
      }
    });

    dom.addEventListener('pointermove', (e) => {
      if (!this.activePointers.has(e.pointerId)) return;
      const prev = this.activePointers.get(e.pointerId)!;
      const cur = { x: e.clientX, y: e.clientY };
      this.activePointers.set(e.pointerId, cur);

      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDist !== null) {
          this.targetZoom = clamp(this.targetZoom + (dist - this.lastPinchDist) * 0.22, 0, 100);
        }
        this.lastPinchDist = dist;
      } else if (this.activePointers.size === 1) {
        const dx = cur.x - prev.x;
        const dy = cur.y - prev.y;
        if (
          this.pointerDownOrigin &&
          Math.hypot(cur.x - this.pointerDownOrigin.x, cur.y - this.pointerDownOrigin.y) > 6
        ) {
          this.pointerDownOrigin.moved = true;
        }
        this.yaw -= dx * 0.007;
        this.pitch = clamp(this.pitch - dy * 0.006, 0.08, 1.52);
      }
    });

    const onPointerEnd = (e: PointerEvent) => {
      if (this.activePointers.size === 1 && this.pointerDownOrigin && !this.pointerDownOrigin.moved) {
        this.handleCanvasTap(e.clientX, e.clientY);
      }
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) this.lastPinchDist = null;
    };

    dom.addEventListener('pointerup', onPointerEnd);
    dom.addEventListener('pointercancel', onPointerEnd);

    dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.targetZoom = clamp(this.targetZoom - e.deltaY * 0.065, 0, 100);
      },
      { passive: false },
    );
  }

  private handleCanvasTap(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (this.zoom < 24) {
      const sunScreen = new THREE.Vector3(0, 0, 0).project(this.camera);
      const sx = (sunScreen.x * 0.5 + 0.5) * rect.width;
      const sy = (-sunScreen.y * 0.5 + 0.5) * rect.height;
      if (Math.hypot(clientX - rect.left - sx, clientY - rect.top - sy) <= 28) {
        this.callbacks.onSelectObject('tatasurya');
      }
      return;
    }
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );

    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(
      this.pickableMeshes.filter((m) => m.visible),
      false,
    );

    if (hits.length > 0) {
      const data = hits[0].object.userData as {
        pickType: 'planet' | 'moon';
        planetId: PlanetBodyId;
        moonId?: string;
      };
      if (data.pickType === 'moon' && data.moonId) {
        this.callbacks.onSelectObject(data.planetId, data.moonId);
      } else if (data.pickType === 'planet') {
        this.callbacks.onSelectObject(data.planetId);
      }
    }
  }

  private handleResize(): void {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}
