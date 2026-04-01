import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import './TechnicalSpecs.css';

// ─── Spec Data ────────────────────────────────────────────────────────────────

const SPEC_GROUPS = [
  {
    id: 'shell',
    title: 'Tower Shell',
    icon: '⬡',
    accent: 'blue',
    specs: [
      { key: 'Material of Construction', value: 'Carbon Steel (A516 Gr.70)' },
      { key: 'Internal Lining',          value: 'Stainless Steel 316L Clad' },
      { key: 'Total Height',             value: '42,000 mm (42 m)' },
      { key: 'Shell Inside Diameter',    value: '3,200 mm' },
      { key: 'Shell Thickness',          value: '28 mm' },
      { key: 'Design Pressure',          value: '5.0 MPa-g' },
      { key: 'Design Temperature',       value: '250°C' },
      { key: 'Operating Pressure',       value: '1.8 bar-a (Top)' },
      { key: 'Corrosion Allowance',      value: '3.2 mm' },
      { key: 'Empty Weight',             value: '184,000 kg' },
    ],
  },
  {
    id: 'internals',
    title: 'Tower Internals',
    icon: '⊟',
    accent: 'blue',
    specs: [
      { key: 'Tray Type',                value: 'Sieve Tray' },
      { key: 'Total Tray Count',         value: '48 Trays' },
      { key: 'Tray Spacing',             value: '600 mm' },
      { key: 'Tray Material',            value: 'SS 304' },
      { key: 'Tray Thickness',           value: '2.5 mm' },
      { key: 'Hole Diameter',            value: '12.7 mm' },
      { key: 'Hole Area Ratio',          value: '9.2%' },
      { key: 'Weir Height',              value: '50 mm' },
      { key: 'Downcomer Clearance',      value: '38 mm' },
      { key: 'Flooding Design Basis',    value: '80% Jet Flood' },
    ],
  },
  {
    id: 'process',
    title: 'Process Design',
    icon: '◈',
    accent: 'blue',
    specs: [
      { key: 'Feed Rate (Design)',        value: '18,500 kg/h' },
      { key: 'Feed Temperature',          value: '162°C (Partial Vapour)' },
      { key: 'Reflux Ratio',              value: '3.84 (L/D)' },
      { key: 'Boil-up Ratio',             value: '3.8 (V/B)' },
      { key: 'Top Product Rate',          value: '4,200 kg/h' },
      { key: 'Bottom Product Rate',       value: '6,800 kg/h' },
      { key: 'Feed Stage',                value: 'Tray 24 (from top)' },
      { key: 'Number of Stages (theor.)', value: '32 NTS' },
      { key: 'Overall Tray Efficiency',   value: '87.3%' },
      { key: 'Min. Reflux Ratio (Rmin)',  value: '2.61' },
    ],
  },
  {
    id: 'instruments',
    title: 'Instrumentation',
    icon: '◉',
    accent: 'orange',
    specs: [
      { key: 'Pressure Transmitters',    value: '12 PT (4–20 mA HART)' },
      { key: 'Temperature Elements',     value: '36 TT (Type K / J TC)' },
      { key: 'Flow Transmitters',        value: '8 FT (Coriolis + DP)' },
      { key: 'Level Transmitters',       value: '6 LT (Guided Wave Radar)' },
      { key: 'Analyser (Online)',        value: '2 × NIR Composition Analyser' },
      { key: 'Vibration Monitors',       value: '4 × VSM (Pump Skid)' },
      { key: 'Control Valves',           value: '14 CV (Pneumatic, ANSI 300)' },
      { key: 'DCS System',               value: 'Honeywell Experion PKS R530' },
      { key: 'Safety System (SIS)',      value: 'Triconex TRICON v11.3' },
      { key: 'Fieldbus Protocol',        value: 'FOUNDATION Fieldbus H1' },
    ],
  },
  {
    id: 'safety',
    title: 'Safety & Relief',
    icon: '⚠',
    accent: 'orange',
    specs: [
      { key: 'PSV Count',                value: '6 × PSV (API 520/521)' },
      { key: 'PSV Set Pressure',         value: '4.8 MPa-g (Top) / 5.2 MPa-g (Bot)' },
      { key: 'Rupture Disc',             value: '2 × RD upstream of PSV' },
      { key: 'Blowdown System',          value: 'Closed Blowdown (CBD)' },
      { key: 'Fire & Gas Detection',     value: 'Flame (UV/IR) + Gas (Cat. Bead)' },
      { key: 'Emergency Shutdown',       value: 'ESD Level 2 (IEC 61511 SIL-2)' },
      { key: 'Fireproofing',             value: 'Intumescent Coating (2 hr rating)' },
      { key: 'Grounding System',         value: 'Multi-point, < 1 Ω' },
      { key: 'Area Classification',      value: 'ATEX Zone 1 (Gas Group IIA T3)' },
      { key: 'Inspection Interval',      value: 'API 510 — 3 yr External / 6 yr Internal' },
    ],
  },
  {
    id: 'mechanical',
    title: 'Mechanical & Civil',
    icon: '⬣',
    accent: 'blue',
    specs: [
      { key: 'Foundation Type',          value: 'Octagonal Concrete Skirt' },
      { key: 'Skirt Height',             value: '3,000 mm' },
      { key: 'Anchor Bolts',             value: '24 × M48 (Grade 8.8)' },
      { key: 'Wind Load (Design)',       value: '160 km/h (3-sec gust)' },
      { key: 'Seismic Zone',             value: 'Zone II — UBC 1997' },
      { key: 'Insulation Type',          value: 'Mineral Wool (100 mm)' },
      { key: 'Cladding',                 value: 'Stucco-embossed Aluminium' },
      { key: 'Platform Levels',          value: '7 × Grating Platforms' },
      { key: 'Nozzle Standard',          value: 'ASME B16.5 (Cl. 150–600)' },
      { key: 'Fabrication Code',         value: 'ASME Sec. VIII Div. 1' },
    ],
  },
];

