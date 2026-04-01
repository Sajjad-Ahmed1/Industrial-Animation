import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './MaintenanceView.css';

// ─── Data ─────────────────────────────────────────────────────────────────────

const WORK_ORDERS = [
  {
    id: 'WO-2026-041',
    status: 'urgent',
    title: 'Replace Gasket on Tray 12',
    asset: 'CDU-04 — Tray Stack',
    tag: 'T-CDU04-012',
    priority: 'P1',
    assignee: 'K. Al-Rashid',
    due: '2026-04-01',
    raised: '2026-03-30',
    detail: 'Severe leakage detected on Tray 12 downcomer gasket during last inspection. Tray flooding risk if left unaddressed. Unit throughput reduced by 8% as precaution. Isolate section before commencing work.',
    steps: ['Isolate tray section via isolation valve V-214', 'Depressure and purge with N₂', 'Remove tray manway and extract old gasket', 'Install new spiral-wound SS gasket (PN: GKT-SW-25-12)', 'Pressure test at 1.5× design pressure', 'Restore operation and monitor ΔP'],
  },
  {
    id: 'WO-2026-038',
    status: 'pending',
    title: 'Cleaning of Reboiler Tubes',
    asset: 'CDU-04 — Kettle Reboiler',
    tag: 'E-CDU04-RB01',
    priority: 'P2',
    assignee: 'M. Al-Zahrani',
    due: '2026-04-10',
    raised: '2026-03-28',
    detail: 'Reboiler heat transfer coefficient has declined to 91% of clean design value. Fouling index 0.00019 (design: 0.00015). Hydro-jetting of tube bundle required. Schedule during planned 48-hour shutdown.',
    steps: ['Isolate steam supply and process side', 'Drain and flush with condensate', 'Remove tube bundle (overhead crane req.)', 'Hydro-jet at 800 bar — external surface', 'Chemical clean (citric acid 5%) — internal', 'Reinstate and leak-test at design pressure', 'Verify duty recovery ≥ 97%'],
  },
  {
    id: 'WO-2026-035',
    status: 'completed',
    title: 'Inspection of Condenser Fans',
    asset: 'CDU-04 — Overhead Condenser',
    tag: 'E-CDU04-CON01',
    priority: 'P3',
    assignee: 'F. Al-Dosari',
    due: '2026-03-25',
    raised: '2026-03-20',
    closed: '2026-03-24',
    detail: 'Routine vibration analysis on cooling fans A/B/C. All fans within ISO 10816-3 Zone B limits. Fan B bearing replaced as preventive measure. No abnormalities found. Work order closed.',
    steps: ['Vibration reading — Fans A, B, C ✓', 'Lubricate fan bearings ✓', 'Replace Fan B bearing (ISO 6308-2Z) ✓', 'Check belt tension and alignment ✓', 'Thermal imaging of motor windings ✓', 'Sign-off and close WO ✓'],
  },
  {
    id: 'WO-2026-033',
    status: 'pending',
    title: 'Calibrate Overhead Pressure Transmitter PT-101',
    asset: 'CDU-04 — Instrumentation',
    tag: 'PT-CDU04-101',
    priority: 'P2',
    assignee: 'A. Al-Mutairi',
    due: '2026-04-07',
    raised: '2026-03-26',
    detail: 'PT-101 drift detected during DCS cross-check against local gauge PG-101. Reading off by +0.06 bar. Calibrate to ±0.05% FS per ISA-51.1. Loop test required after calibration.',
    steps: ['Isolate PT-101 from process', 'Connect HART calibrator (Fluke 754)', 'Apply 5-point calibration (0%, 25%, 50%, 75%, 100% span)', 'Adjust zero and span if drift > 0.1%', 'Loop-test signal to DCS', 'Update calibration record in SAP PM'],
  },
  {
    id: 'WO-2026-029',
    status: 'completed',
    title: 'Annual PSV Test — V-204 & V-206',
    asset: 'CDU-04 — Safety Relief System',
    tag: 'PSV-CDU04-204/206',
    priority: 'P1',
    assignee: 'H. Al-Otaibi',
    due: '2026-03-18',
    raised: '2026-03-10',
    closed: '2026-03-17',
    detail: 'Annual API 510 test of PSV-204 (set: 4.8 MPa) and PSV-206 (set: 5.2 MPa). Both valves pop-tested on bench. PSV-204 set pressure adjusted +0.05 MPa due to drift. Seals replaced. Valves reinstated.',
    steps: ['Remove PSVs and transport to workshop ✓', 'Bench-test pop pressure (as-found) ✓', 'Disassemble, inspect, and clean ✓', 'Replace seat and disc seals ✓', 'Set to design pressure and retest ✓', 'Issue test certificate and reinstall ✓'],
  },
];

const STATUS_META = {
  urgent:    { label: 'URGENT',    color: '#FF8A00', bg: 'rgba(255,138,0,0.1)',    border: 'rgba(255,138,0,0.3)' },
  pending:   { label: 'PENDING',   color: '#00D1FF', bg: 'rgba(0,209,255,0.08)',   border: 'rgba(0,209,255,0.25)' },
  completed: { label: 'COMPLETED', color: '#00E57A', bg: 'rgba(0,229,122,0.08)',   border: 'rgba(0,229,122,0.25)' },
};

