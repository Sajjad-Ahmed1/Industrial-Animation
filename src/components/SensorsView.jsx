import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import './SensorsView.css';

// ─── Mini sparkline ───────────────────────────────────────────────────────────

function Sparkline({ data, min, max, color }) {
  const W = 120, H = 36;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * W;
      const y = H - ((v - min) / (max - min)) * H;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="spark-svg" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`sg-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Area */}
      <polygon
        points={`0,${H} ${pts} ${W},${H}`}
        fill={`url(#sg-${color.replace('#','')})`}
      />
      {/* Line */}
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 3px ${color}88)` }} />
    </svg>
  );
}

// ─── Circular gauge ───────────────────────────────────────────────────────────

function Gauge({ value, min, max, color, unit }) {
  const pct    = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const R       = 38;
  const CX      = 48;
  const CY      = 48;
  const STROKE  = 6;
  const CIRC    = 2 * Math.PI * R;
  // Arc goes from 135° to 405° (270° sweep)
  const SWEEP   = 0.75 * CIRC;
  const dashArr = `${(pct * SWEEP).toFixed(1)} ${CIRC}`;
  const rotate  = 'rotate(135 48 48)';

  return (
    <svg viewBox="0 0 96 96" className="gauge-svg">
      {/* Track */}
      <circle cx={CX} cy={CY} r={R} fill="none"
        stroke="rgba(255,255,255,0.05)" strokeWidth={STROKE}
        strokeDasharray={`${SWEEP.toFixed(1)} ${CIRC}`}
        strokeLinecap="round" transform={rotate} />
      {/* Fill */}
      <circle cx={CX} cy={CY} r={R} fill="none"
        stroke={color} strokeWidth={STROKE}
        strokeDasharray={dashArr}
        strokeLinecap="round" transform={rotate}
        style={{
          filter: `drop-shadow(0 0 6px ${color}99)`,
          transition: 'stroke-dasharray 0.6s ease',
        }} />
      {/* Center value */}
      <text x={CX} y={CY - 4} textAnchor="middle"
        fontFamily="JetBrains Mono, monospace" fontSize="16" fontWeight="600" fill="#E8EDF5">
        {value.toFixed(1)}
      </text>
      <text x={CX} y={CY + 14} textAnchor="middle"
        fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#5A6478">
        {unit}
      </text>
    </svg>
  );
}

// ─── Sensor config ────────────────────────────────────────────────────────────

const SENSOR_DEFS = [
  {
    id: 'PT-101',
    name: 'Column Top Pressure',
    type: 'Pressure Transmitter',
    location: 'CDU-04 Top Head — Nozzle N1',
    unit: 'bar',
    color: '#00D1FF',
    min: 1.5, max: 2.2,
    setpoint: 1.82,
    alarmLo: 1.60, alarmHi: 2.05,
    init: 1.87,
    noise: 0.015,
    specs: [
      { key: 'Manufacturer',     value: 'Rosemount 3051C' },
      { key: 'Range',            value: '0 – 5 bar-g' },
      { key: 'Accuracy',         value: '±0.04% span' },
      { key: 'Output',           value: '4 – 20 mA HART' },
      { key: 'Process Conn.',    value: '½" NPT SS316L' },
      { key: 'Last Calibration', value: '2026-02-15' },
    ],
  },
  {
    id: 'TT-102',
    name: 'Overhead Vapour Temp.',
    type: 'Temperature Transmitter',
    location: 'CDU-04 Top Tray 1 — Nozzle N3',
    unit: '°C',
    color: '#FF8A00',
    min: 88, max: 100,
    setpoint: 94.0,
    alarmLo: 90.0, alarmHi: 97.5,
    init: 94.3,
    noise: 0.3,
    specs: [
      { key: 'Manufacturer',     value: 'Endress+Hauser iTEMP' },
      { key: 'Element Type',     value: 'Pt100 RTD Class A' },
      { key: 'Range',            value: '0 – 200°C' },
      { key: 'Accuracy',         value: '±0.1°C' },
      { key: 'Output',           value: '4 – 20 mA HART' },
      { key: 'Last Calibration', value: '2026-01-20' },
    ],
  },
  {
    id: 'LT-103',
    name: 'Reboiler Liquid Level',
    type: 'Level Transmitter',
    location: 'CDU-04 Reboiler — Side Nozzle N7',
    unit: '%',
    color: '#A855F7',
    min: 0, max: 100,
    setpoint: 55.0,
    alarmLo: 20.0, alarmHi: 80.0,
    init: 57.2,
    noise: 0.8,
    specs: [
      { key: 'Manufacturer',     value: 'Vega VEGAFLEX 81' },
      { key: 'Technology',       value: 'Guided Wave Radar' },
      { key: 'Range',            value: '0 – 2,000 mm' },
      { key: 'Accuracy',         value: '±3 mm' },
      { key: 'Output',           value: '4 – 20 mA HART' },
      { key: 'Last Calibration', value: '2026-03-01' },
    ],
  },
  {
    id: 'FT-104',
    name: 'Overhead Product Flow',
    type: 'Flow Transmitter',
    location: 'CDU-04 Overhead Line — 6" DN150',
    unit: 'm³/h',
    color: '#00E57A',
    min: 0, max: 12,
    setpoint: 4.8,
    alarmLo: 1.5, alarmHi: 9.5,
    init: 5.1,
    noise: 0.12,
    specs: [
      { key: 'Manufacturer',     value: 'Micro Motion F200' },
      { key: 'Technology',       value: 'Coriolis Mass Flow' },
      { key: 'Range',            value: '0 – 15 m³/h' },
      { key: 'Accuracy',         value: '±0.05% rate' },
      { key: 'Output',           value: '4 – 20 mA + Pulse' },
      { key: 'Last Calibration', value: '2026-02-28' },
    ],
  },
];

const HISTORY_LEN = 30;
function initHistory(seed, noise) {
  const arr = [seed];
  for (let i = 1; i < HISTORY_LEN; i++) {
    arr.push(+(arr[i - 1] + (Math.random() - 0.5) * noise * 2).toFixed(3));
  }
  return arr;
}

// ─── Single Sensor Card ───────────────────────────────────────────────────────

function SensorCard({ def, value, history, index }) {
  const isHi = value > def.alarmHi;
  const isLo = value < def.alarmLo;
  const alarm = isHi ? 'HIGH' : isLo ? 'LOW' : null;

  const pctValue = ((value - def.min) / (def.max - def.min)) * 100;
  const pctSP    = ((def.setpoint - def.min) / (def.max - def.min)) * 100;

  return (
    <motion.div
      className={`sensor-card ${alarm ? 'sensor-card--alarm' : ''}`}
      style={{ '--accent': def.color }}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      {/* Header */}
      <div className="sc-header">
        <div className="sc-header-left">
          <span className="sc-id mono">{def.id}</span>
          {alarm && (
            <span className={`sc-alarm-badge mono sc-alarm--${alarm.toLowerCase()}`}>
              {alarm}
            </span>
          )}
        </div>
        <div className="sc-status-dot" style={{
          background: alarm ? (isHi ? '#FF8A00' : '#00D1FF') : def.color,
          boxShadow: `0 0 8px ${alarm ? (isHi ? '#FF8A00' : '#00D1FF') : def.color}88`,
        }} />
      </div>

      <div className="sc-name">{def.name}</div>
      <div className="sc-type mono">{def.type}</div>

      {/* Gauge + Sparkline */}
      <div className="sc-visual">
        <Gauge value={value} min={def.min} max={def.max} color={def.color} unit={def.unit} />
        <div className="sc-spark-wrap">
          <Sparkline data={history} min={def.min} max={def.max} color={def.color} />
          <div className="sc-spark-label mono">
            <span>30-pt history</span>
            <span style={{ color: def.color }}>{value.toFixed(2)} {def.unit}</span>
          </div>
        </div>
      </div>

      {/* Horizontal bar: current vs setpoint */}
      <div className="sc-bar-wrap">
        <div className="sc-bar-track">
          {/* Alarm zones */}
          <div className="sc-bar-alarmlo"
            style={{ width: `${((def.alarmLo - def.min) / (def.max - def.min)) * 100}%` }} />
          <div className="sc-bar-alarmhi"
            style={{ left: `${((def.alarmHi - def.min) / (def.max - def.min)) * 100}%`, right: 0 }} />
          {/* Fill */}
          <div className="sc-bar-fill"
            style={{ width: `${Math.max(0, Math.min(100, pctValue))}%`, background: def.color,
              boxShadow: `0 0 6px ${def.color}66`, transition: 'width 0.5s ease' }} />
          {/* Setpoint marker */}
          <div className="sc-bar-sp" style={{ left: `${pctSP}%` }} />
        </div>
        <div className="sc-bar-labels mono">
          <span>{def.min} {def.unit}</span>
          <span style={{ color: '#5A6478' }}>SP: {def.setpoint}</span>
          <span>{def.max} {def.unit}</span>
        </div>
      </div>

      {/* Tech specs */}
      <div className="sc-specs">
        {def.specs.map(s => (
          <div key={s.key} className="sc-spec-row">
            <span className="sc-spec-key">{s.key}</span>
            <span className="sc-spec-val mono">{s.value}</span>
          </div>
        ))}
      </div>

      <div className="sc-location mono">{def.location}</div>
    </motion.div>
  );
}

// ─── Main View ────────────────────────────────────────────────────────────────

export default function SensorsView() {
  const [values, setValues] = useState(() =>
    SENSOR_DEFS.reduce((acc, d) => ({ ...acc, [d.id]: d.init }), {})
  );
  const [histories, setHistories] = useState(() =>
    SENSOR_DEFS.reduce((acc, d) => ({ ...acc, [d.id]: initHistory(d.init, d.noise) }), {})
  );

  // Live update every 2s
  useEffect(() => {
    const iv = setInterval(() => {
      setValues(prev => {
        const next = { ...prev };
        SENSOR_DEFS.forEach(d => {
          const v = +(prev[d.id] + (Math.random() - 0.5) * d.noise * 2.2).toFixed(3);
          next[d.id] = Math.max(d.min + 0.01, Math.min(d.max - 0.01, v));
        });
        return next;
      });
      setHistories(prev => {
        const next = { ...prev };
        SENSOR_DEFS.forEach(d => {
          next[d.id] = [...prev[d.id].slice(1), values[d.id]];
        });
        return next;
      });
    }, 2000);
    return () => clearInterval(iv);
  }, [values]);

  const alarmCount = SENSOR_DEFS.filter(d =>
    values[d.id] > d.alarmHi || values[d.id] < d.alarmLo
  ).length;

  return (
    <div className="sensors-view">

      {/* Header */}
      <motion.div className="sv-header"
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}>
        <div>
          <span className="sv-eyebrow mono">CDU-04 // FIELD INSTRUMENTATION</span>
          <h2 className="sv-title">Sensor Dashboard</h2>
          <span className="sv-sub">Live HART / 4–20 mA telemetry · DCS scan rate 2 s</span>
        </div>
        <div className="sv-alarm-summary">
          <div className={`sv-alarm-count ${alarmCount > 0 ? 'sv-alarm-count--active' : ''}`}>
            <span className="sv-alarm-n mono">{alarmCount}</span>
            <span className="sv-alarm-label">Active Alarms</span>
          </div>
          <div className="sv-online-count">
            <span className="sv-online-dot" />
            <span className="mono">{SENSOR_DEFS.length} / {SENSOR_DEFS.length} Online</span>
          </div>
        </div>
      </motion.div>

      {/* Grid */}
      <div className="sv-grid">
        {SENSOR_DEFS.map((def, i) => (
          <SensorCard
            key={def.id}
            def={def}
            value={values[def.id]}
            history={histories[def.id]}
            index={i}
          />
        ))}
      </div>

    </div>
  );
}
