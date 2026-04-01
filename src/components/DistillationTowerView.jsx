import { useRef, useState, useEffect, useCallback } from 'react';
import { useScroll, useTransform, motion, AnimatePresence } from 'framer-motion';
import DetailModal from './DetailModal';
import ScrollIndicator from './ScrollIndicator';
import './DistillationTowerView.css';

// ─── Data Overlays ────────────────────────────────────────────────────────────

const DATA_OVERLAYS = [
  {
    id: 'condenser',
    label: 'Condenser',
    scrollStart: 0.65,
    scrollEnd: 0.80,
    position: { top: '10%', right: '4%' },
    metrics: [
      { key: 'Temp In',    value: '95°C',   status: 'normal' },
      { key: 'Temp Out',   value: '42°C',   status: 'normal' },
      { key: 'Duty',       value: '8.4 MW', status: 'normal' },
      { key: 'Coolant ΔT', value: '18°C',   status: 'normal' },
    ],
  },
  {
    id: 'tray-stack',
    label: 'Tray Stack',
    scrollStart: 0.68,
    scrollEnd: 0.82,
    position: { top: '40%', left: '3%' },
    metrics: [
      { key: 'Active Trays', value: '42 / 48',  status: 'warning' },
      { key: 'Efficiency',   value: '87.3%',    status: 'normal' },
      { key: 'ΔP / Tray',   value: '4.2 mbar', status: 'normal' },
      { key: 'Flooding',     value: '12%',      status: 'normal' },
    ],
  },
  {
    id: 'reboiler',
    label: 'Reboiler',
    scrollStart: 0.72,
    scrollEnd: 0.88,
    position: { bottom: '12%', right: '5%' },
    metrics: [
      { key: 'Temp',          value: '187°C',   status: 'warning' },
      { key: 'Duty',          value: '11.2 MW', status: 'normal' },
      { key: 'Steam Press',   value: '6.2 bar', status: 'normal' },
      { key: 'Boil-up Ratio', value: '3.8',     status: 'normal' },
    ],
  },
];

// ─── Preloader Hook ───────────────────────────────────────────────────────────

function usePreloader(totalFrames, onComplete) {
  const [loaded, setLoaded]   = useState(false);
  const [progress, setProgress] = useState(0);
  const imageCache = useRef([]);

  useEffect(() => {
    let loadedCount = 0;
    const images = [];

    for (let i = 1; i <= totalFrames; i++) {
      const img = new Image();
      const padded = String(i).padStart(4, '0');
      img.src = `/frames/frame_${padded}.webp`;
      const done = () => {
        loadedCount++;
        setProgress(Math.round((loadedCount / totalFrames) * 100));
        if (loadedCount === totalFrames) { setLoaded(true); onComplete?.(); }
      };
      img.onload  = done;
      img.onerror = done;
      images.push(img);
    }
    imageCache.current = images;
  }, [totalFrames, onComplete]);

  return { loaded, progress };
}

// ─── Preloader Screen ─────────────────────────────────────────────────────────

function PreloaderScreen({ progress }) {
  return (
    <motion.div
      className="preloader"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
    >
      <div className="preloader-inner">
        <div className="preloader-logo">
          <span className="preloader-title mono">DIGITAL TWIN</span>
          <span className="preloader-subtitle mono">Distillation Tower — Oil &amp; Gas Unit</span>
        </div>
        <div className="preloader-bar-track">
          <motion.div className="preloader-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="preloader-status mono">
          <span className="preloader-label">LOADING ASSETS</span>
          <span className="preloader-percent">{progress}%</span>
        </div>
        <div className="preloader-grid-lines" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="grid-line" />)}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Data Card (clickable) ────────────────────────────────────────────────────

