import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  Heart,
  LayoutGrid,
  Scissors,
  Sparkles,
  Sticker,
} from 'lucide-react';
import { loadCalendarProject } from './calendarDb';
import { loadDuoTrioProject } from './duoTrioDb';
import type { AppSection } from './WorkshopNav';

interface CraftZoneHomeProps {
  onNavigate: (section: AppSection) => void;
}

export function CraftZoneHome({ onNavigate }: CraftZoneHomeProps) {
  const [stats, setStats] = useState({
    calPhotos: 0,
    calStickers: 0,
    framePhotos: 0,
    frameMode: 'Trio',
  });

  useEffect(() => {
    let active = true;
    (async () => {
      const [cal, frame] = await Promise.all([
        loadCalendarProject(),
        loadDuoTrioProject(),
      ]);
      if (!active) return;
      setStats({
        calPhotos: cal ? cal.months.filter((m) => Boolean(m.photo)).length : 0,
        calStickers: cal
          ? cal.months.reduce((sum, m) => sum + (m.stickers?.length ?? 0), 0)
          : 12,
        framePhotos: frame
          ? frame.slots.slice(0, frame.mode === 'duo' ? 2 : 3).filter(Boolean).length
          : 0,
        frameMode: frame?.mode === 'duo' ? 'Duo' : 'Trio',
      });
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="cz-home">
      <div className="cz-home-inner">
        {/* Hero */}
        <section className="cz-hero">
          <span className="cz-eyebrow">
            <Sparkles size={12} />
            <span>Personal Stationery &amp; Print Studio</span>
          </span>
          <h1 className="cz-hero-title">Welcome to your Craft Zone</h1>
          <p className="cz-hero-sub">
            A cozy little corner to design printable 2027 mini calendars, merge Duo &amp; Trio
            photo strips, decorate with stickers, and save everything ready to cut &amp; keep.
          </p>
          <div className="cz-hero-actions">
            <button
              type="button"
              className="cw-btn cw-btn-primary cz-hero-cta"
              onClick={() => onNavigate('calendar')}
            >
              <Calendar size={15} />
              <span>Open 2027 Calendar</span>
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              className="cw-btn cw-btn-soft cz-hero-cta"
              onClick={() => onNavigate('photo-merge')}
            >
              <LayoutGrid size={15} />
              <span>Open Photo Merge Frame</span>
            </button>
          </div>
        </section>

        {/* Quick Live Status Strip */}
        <section className="cz-stats-strip" aria-label="Workshop progress">
          <div className="cz-stat-card">
            <span className="cz-stat-icon is-rose">
              <Camera size={15} />
            </span>
            <div>
              <strong>{stats.calPhotos} / 12</strong>
              <small>Calendar photos added</small>
            </div>
          </div>
          <div className="cz-stat-card">
            <span className="cz-stat-icon is-blue">
              <Sticker size={15} />
            </span>
            <div>
              <strong>{stats.calStickers} placed</strong>
              <small>Stickers on your cards</small>
            </div>
          </div>
          <div className="cz-stat-card">
            <span className="cz-stat-icon is-sage">
              <LayoutGrid size={15} />
            </span>
            <div>
              <strong>
                {stats.framePhotos} / {stats.frameMode === 'Duo' ? 2 : 3}
              </strong>
              <small>{stats.frameMode} frame photos</small>
            </div>
          </div>
          <div className="cz-stat-card">
            <span className="cz-stat-icon is-butter">
              <Scissors size={15} />
            </span>
            <div>
              <strong>1 Page PDF</strong>
              <small>Print &amp; trim ready</small>
            </div>
          </div>
        </section>

        {/* Main Studio Sections Grid */}
        <section className="cz-sections">
          <div className="cz-section-head">
            <h2>Workshop Sections</h2>
            <span>Pick a project to start crafting</span>
          </div>

          <div className="cz-cards-grid">
            {/* Calendar Card */}
            <button
              type="button"
              className="cz-feature-card"
              onClick={() => onNavigate('calendar')}
            >
              <div className="cz-card-art cz-art-calendar" aria-hidden="true">
                <div className="cz-mini-sheet">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <span key={i} className="cz-mini-cal-card">
                      <i className="cz-mc-photo" />
                      <i className="cz-mc-line" />
                      <i className="cz-mc-line short" />
                    </span>
                  ))}
                </div>
              </div>
              <div className="cz-card-copy">
                <span className="cz-card-tag">Featured · Printable PDF</span>
                <h3>2027 Mini Calendar</h3>
                <p>
                  All 12 monthly cards on a single A4 or Letter sheet. Pick Side Left, Side Right,
                  Ticket Card corners, 6 fonts, and decorate with 30 draggable stickers.
                </p>
                <span className="cz-card-link">
                  <span>Open Calendar</span>
                  <ArrowRight size={14} />
                </span>
              </div>
            </button>

            {/* Photo Merge Frame Card */}
            <button
              type="button"
              className="cz-feature-card"
              onClick={() => onNavigate('photo-merge')}
            >
              <div className="cz-card-art cz-art-merge" aria-hidden="true">
                <div className="cz-mini-strip">
                  <i />
                  <i />
                  <i />
                  <span>little moments</span>
                </div>
                <div className="cz-mini-duo">
                  <i />
                  <i />
                </div>
              </div>
              <div className="cz-card-copy">
                <span className="cz-card-tag">3-in-1 / 2-in-1 · 300 DPI Print</span>
                <h3>Photo Merge Frame</h3>
                <p>
                  Upload 2 or 3 photos, automatically slice them into equal 1 cm vertical strips,
                  interleave them alternatively (A1, B1, C1…), watch step-by-step, and print at 1:1
                  scale.
                </p>
                <span className="cz-card-link">
                  <span>Open Photo Merge Frame</span>
                  <ArrowRight size={14} />
                </span>
              </div>
            </button>

            {/* Print & Cut Guide Card */}
            <button
              type="button"
              className="cz-feature-card cz-feature-compact"
              onClick={() => onNavigate('guide')}
            >
              <div className="cz-card-art cz-art-guide" aria-hidden="true">
                <span className="cz-guide-icon">
                  <BookOpen size={28} strokeWidth={1.5} />
                </span>
              </div>
              <div className="cz-card-copy">
                <span className="cz-card-tag">Tips &amp; Specs</span>
                <h3>Print &amp; Cut Guide</h3>
                <p>
                  Best cardstock GSM, sticker paper tips, exact print settings for crisp pastels,
                  and neat DIY cutting tricks.
                </p>
                <span className="cz-card-link">
                  <span>Read Guide</span>
                  <ArrowRight size={14} />
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* Future Ideas Shelf */}
        <section className="cz-ideas-shelf">
          <div className="cz-section-head">
            <h2>Next on the Craft Table</h2>
            <span>Ideas you can add whenever you want</span>
          </div>
          <div className="cz-ideas-grid">
            <div className="cz-idea-tile">
              <Heart size={15} />
              <div>
                <strong>Mini Keepsake Box</strong>
                <small>Foldable template to store your 12 cut cards</small>
              </div>
            </div>
            <div className="cz-idea-tile">
              <Sticker size={15} />
              <div>
                <strong>Printable Sticker Sheet</strong>
                <small>Full A4 kiss-cut sheet of your favorite stickers</small>
              </div>
            </div>
            <div className="cz-idea-tile">
              <Scissors size={15} />
              <div>
                <strong>Bookmarks &amp; Gift Tags</strong>
                <small>Aesthetic photo bookmarks &amp; ribbon tags</small>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
