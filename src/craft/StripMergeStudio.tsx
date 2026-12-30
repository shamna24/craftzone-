import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns,
  Download,
  Eye,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Scissors,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { readAndCompressImage } from '../utils/image';
import {
  DEFAULT_STRIP_PROJECT,
  SLOT_META,
  STRIP_PAPER_LIST,
  buildInterleavedSequence,
  getMergedMetrics,
  loadStripMergeProject,
  saveStripMergeProject,
  type StripMergeMode,
  type StripMergeProject,
  type StripPaperId,
  type StripSourcePhoto,
} from './stripMergeTypes';
import { exportStripMergePng } from './stripMergeExport';
import './stripMerge.css';

type PreviewView = 'both' | 'split' | 'merged';

interface StripMergeStudioProps {
  sidebarOpen: boolean;
  onCloseSidebarMobile: () => void;
}

const WIDTH_PRESETS_MM = [
  { mm: 5, label: '0.5 cm' },
  { mm: 10, label: '1 cm' },
  { mm: 15, label: '1.5 cm' },
  { mm: 20, label: '2 cm' },
];

const SHEET_COLORS = [
  { hex: '#eae1d3', label: 'Warm Cream' },
  { hex: '#ffffff', label: 'Pure White' },
  { hex: '#f7ece6', label: 'Soft Blush' },
  { hex: '#e9eee4', label: 'Matcha Tint' },
];

/**
 * Renders a single exact vertical strip slice (stripNumber of totalStrips)
 * using background-image sizing/positioning OR clean colored placeholder.
 */
function StripSlice({
  photo,
  photoIndex,
  stripNumber,
  stripsPerPhoto,
  sourcePhotoWidthMm,
  photoHeightMm,
  label,
  showTick,
  showLabel,
  sheetBorderMm,
}: {
  photo: StripSourcePhoto | null;
  photoIndex: number;
  stripNumber: number; // 1-based
  stripsPerPhoto: number;
  sourcePhotoWidthMm: number;
  photoHeightMm: number;
  label: string;
  showTick?: boolean;
  showLabel?: boolean;
  sheetBorderMm?: number;
}) {
  const meta = SLOT_META[photoIndex];
  const imgWPercent = stripsPerPhoto * 100;
  const shiftLeftPercent = -(stripNumber - 1) * 100;

  return (
    <div className="sm-strip-cell">
      {showLabel && (sheetBorderMm ?? 0) >= 4.5 && (
        <span className="sm-strip-label">{label}</span>
      )}
      {showTick && <span className="sm-fold-tick is-top" aria-hidden="true" />}
      {showTick && <span className="sm-fold-tick is-bottom" aria-hidden="true" />}

      <div
        className="sm-strip-window"
        style={{ backgroundColor: photo ? '#f4f0ea' : meta.accent }}
      >
        {photo ? (
          <div
            className="sm-strip-photo-carrier"
            style={{
              width: `${imgWPercent}%`,
              left: `${shiftLeftPercent}%`,
            }}
          >
            <img
              src={photo.src}
              alt={label}
              draggable={false}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: `${photo.posX}% ${photo.posY}%`,
                transform: `scale(${photo.zoom})`,
                transformOrigin: `${photo.posX}% ${photo.posY}%`,
                aspectRatio: `${sourcePhotoWidthMm} / ${photoHeightMm}`,
              }}
            />
          </div>
        ) : (
          <span className="sm-strip-placeholder-code">{label}</span>
        )}
      </div>
    </div>
  );
}

