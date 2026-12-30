import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  Calendar,
  Camera,
  Check,
  Copy,
  Download,
  FlipHorizontal2,
  ImagePlus,
  LayoutGrid,
  Minus,
  Palette,
  Plus,
  Printer,
  RotateCcw,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Sticker,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { readAndCompressImage, uid } from '../utils/image';
import {
  ARRANGEMENT_OPTIONS,
  CARD_LAYOUT_OPTIONS,
  FONT_STYLE_LIST,
  MONTH_NAMES,
  MONTH_SHORT,
  PAPER_FORMATS,
  THEME_LIST,
  createDefaultCalendarProject,
} from './calendarData';
import {
  downloadCalendarJson,
  loadCalendarProject,
  readCalendarJsonFile,
  saveCalendarProject,
} from './calendarDb';
import type {
  CalendarProject,
  CutGuideStyle,
  EmptySlotStyle,
  FontStyleId,
  MonthCardData,
  MonthHeaderFormat,
  OrnamentStyle,
  PaperFormatId,
  PlacedSticker,
  StickerKind,
} from './calendarTypes';
import { STICKER_CATALOG, STICKER_PRESETS, StickerArt } from './stickers';
import { CalendarSheet } from './CalendarSheet';
import { CardEditorModal } from './CardEditorModal';
import { DuoTrioStudio } from './DuoTrioStudio';
import './craftWorkshop.css';

type SidebarTab = 'style' | 'stickers' | 'photos' | 'print';
type WorkshopSection = 'calendar' | 'duo-trio';

interface CraftWorkshopProps {
  onOpenClientArchive?: () => void;
  embedded?: boolean;
}

const CUT_OPTIONS: { id: CutGuideStyle; label: string }[] = [
  { id: 'crop-marks', label: 'Crop Marks' },
  { id: 'dashed', label: 'Dashed Cut' },
  { id: 'none', label: 'Clean Edge' },
];

const EMPTY_SLOT_OPTIONS: { id: EmptySlotStyle; label: string; desc: string }[] = [
  { id: 'meadow-sky', label: 'Meadow Sky', desc: 'Clouds & green hills (ref)' },
  { id: 'paste-guide', label: 'Paste Guide', desc: 'Corner marks for prints' },
  { id: 'pastel-mat', label: 'Pastel Mat', desc: 'Soft tinted card mat' },
  { id: 'clean-white', label: 'Clean White', desc: 'Minimal blank box' },
];

const ORNAMENT_OPTIONS: { id: OrnamentStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'washi-tape', label: 'Washi Tape' },
  { id: 'bow', label: 'Tiny Bow' },
  { id: 'sparkles', label: 'Sparkles' },
];

const HEADER_FORMAT_OPTIONS: { id: MonthHeaderFormat; label: string }[] = [
  { id: 'combined', label: '05 May' },
  { id: 'split', label: 'May · 05' },
  { id: 'name-only', label: 'May' },
];

const PAPER_FORMAT_LIST = Object.values(PAPER_FORMATS);

function normalizeLoadedProject(saved: CalendarProject): CalendarProject {
  const base = createDefaultCalendarProject();
  return {
    ...base,
    ...saved,
    fontStyle: saved.fontStyle ?? base.fontStyle,
    monthHeaderFormat: saved.monthHeaderFormat ?? base.monthHeaderFormat,
    calendarArrangement: saved.calendarArrangement ?? base.calendarArrangement,
    showYearOnCard:
      typeof saved.showYearOnCard === 'boolean'
        ? saved.showYearOnCard
        : base.showYearOnCard,
    months: saved.months.map((m, idx) => ({
      ...base.months[idx],
      ...m,
      specialDays: Array.isArray(m.specialDays) ? m.specialDays : [],
      stickers: Array.isArray(m.stickers) ? m.stickers : base.months[idx].stickers,
    })),
  };
}

