import { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import './AnalyticsView.css';

// ─── Shared chart geometry ────────────────────────────────────────────────────

const W       = 800;
const H       = 200;
const PAD_L   = 52;
const PAD_R   = 20;
const PAD_T   = 18;
const PAD_B   = 36;
const CHART_W = W - PAD_L - PAD_R;
const CHART_H = H - PAD_T - PAD_B;
const POINTS  = 40;

function toX(i, total) { return PAD_L + (i / (total - 1)) * CHART_W; }
function toY(v, min, max) { return PAD_T + CHART_H - ((v - min) / (max - min)) * CHART_H; }

function buildPath(data, min, max) {
  return data
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i, data.length).toFixed(1)},${toY(v, min, max).toFixed(1)}`)
    .join(' ');
}

function buildArea(data, min, max) {
  const line  = buildPath(data, min, max);
  const baseY = (PAD_T + CHART_H).toFixed(1);
  return `${line} L${toX(data.length - 1, data.length).toFixed(1)},${baseY} L${PAD_L},${baseY} Z`;
}

function genSeries(count, base, amp, noise) {
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return +(base
      + amp  * Math.sin(t * Math.PI * 2.8 + 0.7)
      + amp * 0.4 * Math.cos(t * Math.PI * 5.2 + 1.3)
      + noise * (Math.random() - 0.5)).toFixed(2);
  });
}

function pad2(n) { return String(n).padStart(2, '0'); }
function nowTs() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

// ─── Animated path draw-in ────────────────────────────────────────────────────

function AnimatedPath({ d, className }) {
  const ref = useRef(null);
  const [len, setLen] = useState(0);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (ref.current) setLen(ref.current.getTotalLength?.() ?? 0);
  }, [d]);

  return (
    <path
      ref={ref}
      d={d}
      className={className}
      style={len > 0 ? {
        strokeDasharray: len,
        strokeDashoffset: inView ? 0 : len,
        transition: 'stroke-dashoffset 1.6s ease 0.1s',
      } : {}}
    />
  );
}

// ─── Reusable Chart ───────────────────────────────────────────────────────────

function LineChart({ title, unit, color, gradId, min, max, gridY, data, labels, current }) {
  const linePath = buildPath(data, min, max);
  const areaPath = buildArea(data, min, max);
  const xTicks   = data.map((_, i) => i).filter(i => i % 10 === 0 || i === data.length - 1);
  const currentY = toY(current, min, max);
  const currentX = toX(data.length - 1, data.length);

  return (
    <div className="ac-chart-card">
      <div className="ac-chart-header">
        <div className="ac-chart-title-row">
          <span className="ac-dot" style={{ background: color, boxShadow: `0 0 8px ${color}99` }} />
          <span className="ac-chart-title mono">{title}</span>
        </div>
        <span className="ac-chart-current mono" style={{ color }}>
          {current.toFixed(2)} {unit}
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="ac-svg" preserveAspectRatio="xMidYMid meet">
        <defs>
          <filter id={`glow-${gradId}`} x="-20%" y="-100%" width="140%" height="300%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={color} stopOpacity="0.22" />
            <stop offset="70%"  stopColor={color} stopOpacity="0.04" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {gridY.map(v => (
          <g key={v}>
            <line x1={PAD_L} y1={toY(v, min, max)} x2={W - PAD_R} y2={toY(v, min, max)}
              stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
            <text x={PAD_L - 6} y={toY(v, min, max) + 4} className="ac-axis-label" textAnchor="end">
              {v}
            </text>
          </g>
        ))}

        {/* X axis ticks */}
        {xTicks.map(i => (
          <text key={i} x={toX(i, data.length)} y={H - 6}
            className="ac-axis-label" textAnchor="middle">
            {labels[i]}
          </text>
        ))}

        {/* Axis borders */}
        <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={PAD_T + CHART_H}
          stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
        <line x1={PAD_L} y1={PAD_T + CHART_H} x2={W - PAD_R} y2={PAD_T + CHART_H}
          stroke="rgba(255,255,255,0.07)" strokeWidth="1" />

        {/* Area fill */}
        <path d={areaPath} fill={`url(#${gradId})`} />

        {/* Main line */}
        <AnimatedPath d={linePath} className={`ac-line ac-line--${gradId}`} />

        {/* Current dot */}
        <circle cx={currentX} cy={currentY} r={4} fill={color}
          filter={`url(#glow-${gradId})`} />
        <circle cx={currentX} cy={currentY} r={9} fill="none"
          stroke={color} strokeWidth="1" opacity="0.3"
          style={{ animation: 'ac-ring 1.8s ease-in-out infinite' }} />

        {/* Current value label */}
        <text x={currentX - 6} y={currentY - 12}
          className="ac-axis-label" textAnchor="middle" fill={color} opacity="0.8">
          {current.toFixed(1)} {unit}
        </text>
      </svg>
    </div>
  );
}