const PRIORITY_COLOR = { P1: '#FF8A00', P2: '#00D1FF', P3: '#5A6478' };

// ─── Row ──────────────────────────────────────────────────────────────────────

function WorkOrderRow({ wo, index, onSelect, selected }) {
  const meta = STATUS_META[wo.status];
  return (
    <motion.tr
      className={`maint-row maint-row--${wo.status} ${selected ? 'maint-row--selected' : ''}`}
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      onClick={() => onSelect(selected ? null : wo)}
    >
      <td className="maint-td maint-td--id">
        <span className="mono">{wo.id}</span>
      </td>
      <td className="maint-td">
        <span
          className="status-badge mono"
          style={{ color: meta.color, background: meta.bg, border: `1px solid ${meta.border}` }}
        >
          {meta.label}
        </span>
      </td>
      <td className="maint-td maint-td--title">{wo.title}</td>
      <td className="maint-td maint-td--asset mono">{wo.tag}</td>
      <td className="maint-td">
        <span className="priority-badge mono"
          style={{ color: PRIORITY_COLOR[wo.priority] }}>
          {wo.priority}
        </span>
      </td>
      <td className="maint-td maint-td--assignee">{wo.assignee}</td>
      <td className="maint-td mono maint-td--date">{wo.due}</td>
    </motion.tr>
  );
}

// ─── Detail Drawer ────────────────────────────────────────────────────────────

function WorkOrderDetail({ wo, onClose }) {
  const meta = wo ? STATUS_META[wo.status] : null;
  return (
    <AnimatePresence>
      {wo && (
        <motion.div
          className="wo-detail"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
        >
          <div className="wo-detail-header">
            <div className="wo-detail-header-left">
              <span className="status-badge mono"
                style={{ color: meta.color, background: meta.bg, border: `1px solid ${meta.border}` }}>
                {meta.label}
              </span>
              <span className="wo-detail-id mono">{wo.id}</span>
            </div>
            <button className="wo-close mono" onClick={onClose}>✕</button>
          </div>

          <h3 className="wo-detail-title">{wo.title}</h3>
          <div className="wo-detail-meta">
            <span>Asset: <strong className="mono">{wo.tag}</strong></span>
            <span>Assignee: <strong>{wo.assignee}</strong></span>
            <span>Due: <strong className="mono">{wo.due}</strong></span>
            {wo.closed && <span>Closed: <strong className="mono">{wo.closed}</strong></span>}
          </div>

          <p className="wo-detail-desc">{wo.detail}</p>

          <div className="wo-steps">
            <span className="wo-steps-title mono">WORK STEPS</span>
            <ol className="wo-steps-list">
              {wo.steps.map((s, i) => (
                <li key={i} className={`wo-step ${s.endsWith('✓') ? 'wo-step--done' : ''}`}>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Summary cards ────────────────────────────────────────────────────────────

const SUMMARIES = [
  { label: 'Total Open', value: '3', color: 'blue' },
  { label: 'Urgent',     value: '1', color: 'orange' },
  { label: 'Pending',    value: '2', color: 'blue' },
  { label: 'Completed',  value: '2', color: 'green' },
];

// ─── Main View ────────────────────────────────────────────────────────────────

export default function MaintenanceView() {
  const [selected, setSelected] = useState(WORK_ORDERS[0]);
  const [filter,   setFilter]   = useState('all');

  const filtered = filter === 'all'
    ? WORK_ORDERS
    : WORK_ORDERS.filter(wo => wo.status === filter);

  return (
    <div className="maintenance-view">

      {/* Header */}
      <motion.div className="mv-header"
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}>
        <div>
          <span className="mv-eyebrow mono">CDU-04 // MAINTENANCE MANAGEMENT</span>
          <h2 className="mv-title">Work Order Board</h2>
          <span className="mv-sub">SAP PM Integration — Refreshed 03:00:01</span>
        </div>
      </motion.div>

      {/* Summary bar */}
      <motion.div className="mv-summaries"
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.06 }}>
        {SUMMARIES.map((s, i) => (
          <motion.div key={s.label} className={`mv-summary mv-summary--${s.color}`}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + i * 0.06 }}>
            <span className="mv-summary-value mono">{s.value}</span>
            <span className="mv-summary-label">{s.label}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* Filter tabs */}
      <motion.div className="mv-filters"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}>
        {['all', 'urgent', 'pending', 'completed'].map(f => (
          <button
            key={f}
            className={`mv-filter-btn mono ${filter === f ? 'mv-filter-btn--active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f.toUpperCase()}
          </button>
        ))}
      </motion.div>

      {/* Table + Detail layout */}
      <div className="mv-body">
        {/* Table */}
        <motion.div className="mv-table-wrap"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12 }}>
          <table className="maint-table">
            <thead>
              <tr className="maint-thead-row">
                {['Work Order', 'Status', 'Description', 'Tag', 'Priority', 'Assignee', 'Due Date'].map(h => (
                  <th key={h} className="maint-th mono">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((wo, i) => (
                <WorkOrderRow
                  key={wo.id}
                  wo={wo}
                  index={i}
                  onSelect={setSelected}
                  selected={selected?.id === wo.id}
                />
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Detail panel */}
        <WorkOrderDetail wo={selected} onClose={() => setSelected(null)} />
      </div>

    </div>
  );
}