export function StripMergeStudio({
  sidebarOpen,
  onCloseSidebarMobile,
}: StripMergeStudioProps) {
  const [project, setProject] = useState<StripMergeProject>(DEFAULT_STRIP_PROJECT);
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [activeView, setActiveView] = useState<PreviewView>('both');
  const [visibleStrips, setVisibleStrips] = useState<number>(27);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [exporting, setExporting] = useState<'none' | 'paper' | 'tight'>('none');
  const [toast, setToast] = useState<string | null>(null);

  const bulkRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  // Load saved project
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await loadStripMergeProject();
      if (!active) return;
      if (saved && Array.isArray(saved.photos)) {
        const merged = { ...DEFAULT_STRIP_PROJECT, ...saved };
        setProject(merged);
        const total = (merged.mode === 'duo' ? 2 : 3) * merged.stripsPerPhoto;
        setVisibleStrips(total);
      }
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Auto-save
  useEffect(() => {
    if (!hydrated) return;
    setSaveState('saving');
    const t = window.setTimeout(async () => {
      await saveStripMergeProject(project);
      setSaveState('saved');
    }, 320);
    return () => window.clearTimeout(t);
  }, [project, hydrated]);

  const metrics = useMemo(() => getMergedMetrics(project), [project]);
  const sequence = useMemo(
    () => buildInterleavedSequence(project.mode, project.stripsPerPhoto),
    [project.mode, project.stripsPerPhoto]
  );

  // Keep visibleStrips clamped & full when strip count changes while not playing
  useEffect(() => {
    if (!isPlaying) {
      setVisibleStrips(sequence.length);
    }
  }, [sequence.length]);

  // Step-by-step animation playback (Step 4: preview after every strip applied!)
  useEffect(() => {
    if (!isPlaying) return;
    if (visibleStrips >= sequence.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisibleStrips((v) => Math.min(sequence.length, v + 1));
    }, 260);
    return () => window.clearTimeout(timer);
  }, [isPlaying, visibleStrips, sequence.length]);

  const switchMode = (mode: StripMergeMode) => {
    setIsPlaying(false);
    setProject((prev) => {
      const nextStrips = mode === 'duo' ? Math.min(12, Math.max(prev.stripsPerPhoto, 10)) : Math.min(prev.stripsPerPhoto, 9);
      return {
        ...prev,
        mode,
        stripsPerPhoto: nextStrips,
        updatedAt: Date.now(),
      };
    });
    if (mode === 'duo' && activeSlot > 1) setActiveSlot(0);
  };

  const handleUploadPhoto = useCallback(
    async (slotIdx: number, file: File) => {
      try {
        // Store crisp high-res image for true 300 DPI printing!
        const src = await readAndCompressImage(file, 2200, 0.92);
        setProject((prev) => {
          const nextPhotos: [StripSourcePhoto | null, StripSourcePhoto | null, StripSourcePhoto | null] = [
            ...prev.photos,
          ];
          nextPhotos[slotIdx] = {
            src,
            zoom: 1,
            posX: 50,
            posY: 50,
          };
          return { ...prev, photos: nextPhotos, updatedAt: Date.now() };
        });
        setActiveSlot(slotIdx);
        showToast(`Loaded ${SLOT_META[slotIdx].label} — split into ${project.stripsPerPhoto} strips`);
      } catch {
        showToast('Could not read that image. Try JPG, PNG or WebP.');
      }
    },
    [project.stripsPerPhoto, showToast]
  );

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, metrics.photoCount);
    e.target.value = '';
    if (files.length === 0) return;
    try {
      const srcs = await Promise.all(
        files.map((f) => readAndCompressImage(f, 2200, 0.92))
      );
      setProject((prev) => {
        const nextPhotos: [StripSourcePhoto | null, StripSourcePhoto | null, StripSourcePhoto | null] = [
          ...prev.photos,
        ];
        srcs.forEach((src, i) => {
          nextPhotos[i] = { src, zoom: 1, posX: 50, posY: 50 };
        });
        return { ...prev, photos: nextPhotos, updatedAt: Date.now() };
      });
      showToast(`Added ${srcs.length} photo${srcs.length > 1 ? 's' : ''} & sliced into strips!`);
    } catch {
      showToast('Could not load some photos.');
    }
  };

  const updatePhoto = (slotIdx: number, patch: Partial<StripSourcePhoto>) => {
    setProject((prev) => {
      const nextPhotos: [StripSourcePhoto | null, StripSourcePhoto | null, StripSourcePhoto | null] = [
        ...prev.photos,
      ];
      const cur = nextPhotos[slotIdx];
      if (cur) nextPhotos[slotIdx] = { ...cur, ...patch };
      return { ...prev, photos: nextPhotos, updatedAt: Date.now() };
    });
  };

  const removePhoto = (slotIdx: number) => {
    setProject((prev) => {
      const nextPhotos: [StripSourcePhoto | null, StripSourcePhoto | null, StripSourcePhoto | null] = [
        ...prev.photos,
      ];
      nextPhotos[slotIdx] = null;
      return { ...prev, photos: nextPhotos, updatedAt: Date.now() };
    });
  };

  const handleExport = async (fullPaper: boolean) => {
    try {
      setExporting(fullPaper ? 'paper' : 'tight');
      await exportStripMergePng(project, {
        fullPaper,
        visibleCount: sequence.length,
      });
      showToast(
        fullPaper
          ? `Downloaded 300 DPI ${metrics.paper.shortLabel} print sheet!`
          : 'Downloaded 300 DPI merged strip PNG!'
      );
    } catch {
      showToast('Export failed. Please try again.');
    } finally {
      setExporting('none');
    }
  };

  const handlePrint = () => {
    setVisibleStrips(sequence.length);
    setIsPlaying(false);
    window.setTimeout(() => window.print(), 60);
  };

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (visibleStrips >= sequence.length) {
      setVisibleStrips(1);
    }
    if (activeView === 'split') setActiveView('both');
    setIsPlaying(true);
  };

  const lastPlaced =
    visibleStrips > 0 ? sequence[Math.min(visibleStrips, sequence.length) - 1] : null;
  const filledCount = project.photos.slice(0, metrics.photoCount).filter(Boolean).length;

  return (
    <div className="cw-workspace sm-workspace">
      {/* Dynamic exact physical @page size for 1:1 1.0cm strip printing! */}
      <style>{`@media print { @page { size: ${metrics.paper.pageSizeCss}; margin: 0; } }`}</style>

      {sidebarOpen && (
        <div
          className="cw-sidebar-backdrop no-print"
          onClick={onCloseSidebarMobile}
          aria-hidden="true"
        />
      )}

      {/* Left Control Panel */}
      <aside className={`cw-sidebar sm-sidebar no-print ${sidebarOpen ? 'is-open' : 'is-closed'}`}>
        <div className="sm-sidebar-head">
          <div>
            <strong>3-in-1 / 2-in-1 Strip Merger</strong>
            <small>Optical-illusion vertical strip sheet</small>
          </div>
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
          <div className="cw-panel-stack">
            {/* Step 1: Mode & Inputs */}
            <section className="cw-section">
              <div className="sm-step-heading">
                <span className="sm-step-badge">1</span>
                <h3 className="cw-section-title">Choose Duo or Trio &amp; Upload</h3>
              </div>

              <div className="dt-mode-switch">
                <button
                  type="button"
                  className={`dt-mode-btn ${project.mode === 'duo' ? 'is-active' : ''}`}
                  onClick={() => switchMode('duo')}
                >
                  <strong>Duo</strong>
                  <span>2 photos · A, B</span>
                </button>
                <button
                  type="button"
                  className={`dt-mode-btn ${project.mode === 'trio' ? 'is-active' : ''}`}
                  onClick={() => switchMode('trio')}
                >
                  <strong>Trio</strong>
                  <span>3 photos · A, B, C</span>
                </button>
              </div>

              <input
                ref={bulkRef}
                type="file"
                accept="image/*"
                multiple
                className="cw-hidden-input"
                onChange={handleBulkUpload}
              />
              <button
                type="button"
                className="cw-btn cw-btn-primary"
                onClick={() => bulkRef.current?.click()}
              >
                <Upload size={13} />
                <span>
                  Upload {metrics.photoCount} photos at once ({filledCount}/{metrics.photoCount})
                </span>
              </button>

              <div className="sm-slot-list">
                {Array.from({ length: metrics.photoCount }).map((_, idx) => {
                  const meta = SLOT_META[idx];
                  const photo = project.photos[idx];
                  const inputId = `sm-input-${idx}`;
                  return (
                    <div
                      key={meta.key}
                      className={`sm-slot-card ${activeSlot === idx ? 'is-active' : ''}`}
                      style={{ borderColor: activeSlot === idx ? meta.accent : undefined }}
                      onClick={() => setActiveSlot(idx)}
                    >
                      <input
                        id={inputId}
                        type="file"
                        accept="image/*"
                        className="cw-hidden-input"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadPhoto(idx, f);
                          e.target.value = '';
                        }}
                      />
                      <div className="sm-slot-top">
                        <span
                          className="sm-slot-chip"
                          style={{ background: meta.accent }}
                        >
                          {meta.key}
                        </span>
                        <div className="sm-slot-info">
                          <strong>{meta.label}</strong>
                          <small>{photo ? 'Ready · sliced into strips' : meta.short}</small>
                        </div>
                        <label htmlFor={inputId} className="sm-slot-upload-btn" title={`Upload ${meta.label}`}>
                          <Camera size={13} />
                        </label>
                        {photo && (
                          <button
                            type="button"
                            className="sm-slot-del-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              removePhoto(idx);
                            }}
                            title={`Remove ${meta.label}`}
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>

                      {photo && activeSlot === idx && (
                        <div className="sm-slot-sliders">
                          <div className="cw-slider-row">
                            <span>Zoom</span>
                            <input
                              type="range"
                              min={1}
                              max={2.4}
                              step={0.02}
                              value={photo.zoom}
                              onChange={(e) => updatePhoto(idx, { zoom: Number(e.target.value) })}
                            />
                            <span className="cw-slider-val">{photo.zoom.toFixed(1)}×</span>
                          </div>
                          <div className="cw-slider-row">
                            <span>Pan X</span>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              step={1}
                              value={photo.posX}
                              onChange={(e) => updatePhoto(idx, { posX: Number(e.target.value) })}
                            />
                            <span className="cw-slider-val">{photo.posX}%</span>
                          </div>
                          <div className="cw-slider-row">
                            <span>Pan Y</span>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              step={1}
                              value={photo.posY}
                              onChange={(e) => updatePhoto(idx, { posY: Number(e.target.value) })}
                            />
                            <span className="cw-slider-val">{photo.posY}%</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Strip Size Settings */}
            <section className="cw-section">
              <div className="sm-step-heading">
                <span className="sm-step-badge">2</span>
                <h3 className="cw-section-title">Strip Size (Equal Width &amp; Length)</h3>
              </div>

              <div className="cw-chip-row">
                {WIDTH_PRESETS_MM.map((p) => (
                  <button
                    key={p.mm}
                    type="button"
                    className={`cw-chip ${project.stripWidthMm === p.mm ? 'is-active' : ''}`}
                    onClick={() =>
                      setProject((prev) => ({
                        ...prev,
                        stripWidthMm: p.mm,
                        updatedAt: Date.now(),
                      }))
                    }
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="cw-slider-row">
                <span>Strips</span>
                <input
                  type="range"
                  min={5}
                  max={14}
                  step={1}
                  value={project.stripsPerPhoto}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setProject((prev) => ({
                      ...prev,
                      stripsPerPhoto: Number(e.target.value),
                      updatedAt: Date.now(),
                    }));
                  }}
                />
                <span className="cw-slider-val">{project.stripsPerPhoto}/ea</span>
              </div>

              <div className="cw-slider-row">
                <span>Height</span>
                <input
                  type="range"
                  min={80}
                  max={190}
                  step={5}
                  value={project.photoHeightMm}
                  onChange={(e) =>
                    setProject((prev) => ({
                      ...prev,
                      photoHeightMm: Number(e.target.value),
                      updatedAt: Date.now(),
                    }))
                  }
                />
                <span className="cw-slider-val">{(project.photoHeightMm / 10).toFixed(1)}cm</span>
              </div>

              <div className={`sm-metrics-box ${metrics.fitsPaper ? 'is-ok' : 'is-warn'}`}>
                <strong>
                  {(metrics.artworkWidthMm / 10).toFixed(1)} × {(metrics.artworkHeightMm / 10).toFixed(1)} cm
                  {' '}({metrics.totalStrips} strips)
                </strong>
                <span>
                  {metrics.fitsPaper
                    ? `Fits cleanly on 1 ${metrics.paper.shortLabel} sheet at 100% scale`
                    : `Wider than ${metrics.paper.shortLabel} — pick A3 Wide or reduce strips`}
                </span>
              </div>
            </section>

            {/* Step 3: Paper & Guide Marks */}
            <section className="cw-section">
              <div className="sm-step-heading">
                <span className="sm-step-badge">3</span>
                <h3 className="cw-section-title">Print Sheet &amp; Fold Guides</h3>
              </div>

              <div className="cw-stack-choices">
                {STRIP_PAPER_LIST.map((pp) => (
                  <button
                    key={pp.id}
                    type="button"
                    className={`cw-list-choice ${project.paper === pp.id ? 'is-active' : ''}`}
                    onClick={() =>
                      setProject((prev) => ({
                        ...prev,
                        paper: pp.id as StripPaperId,
                        updatedAt: Date.now(),
                      }))
                    }
                  >
                    <span className="cw-choice-label">{pp.label}</span>
                  </button>
                ))}
              </div>

              <div className="sm-color-row">
                {SHEET_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    className={`sm-color-dot ${project.sheetBgColor === c.hex ? 'is-active' : ''}`}
                    style={{ background: c.hex }}
                    onClick={() =>
                      setProject((prev) => ({
                        ...prev,
                        sheetBgColor: c.hex,
                        updatedAt: Date.now(),
                      }))
                    }
                    title={c.label}
                    aria-label={c.label}
                  />
                ))}
                <span className="sm-color-caption">Sheet border</span>
              </div>

              <div className="cw-toggle-row">
                <span className="cw-toggle-label">Fold / cut tick marks</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={project.showFoldTicks}
                  className={`cw-switch ${project.showFoldTicks ? 'is-on' : ''}`}
                  onClick={() =>
                    setProject((p) => ({
                      ...p,
                      showFoldTicks: !p.showFoldTicks,
                      updatedAt: Date.now(),
                    }))
                  }
                />
              </div>
              <div className="cw-toggle-row">
                <span className="cw-toggle-label">Strip labels (A1, B1, C1)</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={project.showStripLabels}
                  className={`cw-switch ${project.showStripLabels ? 'is-on' : ''}`}
                  onClick={() =>
                    setProject((p) => ({
                      ...p,
                      showStripLabels: !p.showStripLabels,
                      updatedAt: Date.now(),
                    }))
                  }
                />
              </div>
              <div className="cw-toggle-row">
                <span className="cw-toggle-label">Outer trim guide</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={project.showOuterGuide}
                  className={`cw-switch ${project.showOuterGuide ? 'is-on' : ''}`}
                  onClick={() =>
                    setProject((p) => ({
                      ...p,
                      showOuterGuide: !p.showOuterGuide,
                      updatedAt: Date.now(),
                    }))
                  }
                />
              </div>
            </section>

            {/* Step 5: High-Res Print & Export */}
            <section className="cw-section">
              <div className="sm-step-heading">
                <span className="sm-step-badge">5</span>
                <h3 className="cw-section-title">High-Res Print &amp; Export</h3>
              </div>
              <div className="cw-btn-col">
                <button
                  type="button"
                  className="cw-btn cw-btn-primary"
                  onClick={handlePrint}
                >
                  <Printer size={14} />
                  <span>Print 1:1 Scale / Save PDF</span>
                </button>
                <button
                  type="button"
                  className="cw-btn cw-btn-soft"
                  onClick={() => handleExport(true)}
                  disabled={exporting !== 'none'}
                >
                  <Download size={14} />
                  <span>
                    {exporting === 'paper'
                      ? 'Rendering 300 DPI...'
                      : `Download ${metrics.paper.shortLabel} PNG (300 DPI)`}
                  </span>
                </button>
                <button
                  type="button"
                  className="cw-btn cw-btn-soft"
                  onClick={() => handleExport(false)}
                  disabled={exporting !== 'none'}
                >
                  <Download size={14} />
                  <span>
                    {exporting === 'tight'
                      ? 'Rendering 300 DPI...'
                      : 'Download Merged Strip Only (300 DPI)'}
                  </span>
                </button>
                <button
                  type="button"
                  className="cw-btn cw-btn-ghost-danger"
                  onClick={() => {
                    setProject(DEFAULT_STRIP_PROJECT);
                    setIsPlaying(false);
                    showToast('Reset strip merger');
                  }}
                >
                  <RotateCcw size={13} />
                  <span>Reset project</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </aside>

      {/* Main Craft Desk Canvas */}
      <main className="sm-stage">
        {/* Top view switcher (hidden on print) */}
        <div className="sm-view-bar no-print">
          <div className="sm-view-pills">
            <button
              type="button"
              className={`sm-view-pill ${activeView === 'both' ? 'is-active' : ''}`}
              onClick={() => setActiveView('both')}
            >
              <Eye size={13} />
              <span>All Steps</span>
            </button>
            <button
              type="button"
              className={`sm-view-pill ${activeView === 'split' ? 'is-active' : ''}`}
              onClick={() => setActiveView('split')}
            >
              <Scissors size={13} />
              <span>Step 2: Split Strips</span>
            </button>
            <button
              type="button"
              className={`sm-view-pill ${activeView === 'merged' ? 'is-active' : ''}`}
              onClick={() => setActiveView('merged')}
            >
              <Columns size={13} />
              <span>Step 3–4: Final Sheet</span>
            </button>
          </div>

          <span className="cw-save-indicator">
            <Check size={12} />
            <span>{saveState === 'saving' ? 'Saving...' : 'Saved locally'}</span>
          </span>
        </div>

        {/* STEP 2: Side-by-Side Split Source Photos Preview (hidden on print) */}
        {(activeView === 'both' || activeView === 'split') && (
          <section className="sm-section-board no-print">
            <div className="sm-board-head">
              <div>
                <strong>
                  Step 2 · Split into {project.stripsPerPhoto} Equal Vertical Strips (
                  {(project.stripWidthMm / 10).toFixed(1)} cm each)
                </strong>
                <span>
                  Each photo is cropped to{' '}
                  {(metrics.sourcePhotoWidthMm / 10).toFixed(1)} ×{' '}
                  {(metrics.artworkHeightMm / 10).toFixed(1)} cm and sliced cleanly
                </span>
              </div>
            </div>

            <div className="sm-sources-row">
              {Array.from({ length: metrics.photoCount }).map((_, idx) => {
                const meta = SLOT_META[idx];
                const photo = project.photos[idx];
                const inputId = `sm-board-up-${idx}`;
                return (
                  <div key={meta.key} className="sm-source-card">
                    <input
                      id={inputId}
                      type="file"
                      accept="image/*"
                      className="cw-hidden-input"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadPhoto(idx, f);
                        e.target.value = '';
                      }}
                    />
                    <div className="sm-source-label-row">
                      <span
                        className="sm-slot-chip sm-chip-xs"
                        style={{ background: meta.accent }}
                      >
                        {meta.key}
                      </span>
                      <strong>{meta.label}</strong>
                      <label htmlFor={inputId} className="cw-link-btn" style={{ cursor: 'pointer' }}>
                        {photo ? 'Replace' : 'Upload'}
                      </label>
                    </div>

                    <label
                      htmlFor={inputId}
                      className="sm-source-preview-grid"
                      style={{
                        gridTemplateColumns: `repeat(${project.stripsPerPhoto}, 1fr)`,
                        aspectRatio: `${metrics.sourcePhotoWidthMm} / ${metrics.artworkHeightMm}`,
                      }}
                      title={`Click to upload or replace ${meta.label}`}
                    >
                      {Array.from({ length: project.stripsPerPhoto }).map((__, sIdx) => (
                        <div key={sIdx} className="sm-source-strip-box">
                          <StripSlice
                            photo={photo}
                            photoIndex={idx}
                            stripNumber={sIdx + 1}
                            stripsPerPhoto={project.stripsPerPhoto}
                            sourcePhotoWidthMm={metrics.sourcePhotoWidthMm}
                            photoHeightMm={metrics.artworkHeightMm}
                            label={`${meta.key}${sIdx + 1}`}
                          />
                        </div>
                      ))}
                    </label>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* STEPS 3 & 4: Final Interleaved Printable Strip Sheet! */}
        {(activeView === 'both' || activeView === 'merged') && (
          <section className="sm-section-board sm-final-board">
            <div className="sm-board-head no-print">
              <div>
                <strong>
                  Step 3 &amp; 4 · Final Alternating Print Sheet (
                  {project.mode === 'trio' ? 'A1, B1, C1, A2, B2, C2...' : 'A1, B1, A2, B2...'})
                </strong>
                <span>
                  Exact {(metrics.artworkWidthMm / 10).toFixed(1)} ×{' '}
                  {(metrics.artworkHeightMm / 10).toFixed(1)} cm layout ·{' '}
                  {visibleStrips} / {sequence.length} strips placed
                  {lastPlaced ? ` · last: ${lastPlaced.label}` : ''}
                </span>
              </div>

              {/* Strip-by-strip interactive playback */}
              <div className="sm-step-player">
                <button
                  type="button"
                  className="sm-player-btn"
                  onClick={() => {
                    setIsPlaying(false);
                    setVisibleStrips((v) => Math.max(0, v - 1));
                  }}
                  title="Remove last strip"
                  aria-label="Previous strip"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  className="sm-player-btn is-primary"
                  onClick={togglePlay}
                  title={isPlaying ? 'Pause strip preview' : 'Play strips one by one'}
                >
                  {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>{isPlaying ? 'Pause' : 'Watch'}</span>
                </button>
                <button
                  type="button"
                  className="sm-player-btn"
                  onClick={() => {
                    setIsPlaying(false);
                    setVisibleStrips((v) => Math.min(sequence.length, v + 1));
                  }}
                  title="Apply next strip"
                  aria-label="Next strip"
                >
                  <ChevronRight size={14} />
                </button>
                <input
                  type="range"
                  min={0}
                  max={sequence.length}
                  value={visibleStrips}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setVisibleStrips(Number(e.target.value));
                  }}
                  className="sm-player-slider"
                  aria-label="Number of strips applied"
                />
                {visibleStrips < sequence.length && (
                  <button
                    type="button"
                    className="cw-link-btn"
                    onClick={() => {
                      setIsPlaying(false);
                      setVisibleStrips(sequence.length);
                    }}
                  >
                    Show all
                  </button>
                )}
              </div>
            </div>

            {/* PRINTABLE PAPER SHEET (exact mm ratio on screen, exact 1:1 mm on print!) */}
            <div className="sm-print-sheet-shell">
              <div
                className="sm-print-sheet"
                id="printable-strip-merge-sheet"
                style={
                  {
                    '--sm-paper-w': `${metrics.paper.widthMm}mm`,
                    '--sm-paper-h': `${metrics.paper.heightMm}mm`,
                    '--sm-frame-w': `${metrics.frameWidthMm}mm`,
                    '--sm-frame-h': `${metrics.frameHeightMm}mm`,
                    '--sm-border': `${project.sheetBorderMm}mm`,
                    '--sm-sheet-bg': project.sheetBgColor,
                    aspectRatio: `${metrics.paper.widthMm} / ${metrics.paper.heightMm}`,
                  } as React.CSSProperties
                }
              >
                <div
                  className={`sm-merged-frame ${project.showOuterGuide ? 'has-guide' : ''}`}
                  style={{
                    width: `${(metrics.frameWidthMm / metrics.paper.widthMm) * 100}%`,
                    height: `${(metrics.frameHeightMm / metrics.paper.heightMm) * 100}%`,
                    padding: `${(project.sheetBorderMm / metrics.frameWidthMm) * 100}%`,
                    backgroundColor: project.sheetBgColor,
                  }}
                >
                  <div
                    className="sm-merged-grid"
                    style={{
                      gridTemplateColumns: `repeat(${sequence.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {sequence.map((item, i) => {
                      const placed = i < visibleStrips;
                      return (
                        <div
                          key={item.label}
                          className={`sm-merged-slot ${placed ? 'is-placed' : 'is-empty'}`}
                        >
                          {placed ? (
                            <StripSlice
                              photo={project.photos[item.photoIndex]}
                              photoIndex={item.photoIndex}
                              stripNumber={item.stripNumber}
                              stripsPerPhoto={project.stripsPerPhoto}
                              sourcePhotoWidthMm={metrics.sourcePhotoWidthMm}
                              photoHeightMm={metrics.artworkHeightMm}
                              label={item.label}
                              showTick={project.showFoldTicks && i > 0}
                              showLabel={project.showStripLabels}
                              sheetBorderMm={project.sheetBorderMm}
                            />
                          ) : (
                            <div className="sm-unplaced-strip">
                              {project.showStripLabels && (
                                <span className="sm-strip-label is-dim">{item.label}</span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <p className="sm-paper-caption">
                  {project.mode === 'trio' ? 'TRIO 3-IN-1' : 'DUO 2-IN-1'} STRIP MERGE ·{' '}
                  {(project.stripWidthMm / 10).toFixed(1)} CM × {metrics.totalStrips} STRIPS ·{' '}
                  {(metrics.artworkWidthMm / 10).toFixed(1)} ×{' '}
                  {(metrics.artworkHeightMm / 10).toFixed(1)} CM · 300 DPI · PRINT AT 100% SCALE
                </p>
              </div>
            </div>

            {/* Direct Download & Print Bar right below the generated image */}
            <div className="sm-direct-actions no-print">
              <button
                type="button"
                className="cw-btn cw-btn-soft"
                onClick={() => handleExport(false)}
                disabled={exporting !== 'none'}
              >
                <Download size={14} />
                <span>
                  {exporting === 'tight'
                    ? 'Exporting...'
                    : 'Download Merged Image (300 DPI)'}
                </span>
              </button>
              <button
                type="button"
                className="cw-btn cw-btn-soft"
                onClick={() => handleExport(true)}
                disabled={exporting !== 'none'}
              >
                <Download size={14} />
                <span>
                  {exporting === 'paper'
                    ? 'Exporting...'
                    : `Download ${metrics.paper.shortLabel} Sheet (300 DPI)`}
                </span>
              </button>
              <button
                type="button"
                className="cw-btn cw-btn-primary"
                onClick={handlePrint}
              >
                <Printer size={14} />
                <span>Print 1:1 Scale / Save PDF</span>
              </button>
            </div>
          </section>
        )}

        {/* Always-visible Floating Download & Print Pill */}
        <div className="sm-floating-bar no-print">
          <button
            type="button"
            className="cw-btn cw-btn-soft cw-btn-xs"
            onClick={() => handleExport(true)}
            disabled={exporting !== 'none'}
            title="Download full print sheet at 300 DPI"
          >
            <Download size={13} />
            <span>{exporting === 'paper' ? 'Saving...' : 'Download PNG (300 DPI)'}</span>
          </button>
          <button
            type="button"
            className="cw-btn cw-btn-primary cw-btn-xs"
            onClick={handlePrint}
            title="Print at exact 1:1 physical 1.0 cm scale"
          >
            <Printer size={13} />
            <span>Print / PDF</span>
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