// ─── Spec Card ────────────────────────────────────────────────────────────────

function SpecCard({ group, index }) {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      className={`spec-card spec-card--${group.accent}`}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, ease: 'easeOut', delay: (index % 3) * 0.1 }}
    >
      <div className="spec-card-header">
        <span className="spec-card-icon">{group.icon}</span>
        <span className="spec-card-title mono">{group.title}</span>
      </div>
      <div className="spec-card-rows">
        {group.specs.map((s) => (
          <div key={s.key} className="spec-row">
            <span className="spec-key">{s.key}</span>
            <span className="spec-value mono">{s.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────

export default function TechnicalSpecs() {
  const headRef    = useRef(null);
  const headInView = useInView(headRef, { once: true, margin: '-40px' });

  return (
    <section className="technical-specs" id="technical-specs">
      {/* Section header */}
      <div className="specs-header" ref={headRef}>
        <motion.div
          className="specs-header-line"
          initial={{ scaleX: 0 }}
          animate={headInView ? { scaleX: 1 } : {}}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
        <motion.div
          className="specs-header-text"
          initial={{ opacity: 0, y: 20 }}
          animate={headInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <span className="specs-eyebrow mono">CDU-04 // UNIT DATASHEET</span>
          <h2 className="specs-title">Technical Specifications</h2>
          <p className="specs-desc">
            Full engineering datasheet for the atmospheric distillation column.
            All values reflect design-basis conditions per IEC/ASME/API standards.
          </p>
        </motion.div>
        <motion.div
          className="specs-header-line specs-header-line--right"
          initial={{ scaleX: 0 }}
          animate={headInView ? { scaleX: 1 } : {}}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
        />
      </div>

      {/* Grid */}
      <div className="specs-grid">
        {SPEC_GROUPS.map((group, i) => (
          <SpecCard key={group.id} group={group} index={i} />
        ))}
      </div>
    </section>
  );
}
