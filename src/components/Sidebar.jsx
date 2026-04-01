import { useState } from 'react';
import { motion } from 'framer-motion';
// activeTab and onTabChange are now controlled by App
import './Sidebar.css';

const NAV_ITEMS = [
  {
    id: 'home',
    label: 'Home',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12L12 3l9 9" />
        <path d="M9 21V12h6v9" />
        <rect x="3" y="12" width="18" height="9" rx="0" fill="none" />
        <path d="M3 21h18" />
      </svg>
    ),
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
  {
    id: 'maintenance',
    label: 'Maintenance',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  },
  {
    id: 'sensors',
    label: 'Sensors',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="2" />
        <path d="M16.24 7.76a6 6 0 0 1 0 8.49" />
        <path d="M7.76 16.24a6 6 0 0 1 0-8.49" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        <path d="M4.93 19.07a10 10 0 0 1 0-14.14" />
      </svg>
    ),
  },
];

const SIDEBAR_VARIANTS = {
  hidden: { x: -80, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 24,
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const ITEM_VARIANTS = {
  hidden: { x: -20, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 260, damping: 20 } },
};

export default function Sidebar({ bootDone, activeTab, onTabChange }) {
  const [hovered, setHovered] = useState(null);
  const active = activeTab;

  return (
    <motion.aside
      className="sidebar"
      variants={SIDEBAR_VARIANTS}
      initial="hidden"
      animate={bootDone ? 'visible' : 'hidden'}
    >
      {/* Logo mark */}
      <motion.div className="sidebar-brand" variants={ITEM_VARIANTS}>
        <div className="sidebar-brand-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
      </motion.div>

      {/* Divider */}
      <motion.div className="sidebar-divider" variants={ITEM_VARIANTS} />

      {/* Nav items */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id;
          return (
            <motion.button
              key={item.id}
              className={`sidebar-item ${isActive ? 'sidebar-item--active' : ''}`}
              variants={ITEM_VARIANTS}
              onClick={() => onTabChange(item.id)}
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}
              aria-label={item.label}
            >
              {/* Active indicator bar */}
              {isActive && (
                <motion.div
                  className="sidebar-active-bar"
                  layoutId="sidebar-active-bar"
                  transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                />
              )}

              {/* Icon */}
              <div className="sidebar-icon">{item.icon}</div>

              {/* Tooltip */}
              {hovered === item.id && (
                <motion.div
                  className="sidebar-tooltip mono"
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {item.label}
                  <div className="sidebar-tooltip-arrow" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Bottom status dot */}
      <motion.div className="sidebar-status" variants={ITEM_VARIANTS}>
        <div className="sidebar-status-dot" />
        <span className="mono sidebar-status-text">LIVE</span>
      </motion.div>
    </motion.aside>
  );
}
