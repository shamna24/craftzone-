import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  Check,
  Download,
  FlipHorizontal2,
  ImagePlus,
  LayoutGrid,
  Printer,
  RotateCcw,
  RotateCw,
  Sparkles,
  Sticker,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { readAndCompressImage, uid } from '../utils/image';
import { FONT_STYLE_LIST, FONT_STYLES, PHOTO_FILTER_CSS } from './calendarData';
import type { PhotoFilterId, StickerKind } from './calendarTypes';
import { STICKER_CATALOG, StickerArt } from './stickers';
import {
  DUO_LAYOUTS,
  FRAME_THEME_LIST,
  FRAME_THEMES,
  TRIO_LAYOUTS,
  createDefaultDuoTrioProject,
  type DuoTrioProject,
  type FrameMode,
  type FramePhotoShape,
  type FramePhotoSlot,
  type FrameSticker,
} from './duoTrioTypes';
import { loadDuoTrioProject, saveDuoTrioProject } from './duoTrioDb';
import { exportDuoTrioPng, getFrameGeometry } from './exportDuoTrioPng';

type FrameTab = 'frame' | 'photos' | 'stickers';

interface DuoTrioStudioProps {
  onSendToCalendar?: () => void;
  sidebarOpen: boolean;
  onCloseSidebarMobile: () => void;
}

const FILTER_KEYS: PhotoFilterId[] = ['none', 'warm-film', 'soft-bw', 'creamy-matte'];
const SHAPE_OPTIONS: { id: FramePhotoShape; label: string }[] = [
  { id: 'soft', label: 'Soft' },
  { id: 'sharp', label: 'Sharp' },
  { id: 'arch', label: 'Arch' },
];

