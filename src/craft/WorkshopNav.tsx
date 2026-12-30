import { Archive, BookOpen, Calendar, Home, LayoutGrid, Sparkles } from 'lucide-react';

export type AppSection = 'home' | 'calendar' | 'photo-merge' | 'guide';

interface WorkshopNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onOpenClientArchive: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Craft Zone', icon: Home },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'photo-merge', label: 'Photo Merge Frame', icon: LayoutGrid },
  { id: 'guide', label: 'Print Guide', icon: BookOpen },
];

export function WorkshopNav({
  activeSection,
  onNavigate,
  onOpenClientArchive,
}: WorkshopNavProps) {
  return (
    <header className="cz-navbar no-print">
      <button
        type="button"
        className="cz-brand"
        onClick={() => onNavigate('home')}
        title="Go to Craft Zone Home"
      >
        <span className="cz-brand-badge" aria-hidden="true">
          <Sparkles size={14} />
        </span>
        <span className="cz-brand-copy">
          <strong>Craft Zone</strong>
          <small>Atelier Paperie</small>
        </span>
      </button>

      <nav className="cz-nav-links" aria-label="Workshop navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              className={`cz-nav-link ${isActive ? 'is-active' : ''}`}
              onClick={() => onNavigate(id)}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="cz-nav-right">
        <button
          type="button"
          className="cw-btn cw-btn-subtle cz-archive-btn"
          onClick={onOpenClientArchive}
          title="Open the on-hold client magazine project safely archived here"
        >
          <Archive size={13} />
          <span>On-Hold Project</span>
        </button>
      </div>
    </header>
  );
}
