import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './DetailModal.css';

// ─── Extended specs per overlay id ───────────────────────────────────────────

const DETAIL_DATA = {
  condenser: {
    title: 'Overhead Condenser',
    subtitle: 'Shell & Tube — Type BEM / TEMA Class R',
    schematic: '🔵',
    sections: [
      {
        heading: 'Thermal Performance',
        rows: [
          { key: 'Heat Duty',            value: '8.4 MW',      status: 'normal' },
          { key: 'LMTD',                 value: '24.6°C',      status: 'normal' },
          { key: 'U — Overall',          value: '680 W/m²·K',  status: 'normal' },
          { key: 'Area',                 value: '412 m²',      status: 'normal' },
          { key: 'Fouling Factor',       value: '0.00015',     status: 'normal' },
        ],
      },
      {
        heading: 'Process Side (Shell)',
        rows: [
          { key: 'Inlet Temp',           value: '95.2°C',      status: 'normal' },
          { key: 'Outlet Temp',          value: '42.1°C',      status: 'normal' },
          { key: 'Mass Flow',            value: '18,400 kg/h', status: 'normal' },
          { key: 'Pressure',             value: '1.12 bar-a',  status: 'normal' },
        ],
      },
      {
        heading: 'Coolant Side (Tube)',
        rows: [
          { key: 'Coolant',              value: 'Cooling Water', status: 'normal' },
          { key: 'Inlet Temp',           value: '24°C',          status: 'normal' },
          { key: 'Outlet Temp',          value: '42°C',          status: 'normal' },
          { key: 'Flow Rate',            value: '320 m³/h',      status: 'normal' },
          { key: 'ΔT',                   value: '18°C',          status: 'normal' },
        ],
      },
      {
        heading: 'Mechanical',
        rows: [
          { key: 'Shell Ø',              value: '1,200 mm',    status: 'normal' },
          { key: 'Tube Count',           value: '860',         status: 'normal' },
          { key: 'Tube OD',              value: '25.4 mm',     status: 'normal' },
          { key: 'Tube Length',          value: '6,000 mm',    status: 'normal' },
          { key: 'Material',             value: 'CS / SS316L', status: 'normal' },
          { key: 'Design Pressure',      value: '10 bar-g',    status: 'normal' },
        ],
      },
    ],
  },

  'tray-stack': {
    title: 'Distillation Tray Stack',
    subtitle: 'Sieve Trays — 48 Total / 600 mm Spacing',
    schematic: '🟦',
    sections: [
      {
        heading: 'Tray Inventory',
        rows: [
          { key: 'Total Trays',          value: '48',          status: 'normal' },
          { key: 'Active Trays',         value: '42',          status: 'warning' },
          { key: 'Bypassed Trays',       value: '6',           status: 'warning' },
          { key: 'Tray Spacing',         value: '600 mm',      status: 'normal' },
          { key: 'Tower ID',             value: '3,200 mm',    status: 'normal' },
        ],
      },
      {
        heading: 'Hydraulics',
        rows: [
          { key: 'Jet Flood %',          value: '68%',         status: 'normal' },
          { key: 'Downcomer Backup',     value: '41%',         status: 'normal' },
          { key: 'ΔP / Tray (avg)',      value: '4.2 mbar',    status: 'normal' },
          { key: 'Total ΔP',             value: '201.6 mbar',  status: 'normal' },
          { key: 'Weir Height',          value: '50 mm',       status: 'normal' },
        ],
      },
      {
        heading: 'Efficiency',
        rows: [
          { key: 'Overall Tray Eff.',    value: '87.3%',       status: 'normal' },
          { key: 'Murphree (E_mv)',      value: '78.1%',       status: 'normal' },
          { key: 'Flooding Fraction',    value: '12%',         status: 'normal' },
          { key: 'Weeping Check',        value: 'PASS',        status: 'normal' },
        ],
      },
      {
        heading: 'Mechanical',
        rows: [
          { key: 'Tray Type',            value: 'Sieve',       status: 'normal' },
          { key: 'Hole Ø',               value: '12.7 mm',     status: 'normal' },
          { key: 'Hole Area / Tray',     value: '9.2%',        status: 'normal' },
          { key: 'Material',             value: 'SS304',       status: 'normal' },
          { key: 'Corrosion Allow.',     value: '3 mm',        status: 'normal' },
        ],
      },
    ],
  },

  reboiler: {
    title: 'Kettle Reboiler',
    subtitle: 'Kettle Type — Fired Heater Duty / Steam',
    schematic: '🟠',
    sections: [
      {
        heading: 'Thermal Performance',
        rows: [
          { key: 'Heat Duty',            value: '11.2 MW',     status: 'normal' },
          { key: 'Boil-up Ratio',        value: '3.8',         status: 'normal' },
          { key: 'Vaporisation Rate',    value: '22,100 kg/h', status: 'normal' },
          { key: 'U — Overall',          value: '520 W/m²·K',  status: 'normal' },
          { key: 'Area',                 value: '680 m²',      status: 'normal' },
        ],
      },
      {
        heading: 'Process Conditions',
        rows: [
          { key: 'Liquid Inlet Temp',    value: '162°C',       status: 'normal' },
          { key: 'Vapour Outlet Temp',   value: '187°C',       status: 'warning' },
          { key: 'Operating Pressure',   value: '1.8 bar-a',   status: 'normal' },
          { key: 'Residence Time',       value: '6.4 min',     status: 'normal' },
        ],
      },
      {
        heading: 'Steam / Heating Medium',
        rows: [
          { key: 'Steam Pressure',       value: '6.2 bar-g',   status: 'normal' },
          { key: 'Steam Temp',           value: '165°C',       status: 'normal' },
          { key: 'Steam Flow',           value: '14,800 kg/h', status: 'normal' },
          { key: 'Condensate Temp',      value: '160°C',       status: 'normal' },
        ],
      },
      {
        heading: 'Mechanical',
        rows: [
          { key: 'Shell Ø',              value: '1,800 mm',    status: 'normal' },
          { key: 'Tube Count',           value: '1,240',       status: 'normal' },
          { key: 'Tube Material',        value: 'SS316L',      status: 'normal' },
          { key: 'Design Temp',          value: '210°C',       status: 'normal' },
          { key: 'Design Pressure',      value: '12 bar-g',    status: 'normal' },
          { key: 'Inspection Due',       value: '2026-09-01',  status: 'warning' },
        ],
      },
    ],
  },
};

