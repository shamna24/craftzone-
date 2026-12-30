import { useEffect, useState } from 'react';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { CraftWorkshop } from './craft/CraftWorkshop';
import { CraftZoneHome } from './craft/CraftZoneHome';
import { PrintGuidePage } from './craft/PrintGuidePage';
import { StripMergeStudio } from './craft/StripMergeStudio';
import { WorkshopNav, type AppSection } from './craft/WorkshopNav';
import MagazineApp from './MagazineApp';
import './craft/craftZone.css';

function readSectionFromHash(): AppSection {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'calendar') return 'calendar';
  if (hash === 'photo-merge' || hash === 'frame') return 'photo-merge';
  if (hash === 'guide' || hash === 'print-guide') return 'guide';
  return 'home';
}

export default function App() {
  const [section, setSection] = useState<AppSection>(() => readSectionFromHash());
  const [showClientArchive, setShowClientArchive] = useState(false);
  const [frameSidebarOpen, setFrameSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );

  // Sync browser Back/Forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setShowClientArchive(false);
      setSection(readSectionFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (next: AppSection) => {
    setShowClientArchive(false);
    setSection(next);
    const nextHash = next === 'home' ? '#craft-zone' : `#${next}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
  };

  if (showClientArchive) {
    return (
      <>
        <button
          type="button"
          className="no-print"
          onClick={() => setShowClientArchive(false)}
          style={{
            position: 'fixed',
            bottom: 18,
            left: 18,
            zIndex: 999,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 999,
            background: '#3a2d29',
            color: '#fdf9f4',
            fontSize: 12.5,
            fontWeight: 500,
            boxShadow: '0 10px 24px -10px rgba(34, 24, 18, 0.45)',
          }}
        >
          <ArrowLeft size={14} />
          <span>Back to Craft Zone</span>
        </button>
        <MagazineApp />
      </>
    );
  }

  return (
    <div className="cz-shell">
      <WorkshopNav
        activeSection={section}
        onNavigate={navigate}
        onOpenClientArchive={() => setShowClientArchive(true)}
      />

      <div className="cz-page-content">
        {section === 'home' && <CraftZoneHome onNavigate={navigate} />}

        {section === 'calendar' && <CraftWorkshop embedded />}

        {section === 'photo-merge' && (
          <div className="cw-app is-embedded">
            <header className="cw-topbar cw-topbar-embedded no-print">
              <div className="cw-topbar-left">
                <button
                  type="button"
                  className="cw-icon-btn cw-drawer-toggle"
                  onClick={() => setFrameSidebarOpen((v) => !v)}
                  title={frameSidebarOpen ? 'Hide studio panel' : 'Open studio panel'}
                  aria-label={frameSidebarOpen ? 'Hide studio panel' : 'Open studio panel'}
                >
                  <SlidersHorizontal size={16} />
                </button>
                <span className="cw-pill-stat">
                  Duo / Trio Optical-Illusion Strip Merger (1 cm Strips)
                </span>
              </div>
              <span className="cw-save-indicator">True 300 DPI · 1:1 scale print</span>
            </header>
            <StripMergeStudio
              sidebarOpen={frameSidebarOpen}
              onCloseSidebarMobile={() => setFrameSidebarOpen(false)}
            />
          </div>
        )}

        {section === 'guide' && <PrintGuidePage onNavigate={navigate} />}
      </div>
    </div>
  );
}
