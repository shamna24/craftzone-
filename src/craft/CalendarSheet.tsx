import React, { useRef, useState } from 'react';
import {
  Camera,
  Copy,
  FlipHorizontal2,
  RotateCw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type { CalendarProject, MonthCardData, PlacedSticker } from './calendarTypes';
import {
  CALENDAR_THEMES,
  FONT_STYLES,
  MONTH_NAMES,
  MONTH_SHORT,
  PAPER_FORMATS,
  PHOTO_FILTER_CSS,
  buildMonthGrid,
} from './calendarData';
import { MeadowSkyPlaceholder, StickerArt } from './stickers';

interface CalendarSheetProps {
  project: CalendarProject;
  selectedSticker: { monthIndex: number; stickerId: string } | null;
  activeStickerMonth: number;
  onSelectSticker: (sel: { monthIndex: number; stickerId: string } | null) => void;
  onMoveSticker: (monthIndex: number, stickerId: string, x: number, y: number) => void;
  onUpdateSticker: (
    monthIndex: number,
    stickerId: string,
    patch: Partial<Pick<PlacedSticker, 'size' | 'rotation' | 'flipX'>>
  ) => void;
  onDeleteSticker: (monthIndex: number, stickerId: string) => void;
  onDuplicateSticker: (monthIndex: number, stickerId: string) => void;
  onQuickUpload: (monthIndex: number, file: File) => void;
  onOpenEditor: (monthIndex: number) => void;
}

function BowSvg({ color }: { color: string }) {
  return (
    <svg
      width="22"
      height="11"
      viewBox="0 0 28 14"
      fill="none"
      aria-hidden="true"
      className="cw-bow-svg"
    >
      <path
        d="M14 7C10.5 2.2 4.5 1.8 3.2 4.5C2 7.2 6.8 9.2 14 7Z"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={color}
        fillOpacity="0.16"
      />
      <path
        d="M14 7C17.5 2.2 23.5 1.8 24.8 4.5C26 7.2 21.2 9.2 14 7Z"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={color}
        fillOpacity="0.16"
      />
      <path
        d="M14 7.3L10.2 12.6M14 7.3L17.8 12.6"
        stroke={color}
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <circle cx="14" cy="7" r="1.45" fill={color} />
    </svg>
  );
}

function SparkleSvg({ color, size = 8 }: { color: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill={color}
      aria-hidden="true"
    >
      <path d="M8 0.5C8.5 5 11 7.5 15.5 8C11 8.5 8.5 11 8 15.5C7.5 11 5 8.5 0.5 8C5 7.5 7.5 5 8 0.5Z" />
    </svg>
  );
}

/* Razor-sharp SVG notched/inverted corner masks matching the user's reference card */
function NotchedCorners({ borderColor, sheetBg }: { borderColor: string; sheetBg: string }) {
  const cornerPath = 'M0,0 L12,0 A12,12 0 0,1 0,12 Z';
  const arcPath = 'M12,0 A12,12 0 0,1 0,12';
  return (
    <>
      {(['tl', 'tr', 'bl', 'br'] as const).map((pos) => (
        <svg
          key={pos}
          className={`cw-notch cw-notch-${pos}`}
          viewBox="0 0 13 13"
          aria-hidden="true"
        >
          <path d={cornerPath} fill={sheetBg} />
          <path
            d={arcPath}
            fill="none"
            stroke={borderColor}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </>
  );
}

interface DraggableStickerProps {
  sticker: PlacedSticker;
  monthIndex: number;
  cardRef: React.RefObject<HTMLElement | null>;
  isSelected: boolean;
  onSelect: () => void;
  onMove: (x: number, y: number) => void;
  onUpdate: (patch: Partial<Pick<PlacedSticker, 'size' | 'rotation' | 'flipX'>>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

function DraggableSticker({
  sticker,
  monthIndex,
  cardRef,
  isSelected,
  onSelect,
  onMove,
  onUpdate,
  onDelete,
  onDuplicate,
}: DraggableStickerProps) {
  const modeRef = useRef<'none' | 'move' | 'rotate' | 'resize'>('none');
  const stickerRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef({ dx: 0, dy: 0 });
  const centerRef = useRef({ cx: 0, cy: 0 });
  const resizeStartRef = useRef({ dist: 1, size: 10 });
  const [rotatingAngle, setRotatingAngle] = useState<number | null>(null);

  const handleMoveDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    onSelect();
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    offsetRef.current = { dx: px - sticker.x, dy: py - sticker.y };
    modeRef.current = 'move';
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (modeRef.current !== 'move') return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100 - offsetRef.current.dx;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100 - offsetRef.current.dy;
    const x = Math.max(2, Math.min(98, Number(rawX.toFixed(1))));
    const y = Math.max(2, Math.min(98, Number(rawY.toFixed(1))));
    onMove(x, y);
  };

  const handleRotateDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const el = stickerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    centerRef.current = {
      cx: rect.left + rect.width / 2,
      cy: rect.top + rect.height / 2,
    };
    modeRef.current = 'rotate';
    setRotatingAngle(sticker.rotation);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleRotateMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (modeRef.current !== 'rotate') return;
    e.stopPropagation();
    const { cx, cy } = centerRef.current;
    const radians = Math.atan2(e.clientY - cy, e.clientX - cx);
    // Top handle sits at -90deg in screen coordinates
    let deg = Math.round((radians * 180) / Math.PI + 90);
    if (deg > 180) deg -= 360;
    if (deg < -180) deg += 360;
    // Gentle snap to 0° / ±90° / ±180° within 3°
    const snaps = [-180, -90, 0, 90, 180];
    for (const s of snaps) {
      if (Math.abs(deg - s) <= 3) {
        deg = s;
        break;
      }
    }
    setRotatingAngle(deg);
    onUpdate({ rotation: deg });
  };

  const handleResizeDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const el = stickerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    centerRef.current = { cx, cy };
    const startDist = Math.max(8, Math.hypot(e.clientX - cx, e.clientY - cy));
    resizeStartRef.current = { dist: startDist, size: sticker.size };
    modeRef.current = 'resize';
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizeMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (modeRef.current !== 'resize') return;
    e.stopPropagation();
    const { cx, cy } = centerRef.current;
    const curDist = Math.max(4, Math.hypot(e.clientX - cx, e.clientY - cy));
    const ratio = curDist / resizeStartRef.current.dist;
    const nextSize = Math.max(5, Math.min(26, Number((resizeStartRef.current.size * ratio).toFixed(1))));
    onUpdate({ size: nextSize });
  };

  const handleEnd = (e: React.PointerEvent<HTMLElement>) => {
    if (modeRef.current !== 'none') {
      modeRef.current = 'none';
      setRotatingAngle(null);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
    }
  };

  const scaleX = sticker.flipX ? -1 : 1;

  return (
    <div
      ref={stickerRef}
      className={`cw-placed-sticker-wrap ${isSelected ? 'is-selected' : ''}`}
      style={{
        left: `${sticker.x}%`,
        top: `${sticker.y}%`,
        width: `${sticker.size}mm`,
      }}
    >
      {/* Rotated sticker artwork & box handles */}
      <div
        className={`cw-placed-sticker ${isSelected ? 'is-selected' : ''}`}
        style={{
          transform: `rotate(${sticker.rotation}deg)`,
        }}
        onPointerDown={handleMoveDown}
        onPointerMove={handleMove}
        onPointerUp={handleEnd}
        onPointerCancel={handleEnd}
        title="Drag to move · use top dot to rotate · corner dot to resize"
      >
        <div
          className="cw-sticker-art-inner"
          style={{ transform: `scaleX(${scaleX})` }}
        >
          {sticker.kind === 'custom' && sticker.customSrc ? (
            <img
              src={sticker.customSrc}
              alt="Custom sticker"
              className="cw-custom-sticker-img"
              draggable={false}
            />
          ) : sticker.kind !== 'custom' ? (
            <StickerArt kind={sticker.kind} uid={`${monthIndex}-${sticker.id}`} />
          ) : null}
        </div>

        {/* Interactive on-canvas Rotate & Resize handles (hidden on print) */}
        {isSelected && (
          <>
            <span className="cw-rotate-stem no-print" aria-hidden="true" />
            <button
              type="button"
              className="cw-sticker-handle cw-handle-rotate no-print"
              onPointerDown={handleRotateDown}
              onPointerMove={handleRotateMove}
              onPointerUp={handleEnd}
              onPointerCancel={handleEnd}
              aria-label="Drag to rotate sticker"
              title="Drag to rotate"
            >
              <RotateCw size={9} strokeWidth={2.4} />
            </button>

            <button
              type="button"
              className="cw-sticker-handle cw-handle-resize no-print"
              onPointerDown={handleResizeDown}
              onPointerMove={handleResizeMove}
              onPointerUp={handleEnd}
              onPointerCancel={handleEnd}
              aria-label="Drag to resize sticker"
              title="Drag to resize"
            />
          </>
        )}
      </div>

      {/* Live angle tooltip while rotating */}
      {isSelected && rotatingAngle !== null && (
        <span className="cw-angle-badge no-print">{rotatingAngle}°</span>
      )}

      {/* Floating mini toolbar right below the selected sticker */}
      {isSelected && rotatingAngle === null && (
        <div
          className="cw-sticker-mini-bar no-print"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="cw-smb-btn"
            onClick={(e) => {
              e.stopPropagation();
              onUpdate({ flipX: !sticker.flipX });
            }}
            title="Flip horizontally"
            aria-label="Flip sticker"
          >
            <FlipHorizontal2 size={10} />
          </button>
          <button
            type="button"
            className="cw-smb-btn"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
            title="Copy to all 12 cards"
            aria-label="Copy sticker to all 12 cards"
          >
            <Copy size={10} />
          </button>
          <button
            type="button"
            className="cw-smb-btn is-danger"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            title="Delete sticker"
            aria-label="Delete sticker"
          >
            <Trash2 size={10} />
          </button>
        </div>
      )}
    </div>
  );
}

interface MonthMiniCardProps {
  project: CalendarProject;
  monthData: MonthCardData;
  selectedSticker: { monthIndex: number; stickerId: string } | null;
  isActiveStickerTarget: boolean;
  onSelectSticker: (sel: { monthIndex: number; stickerId: string } | null) => void;
  onMoveSticker: (monthIndex: number, stickerId: string, x: number, y: number) => void;
  onUpdateSticker: (
    monthIndex: number,
    stickerId: string,
    patch: Partial<Pick<PlacedSticker, 'size' | 'rotation' | 'flipX'>>
  ) => void;
  onDeleteSticker: (monthIndex: number, stickerId: string) => void;
  onDuplicateSticker: (monthIndex: number, stickerId: string) => void;
  onQuickUpload: (monthIndex: number, file: File) => void;
  onOpenEditor: (monthIndex: number) => void;
}

function MonthMiniCard({
  project,
  monthData,
  selectedSticker,
  isActiveStickerTarget,
  onSelectSticker,
  onMoveSticker,
  onUpdateSticker,
  onDeleteSticker,
  onDuplicateSticker,
  onQuickUpload,
  onOpenEditor,
}: MonthMiniCardProps) {
  const [dragOver, setDragOver] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const inputId = `cw-photo-input-${monthData.monthIndex}`;
  const theme = CALENDAR_THEMES[project.theme];
  const grid = buildMonthGrid(project.year, monthData.monthIndex, project.weekStart);
  const monthNum = String(monthData.monthIndex + 1).padStart(2, '0');
  const monthName = MONTH_NAMES[monthData.monthIndex];
  const monthShort = MONTH_SHORT[monthData.monthIndex];
  const tapeAngle = monthData.monthIndex % 2 === 0 ? -1.8 : 1.6;
  const specialSet = new Set(monthData.specialDays);
  const stickers = monthData.stickers ?? [];
  const arrangement = project.calendarArrangement ?? 'stacked';
  const isCombinedHeader = project.monthHeaderFormat === 'combined';
  const isSideLayout = arrangement === 'side-left' || arrangement === 'side-right';

  const calendarGridBlock = (
    <>
      <div className="cw-weekday-row" role="row">
        {grid.weekdayLabels.map((label, idx) => (
          <span
            key={`${monthData.monthIndex}-wd-${idx}`}
            className={`cw-weekday ${
              project.highlightWeekends && idx === grid.sundayColIndex ? 'is-sunday' : ''
            }`}
          >
            {label}
          </span>
        ))}
      </div>

      <div
        className={`cw-days-grid ${grid.weekRows === 6 ? 'is-six-rows' : 'is-five-rows'}`}
        style={{ gridTemplateRows: `repeat(${grid.weekRows}, max-content)` }}
      >
        {grid.cells.map((day, idx) => {
          const col = idx % 7;
          const isSunday = project.highlightWeekends && col === grid.sundayColIndex;
          const isSpecial = day !== null && specialSet.has(day);
          return (
            <span
              key={`${monthData.monthIndex}-d-${idx}`}
              className={[
                'cw-day',
                day === null ? 'is-blank' : '',
                isSunday ? 'is-sunday' : '',
                isSpecial ? 'is-special' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {day !== null ? <span className="cw-day-num">{day}</span> : null}
            </span>
          );
        })}
      </div>
    </>
  );

  const monthHeaderBlock = isCombinedHeader ? (
    <div className="cw-month-head cw-head-combined">
      <h3 className="cw-month-name">
        {project.showMonthNumber && (
          <span className="cw-month-combined-num">{monthNum}</span>
        )}{' '}
        <span>{monthName}</span>
        {project.showYearOnCard && (
          <span className="cw-month-inline-year">{project.year}</span>
        )}
      </h3>
      {project.showMonthNotes && monthData.note && (
        <span className="cw-month-note">{monthData.note}</span>
      )}
    </div>
  ) : (
    <div className="cw-month-head">
      <div className="cw-month-title-wrap">
        <h3 className="cw-month-name">{monthName}</h3>
        {project.showMonthNotes && monthData.note && (
          <span className="cw-month-note">{monthData.note}</span>
        )}
      </div>
      {project.monthHeaderFormat === 'split' &&
        project.showMonthNumber &&
        project.cardLayout !== 'split' && (
          <span className="cw-month-num">
            {project.cardLayout === 'postage' ? `NO.${monthNum}` : monthNum}
            {project.showYearOnCard ? ` · ${project.year}` : ''}
          </span>
        )}
    </div>
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!dragOver) setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onQuickUpload(monthData.monthIndex, file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onQuickUpload(monthData.monthIndex, file);
    }
    e.target.value = '';
  };

  const photo = monthData.photo;
  const filterCss = photo ? PHOTO_FILTER_CSS[photo.filter]?.css ?? 'none' : 'none';

  return (
    <div
      className={`cw-card-slot cw-cut-${project.cutGuide}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Printshop corner crop ticks */}
      {project.cutGuide === 'crop-marks' && (
        <>
          <span className="cw-crop cw-crop-tl" aria-hidden="true" />
          <span className="cw-crop cw-crop-tr" aria-hidden="true" />
          <span className="cw-crop cw-crop-bl" aria-hidden="true" />
          <span className="cw-crop cw-crop-br" aria-hidden="true" />
        </>
      )}

      <article
        ref={cardRef}
        className={`cw-card cw-layout-${project.cardLayout} ${
          dragOver ? 'is-drag-over' : ''
        } ${isActiveStickerTarget ? 'is-sticker-target' : ''}`}
        aria-label={`${monthName} ${project.year} mini calendar card`}
      >
        <input
          id={inputId}
          type="file"
          accept="image/*"
          className="cw-hidden-input"
          onChange={handleFileChange}
        />

        {/* Notched ticket concave corners */}
        {project.cardLayout === 'notched' && (
          <NotchedCorners borderColor={theme.cardBorder} sheetBg={theme.sheetBg} />
        )}

        {/* Postage inner dotted/perforated border */}
        {project.cardLayout === 'postage' && (
          <div className="cw-postage-frame" aria-hidden="true" />
        )}

        {/* Decorative ornaments */}
        {project.ornament === 'sparkles' && (
          <>
            <span className="cw-sparkle cw-sparkle-tl" aria-hidden="true">
              <SparkleSvg color={theme.accent} size={7.5} />
            </span>
            <span className="cw-sparkle cw-sparkle-tr" aria-hidden="true">
              <SparkleSvg color={theme.accent} size={5.5} />
            </span>
          </>
        )}

        {project.ornament === 'washi-tape' && (
          <span
            className="cw-washi-tape"
            style={{ transform: `translateX(-50%) rotate(${tapeAngle}deg)` }}
            aria-hidden="true"
          />
        )}

        {/* Hover action pill (hidden on print) */}
        <div className="cw-card-actions no-print">
          <label htmlFor={inputId} className="cw-card-action-btn" title="Upload photo">
            <Camera size={11} />
            <span>{photo ? 'Photo' : 'Add'}</span>
          </label>
          <button
            type="button"
            className="cw-card-action-btn"
            onClick={() => onOpenEditor(monthData.monthIndex)}
            title="Edit card framing, note & dates"
          >
            <SlidersHorizontal size={11} />
            <span>Edit</span>
          </button>
        </div>

        {/* Photo Space */}
        <label
          htmlFor={photo ? undefined : inputId}
          onClick={photo ? () => onOpenEditor(monthData.monthIndex) : undefined}
          className={`cw-photo-slot ${
            photo ? 'has-photo' : `is-empty cw-empty-${project.emptySlotStyle}`
          }`}
          title={photo ? 'Click to adjust photo or card details' : `Add photo for ${monthName}`}
        >
          {photo ? (
            <img
              src={photo.src}
              alt={`${monthName} ${project.year} memory`}
              className="cw-photo-img"
              style={{
                objectPosition: `${photo.posX}% ${photo.posY}%`,
                transform: `scale(${photo.zoom})`,
                transformOrigin: `${photo.posX}% ${photo.posY}%`,
                filter: filterCss,
              }}
            />
          ) : (
            <div className="cw-empty-inner">
              {project.emptySlotStyle === 'meadow-sky' && (
                <>
                  <MeadowSkyPlaceholder uid={`m-${monthData.monthIndex}`} />
                  <span className="cw-meadow-upload-pill no-print">
                    <Camera size={9} strokeWidth={1.8} />
                    <span>add photo</span>
                  </span>
                </>
              )}
              {project.emptySlotStyle === 'paste-guide' && (
                <>
                  <span className="cw-slot-corner cw-sc-tl" aria-hidden="true" />
                  <span className="cw-slot-corner cw-sc-tr" aria-hidden="true" />
                  <span className="cw-slot-corner cw-sc-bl" aria-hidden="true" />
                  <span className="cw-slot-corner cw-sc-br" aria-hidden="true" />
                  <span className="cw-empty-badge">{monthNum}</span>
                  <span className="cw-empty-hint no-print">
                    <Camera size={10} strokeWidth={1.6} />
                    <span>add photo</span>
                  </span>
                </>
              )}
              {project.emptySlotStyle === 'pastel-mat' && (
                <span className="cw-mat-mark" aria-hidden="true">
                  <SparkleSvg color={theme.matInk} size={8} />
                </span>
              )}
            </div>
          )}

          {/* Split layout month badge overlaid softly */}
          {project.cardLayout === 'split' && project.showMonthNumber && (
            <span className="cw-split-badge">
              {monthNum} · {monthShort}
            </span>
          )}
        </label>

        {/* Bow ornament sitting delicately right below the photo edge */}
        {project.ornament === 'bow' && (
          <div className="cw-bow-divider" aria-hidden="true">
            <BowSvg color={theme.accent} />
          </div>
        )}

        {/* Month Title & 2027 Calendar Grid */}
        <div
          className={`cw-card-body cw-arr-${arrangement}`}
          onClick={() => onOpenEditor(monthData.monthIndex)}
          title="Click to edit note or mark special dates"
        >
          {isSideLayout ? (
            <>
              <div className="cw-side-meta">
                {project.showMonthNumber && (
                  <span className="cw-side-num">{monthNum}</span>
                )}
                <h3 className="cw-side-name">{monthName}</h3>
                {project.showMonthNotes && monthData.note && (
                  <span className="cw-side-note">{monthData.note}</span>
                )}
                {project.showYearOnCard && (
                  <span className="cw-side-year">{project.year}</span>
                )}
              </div>
              <div className="cw-side-grid">{calendarGridBlock}</div>
            </>
          ) : arrangement === 'footer-bar' ? (
            <>
              <div className="cw-footer-grid-wrap">{calendarGridBlock}</div>
              <div className="cw-footer-bar">
                <div className="cw-footer-bar-left">
                  {project.showMonthNumber && (
                    <span className="cw-footer-num">{monthNum}</span>
                  )}
                  <h3 className="cw-footer-name">{monthName}</h3>
                </div>
                <div className="cw-footer-bar-right">
                  {project.showMonthNotes && monthData.note && (
                    <span className="cw-month-note">{monthData.note}</span>
                  )}
                  {project.showYearOnCard && (
                    <span className="cw-footer-year">{project.year}</span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              {monthHeaderBlock}
              {calendarGridBlock}
            </>
          )}
        </div>

        {/* Draggable Craft Stickers Overlay */}
        {stickers.length > 0 && (
          <div className="cw-stickers-layer">
            {stickers.map((sticker) => (
              <DraggableSticker
                key={sticker.id}
                sticker={sticker}
                monthIndex={monthData.monthIndex}
                cardRef={cardRef}
                isSelected={
                  selectedSticker?.monthIndex === monthData.monthIndex &&
                  selectedSticker?.stickerId === sticker.id
                }
                onSelect={() =>
                  onSelectSticker({
                    monthIndex: monthData.monthIndex,
                    stickerId: sticker.id,
                  })
                }
                onMove={(x, y) => onMoveSticker(monthData.monthIndex, sticker.id, x, y)}
                onUpdate={(patch) =>
                  onUpdateSticker(monthData.monthIndex, sticker.id, patch)
                }
                onDelete={() => onDeleteSticker(monthData.monthIndex, sticker.id)}
                onDuplicate={() => onDuplicateSticker(monthData.monthIndex, sticker.id)}
              />
            ))}
          </div>
        )}
      </article>
    </div>
  );
}

export function CalendarSheet({
  project,
  selectedSticker,
  activeStickerMonth,
  onSelectSticker,
  onMoveSticker,
  onUpdateSticker,
  onDeleteSticker,
  onDuplicateSticker,
  onQuickUpload,
  onOpenEditor,
}: CalendarSheetProps) {
  const theme = CALENDAR_THEMES[project.theme];
  const font = FONT_STYLES[project.fontStyle ?? 'brush-script'];
  const paper = PAPER_FORMATS[project.paperFormat];

  const cssVars = {
    '--cw-sheet-w': paper.widthCss,
    '--cw-sheet-h': paper.heightCss,
    '--cw-cols': String(paper.cols),
    '--cw-rows': String(paper.rows),
    '--cw-sheet-bg': theme.sheetBg,
    '--cw-card-bg': theme.cardBg,
    '--cw-card-border': theme.cardBorder,
    '--cw-card-inner-border': theme.cardInnerBorder,
    '--cw-ink': theme.ink,
    '--cw-ink-muted': theme.inkMuted,
    '--cw-accent': theme.accent,
    '--cw-accent-soft': theme.accentSoft,
    '--cw-weekend': theme.weekendInk,
    '--cw-tape-bg': theme.tapeBg,
    '--cw-tape-border': theme.tapeBorder,
    '--cw-mat-bg': theme.matBg,
    '--cw-mat-ink': theme.matInk,
    '--cw-cut-line': theme.cutLine,
    '--cw-font-month': font.monthFont,
    '--cw-month-weight': String(font.monthWeight),
    '--cw-month-size': `${font.monthSizePt}pt`,
    '--cw-month-track': font.monthLetterSpacing,
    '--cw-font-body': font.bodyFont,
    '--cw-font-note': font.noteFont,
  } as React.CSSProperties;

  return (
    <div
      className={`cw-sheet cw-paper-${paper.id} ${
        project.showSheetHeader ? 'has-header' : 'no-header'
      }`}
      style={cssVars}
      id="printable-calendar-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onSelectSticker(null);
      }}
    >
      {project.showSheetHeader && (
        <header className="cw-sheet-header">
          <div className="cw-sheet-header-rule" aria-hidden="true" />
          <div className="cw-sheet-header-text">
            <h1 className="cw-sheet-title">{project.sheetTitle}</h1>
            {project.sheetSubtitle && (
              <p className="cw-sheet-subtitle">{project.sheetSubtitle}</p>
            )}
          </div>
          <div className="cw-sheet-header-rule" aria-hidden="true" />
        </header>
      )}

      <div className="cw-cards-grid">
        {project.months.map((monthData) => (
          <MonthMiniCard
            key={monthData.monthIndex}
            project={project}
            monthData={monthData}
            selectedSticker={selectedSticker}
            isActiveStickerTarget={activeStickerMonth === monthData.monthIndex}
            onSelectSticker={onSelectSticker}
            onMoveSticker={onMoveSticker}
            onUpdateSticker={onUpdateSticker}
            onDeleteSticker={onDeleteSticker}
            onDuplicateSticker={onDuplicateSticker}
            onQuickUpload={onQuickUpload}
            onOpenEditor={onOpenEditor}
          />
        ))}
      </div>

      {project.showSheetHeader && (
        <footer className="cw-sheet-footer">
          <span>{project.year} mini calendar cards</span>
          <span aria-hidden="true">·</span>
          <span>atelier paperie craft workshop</span>
          {project.cutGuide !== 'none' && (
            <>
              <span aria-hidden="true">·</span>
              <span>trim along marks</span>
            </>
          )}
        </footer>
      )}
    </div>
  );
}
