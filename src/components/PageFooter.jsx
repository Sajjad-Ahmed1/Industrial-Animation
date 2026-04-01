import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import './PageFooter.css';

const FOOTER_LINKS = [
  { heading: 'Platform', links: ['Digital Twin', 'Process Simulation', 'SCADA Integration', 'Predictive Maintenance'] },
  { heading: 'Standards', links: ['ISO 15926', 'IEC 61511 (SIL)', 'API 510 / 570 / 653', 'ASME Sec. VIII'] },
  { heading: 'Support',   links: ['Documentation', 'Change Management', 'Training & Certification', 'Contact Engineering'] },
];

export default function PageFooter() {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <footer className="page-footer" ref={ref}>
      {/* Top divider line animation */}
      <motion.div
        className="footer-top-line"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 1.0, ease: 'easeOut' }}
      />

      <div className="footer-inner">
        {/* Brand column */}
        <motion.div
          className="footer-brand"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="footer-logo">
            <div className="footer-logo-mark">
              <svg viewBox="0 0 32 32" fill="none">
                <polygon
                  points="16,2 20,10 29,11.5 22.5,18 24,27 16,23 8,27 9.5,18 3,11.5 12,10"
                  stroke="#00D1FF"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  fill="none"
                />
                <circle cx="16" cy="16" r="3" fill="#00D1FF" opacity="0.7" />
              </svg>
            </div>
            <div className="footer-logo-text">
              <span className="footer-company mono">VERTEX ENERGY</span>
              <span className="footer-tagline mono">Industrial Digital Twin Platform</span>
            </div>
          </div>

          <p className="footer-desc">
            Advanced process simulation and real-time Digital Twin solutions
            for the oil, gas, and petrochemical industry. Built to API, ASME, and IEC standards.
          </p>

          {/* Status indicators */}
          <div className="footer-status-row">
            <div className="footer-status-item">
              <span className="footer-status-dot footer-status-dot--green" />
              <span className="mono">All Systems Operational</span>
            </div>
            <div className="footer-status-item">
              <span className="footer-status-dot footer-status-dot--blue" />
              <span className="mono">CDU-04 Online</span>
            </div>
          </div>
        </motion.div>

        {/* Link columns */}
        {FOOTER_LINKS.map((col, ci) => (
          <motion.div
            key={col.heading}
            className="footer-col"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.25 + ci * 0.08 }}
          >
            <span className="footer-col-heading mono">{col.heading}</span>
            <ul className="footer-col-links">
              {col.links.map((link) => (
                <li key={link}>
                  <a href="#" className="footer-link" onClick={(e) => e.preventDefault()}>
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      {/* Bottom bar */}
      <motion.div
        className="footer-bottom"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <div className="footer-bottom-inner">
          <span className="mono footer-copyright">
            © 2026 Vertex Energy — Industrial Digital Twin Platform. All rights reserved.
          </span>
          <div className="footer-bottom-tags">
            <span className="footer-badge mono">ISO 9001:2015</span>
            <span className="footer-badge mono">ATEX Certified</span>
            <span className="footer-badge mono">IEC 61511 SIL-2</span>
          </div>
          <span className="mono footer-build">
            BUILD 2026.03 &nbsp;|&nbsp; CDU-04 v4.2.1
          </span>
        </div>
      </motion.div>
    </footer>
  );
}
