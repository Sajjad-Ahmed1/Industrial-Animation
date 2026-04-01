import { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import './YieldChart.css';

// ─── Chart config ─────────────────────────────────────────────────────────────

const W          = 900;
const H          = 240;
const PAD_L      = 60;
const PAD_R      = 24;
const PAD_T      = 20;
const PAD_B      = 40;
const CHART_W    = W - PAD_L - PAD_R;
const CHART_H    = H - PAD_T - PAD_B;
const Y_MIN      = 78;
const Y_MAX      = 96;
const POINT_COUNT = 32;
const GRID_Y     = [80, 84, 88, 92, 96];

// Generate a realistic yield curve seeded from a base waveform
function genSeries(count) {
  const base = [];
  for (let i = 0; i < count; i++) {
    const t    = i / (count - 1);
    const wave = 87.5
      + 3.2 * Math.sin(t * Math.PI * 3.1 + 0.4)
      + 1.4 * Math.cos(t * Math.PI * 5.8 + 1.1)
      + 0.8 * (Math.random() - 0.5);
    base.push(Math.max(Y_MIN + 1, Math.min(Y_MAX - 0.5, +wave.toFixed(2))));
  }
  return base;
}

// Map data value → SVG y coordinate
function toY(v) {
  return PAD_T + CHART_H - ((v - Y_MIN) / (Y_MAX - Y_MIN)) * CHART_H;
}

// Map index → SVG x coordinate
function toX(i, total) {
  return PAD_L + (i / (total - 1)) * CHART_W;
}

// Build SVG path string from data array
function buildPath(data) {
  return data
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i, data.length).toFixed(1)},${toY(v).toFixed(1)}`)
    .join(' ');
}

// Build filled area path
function buildArea(data) {
  const line  = buildPath(data);
  const baseY = (PAD_T + CHART_H).toFixed(1);
  return `${line} L${toX(data.length - 1, data.length).toFixed(1)},${baseY} L${PAD_L},${baseY} Z`;
}

// ─── Animated path that draws itself in on mount ──────────────────────────────

function AnimatedPath({ d, className, delay = 0 }) {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });
  const [len, setLen] = useState(0);

  useEffect(() => {
    if (ref.current) setLen(ref.current.getTotalLength());
  }, [d]);

  return (
    <path
      ref={ref}
      d={d}
      className={className}
      style={
        len > 0
          ? {
              strokeDasharray: len,
              strokeDashoffset: inView ? 0 : len,
              transition: `stroke-dashoffset 1.8s ease ${delay}s`,
            }
          : {}
      }
    />
  );
}

// ─── Secondary KPI metrics ────────────────────────────────────────────────────

const KPI_METRICS = [
  { label: 'Current Yield',   value: '88.4%', delta: '+0.3%', dir: 'up',   color: 'blue' },
  { label: '24h Average',     value: '87.8%', delta: '—',     dir: 'flat', color: 'dim' },
  { label: '7-Day High',      value: '92.1%', delta: '+4.6%', dir: 'up',   color: 'green' },
  { label: '7-Day Low',       value: '81.3%', delta: '-6.5%', dir: 'down', color: 'orange' },
  { label: 'Target',          value: '90.0%', delta: '-1.6%', dir: 'down', color: 'orange' },
];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function YieldChart() {
  const sectionRef    = useRef(null);
  const sectionInView = useInView(sectionRef, { once: true, margin: '-60px' });

  const [data,   setData]   = useState(() => genSeries(POINT_COUNT));
  const [labels, setLabels] = useState(() => {
    const now = new Date();
    return Array.from({ length: POINT_COUNT }, (_, i) => {
      const d = new Date(now.getTime() - (POINT_COUNT - 1 - i) * 5 * 60 * 1000);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    });
  });

  // Live update every 3s — shift series left, add new point
  useEffect(() => {
    const interval = setInterval(() => {
      setData((prev) => {
        const last  = prev[prev.length - 1];
        const next  = Math.max(Y_MIN + 1, Math.min(Y_MAX - 0.5,
          +(last + (Math.random() - 0.48) * 1.2).toFixed(2)));
        return [...prev.slice(1), next];
      });
      setLabels((prev) => {
        const now = new Date();
        return [...prev.slice(1),
          `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`];
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const linePath = buildPath(data);
  const areaPath = buildArea(data);

  // X-axis label indices (every 8th)
  const xLabelIndices = data.map((_, i) => i).filter(i => i % 8 === 0 || i === data.length - 1);

  return (
    <section className="yield-section" ref={sectionRef} id="yield-chart">
      {/* Header */}
      <motion.div
        className="yield-header"
        initial={{ opacity: 0, y: 20 }}
        animate={sectionInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
      >
        <div className="yield-header-left">
          <span className="yield-eyebrow mono">REAL-TIME ANALYTICS</span>
          <h2 className="yield-title">Yield Efficiency</h2>
          <span className="yield-subtitle">5-minute interval data — CDU-04 Distillation Unit</span>
        </div>

        {/* Live badge */}
        <div className="yield-live-badge">
          <span className="live-dot" />
          <span className="mono">LIVE</span>
        </div>
      </motion.div>

      {/* KPI bar */}
      <motion.div
        className="yield-kpis"
        initial={{ opacity: 0, y: 16 }}
        animate={sectionInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5, delay: 0.15 }}
      >
        {KPI_METRICS.map((m) => (
          <div key={m.label} className={`kpi-item kpi-item--${m.color}`}>
            <span className="kpi-label">{m.label}</span>
            <span className="kpi-value mono">{m.value}</span>
            <span className={`kpi-delta mono kpi-delta--${m.dir}`}>{m.delta}</span>
          </div>
        ))}
      </motion.div>

      {/* SVG Chart */}
      <motion.div
        className="chart-wrap"
        initial={{ opacity: 0 }}
        animate={sectionInView ? { opacity: 1 } : {}}
        transition={{ duration: 0.6, delay: 0.25 }}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="chart-svg"
          preserveAspectRatio="xMidYMid meet"
          aria-label="Yield efficiency over time"
        >
          <defs>
            {/* Line glow */}
            <filter id="line-glow" x="-20%" y="-100%" width="140%" height="300%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>

            {/* Area gradient */}
            <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#00D1FF" stopOpacity="0.20" />
              <stop offset="60%"  stopColor="#00D1FF" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#00D1FF" stopOpacity="0.00" />
            </linearGradient>

            {/* Target line gradient */}
            <linearGradient id="target-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%"   stopColor="#FF8A00" stopOpacity="0" />
              <stop offset="20%"  stopColor="#FF8A00" stopOpacity="0.5" />
              <stop offset="80%"  stopColor="#FF8A00" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#FF8A00" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Y-axis grid lines */}
          {GRID_Y.map((v) => {
            const y = toY(v);
            return (
              <g key={v}>
                <line
                  x1={PAD_L} y1={y} x2={W - PAD_R} y2={y}
                  stroke="rgba(255,255,255,0.04)"
                  strokeWidth="1"
                />
                <text
                  x={PAD_L - 8} y={y + 4}
                  className="chart-axis-label"
                  textAnchor="end"
                >
                  {v}%
                </text>
              </g>
            );
          })}

          {/* X-axis labels */}
          {xLabelIndices.map((i) => (
            <text
              key={i}
              x={toX(i, data.length)}
              y={H - 8}
              className="chart-axis-label"
              textAnchor="middle"
            >
              {labels[i]}
            </text>
          ))}

          {/* Target line at 90% */}
          <line
            x1={PAD_L} y1={toY(90)} x2={W - PAD_R} y2={toY(90)}
            stroke="url(#target-grad)"
            strokeWidth="1"
            strokeDasharray="6 4"
          />
          <text
            x={W - PAD_R + 2} y={toY(90) + 4}
            className="chart-target-label"
            textAnchor="start"
          >
            TARGET
          </text>

          {/* Area fill */}
          <path d={areaPath} fill="url(#area-grad)" className="chart-area" />

          {/* Main line — animated draw-in on first view */}
          <AnimatedPath d={linePath} className="chart-line" delay={0.3} />

          {/* Current value dot */}
          <circle
            cx={toX(data.length - 1, data.length)}
            cy={toY(data[data.length - 1])}
            r={4}
            className="chart-dot"
          />
          <circle
            cx={toX(data.length - 1, data.length)}
            cy={toY(data[data.length - 1])}
            r={8}
            className="chart-dot-ring"
          />

          {/* Left axis line */}
          <line
            x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={PAD_T + CHART_H}
            stroke="rgba(0,209,255,0.12)"
            strokeWidth="1"
          />
          {/* Bottom axis line */}
          <line
            x1={PAD_L} y1={PAD_T + CHART_H} x2={W - PAD_R} y2={PAD_T + CHART_H}
            stroke="rgba(0,209,255,0.12)"
            strokeWidth="1"
          />
        </svg>
      </motion.div>

      {/* Bottom caption */}
      <motion.p
        className="yield-caption mono"
        initial={{ opacity: 0 }}
        animate={sectionInView ? { opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        Data source: SCADA / DCS — Honeywell Experion PKS R530 &nbsp;|&nbsp; Updates every 5 min
      </motion.p>
    </section>
  );
}