export function CraftWorkshop({
  onOpenClientArchive,
  embedded = false,
}: CraftWorkshopProps) {
  const [project, setProject] = useState<CalendarProject>(createDefaultCalendarProject);
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [workshopSection, setWorkshopSection] = useState<WorkshopSection>('calendar');
  const [activeTab, setActiveTab] = useState<SidebarTab>('style');
  const [editingMonth, setEditingMonth] = useState<number | null>(null);
  const [activeStickerMonth, setActiveStickerMonth] = useState<number>(4); // May default (like ref!)
  const [stickerCategory, setStickerCategory] = useState<'all' | 'patch' | 'coquette' | 'nature' | 'cute'>('all');
  const [selectedSticker, setSelectedSticker] = useState<{
    monthIndex: number;
    stickerId: string;
  } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [zoomMode, setZoomMode] = useState<'fit' | number>('fit');
  const [fitScale, setFitScale] = useState(0.75);
  const [toast, setToast] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const bulkInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const customStickerInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  // Load saved workshop project from IndexedDB
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await loadCalendarProject();
      if (!active) return;
      if (saved && Array.isArray(saved.months) && saved.months.length === 12) {
        setProject(normalizeLoadedProject(saved));
      }
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Auto-save changes to IndexedDB with gentle debounce
  useEffect(() => {
    if (!hydrated) return;
    setSaveState('saving');
    const timer = window.setTimeout(async () => {
      await saveCalendarProject(project);
      setSaveState('saved');
    }, 320);
    return () => window.clearTimeout(timer);
  }, [project, hydrated]);

  // Compute responsive auto-fit scale so the entire 12-card sheet is visible at once
  const paper = PAPER_FORMATS[project.paperFormat];
  useEffect(() => {
    const computeScale = () => {
      const el = stageRef.current;
      if (!el) return;
      const pxPerMm = 96 / 25.4;
      const sheetPxW = paper.widthMm * pxPerMm;
      const sheetPxH = paper.heightMm * pxPerMm;
      const padX = window.innerWidth < 768 ? 28 : 64;
      const padY = window.innerWidth < 768 ? 44 : 76;
      const availW = Math.max(240, el.clientWidth - padX);
      const availH = Math.max(260, el.clientHeight - padY);
      const scale = Math.min(availW / sheetPxW, availH / sheetPxH, 1.15);
      setFitScale(Math.max(0.28, Number(scale.toFixed(3))));
    };

    computeScale();
    const ro = new ResizeObserver(computeScale);
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', computeScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeScale);
    };
  }, [paper.widthMm, paper.heightMm, sidebarOpen]);

  // Collapse sidebar automatically on narrow phone screens at startup
  useEffect(() => {
    if (window.innerWidth < 900) {
      setSidebarOpen(false);
    }
  }, []);

  const activeScale = zoomMode === 'fit' ? fitScale : zoomMode;

  const filledCount = useMemo(
    () => project.months.filter((m) => Boolean(m.photo)).length,
    [project.months]
  );

  const totalStickerCount = useMemo(
    () => project.months.reduce((sum, m) => sum + (m.stickers?.length ?? 0), 0),
    [project.months]
  );

  const selectedStickerData = useMemo(() => {
    if (!selectedSticker) return null;
    const month = project.months[selectedSticker.monthIndex];
    return month?.stickers?.find((s) => s.id === selectedSticker.stickerId) ?? null;
  }, [project.months, selectedSticker]);

  const updateMonth = useCallback(
    (monthIndex: number, updater: (prev: MonthCardData) => MonthCardData) => {
      setProject((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        months: prev.months.map((m, i) => (i === monthIndex ? updater(m) : m)),
      }));
    },
    []
  );

  // Sticker actions
  const handleSelectSticker = useCallback(
    (sel: { monthIndex: number; stickerId: string } | null) => {
      setSelectedSticker(sel);
      if (sel) {
        setActiveStickerMonth(sel.monthIndex);
        setActiveTab('stickers');
      }
    },
    []
  );

  const handleMoveSticker = useCallback(
    (monthIndex: number, stickerId: string, x: number, y: number) => {
      updateMonth(monthIndex, (prev) => ({
        ...prev,
        stickers: (prev.stickers ?? []).map((s) =>
          s.id === stickerId ? { ...s, x, y } : s
        ),
      }));
    },
    [updateMonth]
  );

  const handleAddSticker = useCallback(
    (kind: StickerKind, defaultSize: number) => {
      const id = uid('stk');
      const monthIdx = activeStickerMonth;
      const count = project.months[monthIdx]?.stickers?.length ?? 0;
      const x = count % 2 === 0 ? 80 : 20;
      const y = count < 2 ? 53 : 16;
      const next: PlacedSticker = {
        id,
        kind,
        x,
        y,
        size: defaultSize,
        rotation: count % 2 === 0 ? -4 : 6,
      };
      updateMonth(monthIdx, (prev) => ({
        ...prev,
        stickers: [...(prev.stickers ?? []), next],
      }));
      setSelectedSticker({ monthIndex: monthIdx, stickerId: id });
      showToast(`Added sticker to ${MONTH_NAMES[monthIdx]} — drag to place`);
    },
    [activeStickerMonth, project.months, updateMonth, showToast]
  );

  const handleUploadCustomSticker = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      // Read PNG directly to preserve transparency!
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read sticker'));
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(file);
      });
      const id = uid('cstk');
      const monthIdx = activeStickerMonth;
      const next: PlacedSticker = {
        id,
        kind: 'custom',
        customSrc: dataUrl,
        x: 78,
        y: 52,
        size: 12,
        rotation: 0,
      };
      updateMonth(monthIdx, (prev) => ({
        ...prev,
        stickers: [...(prev.stickers ?? []), next],
      }));
      setSelectedSticker({ monthIndex: monthIdx, stickerId: id });
      showToast(`Added your sticker to ${MONTH_NAMES[monthIdx]}`);
    } catch {
      showToast('Could not read that sticker image.');
    }
  };

  const handleUpdateStickerById = useCallback(
    (
      monthIndex: number,
      stickerId: string,
      patch: Partial<Pick<PlacedSticker, 'size' | 'rotation' | 'flipX'>>
    ) => {
      updateMonth(monthIndex, (prev) => ({
        ...prev,
        stickers: (prev.stickers ?? []).map((s) =>
          s.id === stickerId ? { ...s, ...patch } : s
        ),
      }));
    },
    [updateMonth]
  );

  const handleDeleteStickerById = useCallback(
    (monthIndex: number, stickerId: string) => {
      updateMonth(monthIndex, (prev) => ({
        ...prev,
        stickers: (prev.stickers ?? []).filter((s) => s.id !== stickerId),
      }));
      setSelectedSticker((curr) =>
        curr && curr.monthIndex === monthIndex && curr.stickerId === stickerId
          ? null
          : curr
      );
      showToast('Removed sticker');
    },
    [updateMonth, showToast]
  );

  const handleDuplicateStickerById = useCallback(
    (monthIndex: number, stickerId: string) => {
      const source = project.months[monthIndex]?.stickers?.find(
        (s) => s.id === stickerId
      );
      if (!source) return;
      setProject((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        months: prev.months.map((m, idx) => {
          if (idx === monthIndex) return m;
          return {
            ...m,
            stickers: [
              ...(m.stickers ?? []),
              {
                ...source,
                id: uid(`stk-${idx}`),
              },
            ],
          };
        }),
      }));
      showToast('Copied sticker to all 12 cards');
    },
    [project.months, showToast]
  );

  const handleUpdateSelectedSticker = (
    patch: Partial<Pick<PlacedSticker, 'size' | 'rotation' | 'flipX'>>
  ) => {
    if (!selectedSticker) return;
    handleUpdateStickerById(selectedSticker.monthIndex, selectedSticker.stickerId, patch);
  };

  const handleDeleteSelectedSticker = () => {
    if (!selectedSticker) return;
    handleDeleteStickerById(selectedSticker.monthIndex, selectedSticker.stickerId);
  };

  const handleDuplicateStickerToAll = () => {
    if (!selectedSticker) return;
    handleDuplicateStickerById(selectedSticker.monthIndex, selectedSticker.stickerId);
  };

  // Keyboard shortcuts for fine-tuning selected sticker (Arrow nudge, Delete/Backspace, Escape)
  useEffect(() => {
    if (!selectedSticker) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        setSelectedSticker(null);
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteStickerById(selectedSticker.monthIndex, selectedSticker.stickerId);
        return;
      }
      const step = e.shiftKey ? 3 : 1;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        updateMonth(selectedSticker.monthIndex, (prev) => ({
          ...prev,
          stickers: (prev.stickers ?? []).map((s) => {
            if (s.id !== selectedSticker.stickerId) return s;
            let { x, y } = s;
            if (e.key === 'ArrowLeft') x = Math.max(2, x - step);
            if (e.key === 'ArrowRight') x = Math.min(98, x + step);
            if (e.key === 'ArrowUp') y = Math.max(2, y - step);
            if (e.key === 'ArrowDown') y = Math.min(98, y + step);
            return { ...s, x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
          }),
        }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSticker, handleDeleteStickerById, updateMonth]);

  const filteredStickers = useMemo(
    () =>
      stickerCategory === 'all'
        ? STICKER_CATALOG
        : STICKER_CATALOG.filter((item) => item.category === stickerCategory),
    [stickerCategory]
  );

  const handleApplyStickerPreset = (presetId: string) => {
    const preset = STICKER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      months: prev.months.map((m, i) => ({
        ...m,
        stickers: preset.build(i).map((item) => ({
          ...item,
          id: uid(`p-${i}`),
        })),
      })),
    }));
    setSelectedSticker(null);
    showToast(`Decorated all 12 cards with ${preset.label}`);
  };

  const handleClearAllStickers = () => {
    setProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      months: prev.months.map((m) => ({ ...m, stickers: [] })),
    }));
    setSelectedSticker(null);
    showToast('Cleared all stickers');
  };

  const handleUploadPhoto = useCallback(
    async (monthIndex: number, file: File) => {
      try {
        const src = await readAndCompressImage(file, 1200, 0.88);
        updateMonth(monthIndex, (prev) => ({
          ...prev,
          photo: {
            src,
            zoom: 1,
            posX: 50,
            posY: 50,
            filter: prev.photo?.filter ?? 'none',
          },
        }));
        showToast(`Added photo to ${MONTH_NAMES[monthIndex]}`);
      } catch {
        showToast('Could not read that image. Try JPG, PNG or WebP.');
      }
    },
    [updateMonth, showToast]
  );

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter((f) =>
      f.type.startsWith('image/')
    );
    e.target.value = '';
    if (files.length === 0) return;

    try {
      const compressed = await Promise.all(
        files.slice(0, 12).map((file) => readAndCompressImage(file, 1200, 0.88))
      );
      setProject((prev) => {
        const emptyIndices = prev.months
          .map((m, i) => (m.photo ? -1 : i))
          .filter((i) => i >= 0);
        const targetIndices =
          emptyIndices.length > 0
            ? [
                ...emptyIndices,
                ...prev.months.map((_, i) => i).filter((i) => !emptyIndices.includes(i)),
              ]
            : prev.months.map((_, i) => i);

        const nextMonths = [...prev.months];
        compressed.forEach((src, idx) => {
          const target = targetIndices[idx];
          if (target !== undefined) {
            nextMonths[target] = {
              ...nextMonths[target],
              photo: {
                src,
                zoom: 1,
                posX: 50,
                posY: 50,
                filter: nextMonths[target].photo?.filter ?? 'none',
              },
            };
          }
        });
        return { ...prev, months: nextMonths, updatedAt: Date.now() };
      });
      showToast(
        `Placed ${Math.min(compressed.length, 12)} photo${compressed.length > 1 ? 's' : ''} onto your cards`
      );
    } catch {
      showToast('Some photos could not be loaded.');
    }
  };

  const handleClearAllPhotos = () => {
    setProject((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      months: prev.months.map((m) => ({ ...m, photo: null })),
    }));
    showToast('Cleared all 12 photo spaces');
  };

  const handleResetProject = () => {
    setProject(createDefaultCalendarProject());
    setSelectedSticker(null);
    showToast('Reset to fresh 2027 template');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const loaded = await readCalendarJsonFile(file);
      setProject(normalizeLoadedProject(loaded));
      showToast('Backup loaded');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not load backup file.');
    }
  };

  const handlePrint = () => {
    setSelectedSticker(null);
    window.setTimeout(() => window.print(), 40);
  };

  const pxPerMm = 96 / 25.4;
  const scaledWidth = Math.round(paper.widthMm * pxPerMm * activeScale);
  const scaledHeight = Math.round(paper.heightMm * pxPerMm * activeScale);

  return (
    <div className={`cw-app ${embedded ? 'is-embedded' : ''}`}>
      {/* Dynamic print page size matching selected paper format */}
      <style>{`@media print { @page { size: ${paper.pageSizeCss}; margin: 0; } }`}</style>

      {/* Top Studio Bar (compact toolbar when inside Craft Zone shell) */}
      <header className={`cw-topbar no-print ${embedded ? 'cw-topbar-embedded' : ''}`}>
        <div className="cw-topbar-left">
          <button
            type="button"
            className="cw-icon-btn cw-drawer-toggle"
            onClick={() => setSidebarOpen((v) => !v)}
            title={sidebarOpen ? 'Hide studio panel' : 'Open studio panel'}
            aria-label={sidebarOpen ? 'Hide studio panel' : 'Open studio panel'}
          >
            <SlidersHorizontal size={16} />
          </button>

          {embedded ? (
            <div className="cw-embedded-stats">
              <span className="cw-pill-stat">
                <Calendar size={12} />
                <span>12 months · 1 page</span>
              </span>
              <span className="cw-pill-stat cw-hide-sm">
                <Sticker size={12} />
                <span>{totalStickerCount} stickers</span>
              </span>
              <span className="cw-pill-stat cw-hide-sm">
                <Camera size={12} />
                <span>{filledCount} / 12 photos</span>
              </span>
            </div>
          ) : (
            <div className="cw-brand">
              <span className="cw-brand-mark" aria-hidden="true">
                <Sparkles size={14} />
              </span>
              <div className="cw-brand-text">
                <span className="cw-brand-title">Atelier Paperie</span>
                <span className="cw-brand-sub">
                  {workshopSection === 'calendar'
                    ? 'Craft Workshop · 2027 Mini Calendar'
                    : 'Craft Workshop · Duo & Trio Frame'}
                </span>
              </div>
            </div>
          )}
        </div>

        {!embedded && (
          <nav className="cw-section-nav" aria-label="Craft workshop sections">
            <button
              type="button"
              className={`cw-nav-tab ${workshopSection === 'calendar' ? 'is-active' : ''}`}
              onClick={() => setWorkshopSection('calendar')}
            >
              <Calendar size={13} />
              <span>2027 Calendar</span>
            </button>
            <button
              type="button"
              className={`cw-nav-tab ${workshopSection === 'duo-trio' ? 'is-active' : ''}`}
              onClick={() => setWorkshopSection('duo-trio')}
            >
              <LayoutGrid size={13} />
              <span>Duo, Trio Photo Merge Frame</span>
            </button>
          </nav>
        )}

        <div className="cw-topbar-right">
          {workshopSection === 'calendar' && (
            <span className="cw-save-indicator cw-hide-md">
              <Check size={12} />
              <span>{saveState === 'saving' ? 'Saving...' : 'Saved'}</span>
            </span>
          )}
          {!embedded && onOpenClientArchive && (
            <button
              type="button"
              className="cw-btn cw-btn-subtle cw-hide-sm"
              onClick={onOpenClientArchive}
              title="Open the on-hold client magazine project safely archived here"
            >
              <Archive size={13} />
              <span>On-Hold Project</span>
            </button>
          )}
          {workshopSection === 'calendar' && (
            <button
              type="button"
              className="cw-btn cw-btn-primary cw-print-btn"
              onClick={handlePrint}
            >
              <Printer size={14} />
              <span>Print / Save PDF</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace */}
      {workshopSection === 'duo-trio' ? (
        <DuoTrioStudio
          sidebarOpen={sidebarOpen}
          onCloseSidebarMobile={() => setSidebarOpen(false)}
        />
      ) : (
      <div className="cw-workspace">
        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            className="cw-sidebar-backdrop no-print"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Left Customization Panel */}
        <aside className={`cw-sidebar no-print ${sidebarOpen ? 'is-open' : 'is-closed'}`}>
          <div className="cw-sidebar-tabs cw-four-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'style'}
              className={`cw-tab-btn ${activeTab === 'style' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('style')}
            >
              <Palette size={12} />
              <span>Style</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'stickers'}
              className={`cw-tab-btn ${activeTab === 'stickers' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('stickers')}
            >
              <Sticker size={12} />
              <span>Stickers</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'photos'}
              className={`cw-tab-btn ${activeTab === 'photos' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('photos')}
            >
              <ImagePlus size={12} />
              <span>Photos</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'print'}
              className={`cw-tab-btn ${activeTab === 'print' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('print')}
            >
              <Scissors size={12} />
              <span>Print</span>
            </button>
            <button
              type="button"
              className="cw-sidebar-close-mobile"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close panel"
            >
              <X size={16} />
            </button>
          </div>

          <div className="cw-sidebar-scroll">
            {/* STYLE TAB */}
            {activeTab === 'style' && (
              <div className="cw-panel-stack">
                <section className="cw-section">
                  <h3 className="cw-section-title">Month &amp; Date Arrangement</h3>
                  <div className="cw-layout-grid">
                    {ARRANGEMENT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`cw-choice-card ${
                          project.calendarArrangement === opt.id ? 'is-active' : ''
                        }`}
                        onClick={() =>
                          setProject((p) => ({
                            ...p,
                            calendarArrangement: opt.id,
                            updatedAt: Date.now(),
                          }))
                        }
                      >
                        <span
                          className={`cw-arr-glyph cw-arr-glyph-${opt.id}`}
                          aria-hidden="true"
                        >
                          <span className="cw-ag-photo" />
                          <span className="cw-ag-bottom">
                            <span className="cw-ag-meta">
                              <i />
                              <i />
                            </span>
                            <span className="cw-ag-dates">
                              <i />
                              <i />
                              <i />
                            </span>
                          </span>
                        </span>
                        <span className="cw-choice-label">{opt.label}</span>
                        <span className="cw-choice-desc">{opt.desc}</span>
                      </button>
                    ))}
                  </div>
                  <div className="cw-toggle-row" style={{ marginTop: 2 }}>
                    <span className="cw-toggle-label">Show &ldquo;2027&rdquo; on cards</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={project.showYearOnCard}
                      className={`cw-switch ${project.showYearOnCard ? 'is-on' : ''}`}
                      onClick={() =>
                        setProject((p) => ({
                          ...p,
                          showYearOnCard: !p.showYearOnCard,
                          updatedAt: Date.now(),
                        }))
                      }
                    />
                  </div>
                </section>

                <section className="cw-section">
                  <h3 className="cw-section-title">Month Font Style</h3>
                  <div className="cw-font-grid">
                    {FONT_STYLE_LIST.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`cw-font-card ${
                          project.fontStyle === f.id ? 'is-active' : ''
                        }`}
                        onClick={() =>
                          setProject((p) => ({
                            ...p,
                            fontStyle: f.id as FontStyleId,
                            updatedAt: Date.now(),
                          }))
                        }
                      >
                        <span
                          className="cw-font-sample"
                          style={{
                            fontFamily: f.monthFont,
                            fontWeight: f.monthWeight,
                          }}
                        >
                          {f.preview}
                        </span>
                        <span className="cw-font-label">{f.label}</span>
                      </button>
                    ))}
                  </div>
                  {project.calendarArrangement === 'stacked' && (
                    <div className="cw-chip-row" style={{ marginTop: 2 }}>
                      {HEADER_FORMAT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`cw-chip ${
                            project.monthHeaderFormat === opt.id ? 'is-active' : ''
                          }`}
                          onClick={() =>
                            setProject((p) => ({
                              ...p,
                              monthHeaderFormat: opt.id,
                              updatedAt: Date.now(),
                            }))
                          }
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                <section className="cw-section">
                  <h3 className="cw-section-title">Card Frame Style</h3>
                  <div className="cw-layout-grid">
                    {CARD_LAYOUT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`cw-choice-card ${
                          project.cardLayout === opt.id ? 'is-active' : ''
                        }`}
                        onClick={() =>
                          setProject((p) => ({
                            ...p,
                            cardLayout: opt.id,
                            updatedAt: Date.now(),
                          }))
                        }
                      >
                        <span className={`cw-mini-glyph cw-glyph-${opt.id}`} aria-hidden="true">
                          <span className="cw-g-photo" />
                          <span className="cw-g-line" />
                          <span className="cw-g-line short" />
                        </span>
                        <span className="cw-choice-label">{opt.label}</span>
                        <span className="cw-choice-desc">{opt.desc}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="cw-section">
                  <h3 className="cw-section-title">Aesthetic Palette</h3>
                  <div className="cw-theme-grid">
                    {THEME_LIST.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={`cw-theme-card ${
                          project.theme === t.id ? 'is-active' : ''
                        }`}
                        onClick={() =>
                          setProject((p) => ({ ...p, theme: t.id, updatedAt: Date.now() }))
                        }
                      >
                        <div className="cw-swatch-row">
                          {t.swatches.map((hex, i) => (
                            <span
                              key={`${t.id}-${i}`}
                              className="cw-swatch"
                              style={{ background: hex }}
                            />
                          ))}
                        </div>
                        <span className="cw-theme-name">{t.name}</span>
                        <span className="cw-theme-sub">{t.subtitle}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="cw-section">
                  <h3 className="cw-section-title">Extra Top Accents</h3>
                  <div className="cw-chip-grid">
                    {ORNAMENT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`cw-chip ${project.ornament === opt.id ? 'is-active' : ''}`}
                        onClick={() =>
                          setProject((p) => ({
                            ...p,
                            ornament: opt.id,
                            updatedAt: Date.now(),
                          }))
                        }
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="cw-section">
                  <div className="cw-toggle-row">
                    <div>
                      <span className="cw-toggle-label">Show sheet title bar</span>
                      <span className="cw-toggle-hint">Delicate header above all 12 cards</span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={project.showSheetHeader}
                      className={`cw-switch ${project.showSheetHeader ? 'is-on' : ''}`}
                      onClick={() =>
                        setProject((p) => ({
                          ...p,
                          showSheetHeader: !p.showSheetHeader,
                          updatedAt: Date.now(),
                        }))
                      }
                    />
                  </div>

                  {project.showSheetHeader && (
                    <div className="cw-header-inputs">
                      <input
                        type="text"
                        className="cw-text-input"
                        value={project.sheetTitle}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            sheetTitle: e.target.value,
                            updatedAt: Date.now(),
                          }))
                        }
                        placeholder="2027 · A Year of Little Things"
                      />
                      <input
                        type="text"
                        className="cw-text-input"
                        value={project.sheetSubtitle}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            sheetSubtitle: e.target.value,
                            updatedAt: Date.now(),
                          }))
                        }
                        placeholder="twelve mini keepsake cards"
                      />
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* STICKERS TAB */}
            {activeTab === 'stickers' && (
              <div className="cw-panel-stack">
                {selectedStickerData && selectedSticker && (
                  <section className="cw-section cw-selected-sticker-box">
                    <div className="cw-field-label-row">
                      <h3 className="cw-section-title">
                        Selected Sticker · {MONTH_NAMES[selectedSticker.monthIndex]}
                      </h3>
                      <button
                        type="button"
                        className="cw-link-btn"
                        onClick={() => setSelectedSticker(null)}
                      >
                        Done
                      </button>
                    </div>
                    <div className="cw-slider-row">
                      <span>Size</span>
                      <input
                        type="range"
                        min={5}
                        max={24}
                        step={0.5}
                        value={selectedStickerData.size}
                        onChange={(e) =>
                          handleUpdateSelectedSticker({ size: Number(e.target.value) })
                        }
                      />
                      <span className="cw-slider-val">{selectedStickerData.size}mm</span>
                    </div>
                    <div className="cw-slider-row">
                      <span>Tilt</span>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={1}
                        value={selectedStickerData.rotation}
                        onChange={(e) =>
                          handleUpdateSelectedSticker({ rotation: Number(e.target.value) })
                        }
                      />
                      <span className="cw-slider-val">{selectedStickerData.rotation}°</span>
                    </div>
                    <div className="cw-btn-row">
                      <button
                        type="button"
                        className="cw-btn cw-btn-soft cw-btn-xs"
                        onClick={() =>
                          handleUpdateSelectedSticker({
                            flipX: !selectedStickerData.flipX,
                          })
                        }
                        title="Flip horizontally"
                      >
                        <FlipHorizontal2 size={12} />
                        <span>Flip</span>
                      </button>
                      <button
                        type="button"
                        className="cw-btn cw-btn-soft cw-btn-xs cw-flex-1"
                        onClick={handleDuplicateStickerToAll}
                        title="Place this sticker on all 12 cards"
                      >
                        <Copy size={12} />
                        <span>Copy to all 12</span>
                      </button>
                      <button
                        type="button"
                        className="cw-btn cw-btn-ghost-danger cw-btn-xs"
                        onClick={handleDeleteSelectedSticker}
                        title="Remove sticker"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </section>
                )}

                <section className="cw-section">
                  <div className="cw-field-label-row">
                    <h3 className="cw-section-title">Quick Sheet Presets</h3>
                    {totalStickerCount > 0 && (
                      <button
                        type="button"
                        className="cw-link-btn"
                        onClick={handleClearAllStickers}
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="cw-layout-grid">
                    {STICKER_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className="cw-choice-card"
                        onClick={() => handleApplyStickerPreset(preset.id)}
                      >
                        <span className="cw-choice-label">{preset.label}</span>
                        <span className="cw-choice-desc">{preset.desc}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="cw-section">
                  <h3 className="cw-section-title">
                    Add Sticker to {MONTH_NAMES[activeStickerMonth]}
                  </h3>
                  <div className="cw-target-months">
                    {MONTH_SHORT.map((ms, idx) => (
                      <button
                        key={ms}
                        type="button"
                        className={`cw-target-pill ${
                          activeStickerMonth === idx ? 'is-active' : ''
                        }`}
                        onClick={() => setActiveStickerMonth(idx)}
                      >
                        {ms}
                      </button>
                    ))}
                  </div>
                  <p className="cw-section-hint">
                    Click a sticker to add it to {MONTH_NAMES[activeStickerMonth]}. On the card,{' '}
                    <strong>drag to move</strong>, use the <strong>top dot to rotate</strong>, or
                    the <strong>corner dot to resize</strong>!
                  </p>
                  <div className="cw-chip-row cw-sticker-cats">
                    {(
                      [
                        ['all', `All (${STICKER_CATALOG.length})`],
                        ['coquette', 'Coquette'],
                        ['nature', 'Nature'],
                        ['cute', 'Cozy'],
                        ['patch', 'Patches'],
                      ] as const
                    ).map(([catId, label]) => (
                      <button
                        key={catId}
                        type="button"
                        className={`cw-chip cw-chip-sm ${
                          stickerCategory === catId ? 'is-active' : ''
                        }`}
                        onClick={() => setStickerCategory(catId)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="cw-sticker-catalog">
                    {filteredStickers.map((item) => (
                      <button
                        key={item.kind}
                        type="button"
                        className="cw-sticker-tile"
                        onClick={() => handleAddSticker(item.kind, item.defaultSize)}
                        title={`Add ${item.label} to ${MONTH_NAMES[activeStickerMonth]}`}
                      >
                        <span className="cw-sticker-tile-art">
                          <StickerArt kind={item.kind} uid={`cat-${item.kind}`} />
                        </span>
                        <span className="cw-sticker-tile-label">{item.label}</span>
                      </button>
                    ))}
                  </div>

                  <input
                    ref={customStickerInputRef}
                    type="file"
                    accept="image/*"
                    className="cw-hidden-input"
                    onChange={handleUploadCustomSticker}
                  />
                  <button
                    type="button"
                    className="cw-btn cw-btn-soft"
                    onClick={() => customStickerInputRef.current?.click()}
                  >
                    <Upload size={13} />
                    <span>Upload your own sticker (PNG)</span>
                  </button>
                </section>
              </div>
            )}

            {/* PHOTOS TAB */}
            {activeTab === 'photos' && (
              <div className="cw-panel-stack">
                <section className="cw-section">
                  <h3 className="cw-section-title">Monthly Photo Slots</h3>
                  <p className="cw-section-hint">
                    Click any card on the sheet, drag &amp; drop a picture directly onto a month,
                    or upload multiple photos below.
                  </p>
                  <input
                    ref={bulkInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="cw-hidden-input"
                    onChange={handleBulkUpload}
                  />
                  <div className="cw-btn-row">
                    <button
                      type="button"
                      className="cw-btn cw-btn-primary cw-flex-1"
                      onClick={() => bulkInputRef.current?.click()}
                    >
                      <Upload size={13} />
                      <span>Upload multiple</span>
                    </button>
                    {filledCount > 0 && (
                      <button
                        type="button"
                        className="cw-btn cw-btn-soft"
                        onClick={handleClearAllPhotos}
                        title="Remove all photos"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </section>

                <section className="cw-section">
                  <h3 className="cw-section-title">Empty Photo Space Look</h3>
                  <div className="cw-stack-choices">
                    {EMPTY_SLOT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`cw-list-choice ${
                          project.emptySlotStyle === opt.id ? 'is-active' : ''
                        }`}
                        onClick={() =>
                          setProject((p) => ({
                            ...p,
                            emptySlotStyle: opt.id,
                            updatedAt: Date.now(),
                          }))
                        }
                      >
                        <span className="cw-choice-label">{opt.label}</span>
                        <span className="cw-choice-desc">{opt.desc}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="cw-section">
                  <h3 className="cw-section-title">All 12 Months ({filledCount}/12)</h3>
                  <div className="cw-months-list">
                    {project.months.map((m, idx) => {
                      const monthInputId = `cw-sidebar-up-${idx}`;
                      return (
                        <div key={idx} className="cw-month-row">
                          <input
                            id={monthInputId}
                            type="file"
                            accept="image/*"
                            className="cw-hidden-input"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadPhoto(idx, file);
                              e.target.value = '';
                            }}
                          />
                          <button
                            type="button"
                            className="cw-month-row-main"
                            onClick={() => setEditingMonth(idx)}
                          >
                            <span className="cw-month-thumb">
                              {m.photo ? (
                                <img src={m.photo.src} alt={MONTH_NAMES[idx]} />
                              ) : (
                                <span>{String(idx + 1).padStart(2, '0')}</span>
                              )}
                            </span>
                            <span className="cw-month-row-info">
                              <strong>{MONTH_NAMES[idx]}</strong>
                              <small>
                                {m.photo ? 'Photo ready · click to frame' : 'Waiting for photo'}
                              </small>
                            </span>
                          </button>
                          <label
                            htmlFor={monthInputId}
                            className="cw-mini-upload-btn"
                            title={`Upload photo for ${MONTH_NAMES[idx]}`}
                          >
                            <Camera size={13} />
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* PRINT TAB */}
            {activeTab === 'print' && (
              <div className="cw-panel-stack">
                <section className="cw-section">
                  <h3 className="cw-section-title">Single-Page Paper Size</h3>
                  <div className="cw-stack-choices">
                    {PAPER_FORMAT_LIST.map((pf) => (
                      <button
                        key={pf.id}
                        type="button"
                        className={`cw-list-choice ${
                          project.paperFormat === pf.id ? 'is-active' : ''
                        }`}
                        onClick={() =>
                          setProject((p) => ({
                            ...p,
                            paperFormat: pf.id as PaperFormatId,
                            updatedAt: Date.now(),
                          }))
                        }
                      >
                        <span className="cw-choice-label">{pf.label}</span>
                        <span className="cw-choice-desc">{pf.cardSizeHint}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="cw-section">
                  <h3 className="cw-section-title">Cutting Guides</h3>
                  <div className="cw-chip-row">
                    {CUT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`cw-chip ${project.cutGuide === opt.id ? 'is-active' : ''}`}
                        onClick={() =>
                          setProject((p) => ({
                            ...p,
                            cutGuide: opt.id,
                            updatedAt: Date.now(),
                          }))
                        }
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="cw-section">
                  <h3 className="cw-section-title">Calendar Details</h3>
                  <div className="cw-chip-row" style={{ marginBottom: 12 }}>
                    <button
                      type="button"
                      className={`cw-chip ${project.weekStart === 0 ? 'is-active' : ''}`}
                      onClick={() =>
                        setProject((p) => ({ ...p, weekStart: 0, updatedAt: Date.now() }))
                      }
                    >
                      Start Sun
                    </button>
                    <button
                      type="button"
                      className={`cw-chip ${project.weekStart === 1 ? 'is-active' : ''}`}
                      onClick={() =>
                        setProject((p) => ({ ...p, weekStart: 1, updatedAt: Date.now() }))
                      }
                    >
                      Start Mon
                    </button>
                  </div>

                  <div className="cw-toggle-row">
                    <span className="cw-toggle-label">Tint Sundays</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={project.highlightWeekends}
                      className={`cw-switch ${project.highlightWeekends ? 'is-on' : ''}`}
                      onClick={() =>
                        setProject((p) => ({
                          ...p,
                          highlightWeekends: !p.highlightWeekends,
                          updatedAt: Date.now(),
                        }))
                      }
                    />
                  </div>
                  <div className="cw-toggle-row">
                    <span className="cw-toggle-label">Show mood notes</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={project.showMonthNotes}
                      className={`cw-switch ${project.showMonthNotes ? 'is-on' : ''}`}
                      onClick={() =>
                        setProject((p) => ({
                          ...p,
                          showMonthNotes: !p.showMonthNotes,
                          updatedAt: Date.now(),
                        }))
                      }
                    />
                  </div>
                  <div className="cw-toggle-row">
                    <span className="cw-toggle-label">Show month number</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={project.showMonthNumber}
                      className={`cw-switch ${project.showMonthNumber ? 'is-on' : ''}`}
                      onClick={() =>
                        setProject((p) => ({
                          ...p,
                          showMonthNumber: !p.showMonthNumber,
                          updatedAt: Date.now(),
                        }))
                      }
                    />
                  </div>
                </section>

                <section className="cw-section cw-print-tip">
                  <strong>Best print settings</strong>
                  <p>
                    Use cardstock (200–300 gsm), set Scale to <strong>100%</strong>, Margins to{' '}
                    <strong>None</strong>, and enable <strong>Background graphics</strong>.
                  </p>
                </section>

                <section className="cw-section">
                  <h3 className="cw-section-title">Workshop Backup</h3>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    className="cw-hidden-input"
                    onChange={handleImportJson}
                  />
                  <div className="cw-btn-col">
                    <button
                      type="button"
                      className="cw-btn cw-btn-soft"
                      onClick={() => downloadCalendarJson(project)}
                    >
                      <Download size={13} />
                      <span>Save project backup (.json)</span>
                    </button>
                    <button
                      type="button"
                      className="cw-btn cw-btn-soft"
                      onClick={() => importInputRef.current?.click()}
                    >
                      <Upload size={13} />
                      <span>Load project backup</span>
                    </button>
                    <button
                      type="button"
                      className="cw-btn cw-btn-ghost-danger"
                      onClick={handleResetProject}
                    >
                      <RotateCcw size={13} />
                      <span>Reset calendar design</span>
                    </button>
                  </div>
                </section>
              </div>
            )}
          </div>
        </aside>

        {/* Preview Desk Canvas */}
        <main
          className="cw-stage"
          ref={stageRef}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSticker(null);
          }}
        >
          <div
            className="cw-sheet-viewport"
            style={{
              width: `${scaledWidth}px`,
              height: `${scaledHeight}px`,
            }}
          >
            <div
              className="cw-sheet-scaler"
              style={{
                transform: `scale(${activeScale})`,
                transformOrigin: 'top left',
              }}
            >
              <CalendarSheet
                project={project}
                selectedSticker={selectedSticker}
                activeStickerMonth={activeTab === 'stickers' ? activeStickerMonth : -1}
                onSelectSticker={handleSelectSticker}
                onMoveSticker={handleMoveSticker}
                onUpdateSticker={handleUpdateStickerById}
                onDeleteSticker={handleDeleteStickerById}
                onDuplicateSticker={handleDuplicateStickerById}
                onQuickUpload={handleUploadPhoto}
                onOpenEditor={(idx) => setEditingMonth(idx)}
              />
            </div>
          </div>

          {/* Floating bottom zoom bar */}
          <div className="cw-zoom-bar no-print">
            <button
              type="button"
              className="cw-zoom-btn"
              onClick={() => setZoomMode(Math.max(0.35, Number((activeScale - 0.15).toFixed(2))))}
              aria-label="Zoom out"
            >
              <Minus size={13} />
            </button>
            <button
              type="button"
              className={`cw-zoom-readout ${zoomMode === 'fit' ? 'is-fit' : ''}`}
              onClick={() => setZoomMode('fit')}
              title="Reset to fit whole page"
            >
              {zoomMode === 'fit'
                ? `Fit · ${Math.round(activeScale * 100)}%`
                : `${Math.round(activeScale * 100)}%`}
            </button>
            <button
              type="button"
              className="cw-zoom-btn"
              onClick={() => setZoomMode(Math.min(1.8, Number((activeScale + 0.15).toFixed(2))))}
              aria-label="Zoom in"
            >
              <Plus size={13} />
            </button>
            <span className="cw-zoom-sep" aria-hidden="true" />
            <span className="cw-paper-tag">{paper.shortLabel}</span>
          </div>
        </main>
      </div>
      )}

      {/* Per-Month Card Photo & Date Editor */}
      {workshopSection === 'calendar' && editingMonth !== null && (
        <CardEditorModal
          project={project}
          monthIndex={editingMonth}
          onClose={() => setEditingMonth(null)}
          onSelectMonth={(next) => setEditingMonth(next)}
          onUploadPhoto={handleUploadPhoto}
          onUpdateMonth={updateMonth}
        />
      )}

      {/* Subtle Toast */}
      {toast && (
        <div className="cw-toast no-print" role="status">
          <Sparkles size={12} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
