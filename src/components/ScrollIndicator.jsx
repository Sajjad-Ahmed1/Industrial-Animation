import { motion, AnimatePresence } from 'framer-motion';
import './ScrollIndicator.css';

export default function ScrollIndicator({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="scroll-indicator"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <span className="scroll-indicator-label mono">CONTINUE SCROLLING</span>

          <div className="scroll-indicator-arrows">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="scroll-indicator-chevron"
                animate={{ opacity: [0.2, 1, 0.2], y: [0, 4, 0] }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  delay: i * 0.22,
                  ease: 'easeInOut',
                }}
              >
                <svg viewBox="0 0 16 10" fill="none">
                  <polyline
                    points="1,1 8,9 15,1"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.div>
            ))}
          </div>

          <span className="scroll-indicator-sub mono">Technical Reports ↓</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