// ─── Modal ────────────────────────────────────────────────────────────────────

export default function DetailModal({ overlay, onClose }) {
  const data = overlay ? DETAIL_DATA[overlay.id] : null;

  // Close on Escape
  useEffect(() => {
    if (!overlay) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [overlay, onClose]);

  return (
    <AnimatePresence>
      {overlay && data && (
        <>
          {/* Backdrop */}
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="modal-panel"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            role="dialog"
            aria-modal="true"
            aria-label={data.title}
          >
            {/* Header */}
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-indicator" />
                <div>
                  <div className="modal-title mono">{data.title}</div>
                  <div className="modal-subtitle mono">{data.subtitle}</div>
                </div>
              </div>
              <button className="modal-close mono" onClick={onClose} aria-label="Close">✕</button>
            </div>

            {/* Divider */}
            <div className="modal-divider" />

            {/* Content */}
            <div className="modal-body">
              {data.sections.map((section) => (
                <div key={section.heading} className="modal-section">
                  <div className="modal-section-heading mono">{section.heading}</div>
                  <div className="modal-rows">
                    {section.rows.map((row) => (
                      <div key={row.key} className={`modal-row modal-row--${row.status}`}>
                        <span className="modal-row-key">{row.key}</span>
                        <span className="modal-row-value mono">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer actions */}
            <div className="modal-footer">
              <button className="modal-btn modal-btn--secondary mono">EXPORT PDF</button>
              <button className="modal-btn modal-btn--primary mono">VIEW TREND →</button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