export function DuoTrioStudio({
  sidebarOpen,
  onCloseSidebarMobile,
}: DuoTrioStudioProps) {
  const [project, setProject] = useState<DuoTrioProject>(createDefaultDuoTrioProject);
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [activeTab, setActiveTab] = useState<FrameTab>('frame');
  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(0);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [stickerCategory, setStickerCategory] = useState<'all' | 'patch' | 'coquette' | 'nature' | 'cute'>('all');
  const [exporting, setExporting] = useState(false);
  const [fitScale, setFitScale] = useState(0.85);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const bulkInputRef = useRef<HTMLInputElement>(null);
  const customStickerRef = useRef<HTMLInputElement>(null);

  const stickerModeRef = useRef<'none' | 'move' | 'rotate' | 'resize'>('none');
  const stickerElRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef({ dx: 0, dy: 0 });
  const centerRef = useRef({ cx: 0, cy: 0 });
  const resizeStartRef = useRef({ dist: 1, size: 54 });
  const [rotatingAngle, setRotatingAngle] = useState<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  // Load saved frame project
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await loadDuoTrioProject();
      if (!active) return;
      if (saved && Array.isArray(saved.slots)) {
        setProject({ ...createDefaultDuoTrioProject(), ...saved });
      }
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Auto-save to IndexedDB
  useEffect(() => {
    if (!hydrated) return;
    setSaveState('saving');
    const t = window.setTimeout(async () => {
      await saveDuoTrioProject(project);
      setSaveState('saved');
    }, 320);
    return () => window.clearTimeout(t);
  }, [project, hydrated]);

  const geom = useMemo(() => getFrameGeometry(project), [project]);
  const theme = FRAME_THEMES[project.theme];
  const font = FONT_STYLES[project.fontStyle];
  const slotCount = project.mode === 'duo' ? 2 : 3;

  // Responsive fit scale inside workspace stage
  useEffect(() => {
    const compute = () => {
      const el = stageRef.current;
      if (!el) return;
      const padX = window.innerWidth < 768 ? 32 : 84;
      const padY = window.innerWidth < 768 ? 84 : 112;
      const availW = Math.max(240, el.clientWidth - padX);
      const availH = Math.max(240, el.clientHeight - padY);
      const scale = Math.min(availW / geom.width, availH / geom.height, 1.15);
      setFitScale(Math.max(0.32, Number(scale.toFixed(3))));
    };
    compute();
    const ro = new ResizeObserver(compute);
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', compute);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', compute);
    };
  }, [geom.width, geom.height, sidebarOpen]);

  const switchMode = (mode: FrameMode) => {
    setProject((prev) => ({
      ...prev,
      mode,
      layout: mode === 'duo' ? 'duo-vertical' : 'trio-strip',
      updatedAt: Date.now(),
    }));
    if (mode === 'duo' && activeSlotIdx > 1) setActiveSlotIdx(0);
  };

  const handleUploadSlot = useCallback(
    async (slotIdx: number, file: File) => {
      try {
        const src = await readAndCompressImage(file, 1600, 0.9);
        const newSlot: FramePhotoSlot = {
          id: uid('fp'),
          src,
          zoom: 1,
          posX: 50,
          posY: 50,
          filter: 'none',
        };
        setProject((prev) => {
          const nextSlots: [FramePhotoSlot | null, FramePhotoSlot | null, FramePhotoSlot | null] = [
            ...prev.slots,
          ];
          nextSlots[slotIdx] = newSlot;
          return { ...prev, slots: nextSlots, updatedAt: Date.now() };
        });
        setActiveSlotIdx(slotIdx);
        showToast(`Added Photo ${slotIdx + 1}`);
      } catch {
        showToast('Could not read that image. Try JPG, PNG or WebP.');
      }
    },
    [showToast]
  );

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, slotCount);
    e.target.value = '';
    if (files.length === 0) return;

    try {
      const compressed = await Promise.all(
        files.map((f) => readAndCompressImage(f, 1600, 0.9))
      );
      setProject((prev) => {
        const nextSlots: [FramePhotoSlot | null, FramePhotoSlot | null, FramePhotoSlot | null] = [
          ...prev.slots,
        ];
        compressed.forEach((src, i) => {
          nextSlots[i] = {
            id: uid(`fp-${i}`),
            src,
            zoom: 1,
            posX: 50,
            posY: 50,
            filter: nextSlots[i]?.filter ?? 'none',
          };
        });
        return { ...prev, slots: nextSlots, updatedAt: Date.now() };
      });
      showToast(`Added ${compressed.length} photo${compressed.length > 1 ? 's' : ''}`);
    } catch {
      showToast('Could not load some photos.');
    }
  };

  const updateSlot = (slotIdx: number, patch: Partial<FramePhotoSlot>) => {
    setProject((prev) => {
      const nextSlots: [FramePhotoSlot | null, FramePhotoSlot | null, FramePhotoSlot | null] = [
        ...prev.slots,
      ];
      const current = nextSlots[slotIdx];
      if (current) {
        nextSlots[slotIdx] = { ...current, ...patch };
      }
      return { ...prev, slots: nextSlots, updatedAt: Date.now() };
    });
  };

  const removeSlot = (slotIdx: number) => {
    setProject((prev) => {
      const nextSlots: [FramePhotoSlot | null, FramePhotoSlot | null, FramePhotoSlot | null] = [
        ...prev.slots,
      ];
      nextSlots[slotIdx] = null;
      return { ...prev, slots: nextSlots, updatedAt: Date.now() };
    });
  };

  const rotatePhotoOrder = () => {
    setProject((prev) => {
      const [a, b, c] = prev.slots;
      const nextSlots: [FramePhotoSlot | null, FramePhotoSlot | null, FramePhotoSlot | null] =
        prev.mode === 'duo' ? [b, a, c] : [c, a, b];
      return { ...prev, slots: nextSlots, updatedAt: Date.now() };
    });
    showToast('Swapped photo order');
  };

  // Stickers
  const handleAddSticker = (kind: StickerKind, defaultSizeMm: number) => {
    const id = uid('fstk');
    const sizePx = Math.round(defaultSizeMm * 4.4);
    const next: FrameSticker = {
      id,
      kind,
      x: 78,
      y: 20 + (project.stickers.length % 3) * 28,
      size: sizePx,
      rotation: project.stickers.length % 2 === 0 ? -6 : 6,
    };
    setProject((prev) => ({
      ...prev,
      stickers: [...prev.stickers, next],
      updatedAt: Date.now(),
    }));
    setSelectedStickerId(id);
    showToast('Sticker added — drag, rotate or resize!');
  };

  const handleUploadCustomSticker = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    });
    const id = uid('fcstk');
    setProject((prev) => ({
      ...prev,
      stickers: [
        ...prev.stickers,
        { id, kind: 'custom', customSrc: dataUrl, x: 76, y: 50, size: 68, rotation: 0 },
      ],
      updatedAt: Date.now(),
    }));
    setSelectedStickerId(id);
  };

  const updateSticker = (id: string, patch: Partial<FrameSticker>) => {
    setProject((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      updatedAt: Date.now(),
    }));
  };

  const deleteSticker = (id: string) => {
    setProject((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== id),
      updatedAt: Date.now(),
    }));
    if (selectedStickerId === id) setSelectedStickerId(null);
  };

  const handleDownloadPng = async () => {
    try {
      setExporting(true);
      setSelectedStickerId(null);
      await exportDuoTrioPng(project);
      showToast('Downloaded high-res merged PNG!');
    } catch {
      showToast('Could not export PNG. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const selectedStickerData = useMemo(
    () => project.stickers.find((s) => s.id === selectedStickerId) ?? null,
    [project.stickers, selectedStickerId]
  );

  const filteredStickers = useMemo(
    () =>
      stickerCategory === 'all'
        ? STICKER_CATALOG
        : STICKER_CATALOG.filter((s) => s.category === stickerCategory),
    [stickerCategory]
  );

  const filledCount = project.slots.slice(0, slotCount).filter(Boolean).length;

  const getShapeRadius = (polaroid?: boolean) => {
    if (polaroid) return '0px';
    if (project.photoShape === 'arch') return '999px 999px 8px 8px';
    if (project.photoShape === 'soft') return '12px';
    return '0px';
  };

  return (
    <div className="cw-workspace dt-workspace">
      {sidebarOpen && (
        <div
          className="cw-sidebar-backdrop no-print"
          onClick={onCloseSidebarMobile}
          aria-hidden="true"
        />
      )}

      {/* Left Studio Panel */}
      <aside className={`cw-sidebar no-print ${sidebarOpen ? 'is-open' : 'is-closed'}`}>
        <div className="cw-sidebar-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'frame'}
            className={`cw-tab-btn ${activeTab === 'frame' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('frame')}
          >
            <LayoutGrid size={12} />
            <span>Frame</span>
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
            aria-selected={activeTab === 'stickers'}
            className={`cw-tab-btn ${activeTab === 'stickers' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('stickers')}
          >
            <Sticker size={12} />
            <span>Stickers</span>
          </button>
          <button
            type="button"
            className="cw-sidebar-close-mobile"
            onClick={onCloseSidebarMobile}
            aria-label="Close panel"
          >
            <X size={16} />
          </button>
        </div>

        <div className="cw-sidebar-scroll">
          {/* FRAME TAB */}
          {activeTab === 'frame' && (
            <div className="cw-panel-stack">
              <section className="cw-section">
                <h3 className="cw-section-title">Merge Mode</h3>
                <div className="dt-mode-switch">
                  <button
                    type="button"
                    className={`dt-mode-btn ${project.mode === 'duo' ? 'is-active' : ''}`}
                    onClick={() => switchMode('duo')}
                  >
                    <strong>Duo</strong>
                    <span>2 photos</span>
                  </button>
                  <button
                    type="button"
                    className={`dt-mode-btn ${project.mode === 'trio' ? 'is-active' : ''}`}
                    onClick={() => switchMode('trio')}
                  >
                    <strong>Trio</strong>
                    <span>3 photos</span>
                  </button>
                </div>
              </section>

              <section className="cw-section">
                <h3 className="cw-section-title">
                  {project.mode === 'duo' ? 'Duo Frame Layouts' : 'Trio Frame Layouts'}
                </h3>
                <div className="cw-layout-grid">
                  {(project.mode === 'duo' ? DUO_LAYOUTS : TRIO_LAYOUTS).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`cw-choice-card ${
                        project.layout === opt.id ? 'is-active' : ''
                      }`}
                      onClick={() =>
                        setProject((p) => ({ ...p, layout: opt.id, updatedAt: Date.now() }))
                      }
                    >
                      <span className={`dt-glyph dt-glyph-${opt.id}`} aria-hidden="true">
                        <i />
                        <i />
                        {project.mode === 'trio' && <i />}
                      </span>
                      <span className="cw-choice-label">{opt.label}</span>
                      <span className="cw-choice-desc">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="cw-section">
                <h3 className="cw-section-title">Frame Palette</h3>
                <div className="dt-theme-grid">
                  {FRAME_THEME_LIST.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`dt-theme-pill ${
                        project.theme === t.id ? 'is-active' : ''
                      }`}
                      onClick={() =>
                        setProject((p) => ({ ...p, theme: t.id, updatedAt: Date.now() }))
                      }
                    >
                      <span
                        className="dt-theme-dot"
                        style={{ background: t.swatch, borderColor: t.borderColor }}
                      />
                      <span>{t.name}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="cw-section">
                <h3 className="cw-section-title">Photo Window Shape</h3>
                <div className="cw-chip-row">
                  {SHAPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`cw-chip ${project.photoShape === opt.id ? 'is-active' : ''}`}
                      onClick={() =>
                        setProject((p) => ({ ...p, photoShape: opt.id, updatedAt: Date.now() }))
                      }
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="cw-section">
                <h3 className="cw-section-title">Frame Spacing</h3>
                <div className="cw-slider-row">
                  <span>Border</span>
                  <input
                    type="range"
                    min={12}
                    max={40}
                    step={1}
                    value={project.paddingSize}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        paddingSize: Number(e.target.value),
                        updatedAt: Date.now(),
                      }))
                    }
                  />
                  <span className="cw-slider-val">{project.paddingSize}</span>
                </div>
                <div className="cw-slider-row">
                  <span>Gap</span>
                  <input
                    type="range"
                    min={6}
                    max={24}
                    step={1}
                    value={project.gapSize}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        gapSize: Number(e.target.value),
                        updatedAt: Date.now(),
                      }))
                    }
                  />
                  <span className="cw-slider-val">{project.gapSize}</span>
                </div>
                <div className="cw-toggle-row">
                  <span className="cw-toggle-label">Film sprocket holes</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={project.showSprockets}
                    className={`cw-switch ${project.showSprockets ? 'is-on' : ''}`}
                    onClick={() =>
                      setProject((p) => ({
                        ...p,
                        showSprockets: !p.showSprockets,
                        updatedAt: Date.now(),
                      }))
                    }
                  />
                </div>
                <div className="cw-toggle-row">
                  <span className="cw-toggle-label">Double hairline border</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={project.showInnerBorder}
                    className={`cw-switch ${project.showInnerBorder ? 'is-on' : ''}`}
                    onClick={() =>
                      setProject((p) => ({
                        ...p,
                        showInnerBorder: !p.showInnerBorder,
                        updatedAt: Date.now(),
                      }))
                    }
                  />
                </div>
              </section>

              <section className="cw-section">
                <div className="cw-toggle-row">
                  <span className="cw-toggle-label">Caption footer</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={project.showCaption}
                    className={`cw-switch ${project.showCaption ? 'is-on' : ''}`}
                    onClick={() =>
                      setProject((p) => ({
                        ...p,
                        showCaption: !p.showCaption,
                        updatedAt: Date.now(),
                      }))
                    }
                  />
                </div>
                {project.showCaption && (
                  <>
                    <div className="cw-header-inputs">
                      <input
                        type="text"
                        className="cw-text-input"
                        value={project.captionTitle}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            captionTitle: e.target.value,
                            updatedAt: Date.now(),
                          }))
                        }
                        placeholder="little moments"
                      />
                      <input
                        type="text"
                        className="cw-text-input"
                        value={project.captionDate}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            captionDate: e.target.value,
                            updatedAt: Date.now(),
                          }))
                        }
                        placeholder="atelier paperie · 2027"
                      />
                    </div>
                    <div className="cw-chip-row" style={{ marginTop: 4 }}>
                      {FONT_STYLE_LIST.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className={`cw-chip cw-chip-sm ${
                            project.fontStyle === f.id ? 'is-active' : ''
                          }`}
                          style={{ fontFamily: f.monthFont }}
                          onClick={() =>
                            setProject((p) => ({
                              ...p,
                              fontStyle: f.id,
                              updatedAt: Date.now(),
                            }))
                          }
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </section>
            </div>
          )}

          {/* PHOTOS TAB */}
          {activeTab === 'photos' && (
            <div className="cw-panel-stack">
              <section className="cw-section">
                <h3 className="cw-section-title">
                  Upload Photos ({filledCount}/{slotCount})
                </h3>
                <p className="cw-section-hint">
                  Click any photo frame, drag &amp; drop images directly onto slots, or pick all{' '}
                  {slotCount} at once!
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
                    <span>Pick {slotCount} photos</span>
                  </button>
                  <button
                    type="button"
                    className="cw-btn cw-btn-soft"
                    onClick={rotatePhotoOrder}
                    title="Swap photo order"
                  >
                    <ArrowLeftRight size={13} />
                  </button>
                </div>
              </section>

              {Array.from({ length: slotCount }).map((_, idx) => {
                const slot = project.slots[idx];
                const inputId = `dt-slot-up-${idx}`;
                return (
                  <section
                    key={idx}
                    className={`cw-section dt-slot-card ${
                      activeSlotIdx === idx ? 'is-active' : ''
                    }`}
                    onClick={() => setActiveSlotIdx(idx)}
                  >
                    <div className="cw-field-label-row">
                      <h3 className="cw-section-title">Photo {idx + 1}</h3>
                      <div className="dt-slot-head-btns">
                        <input
                          id={inputId}
                          type="file"
                          accept="image/*"
                          className="cw-hidden-input"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadSlot(idx, f);
                            e.target.value = '';
                          }}
                        />
                        <label htmlFor={inputId} className="cw-link-btn" style={{ cursor: 'pointer' }}>
                          {slot ? 'Replace' : 'Upload'}
                        </label>
                        {slot && (
                          <button
                            type="button"
                            className="cw-link-btn"
                            onClick={() => removeSlot(idx)}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {slot && (
                      <>
                        <div className="cw-slider-row">
                          <span>Zoom</span>
                          <input
                            type="range"
                            min={1}
                            max={2.2}
                            step={0.02}
                            value={slot.zoom}
                            onChange={(e) => updateSlot(idx, { zoom: Number(e.target.value) })}
                          />
                          <span className="cw-slider-val">{slot.zoom.toFixed(1)}×</span>
                        </div>
                        <div className="cw-slider-row">
                          <span>Pan X</span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={1}
                            value={slot.posX}
                            onChange={(e) => updateSlot(idx, { posX: Number(e.target.value) })}
                          />
                          <span className="cw-slider-val">{slot.posX}%</span>
                        </div>
                        <div className="cw-slider-row">
                          <span>Pan Y</span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={1}
                            value={slot.posY}
                            onChange={(e) => updateSlot(idx, { posY: Number(e.target.value) })}
                          />
                          <span className="cw-slider-val">{slot.posY}%</span>
                        </div>
                        <div className="cw-chip-row">
                          {FILTER_KEYS.map((fk) => (
                            <button
                              key={fk}
                              type="button"
                              className={`cw-chip cw-chip-sm ${
                                slot.filter === fk ? 'is-active' : ''
                              }`}
                              onClick={() => updateSlot(idx, { filter: fk })}
                            >
                              {PHOTO_FILTER_CSS[fk].label}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </section>
                );
              })}

              <button
                type="button"
                className="cw-btn cw-btn-ghost-danger"
                onClick={() => {
                  setProject(createDefaultDuoTrioProject());
                  setSelectedStickerId(null);
                  showToast('Reset frame studio');
                }}
              >
                <RotateCcw size={13} />
                <span>Reset frame</span>
              </button>
            </div>
          )}

          {/* STICKERS TAB */}
          {activeTab === 'stickers' && (
            <div className="cw-panel-stack">
              {selectedStickerData && (
                <section className="cw-section cw-selected-sticker-box">
                  <div className="cw-field-label-row">
                    <h3 className="cw-section-title">Selected Sticker</h3>
                    <button
                      type="button"
                      className="cw-link-btn"
                      onClick={() => setSelectedStickerId(null)}
                    >
                      Done
                    </button>
                  </div>
                  <div className="cw-slider-row">
                    <span>Size</span>
                    <input
                      type="range"
                      min={24}
                      max={120}
                      step={1}
                      value={selectedStickerData.size}
                      onChange={(e) =>
                        updateSticker(selectedStickerData.id, { size: Number(e.target.value) })
                      }
                    />
                    <span className="cw-slider-val">{selectedStickerData.size}px</span>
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
                        updateSticker(selectedStickerData.id, {
                          rotation: Number(e.target.value),
                        })
                      }
                    />
                    <span className="cw-slider-val">{selectedStickerData.rotation}°</span>
                  </div>
                  <div className="cw-btn-row">
                    <button
                      type="button"
                      className="cw-btn cw-btn-soft cw-btn-xs cw-flex-1"
                      onClick={() =>
                        updateSticker(selectedStickerData.id, {
                          flipX: !selectedStickerData.flipX,
                        })
                      }
                    >
                      <FlipHorizontal2 size={12} />
                      <span>Flip</span>
                    </button>
                    <button
                      type="button"
                      className="cw-btn cw-btn-ghost-danger cw-btn-xs"
                      onClick={() => deleteSticker(selectedStickerData.id)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </section>
              )}

              <section className="cw-section">
                <div className="cw-field-label-row">
                  <h3 className="cw-section-title">Sticker Palette</h3>
                  {project.stickers.length > 0 && (
                    <button
                      type="button"
                      className="cw-link-btn"
                      onClick={() => {
                        setProject((p) => ({ ...p, stickers: [], updatedAt: Date.now() }));
                        setSelectedStickerId(null);
                      }}
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <div className="cw-chip-row cw-sticker-cats">
                  {(
                    [
                      ['all', `All (${STICKER_CATALOG.length})`],
                      ['coquette', 'Coquette'],
                      ['nature', 'Nature'],
                      ['cute', 'Cozy'],
                      ['patch', 'Patches'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={`cw-chip cw-chip-sm ${stickerCategory === id ? 'is-active' : ''}`}
                      onClick={() => setStickerCategory(id)}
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
                    >
                      <span className="cw-sticker-tile-art">
                        <StickerArt kind={item.kind} uid={`dt-${item.kind}`} />
                      </span>
                      <span className="cw-sticker-tile-label">{item.label}</span>
                    </button>
                  ))}
                </div>
                <input
                  ref={customStickerRef}
                  type="file"
                  accept="image/*"
                  className="cw-hidden-input"
                  onChange={handleUploadCustomSticker}
                />
                <button
                  type="button"
                  className="cw-btn cw-btn-soft"
                  onClick={() => customStickerRef.current?.click()}
                >
                  <Upload size={13} />
                  <span>Upload your own sticker (PNG)</span>
                </button>
              </section>
            </div>
          )}
        </div>
      </aside>

      {/* Main Live Frame Canvas */}
      <main
        className="cw-stage dt-stage"
        ref={stageRef}
        onClick={(e) => {
          if (e.target === e.currentTarget) setSelectedStickerId(null);
        }}
      >
        <div
          className="dt-frame-viewport"
          style={{
            width: `${Math.round(geom.width * fitScale)}px`,
            height: `${Math.round(geom.height * fitScale)}px`,
          }}
        >
          <div
            ref={frameRef}
            className="dt-merged-frame"
            id="printable-duo-trio-frame"
            style={{
              width: `${geom.width}px`,
              height: `${geom.height}px`,
              transform: `scale(${fitScale})`,
              transformOrigin: 'top left',
              background: theme.frameBg,
              borderColor: theme.borderColor,
              color: theme.ink,
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedStickerId(null);
            }}
          >
            {project.showInnerBorder && (
              <div
                className="dt-inner-border"
                style={{ borderColor: theme.innerBorder }}
                aria-hidden="true"
              />
            )}

            {/* Film sprockets */}
            {project.showSprockets &&
              project.layout !== 'duo-polaroid-pair' &&
              project.layout !== 'trio-scrapbook' && (
                <div
                  className={`dt-sprockets ${
                    project.layout === 'trio-row' ? 'is-horizontal' : 'is-vertical'
                  }`}
                  aria-hidden="true"
                >
                  {Array.from({
                    length:
                      project.layout === 'trio-row'
                        ? Math.floor((geom.width - 30) / 28)
                        : Math.floor((geom.height - 28) / 26),
                  }).map((_, i) => (
                    <span
                      key={i}
                      className="dt-sprocket-hole"
                      style={{ background: theme.sprocketColor }}
                    />
                  ))}
                </div>
              )}
            {project.showSprockets &&
              project.layout !== 'duo-polaroid-pair' &&
              project.layout !== 'trio-scrapbook' && (
                <div
                  className={`dt-sprockets is-second ${
                    project.layout === 'trio-row' ? 'is-horizontal' : 'is-vertical'
                  }`}
                  aria-hidden="true"
                >
                  {Array.from({
                    length:
                      project.layout === 'trio-row'
                        ? Math.floor((geom.width - 30) / 28)
                        : Math.floor((geom.height - 28) / 26),
                  }).map((_, i) => (
                    <span
                      key={i}
                      className="dt-sprocket-hole"
                      style={{ background: theme.sprocketColor }}
                    />
                  ))}
                </div>
              )}

            {/* Photo Slots */}
            {geom.slots.slice(0, slotCount).map((rect, idx) => {
              const slot = project.slots[idx];
              const inputId = `dt-canvas-up-${idx}`;
              const isOver = dragOverSlot === idx;
              return (
                <div
                  key={idx}
                  className={`dt-slot-wrap ${rect.polaroid ? 'is-polaroid' : ''}`}
                  style={{
                    left: `${rect.polaroid ? rect.x - 10 : rect.x}px`,
                    top: `${rect.polaroid ? rect.y - 10 : rect.y}px`,
                    width: `${rect.polaroid ? rect.w + 20 : rect.w}px`,
                    height: `${rect.polaroid ? rect.h + 44 : rect.h}px`,
                    transform: rect.rotate ? `rotate(${rect.rotate}deg)` : undefined,
                    borderColor: rect.polaroid ? theme.borderColor : undefined,
                  }}
                >
                  <input
                    id={inputId}
                    type="file"
                    accept="image/*"
                    className="cw-hidden-input"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadSlot(idx, f);
                      e.target.value = '';
                    }}
                  />
                  <label
                    htmlFor={inputId}
                    className={`dt-photo-slot ${slot ? 'has-photo' : ''} ${
                      isOver ? 'is-drag-over' : ''
                    }`}
                    style={{
                      background: theme.slotBg,
                      color: theme.slotInk,
                      borderRadius: getShapeRadius(rect.polaroid),
                      width: rect.polaroid ? `${rect.w}px` : '100%',
                      height: rect.polaroid ? `${rect.h - 2}px` : '100%',
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverSlot(idx);
                    }}
                    onDragLeave={() => setDragOverSlot(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverSlot(null);
                      const f = e.dataTransfer.files?.[0];
                      if (f && f.type.startsWith('image/')) {
                        handleUploadSlot(idx, f);
                      }
                    }}
                    onClick={() => {
                      setActiveSlotIdx(idx);
                      setActiveTab('photos');
                    }}
                  >
                    {slot ? (
                      <img
                        src={slot.src}
                        alt={`Merged slot ${idx + 1}`}
                        style={{
                          objectPosition: `${slot.posX}% ${slot.posY}%`,
                          transform: `scale(${slot.zoom})`,
                          transformOrigin: `${slot.posX}% ${slot.posY}%`,
                          filter: PHOTO_FILTER_CSS[slot.filter]?.css ?? 'none',
                        }}
                      />
                    ) : (
                      <div className="dt-slot-empty">
                        <Camera size={22} strokeWidth={1.5} />
                        <span>Photo {idx + 1}</span>
                        <small className="no-print">click or drop</small>
                      </div>
                    )}
                  </label>
                </div>
              );
            })}

            {/* Caption Footer */}
            {project.showCaption && (project.captionTitle || project.captionDate) && (
              <div
                className="dt-caption-footer"
                style={{
                  top: `${geom.captionY}px`,
                  height: `${geom.captionAreaH}px`,
                }}
              >
                {project.captionTitle && (
                  <p
                    className="dt-caption-title"
                    style={{
                      fontFamily: font.monthFont,
                      fontWeight: font.monthWeight,
                      color: theme.ink,
                    }}
                  >
                    {project.captionTitle}
                  </p>
                )}
                {project.captionDate && (
                  <p className="dt-caption-date" style={{ color: theme.inkMuted }}>
                    {project.captionDate}
                  </p>
                )}
              </div>
            )}

            {/* Draggable / Rotatable / Resizable Stickers */}
            {project.stickers.map((stk) => {
              const isSel = selectedStickerId === stk.id;
              return (
                <div
                  key={stk.id}
                  ref={isSel ? stickerElRef : undefined}
                  className={`dt-sticker-wrap ${isSel ? 'is-selected' : ''}`}
                  style={{
                    left: `${stk.x}%`,
                    top: `${stk.y}%`,
                    width: `${stk.size}px`,
                  }}
                >
                  <div
                    className={`dt-sticker-body ${isSel ? 'is-selected' : ''}`}
                    style={{ transform: `rotate(${stk.rotation}deg)` }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setSelectedStickerId(stk.id);
                      setActiveTab('stickers');
                      const fr = frameRef.current;
                      if (!fr) return;
                      const rect = fr.getBoundingClientRect();
                      const px = ((e.clientX - rect.left) / rect.width) * 100;
                      const py = ((e.clientY - rect.top) / rect.height) * 100;
                      offsetRef.current = { dx: px - stk.x, dy: py - stk.y };
                      stickerModeRef.current = 'move';
                      e.currentTarget.setPointerCapture(e.pointerId);
                    }}
                    onPointerMove={(e) => {
                      if (stickerModeRef.current !== 'move') return;
                      const fr = frameRef.current;
                      if (!fr) return;
                      const rect = fr.getBoundingClientRect();
                      const nx = Math.max(
                        4,
                        Math.min(
                          96,
                          Number(
                            (
                              ((e.clientX - rect.left) / rect.width) * 100 -
                              offsetRef.current.dx
                            ).toFixed(1)
                          )
                        )
                      );
                      const ny = Math.max(
                        4,
                        Math.min(
                          96,
                          Number(
                            (
                              ((e.clientY - rect.top) / rect.height) * 100 -
                              offsetRef.current.dy
                            ).toFixed(1)
                          )
                        )
                      );
                      updateSticker(stk.id, { x: nx, y: ny });
                    }}
                    onPointerUp={(e) => {
                      stickerModeRef.current = 'none';
                      setRotatingAngle(null);
                      try {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      } catch {
                        // Ignore
                      }
                    }}
                  >
                    <div
                      style={{
                        transform: `scaleX(${stk.flipX ? -1 : 1})`,
                        lineHeight: 0,
                      }}
                    >
                      {stk.kind === 'custom' && stk.customSrc ? (
                        <img
                          src={stk.customSrc}
                          alt="Custom sticker"
                          className="cw-custom-sticker-img"
                          draggable={false}
                        />
                      ) : stk.kind !== 'custom' ? (
                        <StickerArt kind={stk.kind} uid={`dtp-${stk.id}`} />
                      ) : null}
                    </div>

                    {isSel && (
                      <>
                        <span className="dt-rotate-stem no-print" aria-hidden="true" />
                        <button
                          type="button"
                          className="dt-handle dt-handle-rotate no-print"
                          aria-label="Drag to rotate sticker"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            const el = stickerElRef.current;
                            if (!el) return;
                            const r = el.getBoundingClientRect();
                            centerRef.current = {
                              cx: r.left + r.width / 2,
                              cy: r.top + r.height / 2,
                            };
                            stickerModeRef.current = 'rotate';
                            setRotatingAngle(stk.rotation);
                            e.currentTarget.setPointerCapture(e.pointerId);
                          }}
                          onPointerMove={(e) => {
                            if (stickerModeRef.current !== 'rotate') return;
                            e.stopPropagation();
                            const { cx, cy } = centerRef.current;
                            let deg = Math.round(
                              (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90
                            );
                            if (deg > 180) deg -= 360;
                            if (deg < -180) deg += 360;
                            setRotatingAngle(deg);
                            updateSticker(stk.id, { rotation: deg });
                          }}
                          onPointerUp={(e) => {
                            stickerModeRef.current = 'none';
                            setRotatingAngle(null);
                            try {
                              e.currentTarget.releasePointerCapture(e.pointerId);
                            } catch {
                              // Ignore
                            }
                          }}
                        >
                          <RotateCw size={10} />
                        </button>
                        <button
                          type="button"
                          className="dt-handle dt-handle-resize no-print"
                          aria-label="Drag to resize sticker"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            const el = stickerElRef.current;
                            if (!el) return;
                            const r = el.getBoundingClientRect();
                            const cx = r.left + r.width / 2;
                            const cy = r.top + r.height / 2;
                            centerRef.current = { cx, cy };
                            resizeStartRef.current = {
                              dist: Math.max(10, Math.hypot(e.clientX - cx, e.clientY - cy)),
                              size: stk.size,
                            };
                            stickerModeRef.current = 'resize';
                            e.currentTarget.setPointerCapture(e.pointerId);
                          }}
                          onPointerMove={(e) => {
                            if (stickerModeRef.current !== 'resize') return;
                            e.stopPropagation();
                            const { cx, cy } = centerRef.current;
                            const cur = Math.max(
                              6,
                              Math.hypot(e.clientX - cx, e.clientY - cy)
                            );
                            const nextSize = Math.max(
                              24,
                              Math.min(
                                120,
                                Math.round(
                                  resizeStartRef.current.size * (cur / resizeStartRef.current.dist)
                                )
                              )
                            );
                            updateSticker(stk.id, { size: nextSize });
                          }}
                          onPointerUp={(e) => {
                            stickerModeRef.current = 'none';
                            try {
                              e.currentTarget.releasePointerCapture(e.pointerId);
                            } catch {
                              // Ignore
                            }
                          }}
                        />
                      </>
                    )}
                  </div>

                  {isSel && rotatingAngle !== null && (
                    <span className="dt-angle-badge no-print">{rotatingAngle}°</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating Bottom Action Bar */}
        <div className="dt-bottom-bar no-print">
          <span className="cw-save-indicator">
            <Check size={12} />
            <span>{saveState === 'saving' ? 'Saving...' : 'Saved locally'}</span>
          </span>
          <span className="cw-zoom-sep" aria-hidden="true" />
          <button
            type="button"
            className="cw-btn cw-btn-soft cw-btn-xs"
            onClick={() => {
              setSelectedStickerId(null);
              window.setTimeout(() => window.print(), 40);
            }}
          >
            <Printer size={13} />
            <span>Print</span>
          </button>
          <button
            type="button"
            className="cw-btn cw-btn-primary cw-btn-xs"
            onClick={handleDownloadPng}
            disabled={exporting}
          >
            <Download size={13} />
            <span>{exporting ? 'Merging...' : 'Download PNG'}</span>
          </button>
        </div>
      </main>

      {toast && (
        <div className="cw-toast no-print" role="status">
          <Sparkles size={12} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
