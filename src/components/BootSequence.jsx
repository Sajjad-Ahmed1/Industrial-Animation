import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './BootSequence.css';

const BOOT_LINES = [
  { text: 'BIOS v4.2.1 — Industrial Control Systems',   delay: 0,    color: 'dim' },
  { text: 'CPU: Quad-Core DSP @ 3.4GHz ... OK',         delay: 220,  color: 'normal' },
  { text: 'RAM: 32768 MB ECC ... OK',                   delay: 380,  color: 'normal' },
  { text: 'PLC RACK [SLOT 0-7] ... ONLINE',             delay: 560,  color: 'normal' },
  { text: '────────────────────────────────────────',   delay: 720,  color: 'dim' },
  { text: 'INITIALIZING DIGITAL TWIN KERNEL ...',       delay: 900,  color: 'blue' },
  { text: 'MOUNTING SENSOR ARRAY [CDU-04] ... OK',      delay: 1100, color: 'normal' },
  { text: 'CALIBRATING PRESSURE TRANSMITTERS ... OK',   delay: 1260, color: 'normal' },
  { text: 'CALIBRATING THERMOCOUPLE GRID ... OK',       delay: 1400, color: 'normal' },
  { text: 'LOADING FRAME ASSET MANIFEST ... OK',        delay: 1550, color: 'normal' },
  { text: 'ESTABLISHING SCADA DATA FEED ... OK',        delay: 1700, color: 'normal' },
  { text: 'VERIFYING INTEGRITY CHECKSUMS ... OK',       delay: 1850, color: 'normal' },
  { text: '────────────────────────────────────────',   delay: 1980, color: 'dim' },
  { text: '⬤  UNIT CDU-04 — ALL SYSTEMS NOMINAL',      delay: 2100, color: 'green' },
  { text: '⬤  DIGITAL TWIN ONLINE',                    delay: 2260, color: 'blue' },
];

export default function BootSequence({ onComplete }) {
  const [visibleLines, setVisibleLines] = useState([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timers = BOOT_LINES.map((line, i) =>
      setTimeout(() => {
        setVisibleLines((prev) => [...prev, i]);
      }, line.delay)
    );

    // Hold for a beat after last line, then exit
    const exitTimer = setTimeout(() => {
      setDone(true);
      setTimeout(onComplete, 700);
    }, BOOT_LINES[BOOT_LINES.length - 1].delay + 600);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(exitTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="boot-overlay"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
        >
          <div className="boot-inner">
            <div className="boot-logo">
              <span className="boot-logo-text mono">CDU-04</span>
              <span className="boot-logo-sub mono">DIGITAL TWIN CONTROL SYSTEM</span>
            </div>

            <div className="boot-terminal">
              {BOOT_LINES.map((line, i) => (
                <motion.div
                  key={i}
                  className={`boot-line boot-line--${line.color}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={visibleLines.includes(i) ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.18 }}
                >
                  <span className="boot-prompt mono">
                    {line.color !== 'dim' && line.text[0] !== '─' ? '> ' : '  '}
                  </span>
                  <span className="mono">{line.text}</span>
                </motion.div>
              ))}

              {/* Blinking cursor */}
              <motion.span
                className="boot-cursor mono"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
              >
                █
              </motion.span>
            </div>

            <div className="boot-progress-wrap">
              <motion.div
                className="boot-progress-fill"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{
                  duration: (BOOT_LINES[BOOT_LINES.length - 1].delay + 200) / 1000,
                  ease: 'linear',
                }}
              />
            </div>
          </div>

          {/* Vertical scan sweep */}
          <motion.div
            className="boot-sweep"
            initial={{ top: '-4px' }}
            animate={{ top: '100%' }}
            transition={{
              duration: (BOOT_LINES[BOOT_LINES.length - 1].delay + 200) / 1000,
              ease: 'linear',
              repeat: Infinity,
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
