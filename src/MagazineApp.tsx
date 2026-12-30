import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { BookCategory, LibrarySettings, MagazineBook } from './types';
import { DEFAULT_SETTINGS, SEED_BOOKS } from './data/seedLibrary';
import {
  deleteBookFromDB,
  exportLibraryBackup,
  loadAllBooks,
  loadSettings,
  saveAllBooks,
  saveBook,
  saveSettings,
} from './utils/db';
import { BookshelfView } from './components/BookshelfView';
import { MagazineReader } from './components/MagazineReader';
import { BookStudioModal } from './components/BookStudioModal';
import { SettingsModal } from './components/SettingsModal';

const FILTER_TABS: ('All' | 'Favorites' | BookCategory)[] = [
  'All',
  'Favorites',
  'Ceremonies',
  'Celebrations',
  'Escapes',
  'Portraits',
  'Everyday',
];

export default function App() {
  const [books, setBooks] = useState<MagazineBook[]>(SEED_BOOKS);
  const [settings, setSettings] = useState<LibrarySettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  const [activeFilter, setActiveFilter] = useState<(typeof FILTER_TABS)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [readingBookId, setReadingBookId] = useState<string | null>(null);
  const [studioState, setStudioState] = useState<{ open: boolean; book: MagazineBook | null }>({
    open: false,
    book: null,
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2800);
  };

  // Load persisted library & settings from IndexedDB on first mount
  useEffect(() => {
    let active = true;
    (async () => {
      const [storedBooks, storedSettings] = await Promise.all([loadAllBooks(), loadSettings()]);
      if (!active) return;

      if (storedBooks.length > 0) {
        // Merge newly added seed volumes & enrich seed books with new metadata (e.g. external album link)
        const seedById = new Map(SEED_BOOKS.map((sb) => [sb.id, sb]));
        let changed = false;
        const enriched = storedBooks.map((b) => {
          const seed = seedById.get(b.id);
          if (!seed) return b;
          let nextBook = b;
          if (seed.externalGalleryUrl && !b.externalGalleryUrl) {
            changed = true;
            nextBook = {
              ...nextBook,
              externalGalleryUrl: seed.externalGalleryUrl,
              externalGalleryLabel: seed.externalGalleryLabel,
            };
          }
          // Auto-refresh non-custom Hyderabad seed book when we publish curated layout updates
          if (b.id === 'book-hyderabad' && !b.isCustom && (b.updatedAt || 0) < seed.updatedAt) {
            changed = true;
            nextBook = {
              ...nextBook,
              pages: seed.pages,
              updatedAt: seed.updatedAt,
            };
          }
          return nextBook;
        });
        const existingIds = new Set(enriched.map((b) => b.id));
        const missingSeeds = SEED_BOOKS.filter((sb) => !existingIds.has(sb.id));
        if (missingSeeds.length > 0 || changed) {
          await saveAllBooks([...enriched, ...missingSeeds]);
        }
        setBooks([...enriched, ...missingSeeds].sort((a, b) => a.createdAt - b.createdAt));
      } else {
        await saveAllBooks(SEED_BOOKS);
      }

      if (storedSettings) {
        // Always open on the vintage library bookcase shelf & migrate default brand name
        const nextTitle =
          !storedSettings.libraryTitle || storedSettings.libraryTitle === 'Maison Mémoire'
            ? 'Shahla Mémoire'
            : storedSettings.libraryTitle;
        const nextOwner =
          !storedSettings.ownerName || storedSettings.ownerName === 'Amina & Family'
            ? 'Shahla & Family'
            : storedSettings.ownerName;
        const migrated: LibrarySettings = {
          ...storedSettings,
          libraryTitle: nextTitle,
          ownerName: nextOwner,
          viewMode: 'bookshelf',
        };
        setSettings(migrated);
        if (
          storedSettings.viewMode !== 'bookshelf' ||
          storedSettings.libraryTitle !== nextTitle ||
          storedSettings.ownerName !== nextOwner
        ) {
          await saveSettings(migrated);
        }
      } else {
        await saveSettings(DEFAULT_SETTINGS);
      }
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((b) => {
      if (activeFilter === 'Favorites' && !b.isFavorite) return false;
      if (activeFilter !== 'All' && activeFilter !== 'Favorites' && b.category !== activeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
      );
    });
  }, [books, activeFilter, searchQuery]);

  const readingBook = useMemo(
    () => books.find((b) => b.id === readingBookId) || null,
    [books, readingBookId]
  );

  const totalMemories = useMemo(
    () => books.reduce((sum, b) => sum + b.pages.reduce((p, pg) => p + pg.photos.length, 0), 0),
    [books]
  );

  const totalPages = useMemo(
    () => books.reduce((sum, b) => sum + b.pages.length, 0),
    [books]
  );

  const featuredCenter = books.find((b) => b.id === 'book-wedding') || books[0];
  const featuredLeft = books.find((b) => b.id === 'book-lakshadweep') || books[1] || books[0];
  const featuredRight = books.find((b) => b.id === 'book-nikkah-day') || books[2] || books[0];

  const handleUpdateSettings = async (next: LibrarySettings) => {
    setSettings(next);
    await saveSettings(next);
  };

  const handleToggleSound = () => {
    handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled });
  };

  const handleSaveBook = async (saved: MagazineBook, openAfter = false) => {
    const exists = books.some((b) => b.id === saved.id);
    const next = exists
      ? books.map((b) => (b.id === saved.id ? saved : b))
      : [...books, saved];
    setBooks(next);
    await saveBook(saved);
    setStudioState({ open: false, book: null });
    showToast(exists ? `Saved changes to “${saved.title}”` : `Bound new volume “${saved.title}”`);
    if (openAfter) {
      setReadingBookId(saved.id);
    }
  };

  const handleDeleteBook = async (book: MagazineBook) => {
    const confirmed = window.confirm(`Remove “${book.title}” from your memory library?`);
    if (!confirmed) return;
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
    await deleteBookFromDB(book.id);
    if (readingBookId === book.id) setReadingBookId(null);
    showToast(`Removed “${book.title}”`);
  };

  const handleToggleFavorite = async (id: string) => {
    const target = books.find((b) => b.id === id);
    if (!target) return;
    const updated = { ...target, isFavorite: !target.isFavorite };
    setBooks((prev) => prev.map((b) => (b.id === id ? updated : b)));
    await saveBook(updated);
  };

  const handleToggleBookmark = async (bookId: string, pageIndex: number) => {
    const target = books.find((b) => b.id === bookId);
    if (!target) return;
    const has = target.bookmarks.includes(pageIndex);
    const updated: MagazineBook = {
      ...target,
      bookmarks: has
        ? target.bookmarks.filter((n) => n !== pageIndex)
        : [...target.bookmarks, pageIndex],
    };
    setBooks((prev) => prev.map((b) => (b.id === bookId ? updated : b)));
    await saveBook(updated);
    showToast(has ? 'Bookmark removed' : 'Spread bookmarked');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed.books) && parsed.books.length > 0) {
        setBooks(parsed.books);
        await saveAllBooks(parsed.books);
        if (parsed.settings) {
          setSettings(parsed.settings);
          await saveSettings(parsed.settings);
        }
        setSettingsOpen(false);
        showToast(`Imported ${parsed.books.length} magazines`);
      } else {
        showToast('Invalid backup file format');
      }
    } catch {
      showToast('Could not read backup file');
    }
  };

  const handleResetSample = async () => {
    const ok = window.confirm('Restore the curated sample editions? This adds back the original 6 volumes.');
    if (!ok) return;
    setBooks(SEED_BOOKS);
    await saveAllBooks(SEED_BOOKS);
    setSettingsOpen(false);
    showToast('Sample heirloom editions restored');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Editorial Top Header */}
      <header className="site-header">
        <button
          type="button"
          className="brand-mark"
          onClick={() => {
            setActiveFilter('All');
            setSearchQuery('');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span className="brand-monogram">
            {(settings.libraryTitle.trim()[0] || 'S').toUpperCase()}
          </span>
          <div>
            <div className="brand-text-title">{settings.libraryTitle}</div>
            <div className="brand-text-sub">{settings.librarySubtitle}</div>
          </div>
        </button>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn circle"
            title={settings.soundEnabled ? 'Mute page turn sound' : 'Enable page turn sound'}
            onClick={handleToggleSound}
            aria-label="Toggle sound"
          >
            {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            type="button"
            className="icon-btn circle"
            title="Library Atelier & Backup"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings"
          >
            <Settings size={16} />
          </button>
          <button
            type="button"
            className="btn-primary-editorial"
            onClick={() => setStudioState({ open: true, book: null })}
          >
            <Plus size={15} />
            <span>New Book</span>
          </button>
        </div>
      </header>

      {/* Dark-Academia Editorial Hero Section above the Vintage Library Bookcase */}
      <section className="hero-section">
        <div>
          <div className="hero-eyebrow">{settings.ownerName}</div>
          <h1 className="hero-title">
            Every memory, <em>bound</em> like a magazine.
          </h1>
          <p className="hero-subtitle">
            An intimate digital library where your wedding, nikkah morning, sangeeth lights, and
            island escapes live inside tactile heirloom volumes — turn every page by hand, exactly
            like real glossy paper.
          </p>
          <div className="hero-cta-row">
            {featuredCenter && (
              <button
                type="button"
                className="btn-primary-editorial"
                onClick={() => setReadingBookId(featuredCenter.id)}
              >
                <BookOpen size={15} />
                <span>Open {featuredCenter.title}</span>
              </button>
            )}
            <button
              type="button"
              className="btn-secondary-editorial"
              onClick={() => setStudioState({ open: true, book: null })}
            >
              <Sparkles size={14} />
              <span>Create a Volume</span>
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <div className="hero-stat-num">{String(books.length).padStart(2, '0')}</div>
              <div className="hero-stat-label">Magazines</div>
            </div>
            <div>
              <div className="hero-stat-num">{String(totalPages).padStart(2, '0')}</div>
              <div className="hero-stat-label">Curated Pages</div>
            </div>
            <div>
              <div className="hero-stat-num">{String(totalMemories).padStart(2, '0')}</div>
              <div className="hero-stat-label">Photographs</div>
            </div>
          </div>
        </div>

        {/* Floating Layered Moodboard Covers */}
        {featuredCenter && (
          <div className="hero-stack-stage">
            <div className="hero-stack-halo" aria-hidden="true" />
            {featuredLeft && (
              <button
                type="button"
                className="hero-float-card left"
                onClick={() => setReadingBookId(featuredLeft.id)}
                aria-label={`Open ${featuredLeft.title}`}
              >
                <img src={featuredLeft.coverImage} alt={featuredLeft.title} decoding="sync" fetchPriority="high" />
              </button>
            )}
            {featuredRight && (
              <button
                type="button"
                className="hero-float-card right"
                onClick={() => setReadingBookId(featuredRight.id)}
                aria-label={`Open ${featuredRight.title}`}
              >
                <img src={featuredRight.coverImage} alt={featuredRight.title} decoding="sync" fetchPriority="high" />
              </button>
            )}
            <button
              type="button"
              className="hero-float-card center"
              onClick={() => setReadingBookId(featuredCenter.id)}
              aria-label={`Open ${featuredCenter.title}`}
            >
              <img src={featuredCenter.coverImage} alt={featuredCenter.title} decoding="sync" fetchPriority="high" />
              <div className="hero-cover-caption">
                <span>Vol. {featuredCenter.volumeNumber} · {featuredCenter.date}</span>
                <strong>{featuredCenter.title}</strong>
              </div>
            </button>
            <div className="hero-stamp" aria-hidden="true">
              <p>saved for always</p>
              <small>Real page turns</small>
            </div>
          </div>
        )}
      </section>

      {/* Main Floor-to-Ceiling Vintage Library Bookcase */}
      <main className="library-section v-bookcase-stage" id="library">
        <div className="library-toolbar">
          <div className="category-pills" role="tablist" aria-label="Filter magazines">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeFilter === tab}
                className={`category-pill ${activeFilter === tab ? 'active' : ''}`}
                onClick={() => setActiveFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="toolbar-controls">
            <div className="search-box">
              <Search size={14} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find a volume…"
                aria-label="Search magazines"
              />
            </div>
          </div>
        </div>

        {!hydrated ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--ink-muted)' }}>
            Unwrapping your library…
          </div>
        ) : filteredBooks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem 1rem' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, fontSize: '1.85rem', margin: '0 0 0.5rem' }}>
              No volumes found
            </h3>
            <p style={{ color: 'var(--ink-muted)', margin: '0 0 1.5rem' }}>
              Try another filter or bind a brand new magazine for these memories.
            </p>
            <button
              type="button"
              className="btn-primary-editorial"
              onClick={() => {
                setActiveFilter('All');
                setSearchQuery('');
              }}
            >
              Show All Volumes
            </button>
          </div>
        ) : (
          <BookshelfView
            books={filteredBooks}
            onOpen={(b) => setReadingBookId(b.id)}
            onToggleFavorite={handleToggleFavorite}
            onEdit={(b) => setStudioState({ open: true, book: b })}
            onDelete={handleDeleteBook}
            onCreateNew={() => setStudioState({ open: true, book: null })}
          />
        )}
      </main>

      <footer className="site-footer">
        <p>“Some memories deserve more than a camera roll — they deserve pages to turn.”</p>
        <small>{settings.libraryTitle} · Private Offline Archive · Stored Locally in Your Browser</small>
      </footer>

      {/* Realistic Page-Turn Magazine Reader Modal */}
      {readingBook && (
        <MagazineReader
          book={readingBook}
          soundEnabled={settings.soundEnabled}
          onToggleSound={handleToggleSound}
          onClose={() => setReadingBookId(null)}
          onEditBook={(b) => {
            setReadingBookId(null);
            setStudioState({ open: true, book: b });
          }}
          onToggleBookmark={handleToggleBookmark}
        />
      )}

      {/* Book Creator & Bulk Photo Studio */}
      {studioState.open && (
        <BookStudioModal
          existingBook={studioState.book}
          nextVolumeIndex={books.length + 1}
          onClose={() => setStudioState({ open: false, book: null })}
          onSave={handleSaveBook}
        />
      )}

      {/* Library Settings & Backup */}
      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onSaveSettings={handleUpdateSettings}
          onExportBackup={() => {
            exportLibraryBackup(books, settings);
            showToast('Backup JSON downloaded');
          }}
          onImportBackup={handleImportBackup}
          onResetSample={handleResetSample}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {toast && <div className="toast-banner" role="status">{toast}</div>}
    </div>
  );
}