function DataCard({ overlay, scrollProgress, onSelect }) {
  const visible =
    scrollProgress >= overlay.scrollStart && scrollProgress <= overlay.scrollEnd;

  return (
    <motion.div
      className="data-card data-card--clickable"
      style={{ position: 'absolute', ...overlay.position }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 12 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      aria-hidden={!visible}
      onClick={visible ? () => onSelect(overlay) : undefined}
      role="button"
      tabIndex={visible ? 0 : -1}
      onKeyDown={(e) => { if (e.key === 'Enter' && visible) onSelect(overlay); }}
    >
      <div className="card-header">
        <span className="card-indicator" />
        <span className="card-label mono">{overlay.label}</span>
        <span className="card-expand-hint mono">DETAILS →</span>
      </div>
      <div className="card-metrics">
        {overlay.metrics.map((m) => (
          <div key={m.key} className={`metric-row metric-${m.status}`}>
            <span className="metric-key">{m.key}</span>
            <span className="metric-value mono">{m.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Scroll Progress Bar ──────────────────────────────────────────────────────

function ScrollProgressBar({ progress }) {
  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <motion.div className="scroll-progress-fill" style={{ height: `${progress * 100}%` }} />
      <div className="scroll-progress-label mono">{Math.round(progress * 100)}%</div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

const TOTAL_FRAMES = 192;

export default function DistillationTowerView({ bootDone }) {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const frameIndex = useTransform(scrollYProgress, [0, 1], [1, TOTAL_FRAMES]);

  const [currentFrame,    setCurrentFrame]    = useState(1);
  const [scrollProgress,  setScrollProgress]  = useState(0);
  const [ready,           setReady]           = useState(false);
  const [selectedOverlay, setSelectedOverlay] = useState(null);

  const isWarningZone =
    scrollProgress >= DATA_OVERLAYS[2].scrollStart &&
    scrollProgress <= DATA_OVERLAYS[2].scrollEnd;

  useEffect(() => {
    const unsubFrame = frameIndex.on('change', (v) =>
      setCurrentFrame(Math.round(Math.max(1, Math.min(TOTAL_FRAMES, v))))
    );
    const unsubProg = scrollYProgress.on('change', setScrollProgress);
    return () => { unsubFrame(); unsubProg(); };
  }, [frameIndex, scrollYProgress]);

  const handlePreloadComplete = useCallback(() => setReady(true), []);
  const { loaded, progress }  = usePreloader(TOTAL_FRAMES, handlePreloadComplete);

  const padded   = String(currentFrame).padStart(4, '0');
  const frameSrc = `/frames/frame_${padded}.webp`;

  return (
    <>
      {/* Preloader */}
      <AnimatePresence>
        {!loaded && <PreloaderScreen key="preloader" progress={progress} />}
      </AnimatePresence>

      {/* Scroll container */}
      <div
        ref={containerRef}
        className="scroll-container"
        style={{ visibility: ready ? 'visible' : 'hidden' }}
      >
        <div className="sticky-viewport">

          {/* Tower frame */}
          <div className={`tower-canvas-wrap ${isWarningZone ? 'warning-zone' : ''}`}>
            <img
              src={frameSrc}
              alt={`Distillation tower frame ${currentFrame}`}
              className="tower-canvas"
              draggable={false}
            />
          </div>

          {/* CRT scanlines */}
          <div className="scanlines" aria-hidden="true" />

          {/* HUD corners */}
          <div className="hud-corner hud-tl" aria-hidden="true" />
          <div className="hud-corner hud-tr" aria-hidden="true" />
          <div className="hud-corner hud-bl" aria-hidden="true" />
          <div className="hud-corner hud-br" aria-hidden="true" />

          {/* HUD top bar */}
          <div className="hud-topbar">
            <span className="mono hud-tag">UNIT — CDU-04</span>
            <span className="mono hud-tag hud-tag-center">
              DISTILLATION TOWER // DIGITAL TWIN
            </span>
            <span className="mono hud-tag">
              FRAME {String(currentFrame).padStart(4, '0')} / {TOTAL_FRAMES}
            </span>
          </div>

          {/* Data cards */}
          {DATA_OVERLAYS.map((overlay) => (
            <DataCard
              key={overlay.id}
              overlay={overlay}
              scrollProgress={scrollProgress}
              onSelect={setSelectedOverlay}
            />
          ))}

          {/* Progress bar */}
          <ScrollProgressBar progress={scrollProgress} />

          {/* Scroll down indicator — appears when animation is complete */}
          <ScrollIndicator visible={scrollProgress >= 0.97} />

        </div>
      </div>

      {/* Detail Modal — Phase 4 */}
      <DetailModal
        overlay={selectedOverlay}
        onClose={() => setSelectedOverlay(null)}
      />
    </>
  );
}
