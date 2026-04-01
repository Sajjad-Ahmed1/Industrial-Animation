import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BootSequence from './components/BootSequence';
import Sidebar from './components/Sidebar';
import FooterConsole from './components/FooterConsole';
import DistillationTowerView from './components/DistillationTowerView';
import TechnicalSpecs from './components/TechnicalSpecs';
import YieldChart from './components/YieldChart';
import PageFooter from './components/PageFooter';
import AnalyticsView from './components/AnalyticsView';
import MaintenanceView from './components/MaintenanceView';
import SensorsView from './components/SensorsView';
import './index.css';

// ─── Transition variants ──────────────────────────────────────────────────────
// Outgoing: fade out + slight scale down
// Incoming: fade in + slide up from 24px below

const PAGE_VARIANTS = {
  initial:  { opacity: 0, y: 24 },
  animate:  { opacity: 1, y: 0,  transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
  exit:     { opacity: 0, y: -8, transition: { duration: 0.22, ease: 'easeIn' } },
};

// ─── Home view (tower + below-fold content) ───────────────────────────────────

function HomeView({ bootDone }) {
  return (
    <>
      <DistillationTowerView bootDone={bootDone} />
      <div className="below-fold">
        <TechnicalSpecs />
        <YieldChart />
        <PageFooter />
      </div>
    </>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [bootDone,  setBootDone]  = useState(false);
  const [activeTab, setActiveTab] = useState('home');

  const handleBootComplete = useCallback(() => setBootDone(true), []);
  const handleTabChange    = useCallback((tab) => {
    setActiveTab(tab);
    // Reset scroll to top on tab switch
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <>
      {/* Boot terminal */}
      <BootSequence onComplete={handleBootComplete} />

      <div className="dashboard">
        <Sidebar
          bootDone={bootDone}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />

        <main className="dashboard-main">
          {/*
            AnimatePresence mode="wait" ensures the exiting page fully fades out
            before the entering page starts its slide-up animation.
          */}
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div key="home" variants={PAGE_VARIANTS}
                initial="initial" animate="animate" exit="exit">
                <HomeView bootDone={bootDone} />
              </motion.div>
            )}

            {activeTab === 'analytics' && (
              <motion.div key="analytics" variants={PAGE_VARIANTS}
                initial="initial" animate="animate" exit="exit">
                <AnalyticsView />
              </motion.div>
            )}

            {activeTab === 'maintenance' && (
              <motion.div key="maintenance" variants={PAGE_VARIANTS}
                initial="initial" animate="animate" exit="exit">
                <MaintenanceView />
              </motion.div>
            )}

            {activeTab === 'sensors' && (
              <motion.div key="sensors" variants={PAGE_VARIANTS}
                initial="initial" animate="animate" exit="exit">
                <SensorsView />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <FooterConsole bootDone={bootDone} />
      </div>
    </>
  );
}