// ─── Trend Analysis ───────────────────────────────────────────────────────────

const TREND_ITEMS = [
  {
    icon: '↗',
    color: 'orange',
    label: 'Column Pressure — Slight Upward Drift',
    detail: 'Top pressure has climbed +0.08 bar over the past 6 hours. Likely cause: gradual fouling on condenser tube bundle. Recommend scheduling cleaning during next planned shutdown window.',
  },
  {
    icon: '→',
    color: 'blue',
    label: 'Top Temperature — Stable',
    detail: 'Overhead temperature holding within ±1.2°C of setpoint (94°C). Reflux ratio adjustment made at 02:40 has maintained stable operation. No corrective action required.',
  },
  {
    icon: '⚠',
    color: 'orange',
    label: 'Tray Efficiency — Marginal Decline',
    detail: 'Overall tray efficiency dropped from 89.1% to 87.3% over the last 48 hours. Trays 38–42 showing higher pressure drop, indicating possible liquid maldistribution. Recommend inspection.',
  },
  {
    icon: '✓',
    color: 'green',
    label: 'Reboiler Duty — On Target',
    detail: 'Steam consumption at 14,780 kg/h versus design basis of 15,000 kg/h. Heat transfer coefficient remains above 95% of clean design value. No action required.',
  },
];

// ─── Main View ────────────────────────────────────────────────────────────────

export default function AnalyticsView() {
  // Pressure series: ~1.7–2.0 bar
  const [pressData, setPressData] = useState(() => genSeries(POINTS, 1.82, 0.08, 0.02));
  // Temperature series: ~91–97 °C
  const [tempData,  setTempData]  = useState(() => genSeries(POINTS, 94.2, 1.6, 0.5));

  const [pressLabels, setPressLabels] = useState(() => makeLabels(POINTS));
  const [tempLabels,  setTempLabels]  = useState(() => makeLabels(POINTS));

  function makeLabels(count) {
    const now = new Date();
    return Array.from({ length: count }, (_, i) => {
      const d = new Date(now.getTime() - (count - 1 - i) * 2 * 60 * 1000);
      return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    });
  }

  // Live update every 4s
  useEffect(() => {
    const iv = setInterval(() => {
      setPressData(p => {
        const last = p[p.length - 1];
        const next = Math.max(1.65, Math.min(2.05, +(last + (Math.random() - 0.46) * 0.025).toFixed(3)));
        return [...p.slice(1), next];
      });
      setTempData(p => {
        const last = p[p.length - 1];
        const next = Math.max(91, Math.min(97.5, +(last + (Math.random() - 0.48) * 0.4).toFixed(2)));
        return [...p.slice(1), next];
      });
      const ts = nowTs();
      setPressLabels(l => [...l.slice(1), ts]);
      setTempLabels(l  => [...l.slice(1), ts]);
    }, 4000);
    return () => clearInterval(iv);
  }, []);

  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <div className="analytics-view" ref={ref}>

      {/* Page title */}
      <motion.div className="av-header"
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}>
        <span className="av-eyebrow mono">CDU-04 // REAL-TIME ANALYTICS</span>
        <h2 className="av-title">Process Trend Monitor</h2>
        <span className="av-sub">2-minute interval data · Live feed from DCS Experion PKS</span>
      </motion.div>

      {/* Charts */}
      <motion.div className="av-charts"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}>
        <LineChart
          title="Column Top Pressure"
          unit="bar"
          color="#00D1FF"
          gradId="press-grad"
          min={1.6} max={2.1}
          gridY={[1.7, 1.8, 1.9, 2.0]}
          data={pressData}
          labels={pressLabels}
          current={pressData[pressData.length - 1]}
        />
        <LineChart
          title="Overhead Temperature"
          unit="°C"
          color="#FF8A00"
          gradId="temp-grad"
          min={90} max={98}
          gridY={[91, 93, 95, 97]}
          data={tempData}
          labels={tempLabels}
          current={tempData[tempData.length - 1]}
        />
      </motion.div>

      {/* Trend Analysis */}
      <motion.div className="av-trend"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.18 }}>
        <div className="av-trend-header">
          <span className="av-trend-title mono">TREND ANALYSIS</span>
          <span className="av-trend-time mono">Generated {nowTs()}</span>
        </div>
        <div className="av-trend-items">
          {TREND_ITEMS.map((item, i) => (
            <motion.div key={i} className={`av-trend-item av-trend-item--${item.color}`}
              initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.22 + i * 0.07 }}>
              <span className={`av-trend-icon av-trend-icon--${item.color}`}>{item.icon}</span>
              <div className="av-trend-body">
                <span className="av-trend-label mono">{item.label}</span>
                <p className="av-trend-detail">{item.detail}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

    </div>
  );
}
