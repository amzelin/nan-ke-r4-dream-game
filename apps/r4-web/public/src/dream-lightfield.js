import { setPrismTitle } from "./prism-title.js";

export function initializeDreamLightfield(options = {}) {
      const onRecordRequest = typeof options.onRecordRequest === "function" ? options.onRecordRequest : null;
      const onDreamOpen = typeof options.onDreamOpen === "function" ? options.onDreamOpen : null;
      const dreamPointCache = new Map();

      const fieldCanvas = document.getElementById("field");
      const fieldCtx = fieldCanvas.getContext("2d");
      const sceneCanvas = document.createElement("canvas");
      const sceneCtx = sceneCanvas.getContext("2d");
      const blurCanvas = document.createElement("canvas");
      const blurCtx = blurCanvas.getContext("2d");
      const softBlurCanvas = document.createElement("canvas");
      const softBlurCtx = softBlurCanvas.getContext("2d");
      const focusCanvas = document.createElement("canvas");
      const focusCtx = focusCanvas.getContext("2d");
      const maskCanvas = document.createElement("canvas");
      const maskCtx = maskCanvas.getContext("2d");
      const recordButton = document.getElementById("record");
      const drawerToggle = document.getElementById("dream-drawer-toggle");
      const dreamDrawer = document.getElementById("dream-drawer");
      const dreamWheel = document.getElementById("dream-wheel");
      const dreamLabel = document.getElementById("dream-label");
      const dreamLabelTitle = document.getElementById("dream-label-title");
      const dreamLabelMeta = document.getElementById("dream-label-meta");
      const dreamLabelDesc = document.getElementById("dream-label-desc");
      const recordModal = document.getElementById("record-modal");
      const recordPanel = document.querySelector(".record-panel");
      const gameLayer = document.getElementById("game-layer");
      const gameCanvas = document.getElementById("game");
      const gameCtx = gameCanvas ? gameCanvas.getContext("2d") : null;
      const gameTitle = document.getElementById("game-title");
      const closeGame = document.getElementById("close-game");

      const palettes = [
        [156, 248, 255],
        [125, 165, 255],
        [255, 121, 189],
        [255, 226, 122],
        [111, 255, 178],
        [255, 142, 88],
        [180, 130, 255],
      ];

      const dreamPalettes = [
        [255, 121, 189],
        [255, 226, 122],
        [111, 255, 178],
        [125, 165, 255],
        [180, 130, 255],
        [255, 142, 88],
        [156, 248, 255],
        [255, 104, 104],
        [255, 174, 94],
        [185, 255, 122],
        [90, 232, 214],
        [118, 212, 255],
        [208, 126, 255],
        [255, 154, 214],
      ];

      const opticalTints = [
        [212, 228, 255],
        [255, 236, 178],
        [196, 226, 194],
        [198, 176, 230],
        [244, 190, 164],
        [168, 198, 255],
        [238, 238, 230],
      ];

      const LIGHT_CORE_SCALE = 0.82;
      const LIGHT_HALO_SCALE = 0.76;
      const LIGHT_BOKEH_SCALE = 0.9;
      const DREAM_CORE_SCALE = 1;
      const DREAM_HALO_SCALE = 0.98;
      const DREAM_VISUAL_SCALE = 1.3;
      const DREAM_BRIGHTNESS_SCALE = 1.3;
      const LIGHTFIELD_SCHEMA_VERSION = "r4-lightfield-v1";
      const STAR_TYPES = ["soft", "ring", "cross"];
      const DIRECTORY_DRAG_THRESHOLD_PX = 8;
      const TRANSIENT_ANCHOR_BOUNDS = {
        xMin: 0.14,
        xMax: 0.86,
        yMin: 0.32,
        yMax: 0.84,
      };
      const PROFILER_ENABLED = false;
      const PROFILER_REPORT_FRAMES = 120;
      const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false;
      const hasCoarsePointer = () => window.matchMedia?.("(pointer: coarse)")?.matches || false;

      const profiler = {
        frameStart: 0,
        lastReport: 0,
        frames: 0,
        update: 0,
        scene: 0,
        composite: 0,
        lens: 0,
        game: 0,
        total: 0,
      };

      const state = {
        dpr: 1,
        width: 0,
        height: 0,
        blurScale: 0.58,
        performanceProfile: {
          name: "standard",
          maxDpr: 1.55,
          blurScale: 0.58,
          softBlur: true,
          frameIntervalMs: 0,
          liquidGlassMode: "native",
        },
        lastPaintAt: 0,
        blurWidth: 0,
        blurHeight: 0,
        bokeh: [],
        motes: [],
        glints: [],
        shards: [],
        dreams: [],
        orderedDreams: [],
        streams: [],
        blooms: [],
        selected: null,
        directoryOpen: false,
        directoryCloseTimer: null,
        directoryScrollFrame: 0,
        directoryDrag: {
          active: false,
          pointerId: null,
          startY: 0,
          startScrollTop: 0,
          startEntryIndex: null,
          moved: false,
          suppressClick: false,
        },
        directoryToggleHandledAt: 0,
        pointer: { x: 0, y: 0, down: false },
        lens: { active: false, visible: false, x: 0, y: 0 },
        holdTimer: null,
        labelTimer: null,
        recordHold: {
          active: false,
          completed: false,
          originX: 0,
          originY: 0,
          startedAt: 0,
          lastSparkAt: 0,
          progress: 0,
          target: null,
        },
        lastTransientAnchor: null,
        gameDream: null,
      };

      function makeRandom(seed) {
        let value = seed >>> 0;
        return function random() {
          value += 0x6d2b79f5;
          let t = value;
          t = Math.imul(t ^ (t >>> 15), t | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }

      function makeSessionSeed() {
        const buffer = new Uint32Array(1);
        if (window.crypto && window.crypto.getRandomValues) {
          window.crypto.getRandomValues(buffer);
          if (buffer[0]) return buffer[0];
        }
        return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
      }

      const random = makeRandom(makeSessionSeed());
      const supportsBackdropFilterUrl = detectBackdropFilterUrlSupport();
      let liquidGlassFallbackCanvas = null;
      let liquidGlassFallbackCtx = null;
      const liquidGlassState = {
        filterCache: new Map(),
        lastNativeKey: "",
        lastFallbackKey: "",
        refreshFrame: 0,
      };

      function hashStringToSeed(value) {
        const text = String(value || "dream-lightfield");
        let hash = 2166136261;
        for (let i = 0; i < text.length; i += 1) {
          hash ^= text.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }
        return (hash >>> 0) || 0x9e3779b9;
      }

      function randomForDream(item, salt) {
        const key = [
          item?.id,
          item?.created_at,
          salt || "shape",
        ].filter(Boolean).join(":");
        return makeRandom(hashStringToSeed(key));
      }

      function shuffledCopy(items) {
        const copy = items.slice();
        for (let i = copy.length - 1; i > 0; i -= 1) {
          const j = Math.floor(random() * (i + 1));
          const item = copy[i];
          copy[i] = copy[j];
          copy[j] = item;
        }
        return copy;
      }

      const dreamPaletteOrder = shuffledCopy(dreamPalettes);
      const starTypeOrder = shuffledCopy(STAR_TYPES);
      const dreamAnchorOffset = Math.floor(random() * 1200);

      const terrainLanes = [
        { id: "far-crest", base: 0.38, slope: -0.14, ampA: 0.035, freqA: 5.4, ampB: 0.015, freqB: 13.8, phase: 2.1, depth: 0.18, spread: 0.115, weight: 0.16, glow: 0.024 },
        { id: "upper-mist", base: 0.5, slope: -0.18, ampA: 0.046, freqA: 6.3, ampB: 0.018, freqB: 16.2, phase: 0.9, depth: 0.34, spread: 0.105, weight: 0.2, glow: 0.032 },
        { id: "main-ridge", base: 0.63, slope: -0.22, ampA: 0.068, freqA: 7.8, ampB: 0.025, freqB: 18.2, phase: 0.35, depth: 0.66, spread: 0.072, weight: 0.34, glow: 0.055 },
        { id: "foreground-swell", base: 0.82, slope: -0.2, ampA: 0.058, freqA: 8.6, ampB: 0.02, freqB: 19.4, phase: 1.55, depth: 0.92, spread: 0.09, weight: 0.22, glow: 0.05 },
        { id: "near-foam", base: 0.94, slope: -0.16, ampA: 0.044, freqA: 7.2, ampB: 0.017, freqB: 16.8, phase: 2.8, depth: 1.12, spread: 0.075, weight: 0.08, glow: 0.038 },
      ];

      function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
      }

      function finiteNumber(value) {
        const number = Number(value);
        return Number.isFinite(number) ? number : null;
      }

      function roundLightfieldNumber(value) {
        const number = finiteNumber(value);
        return number === null ? null : Math.round(number * 1000000) / 1000000;
      }

      function normalizeLightfieldColor(value) {
        if (!Array.isArray(value) || value.length < 3) return null;
        const color = value.slice(0, 3).map((channel) => finiteNumber(channel));
        if (color.some((channel) => channel === null)) return null;
        return color.map((channel) => clamp(Math.round(channel), 0, 255));
      }

      function detectBackdropFilterUrlSupport() {
        const element = document.createElement("div");
        element.style.backdropFilter = "url(#nanke-liquid-glass-test)";
        element.style.webkitBackdropFilter = "url(#nanke-liquid-glass-test)";
        return (
          element.style.backdropFilter.includes("url(") ||
          element.style.webkitBackdropFilter.includes("url(")
        );
      }

      function prefersLiquidGlassFallback() {
        const ua = navigator.userAgent || "";
        const isiOS = /iPad|iPhone|iPod/u.test(ua);
        return isiOS || hasCoarsePointer() || Math.min(window.innerWidth || 0, window.innerHeight || 0) < 700;
      }

      function getLightfieldPerformanceProfile() {
        const coarsePointer = hasCoarsePointer();
        const narrowViewport = Math.min(window.innerWidth || 0, window.innerHeight || 0) < 700;
        const lowCpu = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
        const lowMemory = navigator.deviceMemory && navigator.deviceMemory <= 4;
        const reducedMotion = prefersReducedMotion();
        if (reducedMotion) {
          return {
            name: "reduced-motion",
            maxDpr: 1,
            blurScale: 0.3,
            softBlur: false,
            frameIntervalMs: 50,
            liquidGlassMode: "simple",
          };
        }
        if (coarsePointer || narrowViewport || lowCpu || lowMemory) {
          return {
            name: "light",
            maxDpr: coarsePointer || narrowViewport ? 1.22 : 1.36,
            blurScale: coarsePointer || narrowViewport ? 0.38 : 0.46,
            softBlur: false,
            frameIntervalMs: 33,
            liquidGlassMode: "native",
          };
        }
        return {
          name: "standard",
          maxDpr: 1.55,
          blurScale: 0.58,
          softBlur: true,
          frameIntervalMs: 0,
          liquidGlassMode: "native",
        };
      }

      function getLiquidGlassProfile(width, height) {
        const performanceProfile = state.performanceProfile || getLightfieldPerformanceProfile();
        const coarsePointer = hasCoarsePointer();
        const narrowViewport = Math.min(window.innerWidth || width, window.innerHeight || height) < 700;
        const lowCpu = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
        const lowMemory = navigator.deviceMemory && navigator.deviceMemory <= 4;
        const reducedMotion = prefersReducedMotion();
        const light = coarsePointer || narrowViewport || lowCpu || lowMemory || reducedMotion;
        if (performanceProfile.liquidGlassMode === "simple") {
          return {
            name: "simple",
            strengthRatio: 0,
            strengthMin: 0,
            strengthMax: 0,
            chromaticAberration: 0,
            firstBlur: reducedMotion ? 0.3 : 0.85,
            secondBlur: reducedMotion ? 0.55 : 2.6,
            brightness: 1.04,
            saturate: 1.22,
            fallbackDpr: 1,
            fallbackPreferred: true,
            fallbackCenterBend: 0,
            fallbackRimBend: 0,
            fallbackChromaPx: 0,
            simple: true,
          };
        }
        if (light) {
          return {
            name: "light",
            strengthRatio: 0.115,
            strengthMin: 34,
            strengthMax: 112,
            chromaticAberration: reducedMotion ? 0 : 14,
            firstBlur: 0.18,
            secondBlur: 1.2,
            brightness: 1.025,
            saturate: 1.18,
            fallbackDpr: 1.55,
            fallbackPreferred: prefersLiquidGlassFallback(),
            fallbackCenterBend: 0.11,
            fallbackRimBend: 0.044,
            fallbackChromaPx: 1.7,
          };
        }
        return {
          name: "standard",
          strengthRatio: 0.12,
          strengthMin: 38,
          strengthMax: 124,
          chromaticAberration: 16,
          firstBlur: 0.2,
          secondBlur: 1.18,
          brightness: 1.025,
          saturate: 1.2,
          fallbackDpr: 1.8,
          fallbackPreferred: true,
          fallbackCenterBend: 0.13,
          fallbackRimBend: 0.05,
          fallbackChromaPx: 2.2,
        };
      }

      function encodeSvg(svg) {
        return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
      }

      function buildLiquidGlassMap({ width, height, radius, depth }) {
        const safeRadius = Math.max(1, radius);
        const safeDepth = Math.max(2, depth);
        const insetWidth = Math.max(1, width - safeDepth * 2);
        const insetHeight = Math.max(1, height - safeDepth * 2);
        const xEdge = clamp(Math.ceil((safeRadius / Math.max(1, width)) * 15), 1, 18);
        const yEdge = clamp(Math.ceil((safeRadius / Math.max(1, height)) * 15), 1, 18);
        return encodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>.mix{mix-blend-mode:screen}</style>
  <defs>
    <linearGradient id="liquid-x" x1="${xEdge}%" x2="${100 - xEdge}%" y1="0" y2="0">
      <stop offset="0%" stop-color="#ff0000"/>
      <stop offset="100%" stop-color="#000000"/>
    </linearGradient>
    <linearGradient id="liquid-y" x1="0" x2="0" y1="${yEdge}%" y2="${100 - yEdge}%">
      <stop offset="0%" stop-color="#00ff00"/>
      <stop offset="100%" stop-color="#000000"/>
    </linearGradient>
    <linearGradient id="center-x" x1="7%" x2="93%" y1="0" y2="0">
      <stop offset="0%" stop-color="#5c8080"/>
      <stop offset="42%" stop-color="#7b8080"/>
      <stop offset="58%" stop-color="#858080"/>
      <stop offset="100%" stop-color="#a48080"/>
    </linearGradient>
    <linearGradient id="center-y" x1="0" x2="0" y1="8%" y2="92%">
      <stop offset="0%" stop-color="#805c80"/>
      <stop offset="44%" stop-color="#807a80"/>
      <stop offset="60%" stop-color="#808680"/>
      <stop offset="100%" stop-color="#80a480"/>
    </linearGradient>
    <radialGradient id="center-lens" cx="50%" cy="45%" r="72%">
      <stop offset="0%" stop-color="#949494"/>
      <stop offset="48%" stop-color="#818181"/>
      <stop offset="100%" stop-color="#6c6c6c"/>
    </radialGradient>
    <clipPath id="inner">
      <rect x="${safeDepth}" y="${safeDepth}" width="${insetWidth}" height="${insetHeight}" rx="${safeRadius}" ry="${safeRadius}"/>
    </clipPath>
  </defs>
  <rect width="${width}" height="${height}" fill="#808080"/>
  <g filter="blur(2px)">
    <rect width="${width}" height="${height}" fill="#000080"/>
    <rect width="${width}" height="${height}" fill="url(#liquid-y)" class="mix"/>
    <rect width="${width}" height="${height}" fill="url(#liquid-x)" class="mix"/>
    <rect x="${safeDepth}" y="${safeDepth}" width="${insetWidth}" height="${insetHeight}" rx="${safeRadius}" ry="${safeRadius}" fill="#808080" filter="blur(${safeDepth}px)"/>
    <g clip-path="url(#inner)">
      <rect x="${safeDepth}" y="${safeDepth}" width="${insetWidth}" height="${insetHeight}" fill="url(#center-lens)" opacity="0.4"/>
      <rect x="${safeDepth}" y="${safeDepth}" width="${insetWidth}" height="${insetHeight}" fill="url(#center-x)" opacity="0.52"/>
      <rect x="${safeDepth}" y="${safeDepth}" width="${insetWidth}" height="${insetHeight}" fill="url(#center-y)" opacity="0.52"/>
    </g>
  </g>
</svg>`);
      }

      function buildLiquidGlassFilter({ width, height, radius, depth, strength, chromaticAberration }) {
        const cacheKey = [width, height, radius, depth, strength, chromaticAberration].join("x");
        const cached = liquidGlassState.filterCache.get(cacheKey);
        if (cached) return cached;
        if (liquidGlassState.filterCache.size > 10) {
          liquidGlassState.filterCache.clear();
        }
        const map = buildLiquidGlassMap({ width, height, radius, depth });
        const redScale = strength + chromaticAberration * 2;
        const greenScale = strength + chromaticAberration;
        const blueScale = strength;
        const filterUrl = encodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="nanke-liquid-glass" color-interpolation-filters="sRGB">
      <feImage href="${map}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none" result="map"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="${redScale}" xChannelSelector="R" yChannelSelector="G"/>
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="${greenScale}" xChannelSelector="R" yChannelSelector="G"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="${blueScale}" xChannelSelector="R" yChannelSelector="G"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
      <feBlend in="r" in2="g" mode="screen" result="rg"/>
      <feBlend in="rg" in2="b" mode="screen"/>
    </filter>
  </defs>
</svg>`) + "#nanke-liquid-glass";
        liquidGlassState.filterCache.set(cacheKey, filterUrl);
        return filterUrl;
      }

      function applyLiquidGlassSurface(element) {
        if (!element) return;
        if (recordModal?.classList.contains("hidden")) return;
        const rect = element.getBoundingClientRect();
        const width = Math.max(1, Math.round(rect.width));
        const height = Math.max(1, Math.round(rect.height));
        if (width < 8 || height < 8) return;
        const style = window.getComputedStyle(element);
        const radius = clamp(parseFloat(style.borderTopLeftRadius) || 8, 1, Math.min(width, height) / 2);
        const profile = getLiquidGlassProfile(width, height);
        if (profile.simple) {
          const filterValue = `blur(${profile.secondBlur}px) brightness(${profile.brightness}) saturate(${profile.saturate})`;
          element.style.backdropFilter = filterValue;
          element.style.webkitBackdropFilter = filterValue;
          liquidGlassState.lastNativeKey = ["simple", width, height, profile.secondBlur].join(":");
          element.classList.add("liquid-glass-ready");
          element.classList.remove("liquid-glass-fallback");
          return;
        }
        const strength = clamp(
          Math.round(Math.min(width, height) * profile.strengthRatio),
          profile.strengthMin,
          profile.strengthMax,
        );
        const useFallback = profile.fallbackPreferred || !supportsBackdropFilterUrl;
        if (useFallback) {
          renderLiquidGlassFallback(element, rect, width, height, profile);
          element.classList.add("liquid-glass-fallback");
          element.classList.remove("liquid-glass-ready");
          element.style.backdropFilter = `blur(${profile.firstBlur}px) brightness(${profile.brightness}) saturate(${profile.saturate})`;
          element.style.webkitBackdropFilter = element.style.backdropFilter;
          return;
        }
        const filterUrl = buildLiquidGlassFilter({
          width,
          height,
          radius,
          depth: clamp(Math.round(radius * 0.7), 5, 18),
          strength,
          chromaticAberration: profile.chromaticAberration,
        });
        const filterValue = `blur(${profile.firstBlur}px) url("${filterUrl}") blur(${profile.secondBlur}px) brightness(${profile.brightness}) saturate(${profile.saturate})`;
        const nativeKey = [profile.name, width, height, radius, strength, profile.chromaticAberration, filterValue.length].join(":");
        if (liquidGlassState.lastNativeKey === nativeKey && element.classList.contains("liquid-glass-ready")) {
          return;
        }
        element.style.backdropFilter = filterValue;
        element.style.webkitBackdropFilter = filterValue;
        liquidGlassState.lastNativeKey = nativeKey;
        element.classList.add("liquid-glass-ready");
        element.classList.remove("liquid-glass-fallback");
      }

      function ensureLiquidGlassFallbackCanvas(element) {
        if (liquidGlassFallbackCanvas) return liquidGlassFallbackCanvas;
        liquidGlassFallbackCanvas = document.createElement("canvas");
        liquidGlassFallbackCanvas.className = "liquid-glass-backdrop-canvas";
        liquidGlassFallbackCtx = liquidGlassFallbackCanvas.getContext("2d");
        element.prepend(liquidGlassFallbackCanvas);
        return liquidGlassFallbackCanvas;
      }

      function sampleLiquidGlassChannel(data, width, height, x, y, channel) {
        const sx = clamp(Math.round(x), 0, width - 1);
        const sy = clamp(Math.round(y), 0, height - 1);
        return data[(sy * width + sx) * 4 + channel];
      }

      function warpLiquidGlassFallbackPixels(ctx, width, height, profile, dpr) {
        if (!profile.fallbackCenterBend && !profile.fallbackRimBend) return;
        const input = ctx.getImageData(0, 0, width, height);
        const source = input.data;
        const output = ctx.createImageData(width, height);
        const target = output.data;
        const cx = width * 0.5;
        const cy = height * 0.43;
        const radius = Math.max(width, height) * 0.64;
        const centerBend = profile.fallbackCenterBend || 0;
        const rimBend = profile.fallbackRimBend || 0;
        const chroma = (profile.fallbackChromaPx || 0) * dpr;
        for (let y = 0; y < height; y += 1) {
          const dy = y - cy;
          for (let x = 0; x < width; x += 1) {
            const dx = x - cx;
            const nx = dx / radius;
            const ny = dy / radius;
            const r2 = nx * nx + ny * ny;
            const r = Math.sqrt(r2);
            const centerWeight = Math.pow(Math.max(0, 1 - r2), 2.4);
            const rimDelta = r - 0.78;
            const rimWeight = Math.exp(-rimDelta * rimDelta * 34);
            const bend = centerWeight * centerBend - rimWeight * rimBend;
            const sourceX = x - dx * bend + Math.sin((ny * 3.2 + nx * 1.1) * Math.PI) * centerWeight * 1.4 * dpr;
            const sourceY = y - dy * bend + Math.cos((nx * 2.7 - ny * 0.9) * Math.PI) * centerWeight * 1.1 * dpr;
            const chromaWeight = centerWeight * 0.62 + rimWeight * 0.95;
            const unitX = r > 0.001 ? nx / r : 0;
            const unitY = r > 0.001 ? ny / r : 0;
            const chromaX = unitX * chroma * chromaWeight;
            const chromaY = unitY * chroma * chromaWeight;
            const index = (y * width + x) * 4;
            target[index] = sampleLiquidGlassChannel(source, width, height, sourceX + chromaX, sourceY + chromaY, 0);
            target[index + 1] = sampleLiquidGlassChannel(source, width, height, sourceX, sourceY, 1);
            target[index + 2] = sampleLiquidGlassChannel(source, width, height, sourceX - chromaX, sourceY - chromaY, 2);
            target[index + 3] = source[index + 3];
          }
        }
        ctx.putImageData(output, 0, 0);
      }

      function renderLiquidGlassFallback(element, rect, width, height, profile) {
        const canvas = ensureLiquidGlassFallbackCanvas(element);
        if (!liquidGlassFallbackCtx || !fieldCanvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, profile.fallbackDpr);
        const fallbackKey = [
          profile.name,
          width,
          height,
          Math.round(rect.left),
          Math.round(rect.top),
          profile.fallbackCenterBend,
          profile.fallbackRimBend,
          profile.fallbackChromaPx,
        ].join(":");
        if (liquidGlassState.lastFallbackKey === fallbackKey) return;
        liquidGlassState.lastFallbackKey = fallbackKey;
        const fieldRect = fieldCanvas.getBoundingClientRect();
        const sourceX = Math.max(0, Math.round((rect.left - fieldRect.left) * dpr));
        const sourceY = Math.max(0, Math.round((rect.top - fieldRect.top) * dpr));
        const sourceWidth = Math.min(fieldCanvas.width - sourceX, Math.round(width * dpr));
        const sourceHeight = Math.min(fieldCanvas.height - sourceY, Math.round(height * dpr));
        const outputWidth = Math.max(1, Math.round(width * dpr));
        const outputHeight = Math.max(1, Math.round(height * dpr));
        canvas.width = outputWidth;
        canvas.height = outputHeight;
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        liquidGlassFallbackCtx.clearRect(0, 0, outputWidth, outputHeight);
        if (sourceWidth > 0 && sourceHeight > 0) {
          liquidGlassFallbackCtx.drawImage(
            fieldCanvas,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            0,
            0,
            outputWidth,
            outputHeight,
          );
          warpLiquidGlassFallbackPixels(liquidGlassFallbackCtx, outputWidth, outputHeight, profile, dpr);
        }
        canvas.style.filter = `blur(${profile.secondBlur}px) brightness(${profile.brightness}) saturate(${profile.saturate})`;
      }

      function initializeLiquidGlass() {
        if (!recordPanel) return;
        refreshLiquidGlass();
        if (window.ResizeObserver) {
          const observer = new ResizeObserver(() => refreshLiquidGlass());
          observer.observe(recordPanel);
        } else {
          window.addEventListener("resize", () => refreshLiquidGlass());
        }
        if (recordModal && window.MutationObserver) {
          const modalObserver = new MutationObserver(() => {
            refreshLiquidGlass();
          });
          modalObserver.observe(recordModal, { attributes: true, attributeFilter: ["class"] });
        }
      }

      function refreshLiquidGlass() {
        if (liquidGlassState.refreshFrame) return;
        liquidGlassState.refreshFrame = window.requestAnimationFrame(() => {
          liquidGlassState.refreshFrame = 0;
          applyLiquidGlassSurface(recordPanel);
        });
      }

      function suspendLiquidGlass() {
        if (liquidGlassState.refreshFrame) {
          window.cancelAnimationFrame(liquidGlassState.refreshFrame);
          liquidGlassState.refreshFrame = 0;
        }
        liquidGlassState.lastNativeKey = "";
        liquidGlassState.lastFallbackKey = "";
        if (recordPanel) {
          recordPanel.style.backdropFilter = "";
          recordPanel.style.webkitBackdropFilter = "";
          recordPanel.classList.remove("liquid-glass-ready", "liquid-glass-fallback");
        }
        if (liquidGlassFallbackCanvas) {
          liquidGlassFallbackCanvas.width = 1;
          liquidGlassFallbackCanvas.height = 1;
          liquidGlassFallbackCanvas.style.filter = "";
        }
      }

      function lerp(a, b, t) {
        return a + (b - a) * t;
      }

      function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
      }

      function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      function laneY(lane, x, phase) {
        return (
          lane.base +
          lane.slope * (x - 0.5) +
          Math.sin(x * lane.freqA + phase + lane.phase) * lane.ampA +
          Math.sin(x * lane.freqB + phase * 0.62 + lane.phase * 1.7) * lane.ampB
        );
      }

      function laneById(id) {
        return terrainLanes.find((lane) => lane.id === id) || terrainLanes[2];
      }

      function chooseTerrainLane() {
        let pick = random();
        for (const lane of terrainLanes) {
          pick -= lane.weight;
          if (pick <= 0) return lane;
        }
        return terrainLanes[terrainLanes.length - 1];
      }

      function terrainFocus(lane, offset) {
        const depthFocus = 1 - Math.abs(lane.depth - 0.66) * 1.08;
        const ridgeFocus = 1 - Math.abs(offset) / Math.max(0.01, lane.spread * 1.82);
        return clamp(depthFocus * 0.68 + ridgeFocus * 0.42, 0, 1);
      }

      function macroDefocus(point) {
        const z = point.z === undefined ? 0.66 : point.z;
        const y = point.y === undefined ? 0.64 : point.y;
        const focus = point.focus === undefined ? clamp(1 - Math.abs(z - 0.66) * 1.02, 0, 1) : point.focus;
        const depthSlip = Math.abs(z - 0.66) * 0.58;
        const nearSlip = Math.max(0, z - 0.86) * 0.38;
        const farSlip = Math.max(0, 0.38 - z) * 0.42;
        const verticalSlip = Math.max(0, Math.abs(y - 0.64) - 0.18) * 0.82;
        return clamp((1 - focus) * 0.36 + depthSlip + nearSlip + farSlip + verticalSlip, 0, 1);
      }

      function nearLightBoost(point) {
        const z = point.z === undefined ? 0.66 : point.z;
        const y = point.y === undefined ? 0.64 : point.y;
        const near = clamp((z - 0.72) / 0.42, 0, 1);
        const low = clamp((y - 0.64) / 0.34, 0, 1);
        return clamp(near * 0.58 + low * 0.42, 0, 1);
      }

      function cacheLightMath(point) {
        point.blur = point.blur === undefined ? macroDefocus(point) : point.blur;
        point.light = depthBrightness(point);
        point.nearBoost = nearLightBoost(point);
      }

      function cacheLightList(points) {
        for (const point of points) cacheLightMath(point);
      }

      function depthBrightness(point) {
        const z = point.z === undefined ? 0.66 : point.z;
        const y = point.y === undefined ? 0.64 : point.y;
        const near = clamp((z - 0.18) / 0.98, 0, 1);
        const vertical = clamp((y - 0.2) / 0.82, 0, 1);
        const boost = nearLightBoost(point);
        return clamp(0.45 + near * 0.32 + vertical * 0.22 + boost * 0.34, 0.36, 1.34);
      }

      function sampleTerrainPoint(options) {
        const opts = options || {};
        const lane = opts.lane || chooseTerrainLane();
        const x = opts.x !== undefined ? opts.x : random();
        const tightness = opts.tight ? 3.5 : opts.wide ? 1.7 : 2.55;
        const side = random() < 0.52 ? 1 : -1;
        const spread = lane.spread * (opts.wide ? 2.25 : opts.tight ? 0.62 : 1);
        const offset = side * Math.pow(random(), tightness) * spread + (random() - 0.5) * lane.spread * 0.24;
        const y = laneY(lane, x, 0.42) + offset;
        const focus = terrainFocus(lane, offset);
        const z = clamp(lane.depth + (random() - 0.5) * (opts.tight ? 0.08 : 0.18), 0.04, 1.22);
        const px = clamp(x + (random() - 0.5) * (opts.tight ? 0.028 : 0.07), -0.1, 1.1);
        const py = clamp(y, -0.14, 1.18);
        return {
          x: px,
          y: py,
          z,
          lane,
          laneId: lane.id,
          focus,
          blur: macroDefocus({ x: px, y: py, z, focus }),
        };
      }

      function dreamAnchor(index, rng, offsetSeed) {
        const anchorRandom = typeof rng === "function" ? rng : random;
        const anchorOffset = offsetSeed === undefined ? dreamAnchorOffset : offsetSeed;
        const laneOrder = ["main-ridge", "foreground-swell", "upper-mist", "main-ridge", "near-foam", "far-crest", "foreground-swell", "upper-mist"];
        const xSlots = [0.54, 0.26, 0.72, 0.41, 0.86, 0.14, 0.63, 0.33, 0.78, 0.18, 0.92, 0.48];
        const shiftedIndex = index + anchorOffset;
        const lane = laneById(laneOrder[shiftedIndex % laneOrder.length]);
        const x = clamp(xSlots[shiftedIndex % xSlots.length] + (anchorRandom() - 0.5) * 0.14, 0.07, 0.96);
        const side = anchorRandom() < 0.5 ? -1 : 1;
        const offset = side * Math.pow(anchorRandom(), 1.35) * lane.spread * 0.92 + (anchorRandom() - 0.5) * lane.spread * 0.52;
        const focus = terrainFocus(lane, offset);
        const z = clamp(lane.depth + 0.08 + (anchorRandom() - 0.5) * 0.16, 0.24, 1.18);
        const y = clamp(laneY(lane, x, 0.42) + offset, 0.12, 0.94);
        return {
          x,
          y,
          z,
          laneId: lane.id,
          focus,
          blur: macroDefocus({ x, y, z, focus }),
          sizeScale: lerp(0.72, 1.68, Math.pow(anchorRandom(), 0.82)) * lerp(1.12, 0.88, focus),
        };
      }

      function stableDreamAnchor(item) {
        const anchorRandom = randomForDream(item, "anchor");
        const stableIndex = Math.floor(anchorRandom() * 1200);
        const stableOffset = Math.floor(anchorRandom() * 1200);
        return dreamAnchor(stableIndex, anchorRandom, stableOffset);
      }

      function anchorDistance(a, b) {
        if (!a || !b) return Infinity;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        return Math.sqrt(dx * dx + dy * dy);
      }

      function transientAnchorReadability(anchor) {
        if (!anchor) return -Infinity;
        const distance = anchorDistance(anchor, state.lastTransientAnchor);
        const nearDepthPenalty = Math.max(0, anchor.z - 1.02) * 3.4;
        const farDepthPenalty = Math.max(0, 0.34 - anchor.z) * 3.6;
        const horizontalPenalty = Math.max(0, TRANSIENT_ANCHOR_BOUNDS.xMin - anchor.x) * 4.4
          + Math.max(0, anchor.x - TRANSIENT_ANCHOR_BOUNDS.xMax) * 4.4;
        const verticalPenalty = Math.max(0, TRANSIENT_ANCHOR_BOUNDS.yMin - anchor.y) * 3.2
          + Math.max(0, anchor.y - TRANSIENT_ANCHOR_BOUNDS.yMax) * 3.8;
        const repeatPenalty = distance < 0.18 ? (0.18 - distance) * 3.2 : 0;
        const focusBonus = anchor.focus * 1.25;
        const edgeBonus = anchor.z >= 0.38 && anchor.z <= 1.02 ? 0.28 : 0;
        return focusBonus + edgeBonus - anchor.blur * 1.45 - nearDepthPenalty - farDepthPenalty - horizontalPenalty - verticalPenalty - repeatPenalty;
      }

      function isReadableTransientAnchor(anchor) {
        if (!anchor) return false;
        if (anchor.x < TRANSIENT_ANCHOR_BOUNDS.xMin || anchor.x > TRANSIENT_ANCHOR_BOUNDS.xMax) return false;
        if (anchor.z < 0.34 || anchor.z > 1.02) return false;
        if (anchor.y < TRANSIENT_ANCHOR_BOUNDS.yMin || anchor.y > TRANSIENT_ANCHOR_BOUNDS.yMax) return false;
        if (anchor.blur > 0.58) return false;
        if (anchor.focus < 0.26) return false;
        return anchorDistance(anchor, state.lastTransientAnchor) > 0.18;
      }

      function constrainTransientAnchor(anchor) {
        if (!anchor) return anchor;
        const x = clamp(anchor.x, TRANSIENT_ANCHOR_BOUNDS.xMin, TRANSIENT_ANCHOR_BOUNDS.xMax);
        const y = clamp(anchor.y, TRANSIENT_ANCHOR_BOUNDS.yMin, TRANSIENT_ANCHOR_BOUNDS.yMax);
        return {
          ...anchor,
          x,
          y,
          blur: macroDefocus({ x, y, z: anchor.z, focus: anchor.focus }),
        };
      }

      function createTransientDreamAnchor() {
        let best = null;
        let bestScore = -Infinity;
        for (let attempt = 0; attempt < 24; attempt += 1) {
          const candidate = dreamAnchor(
            Math.floor(random() * 4096),
            random,
            Math.floor(random() * 4096),
          );
          const score = transientAnchorReadability(candidate);
          if (isReadableTransientAnchor(candidate)) {
            state.lastTransientAnchor = candidate;
            return candidate;
          }
          if (score > bestScore) {
            best = candidate;
            bestScore = score;
          }
        }
        state.lastTransientAnchor = constrainTransientAnchor(best || dreamAnchor(
          Math.floor(random() * 4096),
          random,
          Math.floor(random() * 4096),
        ));
        return state.lastTransientAnchor;
      }

      function parseInputJson(value) {
        if (!value) return null;
        if (typeof value === "object") return value;
        if (typeof value !== "string") return null;
        try {
          const parsed = JSON.parse(value);
          return parsed && typeof parsed === "object" ? parsed : null;
        } catch {
          return null;
        }
      }

      function normalizeLightfieldMetadata(value) {
        if (!value || typeof value !== "object") return null;
        const x = finiteNumber(value.x);
        const y = finiteNumber(value.y);
        const z = finiteNumber(value.z);
        const size = finiteNumber(value.size);
        const phase = finiteNumber(value.phase);
        const speed = finiteNumber(value.speed);
        const drift = finiteNumber(value.drift);
        const focus = finiteNumber(value.focus);
        const blur = finiteNumber(value.blur);
        const starType = STAR_TYPES.includes(value.starType) ? value.starType : "";
        const color = normalizeLightfieldColor(value.color);
        if (
          x === null ||
          y === null ||
          z === null ||
          size === null ||
          phase === null ||
          speed === null ||
          drift === null ||
          focus === null ||
          blur === null ||
          !starType
        ) {
          return null;
        }
        const laneId = typeof value.laneId === "string" && value.laneId ? value.laneId : "main-ridge";
        return {
          schemaVersion: LIGHTFIELD_SCHEMA_VERSION,
          x: clamp(x, -0.15, 1.15),
          y: clamp(y, -0.18, 1.2),
          z: clamp(z, 0.02, 1.25),
          size: clamp(size, 1.2, 10),
          starType,
          phase: clamp(phase, 0, Math.PI * 2),
          speed: clamp(speed, 0.02, 0.8),
          drift: clamp(drift, 0, 4),
          laneId,
          focus: clamp(focus, 0, 1),
          blur: clamp(blur, 0, 1.4),
          ...(color ? { color } : {}),
        };
      }

      function lightfieldMetadataFromItem(item) {
        const inputJson = parseInputJson(item?.input_json);
        return normalizeLightfieldMetadata(inputJson?.lightfield || item?.lightfield);
      }

      function serializeDream(point) {
        if (!point) return null;
        const metadata = normalizeLightfieldMetadata({
          x: roundLightfieldNumber(point.x),
          y: roundLightfieldNumber(point.y),
          z: roundLightfieldNumber(point.z),
          size: roundLightfieldNumber(point.size),
          starType: point.starType,
          phase: roundLightfieldNumber(point.phase),
          speed: roundLightfieldNumber(point.speed),
          drift: roundLightfieldNumber(point.drift),
          laneId: point.laneId,
          focus: roundLightfieldNumber(point.focus),
          blur: roundLightfieldNumber(point.blur),
          color: point.visualColor || point.color,
        });
        return metadata ? { ...metadata, schemaVersion: LIGHTFIELD_SCHEMA_VERSION } : null;
      }

      function riverY(x, phase) {
        return laneY(laneById("main-ridge"), x, phase);
      }

      function lowerRidgeY(x, phase) {
        return laneY(laneById("foreground-swell"), x, phase);
      }

      function macroSurfaceY(x, phase) {
        return (
          0.82 -
          x * 0.22 +
          Math.sin(x * 7.4 + phase) * 0.042 +
          Math.sin(x * 17.8 + phase * 0.7) * 0.018
        );
      }

      function sampleMacroSurfacePoint(options) {
        const opts = options || {};
        const x = opts.x !== undefined ? opts.x : random();
        const spread = opts.tight ? 0.036 : opts.wide ? 0.14 : 0.072;
        const side = random() < 0.52 ? -1 : 1;
        const offset = (random() - 0.5) * spread + side * Math.pow(random(), opts.tight ? 2.8 : 1.65) * spread * 0.72;
        const y = clamp(macroSurfaceY(x, 0.48) + offset, 0.22, 1.12);
        const z = clamp(0.48 + y * 0.62 + (random() - 0.5) * (opts.tight ? 0.08 : 0.16), 0.18, 1.22);
        const focus = clamp(1 - Math.abs(offset) / Math.max(0.01, spread * 1.45), 0, 1);
        return {
          x: clamp(x + (random() - 0.5) * (opts.tight ? 0.018 : 0.05), -0.08, 1.08),
          y,
          z,
          laneId: "macro-surface",
          focus,
          blur: macroDefocus({ x, y, z, focus }),
        };
      }

      function createLightfield() {
        const bokeh = [];
        const motes = [];
        const glints = [];
        const shards = [];
        const dreams = [];

        for (let i = 0; i < 64; i += 1) {
          const p = sampleTerrainPoint({ wide: true });
          const grey = lerp(108, 208, random());
          const color = [grey, grey + 8, Math.min(255, grey + 18)];
          const defocus = macroDefocus(p);
          bokeh.push({
            id: `bokeh-${i}`,
            x: p.x,
            y: clamp(p.y + (random() - 0.5) * 0.34, -0.12, 1.16),
            z: p.z,
            radius: lerp(12, 84, Math.pow(random(), 1.16)) * lerp(0.84, 1.28, defocus),
            alpha: lerp(0.01, 0.066, random()) * lerp(0.68, 1.12, defocus),
            color,
            phase: random() * Math.PI * 2,
            speed: lerp(0.025, 0.16, random()),
            drift: lerp(3, 15, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        for (let i = 0; i < 36; i += 1) {
          const lane = i % 2 === 0 ? laneById("near-foam") : laneById("far-crest");
          const p = sampleTerrainPoint({ lane, wide: true });
          const grey = lerp(120, 198, random());
          const color = [grey, grey + 8, Math.min(255, grey + 18)];
          const defocus = macroDefocus(p);
          bokeh.push({
            id: `front-bokeh-${i}`,
            x: p.x,
            y: clamp(p.y + (random() - 0.5) * 0.18, -0.12, 1.18),
            z: p.z,
            radius: lerp(34, 126, Math.pow(random(), 1.02)) * lerp(0.92, 1.16, defocus),
            alpha: lerp(0.018, 0.086, random()) * lerp(0.94, 1.58, nearLightBoost(p)),
            color,
            phase: random() * Math.PI * 2,
            speed: lerp(0.018, 0.072, random()),
            drift: lerp(3, 12, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        for (let i = 0; i < 20; i += 1) {
          const lane = laneById("near-foam");
          const p = sampleTerrainPoint({ lane, wide: true });
          const warm = random() < 0.28;
          const color = warm ? [242, 236, 210] : [210, 226, 255];
          const defocus = macroDefocus(p);
          bokeh.push({
            id: `near-lens-${i}`,
            x: p.x,
            y: clamp(p.y + (random() - 0.5) * 0.1, 0.72, 1.18),
            z: clamp(p.z + 0.08, 0.9, 1.22),
            radius: lerp(26, 96, Math.pow(random(), 1.24)) * lerp(0.9, 1.12, defocus),
            alpha: lerp(0.052, 0.16, random()),
            color,
            phase: random() * Math.PI * 2,
            speed: lerp(0.012, 0.052, random()),
            drift: lerp(2, 8, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        for (let i = 0; i < 34; i += 1) {
          const lane = i % 2 === 0 ? laneById("far-crest") : laneById("upper-mist");
          const p = sampleTerrainPoint({ lane, wide: true });
          const tint = random();
          const color = tint < 0.5 ? [118, 144, 190] : tint < 0.78 ? [170, 142, 198] : [194, 162, 120];
          const defocus = macroDefocus(p);
          bokeh.push({
            id: `distant-lens-${i}`,
            x: p.x,
            y: clamp(p.y + (random() - 0.5) * 0.28, -0.08, 0.62),
            z: clamp(p.z - 0.08, 0.04, 0.46),
            radius: lerp(22, 112, Math.pow(random(), 1.08)),
            alpha: lerp(0.018, 0.072, random()),
            color,
            phase: random() * Math.PI * 2,
            speed: lerp(0.01, 0.045, random()),
            drift: lerp(2, 9, random()),
            blur: defocus,
            focus: p.focus * 0.45,
          });
        }

        for (let i = 0; i < 96; i += 1) {
          const lane = i % 3 === 0 ? laneById("upper-mist") : i % 3 === 1 ? laneById("main-ridge") : laneById("foreground-swell");
          const p = sampleTerrainPoint({ lane, wide: true });
          const tint = opticalTints[i % opticalTints.length];
          const fade = lerp(0.62, 0.92, random());
          const color = [tint[0] * fade, tint[1] * fade, tint[2] * fade];
          const defocus = macroDefocus(p);
          bokeh.push({
            id: `optical-color-${i}`,
            x: p.x,
            y: clamp(p.y + (random() - 0.5) * 0.24, 0.18, 0.96),
            z: clamp(p.z + (random() - 0.5) * 0.2, 0.16, 1.08),
            radius: lerp(12, 62, Math.pow(random(), 1.12)) * lerp(0.9, 1.2, defocus),
            alpha: lerp(0.026, 0.12, random()) * lerp(0.82, 1.34, nearLightBoost(p)),
            color,
            phase: random() * Math.PI * 2,
            speed: lerp(0.012, 0.06, random()),
            drift: lerp(1.4, 7, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        for (let i = 0; i < 2200; i += 1) {
          const p = sampleTerrainPoint();
          const focus = p.focus;
          const defocus = macroDefocus(p);
          const grey = lerp(136, 245, random());
          motes.push({
            id: `mote-${i}`,
            x: p.x,
            y: p.y,
            z: p.z,
            size: lerp(0.28, focus > 0.6 ? 2.34 : 1.08, Math.pow(random(), 2.32)),
            alpha: lerp(0.055, focus > 0.6 ? 0.96 : 0.26, random()) * lerp(0.8, 1.2, focus) * lerp(1, 1.42, nearLightBoost(p)),
            grey,
            phase: random() * Math.PI * 2,
            speed: lerp(0.05, 0.32, random()),
            drift: lerp(0.25, 3.6, random()),
            focus,
            blur: defocus,
          });
        }

        for (let i = 0; i < 640; i += 1) {
          const lane = i % 4 === 0 ? laneById("main-ridge") : i % 4 === 1 ? laneById("foreground-swell") : i % 4 === 2 ? laneById("upper-mist") : laneById("near-foam");
          const p = sampleTerrainPoint({ lane, tight: true });
          const focus = p.focus;
          const defocus = macroDefocus(p);
          const grey = lerp(190, 255, random());
          motes.push({
            id: `surface-spark-${i}`,
            x: p.x,
            y: clamp(p.y + (random() - 0.5) * 0.055, 0.28, 1.08),
            z: clamp(p.z + (random() - 0.5) * 0.12, 0.2, 1.22),
            size: lerp(0.24, 1.45, Math.pow(random(), 2.65)),
            alpha: lerp(0.08, 0.82, random()) * lerp(0.82, 1.45, focus) * lerp(1, 1.55, nearLightBoost(p)),
            grey,
            phase: random() * Math.PI * 2,
            speed: lerp(0.03, 0.18, random()),
            drift: lerp(0.08, 1.1, random()),
            focus,
            blur: defocus,
          });
        }

        for (let i = 0; i < 920; i += 1) {
          const p = sampleMacroSurfacePoint({ tight: random() < 0.58 });
          const focus = p.focus;
          const defocus = macroDefocus(p);
          const grey = lerp(196, 255, random());
          motes.push({
            id: `macro-surface-mote-${i}`,
            x: p.x,
            y: p.y,
            z: p.z,
            size: lerp(0.24, 1.9, Math.pow(random(), 2.3)),
            alpha: lerp(0.07, 0.94, random()) * lerp(0.82, 1.55, focus) * lerp(1, 1.62, nearLightBoost(p)),
            grey,
            phase: random() * Math.PI * 2,
            speed: lerp(0.025, 0.16, random()),
            drift: lerp(0.06, 1.0, random()),
            focus,
            blur: defocus,
          });
        }

        for (let i = 0; i < 520; i += 1) {
          const lane = i % 2 === 0 ? laneById("main-ridge") : laneById("foreground-swell");
          const p = sampleTerrainPoint({ lane, tight: true });
          const cool = lerp(224, 255, random());
          const warm = random() < 0.26;
          const color = warm ? [255, lerp(214, 238, random()), lerp(172, 214, random())] : [cool, Math.min(255, cool + 6), 255];
          const defocus = macroDefocus(p);
          glints.push({
            id: `micro-prism-${i}`,
            x: p.x,
            y: p.y,
            z: p.z,
            size: lerp(0.38, 1.85, Math.pow(random(), 2.4)),
            alpha: lerp(0.22, 0.88, random()) * lerp(0.86, 1.44, p.focus) * lerp(1, 1.58, nearLightBoost(p)),
            color,
            phase: random() * Math.PI * 2,
            speed: lerp(0.03, 0.18, random()),
            drift: lerp(0.08, 1.15, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        for (let i = 0; i < 390; i += 1) {
          const p = sampleMacroSurfacePoint({ tight: true });
          const tint = random();
          const color = tint < 0.72 ? [235, 244, 255] : tint < 0.84 ? [255, 224, 150] : tint < 0.92 ? [170, 210, 255] : [230, 176, 220];
          const defocus = macroDefocus(p);
          glints.push({
            id: `macro-surface-glint-${i}`,
            x: p.x,
            y: p.y,
            z: p.z,
            size: lerp(0.36, 2.25, Math.pow(random(), 2.15)),
            alpha: lerp(0.2, 0.88, random()) * lerp(0.9, 1.55, p.focus) * lerp(1, 1.42, nearLightBoost(p)),
            color,
            phase: random() * Math.PI * 2,
            speed: lerp(0.025, 0.16, random()),
            drift: lerp(0.05, 0.9, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        for (let i = 0; i < 160; i += 1) {
          const p = sampleTerrainPoint({ tight: true });
          const defocus = macroDefocus(p);
          const cool = lerp(190, 245, random());
          const color = [cool, Math.min(255, cool + 8), 255];
          glints.push({
            id: `glint-${i}`,
            x: p.x,
            y: p.y,
            z: p.z,
            size: lerp(0.45, 2.2, Math.pow(random(), 2.0)),
            alpha: lerp(0.15, 0.68, random()) * lerp(0.8, 1.32, p.focus) * lerp(1, 1.36, nearLightBoost(p)),
            color,
            phase: random() * Math.PI * 2,
            speed: lerp(0.07, 0.44, random()),
            drift: lerp(0.3, 4.2, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        for (let i = 0; i < 300; i += 1) {
          const lane = laneById("near-foam");
          const p = sampleTerrainPoint({ lane, tight: random() < 0.64 });
          const cool = lerp(214, 255, random());
          const defocus = macroDefocus(p);
          shards.push({
            id: `near-spray-${i}`,
            x: p.x,
            y: clamp(p.y + (random() - 0.5) * 0.08, 0.72, 1.14),
            z: clamp(p.z + 0.08, 0.86, 1.22),
            length: lerp(0.8, 4.2, Math.pow(random(), 1.8)),
            size: lerp(0.42, 1.5, Math.pow(random(), 2.1)),
            alpha: lerp(0.22, 0.86, random()) * lerp(1.08, 1.58, nearLightBoost(p)),
            angle: lerp(-0.5, 0.16, random()),
            color: [cool, Math.min(255, cool + 6), 255],
            phase: random() * Math.PI * 2,
            speed: lerp(0.03, 0.16, random()),
            drift: lerp(0.08, 1.2, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        for (let i = 0; i < 1180; i += 1) {
          const p = sampleTerrainPoint({ tight: random() < 0.56 });
          const defocus = macroDefocus(p);
          const mostlyWhite = random() < 0.78;
          const cool = lerp(218, 255, random());
          shards.push({
            id: `shard-${i}`,
            x: p.x,
            y: p.y,
            z: p.z,
            length: lerp(0.8, 5.8, Math.pow(random(), 1.86)) * lerp(0.7, 1.3, p.focus),
            size: lerp(0.34, 1.48, Math.pow(random(), 2.05)),
            alpha: lerp(0.16, 0.84, random()) * lerp(0.74, 1.3, p.focus) * lerp(1, 1.38, nearLightBoost(p)),
            angle: lerp(-0.4, 0.22, random()) + (p.z > 0.78 ? 0.17 : -0.05),
            color: mostlyWhite ? [cool, Math.min(255, cool + 4), 255] : [cool - 10, Math.min(255, cool + 2), 255],
            phase: random() * Math.PI * 2,
            speed: lerp(0.05, 0.28, random()),
            drift: lerp(0.16, 2.2, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        for (let i = 0; i < 520; i += 1) {
          const lane = i % 3 === 0 ? laneById("main-ridge") : i % 3 === 1 ? laneById("foreground-swell") : laneById("upper-mist");
          const p = sampleTerrainPoint({ lane, tight: true });
          const defocus = macroDefocus(p);
          const cool = lerp(232, 255, random());
          shards.push({
            id: `ridge-spark-${i}`,
            x: p.x,
            y: p.y,
            z: p.z,
            length: lerp(1.0, 6.8, Math.pow(random(), 1.72)),
            size: lerp(0.4, 1.65, Math.pow(random(), 2.0)),
            alpha: lerp(0.28, 0.92, random()) * lerp(0.8, 1.34, p.focus) * lerp(1, 1.34, nearLightBoost(p)),
            angle: lerp(-0.32, 0.18, random()) + (p.z > 0.78 ? 0.2 : -0.08),
            color: [cool, Math.min(255, cool + 3), 255],
            phase: random() * Math.PI * 2,
            speed: lerp(0.04, 0.22, random()),
            drift: lerp(0.1, 1.6, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        for (let i = 0; i < 4; i += 1) {
          const lane = i % 2 === 0 ? laneById("main-ridge") : laneById("foreground-swell");
          const p = sampleTerrainPoint({ lane, tight: true });
          const defocus = macroDefocus(p);
          const cool = lerp(198, 248, random());
          const color = [cool, Math.min(255, cool + 8), 255];
          glints.push({
            id: `focus-cluster-${i}`,
            x: p.x,
            y: p.y,
            z: p.z,
            size: lerp(1.8, 3.6, random()),
            alpha: lerp(0.22, 0.44, random()),
            color,
            focusBloom: true,
            phase: random() * Math.PI * 2,
            speed: lerp(0.04, 0.16, random()),
            drift: lerp(0.1, 1.2, random()),
            blur: defocus,
            focus: p.focus,
          });
        }

        cacheLightList(bokeh);
        cacheLightList(motes);
        cacheLightList(glints);
        cacheLightList(shards);
        cacheLightList(dreams);

        state.bokeh = bokeh;
        state.motes = motes;
        state.glints = glints;
        state.shards = shards;
        state.dreams = dreams;
        state.orderedDreams = dreams.slice().sort((a, b) => a.z - b.z);
        updateProgress();
      }

      function resize() {
        state.performanceProfile = getLightfieldPerformanceProfile();
        state.dpr = Math.min(window.devicePixelRatio || 1, state.performanceProfile.maxDpr);
        state.blurScale = state.performanceProfile.blurScale;
        state.width = Math.max(1, Math.floor(window.innerWidth * state.dpr));
        state.height = Math.max(1, Math.floor(window.innerHeight * state.dpr));
        state.blurWidth = Math.max(1, Math.floor(state.width * state.blurScale));
        state.blurHeight = Math.max(1, Math.floor(state.height * state.blurScale));
        fieldCanvas.width = state.width;
        fieldCanvas.height = state.height;
        sceneCanvas.width = state.width;
        sceneCanvas.height = state.height;
        blurCanvas.width = state.blurWidth;
        blurCanvas.height = state.blurHeight;
        softBlurCanvas.width = state.blurWidth;
        softBlurCanvas.height = state.blurHeight;
        focusCanvas.width = state.width;
        focusCanvas.height = state.height;
        maskCanvas.width = state.width;
        maskCanvas.height = state.height;
        fieldCtx.imageSmoothingEnabled = true;
        blurCtx.imageSmoothingEnabled = true;
        softBlurCtx.imageSmoothingEnabled = true;
        drawFocusBandMask(maskCtx);
        fieldCanvas.style.width = window.innerWidth + "px";
        fieldCanvas.style.height = window.innerHeight + "px";
      }

      function project(point, time) {
        const w = state.width;
        const h = state.height;
        const depth = point.z || 0.5;
        const drift = (point.drift || 1) * state.dpr;
        const speed = point.speed || 0.12;
        const phase = point.phase || 0;
        const perspective = lerp(0.94, 1.06, clamp(depth, 0, 1.2));
        const globalShift = Math.sin(time * 0.12) * (depth - 0.45) * 17 * state.dpr;
        return {
          x: w * 0.5 + (point.x - 0.5) * w * perspective + Math.sin(time * speed + phase) * drift + globalShift,
          y: point.y * h + (depth - 0.66) * h * 0.026 + Math.cos(time * speed * 0.74 + phase * 1.7) * drift * 0.72,
        };
      }

      function isOutsideViewport(point, margin) {
        return point.x < -margin || point.x > state.width + margin || point.y < -margin || point.y > state.height + margin;
      }

      function profilerStartFrame() {
        if (!PROFILER_ENABLED) return 0;
        const now = performance.now();
        profiler.frameStart = now;
        if (!profiler.lastReport) profiler.lastReport = now;
        return now;
      }

      function profilerStep(mark, key) {
        if (!PROFILER_ENABLED) return 0;
        const now = performance.now();
        profiler[key] += now - mark;
        return now;
      }

      function profilerEndFrame() {
        if (!PROFILER_ENABLED) return;
        const now = performance.now();
        profiler.total += now - profiler.frameStart;
        profiler.frames += 1;
        if (profiler.frames < PROFILER_REPORT_FRAMES) return;

        const elapsed = Math.max(1, now - profiler.lastReport);
        const frames = profiler.frames;
        console.log(
          `[lightfield profiler] fps=${(frames * 1000 / elapsed).toFixed(1)} total=${(profiler.total / frames).toFixed(2)}ms update=${(profiler.update / frames).toFixed(2)}ms scene=${(profiler.scene / frames).toFixed(2)}ms composite=${(profiler.composite / frames).toFixed(2)}ms lens=${(profiler.lens / frames).toFixed(2)}ms game=${(profiler.game / frames).toFixed(2)}ms`
        );

        profiler.lastReport = now;
        profiler.frames = 0;
        profiler.update = 0;
        profiler.scene = 0;
        profiler.composite = 0;
        profiler.lens = 0;
        profiler.game = 0;
        profiler.total = 0;
      }

      function drawStarAxis(ctx, point, angle, inner, outer) {
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        ctx.moveTo(point.x + dx * inner, point.y + dy * inner);
        ctx.lineTo(point.x + dx * outer, point.y + dy * outer);
        ctx.moveTo(point.x - dx * inner, point.y - dy * inner);
        ctx.lineTo(point.x - dx * outer, point.y - dy * outer);
      }

      function drawArcSegment(ctx, point, radius, start, length) {
        ctx.moveTo(point.x + Math.cos(start) * radius, point.y + Math.sin(start) * radius);
        ctx.arc(point.x, point.y, radius, start, start + length);
      }

      function drawStarPoint(ctx, point, size) {
        ctx.beginPath();
        ctx.moveTo(point.x, point.y - size);
        ctx.lineTo(point.x + size * 0.64, point.y);
        ctx.lineTo(point.x, point.y + size);
        ctx.lineTo(point.x - size * 0.64, point.y);
        ctx.closePath();
        ctx.fill();
      }

      function drawStarCenter(ctx, point, radius, alpha, color) {
        const glow = Math.max(4.8 * state.dpr, radius * 0.86);
        const outer = Math.max(3.1 * state.dpr, radius * 0.58);
        const inner = Math.max(1.65 * state.dpr, radius * 0.32);
        const pin = Math.max(1.4 * state.dpr, radius * 0.24);
        const coreGlow = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, glow);
        coreGlow.addColorStop(0, `rgba(255, 255, 235, ${alpha * 0.74})`);
        coreGlow.addColorStop(0.28, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.36})`);
        coreGlow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = coreGlow;
        ctx.fillRect(point.x - glow, point.y - glow, glow * 2, glow * 2);
        ctx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.9})`;
        drawStarPoint(ctx, point, outer);
        ctx.fillStyle = `rgba(255, 254, 226, ${alpha})`;
        drawStarPoint(ctx, point, inner);
        ctx.fillStyle = `rgba(255, 255, 252, ${alpha})`;
        ctx.fillRect(Math.round(point.x - pin * 0.5), Math.round(point.y - pin * 0.5), Math.max(1, Math.round(pin)), Math.max(1, Math.round(pin)));
      }

      function drawStarAccent(ctx, point, radius, alpha, color, type, phase) {
        if (!type || type === "soft" || alpha < 0.22) return;
        ctx.lineCap = "round";
        if (type === "ring") {
          const ring = radius * 1.58;
          const spin = phase * 0.08;
          ctx.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.08})`;
          ctx.lineWidth = Math.max(0.44 * state.dpr, radius * 0.03);
          ctx.beginPath();
          drawArcSegment(ctx, point, ring, spin + Math.PI * 0.08, Math.PI * 0.1);
          drawArcSegment(ctx, point, ring, spin + Math.PI * 0.7, Math.PI * 0.08);
          drawArcSegment(ctx, point, ring, spin + Math.PI * 1.18, Math.PI * 0.11);
          drawArcSegment(ctx, point, ring, spin + Math.PI * 1.78, Math.PI * 0.07);
          ctx.stroke();
          ctx.strokeStyle = `rgba(255, 248, 220, ${alpha * 0.28})`;
          ctx.lineWidth = Math.max(0.72 * state.dpr, radius * 0.058);
          ctx.beginPath();
          drawArcSegment(ctx, point, ring, spin + Math.PI * 0.02, Math.PI * 0.18);
          drawArcSegment(ctx, point, ring, spin + Math.PI * 0.42, Math.PI * 0.16);
          drawArcSegment(ctx, point, ring, spin + Math.PI * 0.86, Math.PI * 0.19);
          drawArcSegment(ctx, point, ring, spin + Math.PI * 1.28, Math.PI * 0.15);
          drawArcSegment(ctx, point, ring, spin + Math.PI * 1.68, Math.PI * 0.14);
          ctx.stroke();
          ctx.strokeStyle = `rgba(255, 252, 226, ${alpha * 0.72})`;
          ctx.lineWidth = Math.max(0.95 * state.dpr, radius * 0.078);
          ctx.beginPath();
          drawArcSegment(ctx, point, ring * 0.66, spin + Math.PI * 0.16, Math.PI * 0.34);
          drawArcSegment(ctx, point, ring * 0.66, spin + Math.PI * 0.82, Math.PI * 0.3);
          drawArcSegment(ctx, point, ring * 0.66, spin + Math.PI * 1.42, Math.PI * 0.32);
          ctx.stroke();
          drawStarCenter(ctx, point, radius, alpha, color);
        } else if (type === "cross") {
          const angle = Math.sin(phase) * 0.035;
          ctx.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.4})`;
          ctx.lineWidth = Math.max(1.7 * state.dpr, radius * 0.22);
          ctx.beginPath();
          drawStarAxis(ctx, point, angle + Math.PI * 0.5, radius * 0.34, radius * 3.25);
          ctx.stroke();
          ctx.strokeStyle = `rgba(255, 252, 222, ${alpha * 0.88})`;
          ctx.lineWidth = Math.max(0.96 * state.dpr, radius * 0.102);
          ctx.beginPath();
          drawStarAxis(ctx, point, angle + Math.PI * 0.5, radius * 0.24, radius * 2.55);
          ctx.stroke();
          ctx.strokeStyle = `rgba(255, 255, 248, ${alpha * 0.68})`;
          ctx.lineWidth = Math.max(0.82 * state.dpr, radius * 0.082);
          ctx.beginPath();
          drawStarAxis(ctx, point, angle, radius * 0.3, radius * 1.72);
          ctx.stroke();
          drawStarCenter(ctx, point, radius, alpha, color);
        }
      }

      function drawSoftCurve(ctx, phase, yFn, width, alpha, color) {
        const w = state.width;
        const h = state.height;
        ctx.beginPath();
        for (let x = -w * 0.12; x <= w * 1.12; x += w / 110) {
          const nx = x / w;
          const y = yFn(nx, phase) * h;
          if (x === -w * 0.12) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color.replace("ALPHA", alpha.toFixed(4));
        ctx.lineWidth = width * state.dpr;
        ctx.stroke();
      }

      function drawBackground(ctx, time) {
        const w = state.width;
        const h = state.height;
        const grad = ctx.createRadialGradient(w * 0.55, h * 0.56, 0, w * 0.55, h * 0.56, Math.max(w, h) * 0.82);
        grad.addColorStop(0, "rgba(7, 11, 20, 0.99)");
        grad.addColorStop(0.36, "rgba(2, 3, 8, 0.998)");
        grad.addColorStop(1, "rgba(0, 0, 0, 1)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (const lane of terrainLanes) {
          const focus = clamp(1 - Math.abs(lane.depth - 0.66) * 1.55, 0, 1);
          const blur = lerp(22, 2.2, focus) * state.dpr;
          ctx.filter = `blur(${blur}px)`;
          const color = lane.depth < 0.45 ? "rgba(124, 154, 190, ALPHA)" : lane.depth > 0.9 ? "rgba(220, 230, 246, ALPHA)" : "rgba(172, 204, 244, ALPHA)";
          const laneBright = depthBrightness({ z: lane.depth, y: lane.base });
          drawSoftCurve(ctx, time * 0.08 + lane.phase, (x, phase) => laneY(lane, x, phase), 22 + lane.spread * 280, lane.glow * lerp(0.58, 1.18, focus) * laneBright, color);
          if (focus > 0.58) {
            ctx.filter = `blur(${0.35 * state.dpr}px)`;
            drawSoftCurve(ctx, time * 0.06 + lane.phase, (x, phase) => laneY(lane, x, phase), 2 + lane.spread * 26, lane.glow * 1.55 * laneBright, "rgba(245, 250, 255, ALPHA)");
          }
        }
        ctx.filter = "none";

        ctx.filter = `blur(${7 * state.dpr}px)`;
        drawSoftCurve(ctx, time * 0.035 + 0.48, macroSurfaceY, 34, 0.035, "rgba(180, 205, 238, ALPHA)");
        ctx.filter = `blur(${1.4 * state.dpr}px)`;
        drawSoftCurve(ctx, time * 0.028 + 0.48, macroSurfaceY, 5.5, 0.045, "rgba(245, 250, 255, ALPHA)");
        ctx.filter = "none";

        for (let i = 0; i < 5; i += 1) {
          const x = ((i * 0.137 + Math.sin(time * 0.02 + i) * 0.02) % 1.22 - 0.11) * w;
          const y = (0.48 + Math.sin(i * 1.9) * 0.18 + i * 0.035) * h;
          const r = lerp(90, 230, (i % 5) / 4) * state.dpr;
          const veil = ctx.createRadialGradient(x, y, 0, x, y, r);
          veil.addColorStop(0, i % 3 === 0 ? "rgba(255,255,255,0.01)" : "rgba(123,165,255,0.009)");
          veil.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = veil;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }

        const hotSpots = [
          [0.56, 0.63, 146, 0.088, [218, 230, 248]],
          [0.18, 0.78, 132, 0.07, [244, 238, 222]],
          [0.78, 0.7, 126, 0.06, [200, 222, 250]],
          [0.46, 0.72, 120, 0.052, [224, 230, 244]],
          [0.86, 0.55, 94, 0.032, [198, 218, 238]],
        ];
        for (const spot of hotSpots) {
          const x = spot[0] * w;
          const y = spot[1] * h;
          const r = spot[2] * state.dpr;
          const color = spot[4];
          const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
          glow.addColorStop(0, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${spot[3]})`);
          glow.addColorStop(0.28, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${spot[3] * 0.22})`);
          glow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = glow;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }
        ctx.restore();

      }

      function drawBokeh(ctx, orb, time) {
        const p = project(orb, time);
        const blur = orb.blur;
        const light = orb.light;
        const nearBoost = orb.nearBoost;
        const depthBlur = 1 + Math.max(0, 0.72 - orb.z) * 0.72 + Math.max(0, orb.z - 0.86) * 0.62 + blur * 0.36;
        const radius = orb.radius * depthBlur * state.dpr * LIGHT_BOKEH_SCALE;
        if (isOutsideViewport(p, radius)) return;
        const pulse = 0.94 + Math.sin(time * 0.28 + orb.phase) * 0.04;
        const color = orb.color;

        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
        const opticLift = orb.id && orb.id.indexOf("optical-color") === 0 ? 1.55 : 1;
        g.addColorStop(0, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${orb.alpha * lerp(0.82, 1.14, blur) * pulse * light * opticLift})`);
        g.addColorStop(0.24, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${orb.alpha * 0.42 * pulse * light * opticLift})`);
        g.addColorStop(0.66, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${orb.alpha * 0.1 * pulse * light * opticLift})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2);

        if (orb.radius > 28 && blur > 0.52) {
          ctx.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${orb.alpha * (0.24 + nearBoost * 0.12) * light})`;
          ctx.lineWidth = Math.max(1, state.dpr);
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 0.48, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      function drawMote(ctx, mote, time) {
        const p = project(mote, time);
        const pulse = 0.95 + Math.sin(time * 0.82 + mote.phase) * 0.05;
        const blur = mote.blur;
        const light = mote.light;
        const nearBoost = mote.nearBoost;
        const px = Math.max(1, Math.round(mote.size * state.dpr * (0.72 + mote.z * 0.46) * (1 + blur * 1.42) * LIGHT_CORE_SCALE));
        const alpha = clamp(mote.alpha * pulse * light, 0, 0.74);
        const cullRadius = Math.max(px * 5, 8 * state.dpr);
        if (isOutsideViewport(p, cullRadius)) return;
        const grey = mote.grey;

        if (blur > 0.34) {
          const halo = Math.max(px * lerp(1.9, 3.65, blur) * lerp(1, 1.22, nearBoost) * LIGHT_HALO_SCALE, 3.8 * state.dpr);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, halo);
          g.addColorStop(0, `rgba(${grey}, ${Math.min(255, grey + 7)}, ${Math.min(255, grey + 18)}, ${alpha * lerp(0.18, 0.34, blur)})`);
          g.addColorStop(0.34, `rgba(${grey}, ${Math.min(255, grey + 7)}, ${Math.min(255, grey + 18)}, ${alpha * 0.11})`);
          g.addColorStop(0.72, `rgba(${grey}, ${Math.min(255, grey + 7)}, ${Math.min(255, grey + 18)}, ${alpha * 0.024})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(p.x - halo, p.y - halo, halo * 2, halo * 2);
          if (blur > 0.7 && alpha > 0.11) {
            const disc = Math.max(2 * state.dpr, px * lerp(0.62, 1.06, blur));
            ctx.fillStyle = `rgba(${grey}, ${Math.min(255, grey + 7)}, ${Math.min(255, grey + 18)}, ${alpha * (0.045 + nearBoost * 0.025)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, disc, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillStyle = `rgba(${grey}, ${Math.min(255, grey + 7)}, ${Math.min(255, grey + 18)}, ${alpha})`;
          ctx.fillRect(Math.round(p.x - px * 0.5), Math.round(p.y - px * 0.5), px, px);
        }
        if (mote.focus > 0.68 && mote.z > 0.75 && alpha > 0.42) {
          const halo = Math.max(3.2 * state.dpr, px * 4.1 * LIGHT_HALO_SCALE);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, halo);
          g.addColorStop(0, `rgba(236, 244, 255, ${alpha * 0.11})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(p.x - halo, p.y - halo, halo * 2, halo * 2);
        }
      }

      function drawGlint(ctx, glint, time) {
        const p = project(glint, time);
        const pulse = 0.92 + Math.sin(time * 0.9 + glint.phase) * 0.08;
        const blur = glint.blur;
        const light = glint.light;
        const nearBoost = glint.nearBoost;
        const px = Math.max(1, Math.round(glint.size * state.dpr * (0.86 + glint.z * 0.5) * (1 + blur * 1.52) * LIGHT_CORE_SCALE));
        const alpha = clamp(glint.alpha * pulse * light, 0, 0.68);
        const cullRadius = Math.max(px * (glint.focusBloom ? 9 : 5), 22 * state.dpr);
        if (isOutsideViewport(p, cullRadius)) return;
        const color = glint.color;

        if (alpha > 0.38) {
          const halo = Math.max((glint.focusBloom ? 14 : 4.8) * state.dpr, px * (glint.focusBloom ? 7.2 : 4.0) * (1 + blur * 0.72) * lerp(1, 1.18, nearBoost) * LIGHT_HALO_SCALE);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, halo);
          g.addColorStop(0, `rgba(255, 255, 245, ${alpha * (glint.focusBloom ? 0.28 : 0.08)})`);
          g.addColorStop(0.2, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * (glint.focusBloom ? 0.3 : 0.24)})`);
          g.addColorStop(0.42, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.08})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(p.x - halo, p.y - halo, halo * 2, halo * 2);
        }
        ctx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * lerp(1, 0.42, blur)})`;
        if (blur > 0.46) {
          const r = Math.max(1.05 * state.dpr, px * lerp(0.52, 0.92, blur) * lerp(1, 1.16, nearBoost));
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.18})`;
          ctx.lineWidth = Math.max(1, state.dpr);
          ctx.stroke();
        } else {
          ctx.fillRect(Math.round(p.x - px * 0.5), Math.round(p.y - px * 0.5), px, px);
        }
      }

      function drawShard(ctx, shard, time) {
        const p = project(shard, time);
        const pulse = 0.94 + Math.sin(time * 0.84 + shard.phase) * 0.06;
        const blur = shard.blur;
        const light = shard.light;
        const nearBoost = shard.nearBoost;
        const width = Math.max(1, Math.round(shard.length * state.dpr * (0.72 + shard.z * 0.42) * lerp(1, 0.55, blur) * LIGHT_CORE_SCALE));
        const height = Math.max(1, Math.round(shard.size * state.dpr * (1 + blur * 0.86) * LIGHT_CORE_SCALE));
        const alpha = clamp(shard.alpha * pulse * light, 0, 0.78);
        const cullRadius = Math.max(width, height * 5, 8 * state.dpr);
        if (isOutsideViewport(p, cullRadius)) return;
        const color = shard.color;

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        if (blur > 0.56) {
          const halo = Math.max(4.8 * state.dpr, height * lerp(2.35, 4.2, blur) * lerp(1, 1.16, nearBoost) * LIGHT_HALO_SCALE);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, halo);
          g.addColorStop(0, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.18})`);
          g.addColorStop(0.42, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.055})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(p.x - halo, p.y - halo, halo * 2, halo * 2);
        } else {
          ctx.translate(Math.round(p.x), Math.round(p.y));
          ctx.rotate(shard.angle + Math.sin(time * 0.18 + shard.phase) * 0.035);
          ctx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
          ctx.fillRect(Math.round(-width * 0.5), Math.round(-height * 0.5), width, height);
          if (alpha > 0.68 && shard.z > 0.74) {
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.28})`;
            ctx.fillRect(Math.round(-height * 0.5), Math.round(-height * 0.5), height, height);
          }
        }
        ctx.restore();

        if (alpha > 0.66 && shard.z > 0.9) {
          const halo = Math.max(5 * state.dpr, width * 0.9);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, halo);
          g.addColorStop(0, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.16})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.fillStyle = g;
          ctx.fillRect(p.x - halo, p.y - halo, halo * 2, halo * 2);
          ctx.restore();
        }
      }

      function drawDream(ctx, dream, time) {
        const p = project(dream, time);
        dream.screenX = p.x;
        dream.screenY = p.y;
        const birth = dream.bornAt === -Infinity ? 1 : clamp((time - dream.bornAt) / 1.15, 0, 1);
        const pulse = 0.985 + Math.sin(time * 0.58 + dream.phase) * 0.015;
        const color = dream.color;
        const blur = dream.blur;
        const light = dream.light;
        const nearBoost = dream.nearBoost;
        const starType = dream.starType || "soft";
        const shapedStar = starType !== "soft";
        const depthT = clamp((dream.z - 0.22) / 0.98, 0, 1);
        const perspective = lerp(0.58, 1.2, Math.pow(depthT, 0.86));
        const isSelectedDream = state.selected === dream;
        const selectedPulse = isSelectedDream ? (Math.sin(time * 2.15 + dream.phase * 0.7) + 1) * 0.5 : 0.5;
        const selectedBrightness = isSelectedDream ? lerp(0.62, 1.22, selectedPulse) : 1;
        const selectedGlow = isSelectedDream ? lerp(0.94, 1.12, selectedPulse) : 1;
        const core = Math.max(shapedStar ? 1 : 2, Math.round(dream.size * state.dpr * perspective * (0.62 + birth * 0.38) * lerp(1, 1.22, blur) * DREAM_CORE_SCALE * DREAM_VISUAL_SCALE));
        const glowFloor = (shapedStar ? 13 : 18) * state.dpr * lerp(0.68, 1.08, depthT) * DREAM_VISUAL_SCALE;
        const glow = Math.max(glowFloor, core * lerp(8.1, 11.3, blur) * lerp(1, 1.18, nearBoost) * DREAM_HALO_SCALE) * (0.82 + birth * 0.28) * pulse * selectedGlow * (shapedStar ? 0.72 : 1);
        if (isOutsideViewport(p, glow)) return;
        const inner = Math.max(5 * state.dpr * lerp(0.7, 1.08, depthT) * DREAM_VISUAL_SCALE, core * lerp(1.9, 2.9, blur));
        const alpha = clamp(dream.alpha * (0.58 + birth * 0.42) * lerp(0.82, 1.14, light) * selectedBrightness * DREAM_BRIGHTNESS_SCALE, 0, 1);
        const auraAlpha = shapedStar ? alpha * 0.48 : alpha;

        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glow);
        g.addColorStop(0, `rgba(255, 255, 250, ${lerp(0.22, 0.1, blur) * auraAlpha})`);
        g.addColorStop(0.14, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${lerp(0.34, 0.24, blur) * auraAlpha})`);
        g.addColorStop(0.48, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${lerp(0.09, 0.13, blur) * auraAlpha})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(p.x - glow, p.y - glow, glow * 2, glow * 2);

        if (starType === "soft") {
          const innerGlow = ctx.createRadialGradient(p.x - inner * 0.18, p.y - inner * 0.24, 0, p.x, p.y, inner);
          innerGlow.addColorStop(0, `rgba(255, 255, 250, ${0.62 * alpha})`);
          innerGlow.addColorStop(0.24, `rgba(${Math.min(255, color[0] + 22)}, ${Math.min(255, color[1] + 22)}, ${Math.min(255, color[2] + 18)}, ${0.42 * alpha})`);
          innerGlow.addColorStop(0.72, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${0.28 * alpha})`);
          innerGlow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = innerGlow;
          ctx.fillRect(p.x - inner, p.y - inner, inner * 2, inner * 2);

          const coreSize = Math.max(2, Math.round(core * 0.68));
          ctx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${0.86 * alpha})`;
          if (blur > 0.42) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, coreSize * lerp(0.46, 0.68, blur) * lerp(1, 1.12, nearBoost), 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.22 * alpha})`;
            ctx.lineWidth = Math.max(1, state.dpr);
            ctx.stroke();
          } else {
            ctx.fillRect(Math.round(p.x - coreSize * 0.5), Math.round(p.y - coreSize * 0.5), coreSize, coreSize);
            ctx.fillStyle = `rgba(255, 255, 250, ${0.72 * alpha})`;
            ctx.fillRect(Math.round(p.x - coreSize * 0.22), Math.round(p.y - coreSize * 0.22), Math.max(1, Math.round(coreSize * 0.36)), Math.max(1, Math.round(coreSize * 0.36)));
          }

          for (let i = 0; i < 3; i += 1) {
            const angle = dream.phase + time * 0.22 + i * 2.24;
            const bit = Math.max(1, Math.round(core * lerp(0.18, 0.28, (i % 3) / 2)));
            const ox = Math.cos(angle) * core * (1.5 + i * 0.28);
            const oy = Math.sin(angle * 1.18) * core * (1.08 + i * 0.18);
            ctx.fillStyle = i % 2 === 0 ? `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${0.2 * alpha})` : `rgba(255, 255, 245, ${0.14 * alpha})`;
            ctx.fillRect(Math.round(p.x + ox), Math.round(p.y + oy), bit, bit);
          }
        }
        const accentFloor = (shapedStar ? 2.2 : 3) * state.dpr * lerp(0.72, 1.05, depthT);
        const accentRadius = Math.max(accentFloor, core * (shapedStar ? 1.22 : 1.15));
        drawStarAccent(ctx, p, accentRadius, alpha, color, starType, dream.phase);
      }

      function drawStreams(ctx, time) {
        const live = [];
        for (const spark of state.streams) {
          const t = clamp((time - spark.start) / spark.duration, 0, 1);
          if (t < 1) live.push(spark);
          const e = easeInOutCubic(t);
          const inv = 1 - e;
          const x = inv * inv * spark.x0 + 2 * inv * e * spark.cx + e * e * spark.tx;
          const y = inv * inv * spark.y0 + 2 * inv * e * spark.cy + e * e * spark.ty;
          const size = Math.max(1, Math.round(lerp(spark.size, spark.size * 0.45, t) * state.dpr));
          const colorMix = t > 0.55 ? (t - 0.55) / 0.45 : 0;
          const r = Math.round(lerp(230, spark.color[0], colorMix));
          const g = Math.round(lerp(235, spark.color[1], colorMix));
          const b = Math.round(lerp(244, spark.color[2], colorMix));

          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.86 * (1 - t * 0.28)})`;
          ctx.fillRect(Math.round(x), Math.round(y), size, size);
          if (t > 0.64) {
            const glow = 9 * state.dpr * (t - 0.64) * 2.8;
            const grad = ctx.createRadialGradient(x, y, 0, x, y, glow);
            grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.24)`);
            grad.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = grad;
            ctx.fillRect(x - glow, y - glow, glow * 2, glow * 2);
          }
          ctx.restore();
        }
        state.streams = live;
      }

      function drawBlooms(ctx, time) {
        const live = [];
        for (const bloom of state.blooms) {
          const t = clamp((time - bloom.start) / bloom.duration, 0, 1);
          if (t < 1) live.push(bloom);
          const e = easeOutCubic(t);
          const radius = lerp(8, bloom.radius, e) * state.dpr;
          const alpha = (1 - t) * bloom.alpha;
          const grad = ctx.createRadialGradient(bloom.x, bloom.y, 0, bloom.x, bloom.y, radius);
          grad.addColorStop(0, `rgba(${bloom.color[0]}, ${bloom.color[1]}, ${bloom.color[2]}, ${alpha})`);
          grad.addColorStop(0.18, `rgba(255, 255, 245, ${alpha * 0.32})`);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.fillStyle = grad;
          ctx.fillRect(bloom.x - radius, bloom.y - radius, radius * 2, radius * 2);
          ctx.restore();
        }
        state.blooms = live;
      }

      function renderScene(ctx, time) {
        drawBackground(ctx, time);
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (const orb of state.bokeh) drawBokeh(ctx, orb, time);
        for (const mote of state.motes) drawMote(ctx, mote, time);
        for (const glint of state.glints) drawGlint(ctx, glint, time);
        for (const shard of state.shards) drawShard(ctx, shard, time);
        for (const dream of state.orderedDreams) drawDream(ctx, dream, time);
        ctx.restore();
        drawStreams(ctx, time);
        drawBlooms(ctx, time);
      }

      function drawFocusBandMask(ctx, time) {
        const w = state.width;
        const h = state.height;
        const lane = laneById("main-ridge");
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "rgba(0, 0, 0, 0.026)";
        ctx.fillRect(0, 0, w, h);

        function drawBand(width, alpha, yOffset) {
          ctx.beginPath();
          for (let x = -w * 0.08; x <= w * 1.08; x += w / 90) {
            const nx = x / w;
            const y = (laneY(lane, nx, 0.42) + yOffset) * h - width;
            if (x === -w * 0.08) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          for (let x = w * 1.08; x >= -w * 0.08; x -= w / 90) {
            const nx = x / w;
            const y = (laneY(lane, nx, 0.42) + yOffset) * h + width;
            ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
          ctx.fill();
        }

        drawBand(310 * state.dpr, 0.1, 0.028);
        drawBand(224 * state.dpr, 0.22, 0.018);
        drawBand(148 * state.dpr, 0.44, 0.008);
        drawBand(92 * state.dpr, 0.68, 0);
        drawBand(58 * state.dpr, 0.88, -0.004);
        drawBand(34 * state.dpr, 0.99, -0.006);
      }

      function drawOpticalFinish(ctx, time) {
        const w = state.width;
        const h = state.height;

        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        const vignette = ctx.createRadialGradient(w * 0.54, h * 0.64, Math.min(w, h) * 0.12, w * 0.54, h * 0.64, Math.max(w, h) * 0.82);
        vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
        vignette.addColorStop(0.5, "rgba(0, 0, 0, 0.08)");
        vignette.addColorStop(0.78, "rgba(0, 0, 0, 0.36)");
        vignette.addColorStop(1, "rgba(0, 0, 0, 0.68)");
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, w, h);

        const vertical = ctx.createLinearGradient(0, 0, 0, h);
        vertical.addColorStop(0, "rgba(0, 0, 0, 0.34)");
        vertical.addColorStop(0.34, "rgba(0, 0, 0, 0)");
        vertical.addColorStop(0.72, "rgba(0, 0, 0, 0)");
        vertical.addColorStop(1, "rgba(0, 0, 0, 0.08)");
        ctx.fillStyle = vertical;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.filter = `blur(${0.35 * state.dpr}px)`;
        drawSoftCurve(ctx, time * 0.045 + 0.48, (x, phase) => laneY(laneById("main-ridge"), x, phase), 1.4 + state.dpr, 0.028, "rgba(255, 255, 255, ALPHA)");
        ctx.filter = `blur(${5.5 * state.dpr}px)`;
        drawSoftCurve(ctx, time * 0.045 + 0.48, (x, phase) => laneY(laneById("foreground-swell"), x, phase), 8 + state.dpr * 3, 0.014, "rgba(150, 190, 255, ALPHA)");
        ctx.filter = "none";
        ctx.restore();

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const edgeBlue = ctx.createRadialGradient(w * 0.5, h * 0.54, Math.min(w, h) * 0.2, w * 0.5, h * 0.54, Math.max(w, h) * 0.76);
        edgeBlue.addColorStop(0, "rgba(0,0,0,0)");
        edgeBlue.addColorStop(0.78, "rgba(76, 116, 255, 0.02)");
        edgeBlue.addColorStop(1, "rgba(122, 156, 255, 0.055)");
        ctx.fillStyle = edgeBlue;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      function compositeTiltShift(time) {
        const softBlurEnabled = state.performanceProfile?.softBlur !== false;
        blurCtx.clearRect(0, 0, state.blurWidth, state.blurHeight);
        blurCtx.save();
        blurCtx.filter = `blur(${8.8 * state.dpr * state.blurScale}px) brightness(0.86) contrast(1.18) saturate(1.02)`;
        blurCtx.drawImage(sceneCanvas, 0, 0, state.blurWidth, state.blurHeight);
        blurCtx.restore();

        if (softBlurEnabled) {
          softBlurCtx.clearRect(0, 0, state.blurWidth, state.blurHeight);
          softBlurCtx.save();
          softBlurCtx.filter = `blur(${16 * state.dpr * state.blurScale}px) brightness(0.86) contrast(1.06)`;
          softBlurCtx.drawImage(sceneCanvas, 0, 0, state.blurWidth, state.blurHeight);
          softBlurCtx.restore();
        }

        focusCtx.clearRect(0, 0, state.width, state.height);
        focusCtx.save();
        focusCtx.filter = "brightness(1.2) contrast(1.38) saturate(1.08)";
        focusCtx.drawImage(sceneCanvas, 0, 0);
        focusCtx.restore();
        focusCtx.save();
        focusCtx.globalCompositeOperation = "destination-in";
        focusCtx.drawImage(maskCanvas, 0, 0);
        focusCtx.restore();

        fieldCtx.clearRect(0, 0, state.width, state.height);
        fieldCtx.drawImage(blurCanvas, 0, 0, state.width, state.height);
        if (softBlurEnabled) {
          fieldCtx.save();
          fieldCtx.globalAlpha = 0.16;
          fieldCtx.drawImage(softBlurCanvas, 0, 0, state.width, state.height);
          fieldCtx.restore();
        }
        fieldCtx.drawImage(focusCanvas, 0, 0);
        drawOpticalFinish(fieldCtx, time);
      }

      function drawLens() {
        if (!state.lens.visible) return;
        const x = state.lens.x * state.dpr;
        const y = state.lens.y * state.dpr;
        const radius = Math.min(state.width, state.height) * 0.19;
        const zoom = 2.85;
        const source = (radius * 2) / zoom;

        fieldCtx.save();
        fieldCtx.beginPath();
        fieldCtx.arc(x, y, radius, 0, Math.PI * 2);
        fieldCtx.clip();
        fieldCtx.drawImage(sceneCanvas, x - source / 2, y - source / 2, source, source, x - radius, y - radius, radius * 2, radius * 2);
        fieldCtx.restore();

        fieldCtx.save();
        fieldCtx.globalCompositeOperation = "screen";
        const edge = fieldCtx.createRadialGradient(x, y, radius * 0.72, x, y, radius);
        edge.addColorStop(0, "rgba(0,0,0,0)");
        edge.addColorStop(0.72, "rgba(156,248,255,0.12)");
        edge.addColorStop(1, "rgba(255,255,255,0.34)");
        fieldCtx.fillStyle = edge;
        fieldCtx.beginPath();
        fieldCtx.arc(x, y, radius, 0, Math.PI * 2);
        fieldCtx.fill();
        fieldCtx.strokeStyle = "rgba(248, 250, 252, 0.56)";
        fieldCtx.lineWidth = 1.5 * state.dpr;
        fieldCtx.stroke();

        fieldCtx.restore();
      }

      function drawSelectedDreamHalo() {
        if (!state.selected || (!state.directoryOpen && !state.lens.visible)) return;
        if (!Number.isFinite(state.selected.screenX) || !Number.isFinite(state.selected.screenY)) return;
        const x = state.selected.screenX;
        const y = state.selected.screenY;
        const radius = 12 * state.dpr;
        const tri = 4 * state.dpr;
        const gap = 2 * state.dpr;

        fieldCtx.save();
        fieldCtx.globalCompositeOperation = "screen";
        fieldCtx.fillStyle = "rgba(255, 255, 255, 0.84)";
        fieldCtx.strokeStyle = "rgba(255, 255, 255, 0.36)";
        fieldCtx.lineWidth = Math.max(0.65, 0.7 * state.dpr);

        function drawCornerTriangle(sx, sy) {
          const dx = sx * Math.SQRT1_2;
          const dy = sy * Math.SQRT1_2;
          const px = -dy;
          const py = dx;
          const tipX = x + dx * (radius - gap);
          const tipY = y + dy * (radius - gap);
          const baseX = x + dx * (radius + tri);
          const baseY = y + dy * (radius + tri);
          const halfBase = tri * 0.62;
          fieldCtx.beginPath();
          fieldCtx.moveTo(tipX, tipY);
          fieldCtx.lineTo(baseX + px * halfBase, baseY + py * halfBase);
          fieldCtx.lineTo(baseX - px * halfBase, baseY - py * halfBase);
          fieldCtx.closePath();
          fieldCtx.fill();
          fieldCtx.stroke();
        }

        drawCornerTriangle(1, -1);
        drawCornerTriangle(1, 1);
        drawCornerTriangle(-1, 1);
        drawCornerTriangle(-1, -1);
        fieldCtx.restore();
      }

      function animate(now) {
        const minFrameMs = state.performanceProfile?.frameIntervalMs || 0;
        if (minFrameMs && state.lastPaintAt && now - state.lastPaintAt < minFrameMs) {
          requestAnimationFrame(animate);
          return;
        }
        state.lastPaintAt = now;
        const time = now / 1000;
        let mark = profilerStartFrame();
        updateRecordHold(time);
        mark = profilerStep(mark, "update");
        sceneCtx.clearRect(0, 0, state.width, state.height);
        renderScene(sceneCtx, time);
        mark = profilerStep(mark, "scene");
        compositeTiltShift(time);
        mark = profilerStep(mark, "composite");
        drawLens();
        drawSelectedDreamHalo();
        mark = profilerStep(mark, "lens");
        if (state.gameDream) drawGame(time);
        profilerStep(mark, "game");
        profilerEndFrame();
        requestAnimationFrame(animate);
      }

      function findNearestDream(clientX, clientY) {
        const x = clientX * state.dpr;
        const y = clientY * state.dpr;
        let nearest = null;
        let best = Infinity;
        for (const dream of state.dreams) {
          const dx = dream.screenX - x;
          const dy = dream.screenY - y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const weight = dist / (0.72 + dream.z);
          if (weight < best) {
            best = weight;
            nearest = dream;
          }
        }
        return best < 78 * state.dpr ? nearest : null;
      }

      function hideDreamLabel(delay) {
        window.clearTimeout(state.labelTimer);
        if (delay) {
          state.labelTimer = window.setTimeout(() => {
            if (!state.lens.active) dreamLabel.classList.remove("is-visible");
          }, delay);
          return;
        }
        dreamLabel.classList.remove("is-visible");
      }

      function showDreamLabel(dream, hideDelay) {
        if (!dream) return;
        window.clearTimeout(state.labelTimer);
        state.selected = dream;
        setPrismTitle(dreamLabelTitle, dream.title);
        dreamLabelMeta.textContent = "已锁定 · 点标题进入";
        dreamLabelDesc.textContent = dream.desc;
        dreamLabel.classList.add("is-visible");
        if (hideDelay) hideDreamLabel(hideDelay);
      }

      function updateSelectionFromPointer() {
        const dream = findNearestDream(state.pointer.x, state.pointer.y);
        if (dream) {
          showDreamLabel(dream, 0);
        } else if (state.lens.active) {
          dreamLabel.classList.remove("is-visible");
        }
      }


      function formatDreamStatus(status) {
        const labels = {
          queued: "排队中",
          game_running: "生成中",
          ready: "已点亮",
          failed: "生成失败",
          deleted: "已删除",
          draft: "正在记录",
        };
        return labels[status] || status || "未知";
      }

      function formatInputType(inputType) {
        const labels = {
          text: "文本",
          drawing: "绘画",
        };
        return labels[inputType] || inputType || "梦境";
      }

      function colorForDream(item, index) {
        if (item.status === "failed" || item.status === "deleted") return [255, 121, 189];
        if (item.status === "ready") return [156, 248, 255];
        if (item.status === "queued" || item.status === "game_running") return [125, 165, 255];
        if (item.status === "draft") return [255, 248, 222];
        return dreamPaletteOrder[index % dreamPaletteOrder.length];
      }

      function randomDreamColor(rng) {
        const colorRandom = typeof rng === "function" ? rng : random;
        const base = dreamPalettes[Math.floor(colorRandom() * dreamPalettes.length)] || dreamPalettes[0];
        const accent = dreamPalettes[Math.floor(colorRandom() * dreamPalettes.length)] || base;
        const mix = lerp(0.08, 0.36, colorRandom());
        const warmth = colorRandom() - 0.5;
        const lift = lerp(0.96, 1.24, colorRandom());
        const saturation = lerp(1.08, 1.34, colorRandom());
        const mixed = base.map((channel, index) => lerp(channel, accent[index], mix));
        const grey = (mixed[0] + mixed[1] + mixed[2]) / 3;
        return mixed.map((channel, index) => {
          const tint = index === 0 ? warmth * 28 : index === 1 ? -warmth * 10 : -warmth * 24;
          const saturated = grey + (channel - grey) * saturation;
          return clamp(Math.round(saturated * lift + tint), 72, 255);
        });
      }

      function describeDreamItem(item) {
        const status = formatDreamStatus(item.status);
        const inputType = formatInputType(item.input_type);
        const date = item.created_at ? new Date(item.created_at).toLocaleString("zh-CN") : "";
        const error = item.error_message ? " · " + item.error_message : "";
        return [status, inputType, date].filter(Boolean).join(" · ") + error;
      }

      function applyDreamItem(point, item, index) {
        const savedMetadata = lightfieldMetadataFromItem(item);
        const visualColor = point.visualColor || savedMetadata?.color || randomDreamColor(randomForDream(item, "color"));
        const statusColor = colorForDream(item, index);
        point.id = item.id;
        point.sourceId = item.id;
        point.raw = item;
        point.title = item.title || "未命名梦境";
        point.desc = item.desc || describeDreamItem(item);
        point.status = item.status || "queued";
        point.inputType = item.input_type || "text";
        point.href = item.id ? "./play.html?dreamId=" + encodeURIComponent(item.id) : "";
        point.visualColor = visualColor;
        point.color = point.status === "failed" || point.status === "deleted" ? statusColor : (visualColor || statusColor);
        point.alpha = point.status === "failed" || point.status === "deleted" ? 0.58 : 0.9;
        point.awakened = point.status === "ready";
        cacheLightMath(point);
        return point;
      }

      function createDreamPoint(item, index, anchorOverride) {
        const savedMetadata = lightfieldMetadataFromItem(item);
        const shapeRandom = anchorOverride ? random : randomForDream(item, "shape");
        const anchor = savedMetadata || anchorOverride || stableDreamAnchor(item);
        const visualColor = savedMetadata?.color || (anchorOverride ? randomDreamColor(shapeRandom) : randomDreamColor(randomForDream(item, "color")));
        const point = {
          id: item.id,
          sourceId: item.id,
          raw: item,
          x: anchor.x,
          y: anchor.y,
          z: anchor.z,
          size: savedMetadata?.size || lerp(2.4, 5.6, Math.pow(shapeRandom(), 0.86)) * anchor.sizeScale,
          alpha: 0.9,
          visualColor,
          color: visualColor || colorForDream(item, index),
          starType: savedMetadata?.starType || STAR_TYPES[Math.floor(shapeRandom() * STAR_TYPES.length)],
          title: item.title || "未命名梦境",
          desc: item.desc || describeDreamItem(item),
          awakened: item.status === "ready",
          bornAt: item.bornAt === undefined ? -Infinity : item.bornAt,
          phase: savedMetadata?.phase ?? shapeRandom() * Math.PI * 2,
          speed: savedMetadata?.speed ?? lerp(0.1, 0.36, shapeRandom()),
          drift: savedMetadata?.drift ?? lerp(0.4, 2.5, shapeRandom()),
          laneId: anchor.laneId,
          focus: anchor.focus,
          blur: anchor.blur,
          screenX: anchor.x * state.width,
          screenY: anchor.y * state.height,
          status: item.status || "queued",
          inputType: item.input_type || "text",
          href: item.id ? "./play.html?dreamId=" + encodeURIComponent(item.id) : "",
        };
        return applyDreamItem(point, item, index);
      }

      function syncDreamOrder() {
        state.orderedDreams = state.dreams.slice().sort((a, b) => a.z - b.z);
        updateProgress();
      }

      function setDreams(items) {
        const safeItems = Array.isArray(items) ? items : [];
        const nextDreams = [];
        safeItems.forEach((item, index) => {
          if (!item || !item.id) return;
          let point = dreamPointCache.get(item.id);
          if (!point) {
            point = createDreamPoint(item, index);
            dreamPointCache.set(item.id, point);
          } else {
            applyDreamItem(point, item, index);
          }
          nextDreams.push(point);
        });
        const drafts = state.dreams.filter((dream) => dream.draft && !dream.promoted);
        state.dreams = nextDreams.concat(drafts);
        syncDreamOrder();
        if (!state.selected && state.dreams[0]) showDreamLabel(state.dreams[0], 1200);
      }

      function setDraftStatus(draftId, desc) {
        const draft = state.dreams.find((dream) => dream.id === draftId);
        if (!draft) return;
        draft.desc = desc || draft.desc;
        showDreamLabel(draft, 0);
        updateProgress();
      }

      function promoteDraft(draftId, item) {
        const draft = state.dreams.find((dream) => dream.id === draftId);
        if (!draft || !item || !item.id) {
          return;
        }
        draft.promoted = true;
        draft.draft = false;
        dreamPointCache.set(item.id, draft);
        applyDreamItem(draft, item, state.dreams.indexOf(draft));
        syncDreamOrder();
        showDreamLabel(draft, 1600);
      }

      function removeDraft(draftId) {
        const next = state.dreams.filter((dream) => dream.id !== draftId);
        if (next.length === state.dreams.length) return;
        state.dreams = next;
        if (state.selected && state.selected.id === draftId) state.selected = null;
        syncDreamOrder();
      }

      function createRecordedDream(time) {
        const index = state.dreams.length;
        const anchor = state.recordHold.target || dreamAnchor(index);
        const draftId = "draft-" + Date.now() + "-" + index;
        const newDream = createDreamPoint(
          {
            id: draftId,
            title: "新的梦境",
            desc: "新星已经点亮。继续写下文字或画出梦里的画面。",
            status: "draft",
            input_type: "text",
            bornAt: time,
          },
          index,
          anchor,
        );
        newDream.draft = true;
        newDream.href = "";
        state.dreams.push(newDream);
        state.orderedDreams = state.dreams.slice().sort((a, b) => a.z - b.z);
        state.selected = newDream;
        updateProgress();
        return newDream;
      }

      function spawnHoldSparks(time) {
        const burst = 6 + Math.floor(random() * 6);
        for (let i = 0; i < burst; i += 1) {
          const color = palettes[(i + Math.floor(time * 10)) % palettes.length];
          const spread = 20 * state.dpr;
          const x0 = state.recordHold.originX * state.dpr + (random() - 0.5) * spread;
          const y0 = state.recordHold.originY * state.dpr + (random() - 0.5) * spread;
          const target = state.recordHold.target || dreamAnchor(state.dreams.length);
          const tx = target.x * state.width + (random() - 0.5) * 10 * state.dpr;
          const ty = target.y * state.height + (random() - 0.5) * 10 * state.dpr;
          state.streams.push({
            hold: true,
            x0,
            y0,
            tx,
            ty,
            cx: lerp(x0, tx, 0.5) + (random() - 0.5) * state.width * 0.16,
            cy: lerp(y0, ty, 0.5) + (random() - 0.5) * state.height * 0.16,
            start: time,
            duration: lerp(0.42, 0.82, random()),
            size: lerp(0.65, 2.0, random()),
            color,
          });
        }
      }

      function completeRecordHold(time) {
        const dream = createRecordedDream(time);
        const center = project(dream, time);
        state.recordHold.completed = true;
        state.blooms.push({
          x: center.x,
          y: center.y,
          start: time,
          duration: 1.35,
          radius: 220,
          alpha: 0.78,
          color: dream.color,
        });
        showDreamLabel(dream, 1600);
        if (onRecordRequest) window.setTimeout(() => onRecordRequest(dream), 360);
        state.recordHold.target = null;
      }

      function setHoldProgress(progress) {
        state.recordHold.progress = progress;
        recordButton.style.setProperty("--hold-progress", progress.toFixed(3));
      }

      function updateRecordHold(time) {
        if (!state.recordHold.active) return;
        const duration = 1.55;
        const progress = clamp((time - state.recordHold.startedAt) / duration, 0, 1);
        setHoldProgress(progress);
        if (!state.recordHold.completed && time - state.recordHold.lastSparkAt > lerp(0.018, 0.044, progress)) {
          spawnHoldSparks(time);
          state.recordHold.lastSparkAt = time;
        }
        if (progress >= 1 && !state.recordHold.completed) completeRecordHold(time);
      }

      function markDirectoryEntry(dream) {
        const entries = dreamWheel.querySelectorAll(".dream-entry");
        entries.forEach((entry) => {
          const isCurrent = dream && Number(entry.dataset.index) === state.dreams.indexOf(dream);
          entry.classList.toggle("is-centered", isCurrent);
          entry.classList.toggle("is-near", false);
          entry.style.setProperty("--wheel-opacity", isCurrent ? "1" : "0.24");
          entry.style.setProperty("--wheel-scale", isCurrent ? "1" : "0.86");
        });
      }

      function syncDirectorySelection() {
        state.directoryScrollFrame = 0;
        if (!state.directoryOpen || !state.dreams.length) return;
        const entries = dreamWheel.querySelectorAll(".dream-entry");
        const wheelRect = dreamWheel.getBoundingClientRect();
        const centerY = wheelRect.top + wheelRect.height * 0.5;
        const rowHeight = entries[0] ? entries[0].offsetHeight || 42 : 42;
        let bestEntry = null;
        let bestDistance = Infinity;
        entries.forEach((entry) => {
          const rect = entry.getBoundingClientRect();
          const distance = Math.abs(rect.top + rect.height * 0.5 - centerY);
          const rowsFromCenter = distance / rowHeight;
          const depth = clamp(rowsFromCenter / 1.72, 0, 1);
          const opacity = lerp(1, 0.18, depth);
          const scale = lerp(1, 0.82, depth);
          entry.style.setProperty("--wheel-opacity", opacity.toFixed(3));
          entry.style.setProperty("--wheel-scale", scale.toFixed(3));
          entry.classList.toggle("is-near", rowsFromCenter > 0.35 && rowsFromCenter <= 1.55);
          entry.classList.remove("is-centered");
          if (distance < bestDistance) {
            bestDistance = distance;
            bestEntry = entry;
          }
        });
        if (!bestEntry) return;
        const dream = state.dreams[Number(bestEntry.dataset.index)];
        if (!dream) return;
        bestEntry.classList.add("is-centered");
        bestEntry.classList.remove("is-near");
        if (state.selected !== dream) showDreamLabel(dream, 0);
      }

      function scheduleDirectorySelection() {
        if (state.directoryScrollFrame) return;
        state.directoryScrollFrame = requestAnimationFrame(syncDirectorySelection);
      }

      function centerDreamInDirectory(dream, behavior) {
        const index = state.dreams.indexOf(dream);
        if (index < 0) return;
        const entry = dreamWheel.querySelector(`[data-index="${index}"]`);
        if (!entry) return;
        const top = entry.offsetTop + entry.offsetHeight * 0.5 - dreamWheel.clientHeight * 0.5;
        dreamWheel.scrollTo({ top: Math.max(0, top), behavior: behavior || "auto" });
        markDirectoryEntry(dream);
        showDreamLabel(dream, 0);
        scheduleDirectorySelection();
      }

      function renderDreamDirectory() {
        dreamWheel.innerHTML = "";
        if (!state.dreams.length) {
          const empty = document.createElement("div");
          empty.className = "dream-empty";
          empty.textContent = "暂无梦境";
          dreamWheel.appendChild(empty);
          return;
        }

        const fragment = document.createDocumentFragment();
        state.dreams.forEach((dream, index) => {
          const entry = document.createElement("button");
          entry.className = "dream-entry";
          entry.type = "button";
          entry.dataset.index = String(index);
          entry.setAttribute("aria-label", dream.title);

          const text = document.createElement("span");
          const title = document.createElement("span");
          text.className = "dream-entry-text";
          title.className = "dream-entry-title";
          title.textContent = dream.title;
          text.appendChild(title);
          entry.appendChild(text);

          entry.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (state.directoryDrag.suppressClick) return;
            centerDreamInDirectory(dream, "smooth");
          });
          fragment.appendChild(entry);
        });
        dreamWheel.appendChild(fragment);

        if (state.selected && state.directoryOpen) {
          centerDreamInDirectory(state.selected, "auto");
        } else {
          markDirectoryEntry(state.selected);
        }
      }

      function updateProgress() {
        renderDreamDirectory();
      }

      function clearDirectoryCloseTimer() {
        if (!state.directoryCloseTimer) return;
        window.clearTimeout(state.directoryCloseTimer);
        state.directoryCloseTimer = null;
      }

      function setDirectoryOpen(open) {
        clearDirectoryCloseTimer();
        state.directoryOpen = open;
        drawerToggle.classList.toggle("is-open", open);
        drawerToggle.setAttribute("aria-expanded", open ? "true" : "false");
        dreamDrawer.classList.toggle("is-open", open);
        if (open) {
          renderDreamDirectory();
          if (!state.selected) scheduleDirectorySelection();
        }
      }

      function closeDirectorySoon() {
        clearDirectoryCloseTimer();
        state.directoryCloseTimer = window.setTimeout(() => {
          setDirectoryOpen(false);
        }, 260);
      }

      function handleDirectoryTogglePointer(event) {
        if (event.button !== undefined && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        state.directoryToggleHandledAt = performance.now();
        if (event.pointerType === "mouse") {
          setDirectoryOpen(true);
          return;
        }
        setDirectoryOpen(true);
      }

      function handleDirectoryToggleFallback(event) {
        event.preventDefault();
        event.stopPropagation();
        if (performance.now() - state.directoryToggleHandledAt < 450) return;
        state.directoryToggleHandledAt = performance.now();
        setDirectoryOpen(true);
      }

      function beginDirectoryDrag(event) {
        if (event.button !== undefined && event.button !== 0) return;
        clearDirectoryCloseTimer();
        state.directoryDrag.active = true;
        state.directoryDrag.pointerId = event.pointerId;
        state.directoryDrag.startY = event.clientY;
        state.directoryDrag.startScrollTop = dreamWheel.scrollTop;
        state.directoryDrag.startEntryIndex = event.target?.closest?.(".dream-entry")?.dataset.index ?? null;
        state.directoryDrag.moved = false;
        dreamWheel.classList.add("is-dragging");
        if (dreamWheel.setPointerCapture) {
          try {
            dreamWheel.setPointerCapture(event.pointerId);
          } catch (error) {
            // Pointer capture can fail if the pointer ended during a fast drag.
          }
        }
        event.preventDefault();
        event.stopPropagation();
      }

      function moveDirectoryDrag(event) {
        if (!state.directoryDrag.active || event.pointerId !== state.directoryDrag.pointerId) return;
        const deltaY = event.clientY - state.directoryDrag.startY;
        if (Math.abs(deltaY) > DIRECTORY_DRAG_THRESHOLD_PX) state.directoryDrag.moved = true;
        if (state.directoryDrag.moved) {
          dreamWheel.scrollTop = state.directoryDrag.startScrollTop - deltaY;
          scheduleDirectorySelection();
        }
        event.preventDefault();
        event.stopPropagation();
      }

      function endDirectoryDrag(event) {
        if (!state.directoryDrag.active || event.pointerId !== state.directoryDrag.pointerId) return;
        const moved = state.directoryDrag.moved;
        const tappedEntryIndex = !moved ? state.directoryDrag.startEntryIndex : null;
        state.directoryDrag.active = false;
        state.directoryDrag.pointerId = null;
        state.directoryDrag.startEntryIndex = null;
        dreamWheel.classList.remove("is-dragging");
        if (dreamWheel.releasePointerCapture) {
          try {
            dreamWheel.releasePointerCapture(event.pointerId);
          } catch (error) {
            // The browser may already have released capture.
          }
        }
        scheduleDirectorySelection();
        if (moved) {
          state.directoryDrag.suppressClick = true;
          window.setTimeout(() => {
            state.directoryDrag.suppressClick = false;
            if (state.directoryOpen && state.selected) centerDreamInDirectory(state.selected, "smooth");
          }, 40);
        } else if (tappedEntryIndex !== null) {
          const dream = state.dreams[Number(tappedEntryIndex)];
          if (dream) centerDreamInDirectory(dream, "smooth");
        }
        event.preventDefault();
        event.stopPropagation();
      }

      function openGame(dream) {
        if (!dream) return;
        if (onDreamOpen) {
          onDreamOpen(dream);
          return;
        }
        if (dream.href) window.location.href = dream.href;
      }

      function drawGame(time) {
        if (!gameCanvas || !gameCtx) return;
        const dream = state.gameDream;
        if (!dream) return;
        const w = gameCanvas.width;
        const h = gameCanvas.height;
        const color = dream.color;
        const grad = gameCtx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "rgba(2, 4, 12, 1)");
        grad.addColorStop(0.52, `rgba(${Math.floor(color[0] * 0.12)}, ${Math.floor(color[1] * 0.12)}, ${Math.floor(color[2] * 0.16)}, 1)`);
        grad.addColorStop(1, "rgba(0, 0, 0, 1)");
        gameCtx.fillStyle = grad;
        gameCtx.fillRect(0, 0, w, h);

        gameCtx.save();
        gameCtx.globalCompositeOperation = "screen";
        for (let i = 0; i < 52; i += 1) {
          const x = (i * 83 + Math.sin(time * 0.7 + i) * 18) % w;
          const y = (h * 0.2 + Math.sin(i * 2.1 + time) * h * 0.16 + i * 21) % h;
          const s = 2 + (i % 4);
          gameCtx.fillStyle = i % 3 === 0 ? `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0.62)` : "rgba(230, 238, 255, 0.42)";
          gameCtx.fillRect(Math.round(x), Math.round(y), s, s);
        }

        for (let i = 0; i < 9; i += 1) {
          const x = i * 126 - ((time * 34) % 126);
          const y = h * 0.7 + Math.sin(time * 0.8 + i) * 18;
          gameCtx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0.22)`;
          gameCtx.fillRect(Math.round(x), Math.round(y), 96, 8);
          gameCtx.fillStyle = "rgba(248, 250, 252, 0.22)";
          gameCtx.fillRect(Math.round(x + 8), Math.round(y - 8), 26, 4);
        }

        const playerX = w * 0.48 + Math.sin(time * 1.8) * 12;
        const playerY = h * 0.62 + Math.sin(time * 3.2) * 5;
        gameCtx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0.9)`;
        gameCtx.fillRect(Math.round(playerX - 8), Math.round(playerY - 18), 16, 28);
        gameCtx.fillStyle = "rgba(255, 255, 255, 0.86)";
        gameCtx.fillRect(Math.round(playerX - 3), Math.round(playerY - 24), 6, 6);
        gameCtx.restore();
      }

      function getClientPoint(event) {
        if (event.touches && event.touches[0]) {
          return { x: event.touches[0].clientX, y: event.touches[0].clientY };
        }
        if (event.changedTouches && event.changedTouches[0]) {
          return { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY };
        }
        return { x: event.clientX, y: event.clientY };
      }

      function onPointerDown(event) {
        if (state.directoryOpen) setDirectoryOpen(false);
        const point = getClientPoint(event);
        state.pointer.down = true;
        state.pointer.x = point.x;
        state.pointer.y = point.y;
        state.lens.x = point.x;
        state.lens.y = point.y;
        window.clearTimeout(state.holdTimer);
        state.holdTimer = window.setTimeout(() => {
          state.lens.visible = true;
          state.lens.active = true;
          updateSelectionFromPointer();
        }, 250);
      }

      function onPointerMove(event) {
        const point = getClientPoint(event);
        state.pointer.x = point.x;
        state.pointer.y = point.y;
        state.lens.x = point.x;
        state.lens.y = point.y;
        if (state.lens.active) updateSelectionFromPointer();
      }

      function onPointerUp(event) {
        window.clearTimeout(state.holdTimer);
        if (!state.lens.active) {
          const point = getClientPoint(event);
          const dream = findNearestDream(point.x, point.y);
          if (dream) showDreamLabel(dream, 0);
        }
        state.pointer.down = false;
        const wasLensActive = state.lens.active;
        state.lens.active = false;
        if (wasLensActive) hideDreamLabel(1800);
        window.setTimeout(() => {
          if (!state.pointer.down) state.lens.visible = false;
        }, 180);
      }

      function beginRecordHold(event) {
        event.stopPropagation();
        event.preventDefault();
        const point = getClientPoint(event);
        state.recordHold.active = true;
        state.recordHold.completed = false;
        state.recordHold.originX = point.x;
        state.recordHold.originY = point.y;
        state.recordHold.target = createTransientDreamAnchor();
        state.recordHold.startedAt = performance.now() / 1000;
        state.recordHold.lastSparkAt = 0;
        setHoldProgress(0);
        recordButton.classList.add("is-holding");
        hideDreamLabel(0);
        if (event.pointerId !== undefined && recordButton.setPointerCapture) {
          recordButton.setPointerCapture(event.pointerId);
        }
      }

      function moveRecordHold(event) {
        if (!state.recordHold.active) return;
        event.stopPropagation();
        event.preventDefault();
        const point = getClientPoint(event);
        state.recordHold.originX = point.x;
        state.recordHold.originY = point.y;
      }

      function endRecordHold(event) {
        if (!state.recordHold.active) return;
        event.stopPropagation();
        event.preventDefault();
        state.recordHold.active = false;
        recordButton.classList.remove("is-holding");
        state.streams = state.streams.filter((spark) => !spark.hold);
        window.setTimeout(() => {
          if (!state.recordHold.active) setHoldProgress(0);
        }, state.recordHold.completed ? 260 : 0);
        if (!state.recordHold.completed) state.recordHold.target = null;
      }

      drawerToggle.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") setDirectoryOpen(true);
      });
      drawerToggle.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse") closeDirectorySoon();
      });
      drawerToggle.addEventListener("focus", () => {
        if (!hasCoarsePointer()) setDirectoryOpen(true);
      });
      drawerToggle.addEventListener("pointerdown", handleDirectoryTogglePointer);
      drawerToggle.addEventListener("touchstart", handleDirectoryToggleFallback, { passive: false });
      drawerToggle.addEventListener("click", handleDirectoryToggleFallback);
      dreamDrawer.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") clearDirectoryCloseTimer();
      });
      dreamDrawer.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse") closeDirectorySoon();
      });
      dreamDrawer.addEventListener("pointerdown", (event) => event.stopPropagation());
      dreamWheel.addEventListener("pointerdown", beginDirectoryDrag);
      dreamWheel.addEventListener("pointermove", moveDirectoryDrag);
      dreamWheel.addEventListener("pointerup", endDirectoryDrag);
      dreamWheel.addEventListener("pointercancel", endDirectoryDrag);
      dreamWheel.addEventListener("scroll", scheduleDirectorySelection);

      dreamLabelTitle.addEventListener("pointerdown", (event) => {
        event.stopPropagation();
      });
      dreamLabelTitle.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (state.selected) openGame(state.selected);
      });

      recordButton.addEventListener("pointerdown", beginRecordHold);
      recordButton.addEventListener("pointermove", moveRecordHold);
      recordButton.addEventListener("pointerup", endRecordHold);
      recordButton.addEventListener("pointercancel", endRecordHold);
      recordButton.addEventListener("contextmenu", (event) => event.preventDefault());
      recordButton.addEventListener("selectstart", (event) => event.preventDefault());
      recordButton.addEventListener("dragstart", (event) => event.preventDefault());
      recordButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
      });

      fieldCanvas.addEventListener("pointerdown", onPointerDown);
      fieldCanvas.addEventListener("pointermove", onPointerMove);
      fieldCanvas.addEventListener("pointerup", onPointerUp);
      fieldCanvas.addEventListener("pointercancel", onPointerUp);
      fieldCanvas.addEventListener("contextmenu", (event) => event.preventDefault());

      if (closeGame && gameLayer) {
        closeGame.addEventListener("click", () => {
          gameLayer.classList.remove("is-open");
          state.gameDream = null;
        });
      }

      window.addEventListener("resize", resize);

      createLightfield();
      resize();
      initializeLiquidGlass();
      if (Array.isArray(options.dreams)) setDreams(options.dreams);
      requestAnimationFrame(animate);

      return {
        setDreams,
        promoteDraft,
        removeDraft,
        setDraftStatus,
        serializeDream,
        refreshLiquidGlass,
        suspendLiquidGlass,
      };
    
}
