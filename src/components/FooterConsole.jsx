import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import './FooterConsole.css';

// ─── Live waveform via Canvas ─────────────────────────────────────────────────

function Waveform({ color = '#00D1FF', height = 48 }) {
  const canvasRef = useRef(null);
  const phaseRef  = useRef(0);
  const rafRef    = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Draw three layered sine waves
      const waves = [
        { amp: 10, freq: 0.028, phase: phaseRef.current,       alpha: 0.9,  lw: 1.5 },
        { amp: 6,  freq: 0.045, phase: phaseRef.current * 1.3, alpha: 0.45, lw: 1   },
        { amp: 4,  freq: 0.018, phase: phaseRef.current * 0.6, alpha: 0.25, lw: 1   },
      ];

      waves.forEach(({ amp, freq, phase, alpha, lw }) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth   = lw;

        for (let x = 0; x <= W; x++) {
          const y = H / 2 + amp * Math.sin(x * freq + phase);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // Glow pass
      ctx.globalAlpha = 0.12;
      ctx.lineWidth   = 6;
      ctx.strokeStyle = color;
      ctx.beginPath();
      for (let x = 0; x <= W; x++) {
        const y = H / 2 + 10 * Math.sin(x * 0.028 + phaseRef.current);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      phaseRef.current += 0.04;
      rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [color]);

  return (
    <canvas
      ref={canvasRef}
      className="waveform-canvas"
      width={320}
      height={height}
    />
  );
}

// ─── Health metrics ───────────────────────────────────────────────────────────

const HEALTH_METRICS = [
  { label: 'CPU',      value: '34%',   status: 'normal' },
  { label: 'MEMORY',   value: '61%',   status: 'normal' },
  { label: 'NETWORK',  value: '12 MB/s', status: 'normal' },
  { label: 'ALARMS',   value: '2 WARN', status: 'warning' },
  { label: 'UPTIME',   value: '14d 6h', status: 'normal' },
];

// ─── Log stream ──────────────────────────────────────────────────────────────

const INITIAL_LOGS = [
  { id: 1, ts: '03:00:01', level: 'INFO',  msg: 'Sensor CDU-04-T01 nominal — 142.3°C' },
  { id: 2, ts: '03:00:04', level: 'INFO',  msg: 'Flow rate FIC-201 stable at 48.2 m³/h' },
  { id: 3, ts: '03:00:09', level: 'WARN',  msg: 'Tray #38 efficiency dipped below 90%' },
  { id: 4, ts: '03:00:15', level: 'INFO',  msg: 'Reflux ratio adjusted to 3.84' },
  { id: 5, ts: '03:00:22', level: 'INFO',  msg: 'Reboiler duty holding at 11.2 MW' },
];

const LOG_POOL = [
  { level: 'INFO',  msg: 'PID loop PIC-104 setpoint reached — 6.18 bar' },
  { level: 'INFO',  msg: 'Cooling water flow CW-02 nominal' },
  { level: 'WARN',  msg: 'Pressure drop ΔP-301 approaching high limit' },
  { level: 'INFO',  msg: 'SCADA heartbeat OK — latency 4 ms' },
  { level: 'INFO',  msg: 'Overhead vapour temperature stable at 94.8°C' },
  { level: 'WARN',  msg: 'Tray #42 liquid level above 65%' },
  { level: 'INFO',  msg: 'Feed pre-heater duty 3.1 MW — within bounds' },
];

function pad2(n) { return String(n).padStart(2, '0'); }

function nowTs() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

export default function FooterConsole({ bootDone }) {
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const logRef = useRef(null);
  const counterRef = useRef(INITIAL_LOGS.length + 1);

  // Auto-scroll log
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  // Append a new log line every ~4s
  useEffect(() => {
    if (!bootDone) return;
    const interval = setInterval(() => {
      const entry = LOG_POOL[Math.floor(Math.random() * LOG_POOL.length)];
      setLogs((prev) => [
        ...prev.slice(-19),
        { id: counterRef.current++, ts: nowTs(), ...entry },
      ]);
    }, 4000 + Math.random() * 2000);
    return () => clearInterval(interval);
  }, [bootDone]);

  return (
    <motion.footer
      className="footer-console"
      initial={{ y: 80, opacity: 0 }}
      animate={bootDone ? { y: 0, opacity: 1 } : { y: 80, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 180, damping: 22, delay: 0.15 }}
    >
      {/* ── System Health ── */}
      <div className="footer-section footer-health">
        <div className="footer-section-title mono">SYSTEM HEALTH</div>
        <div className="footer-health-metrics">
          {HEALTH_METRICS.map((m) => (
            <div key={m.label} className={`health-metric health-metric--${m.status}`}>
              <span className="health-label mono">{m.label}</span>
              <span className="health-value mono">{m.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Waveform ── */}
      <div className="footer-section footer-wave">
        <div className="footer-section-title mono">PROCESS SIGNAL</div>
        <div className="footer-wave-wrap">
          <Waveform color="#00D1FF" height={48} />
          <div className="wave-label-left  mono">0 Hz</div>
          <div className="wave-label-right mono">60 Hz</div>
        </div>
      </div>

      {/* ── Log stream ── */}
      <div className="footer-section footer-log">
        <div className="footer-section-title mono">EVENT LOG</div>
        <div className="log-stream" ref={logRef}>
          {logs.map((log) => (
            <div key={log.id} className={`log-line log-line--${log.level.toLowerCase()}`}>
              <span className="log-ts mono">{log.ts}</span>
              <span className={`log-level mono log-level--${log.level.toLowerCase()}`}>{log.level}</span>
              <span className="log-msg mono">{log.msg}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.footer>
  );
}
