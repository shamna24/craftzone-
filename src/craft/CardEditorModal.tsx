import React, { useRef } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CalendarProject,
  MonthCardData,
  PhotoFilterId,
} from './calendarTypes';
import {
  CALENDAR_THEMES,
  MONTH_NAMES,
  PHOTO_FILTER_CSS,
  buildMonthGrid,
} from './calendarData';

interface CardEditorModalProps {
  project: CalendarProject;
  monthIndex: number;
  onClose: () => void;
  onSelectMonth: (nextIndex: number) => void;
  onUploadPhoto: (monthIndex: number, file: File) => void;
  onUpdateMonth: (
    monthIndex: number,
    updater: (prev: MonthCardData) => MonthCardData
  ) => void;
}

const FILTER_KEYS: PhotoFilterId[] = ['none', 'warm-film', 'soft-bw', 'creamy-matte'];

export function CardEditorModal({
  project,
  monthIndex,
  onClose,
  onSelectMonth,
  onUploadPhoto,
  onUpdateMonth,
}: CardEditorModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const monthData = project.months[monthIndex];
  const monthName = MONTH_NAMES[monthIndex];
  const theme = CALENDAR_THEMES[project.theme];
  const grid = buildMonthGrid(project.year, monthIndex, project.weekStart);
  const photo = monthData.photo;
  const specialSet = new Set(monthData.specialDays);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadPhoto(monthIndex, file);
    }
    e.target.value = '';
  };

  const toggleSpecialDay = (day: number) => {
    onUpdateMonth(monthIndex, (prev) => {
      const exists = prev.specialDays.includes(day);
      return {
        ...prev,
        specialDays: exists
          ? prev.specialDays.filter((d) => d !== day)
          : [...prev.specialDays, day].sort((a, b) => a - b),
      };
    });
  };

  return (
    <div
      className="cw-modal-backdrop no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${monthName} ${project.year} card`}
    >
      <div className="cw-modal">
        <div className="cw-modal-head">
          <div className="cw-modal-month-nav">
            <button
              type="button"
              className="cw-icon-btn"
              onClick={() => onSelectMonth((monthIndex + 11) % 12)}
              aria-label="Previous month"
            >
              <ChevronLeft size={17} />
            </button>
            <div>
              <span className="cw-eyebrow">
                Card {String(monthIndex + 1).padStart(2, '0')} of 12 · {project.year}
              </span>
              <h2 className="cw-modal-title">{monthName}</h2>
            </div>
            <button
              type="button"
              className="cw-icon-btn"
              onClick={() => onSelectMonth((monthIndex + 1) % 12)}
              aria-label="Next month"
            >
              <ChevronRight size={17} />
            </button>
          </div>
          <button
            type="button"
            className="cw-icon-btn"
            onClick={onClose}
            aria-label="Close editor"
          >
            <X size={18} />
          </button>
        </div>

        <div className="cw-modal-body">
          {/* Live mini photo framing preview */}
          <div className="cw-editor-preview-col">
            <div
              className={`cw-editor-photo-box ${
                project.cardLayout === 'arch' ? 'is-arch' : ''
              }`}
              style={{
                background: theme.matBg,
                borderColor: theme.cardBorder,
              }}
            >
              {photo ? (
                <img
                  src={photo.src}
                  alt={monthName}
                  style={{
                    objectPosition: `${photo.posX}% ${photo.posY}%`,
                    transform: `scale(${photo.zoom})`,
                    transformOrigin: `${photo.posX}% ${photo.posY}%`,
                    filter: PHOTO_FILTER_CSS[photo.filter]?.css ?? 'none',
                  }}
                />
              ) : (
                <button
                  type="button"
                  className="cw-editor-empty-btn"
                  onClick={() => fileRef.current?.click()}
                  style={{ color: theme.matInk }}
                >
                  <Camera size={24} strokeWidth={1.4} />
                  <span>Upload photo for {monthName}</span>
                  <small>JPG, PNG or WebP · saved locally</small>
                </button>
              )}
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="cw-hidden-input"
              onChange={handleFile}
            />

            <div className="cw-editor-photo-actions">
              <button
                type="button"
                className="cw-btn cw-btn-primary"
                onClick={() => fileRef.current?.click()}
              >
                <Camera size={14} />
                <span>{photo ? 'Replace photo' : 'Choose photo'}</span>
              </button>
              {photo && (
                <>
                  <button
                    type="button"
                    className="cw-btn cw-btn-soft"
                    onClick={() =>
                      onUpdateMonth(monthIndex, (prev) => ({
                        ...prev,
                        photo: prev.photo
                          ? { ...prev.photo, zoom: 1, posX: 50, posY: 50 }
                          : null,
                      }))
                    }
                    title="Reset framing"
                  >
                    <RotateCcw size={14} />
                    <span>Center</span>
                  </button>
                  <button
                    type="button"
                    className="cw-btn cw-btn-ghost-danger"
                    onClick={() =>
                      onUpdateMonth(monthIndex, (prev) => ({
                        ...prev,
                        photo: null,
                      }))
                    }
                    title="Remove photo"
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right column: controls */}
          <div className="cw-editor-controls-col">
            {photo && (
              <section className="cw-field-group">
                <label className="cw-field-label">Photo Framing</label>
                <div className="cw-slider-row">
                  <span>Zoom</span>
                  <input
                    type="range"
                    min={1}
                    max={2.2}
                    step={0.02}
                    value={photo.zoom}
                    onChange={(e) =>
                      onUpdateMonth(monthIndex, (prev) => ({
                        ...prev,
                        photo: prev.photo
                          ? { ...prev.photo, zoom: Number(e.target.value) }
                          : null,
                      }))
                    }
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
                    onChange={(e) =>
                      onUpdateMonth(monthIndex, (prev) => ({
                        ...prev,
                        photo: prev.photo
                          ? { ...prev.photo, posX: Number(e.target.value) }
                          : null,
                      }))
                    }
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
                    onChange={(e) =>
                      onUpdateMonth(monthIndex, (prev) => ({
                        ...prev,
                        photo: prev.photo
                          ? { ...prev.photo, posY: Number(e.target.value) }
                          : null,
                      }))
                    }
                  />
                  <span className="cw-slider-val">{photo.posY}%</span>
                </div>

                <label className="cw-field-label" style={{ marginTop: 10 }}>
                  Film Tone
                </label>
                <div className="cw-chip-row">
                  {FILTER_KEYS.map((fk) => (
                    <button
                      key={fk}
                      type="button"
                      className={`cw-chip ${photo.filter === fk ? 'is-active' : ''}`}
                      onClick={() =>
                        onUpdateMonth(monthIndex, (prev) => ({
                          ...prev,
                          photo: prev.photo ? { ...prev.photo, filter: fk } : null,
                        }))
                      }
                    >
                      {PHOTO_FILTER_CSS[fk].label}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section className="cw-field-group">
              <label htmlFor="cw-month-note-input" className="cw-field-label">
                Mini Card Mood / Note
              </label>
              <input
                id="cw-month-note-input"
                type="text"
                className="cw-text-input"
                maxLength={28}
                placeholder="e.g. soft blooms"
                value={monthData.note}
                onChange={(e) =>
                  onUpdateMonth(monthIndex, (prev) => ({
                    ...prev,
                    note: e.target.value,
                  }))
                }
              />
            </section>

            <section className="cw-field-group">
              <div className="cw-field-label-row">
                <label className="cw-field-label">Mark Special Dates</label>
                {monthData.specialDays.length > 0 && (
                  <button
                    type="button"
                    className="cw-link-btn"
                    onClick={() =>
                      onUpdateMonth(monthIndex, (prev) => ({
                        ...prev,
                        specialDays: [],
                      }))
                    }
                  >
                    Clear ({monthData.specialDays.length})
                  </button>
                )}
              </div>
              <p className="cw-field-hint">
                Click any date to highlight birthdays, trips or reminders on this card.
              </p>
              <div className="cw-mini-picker-weekdays">
                {grid.weekdayLabels.map((wd, i) => (
                  <span key={`p-wd-${i}`}>{wd}</span>
                ))}
              </div>
              <div className="cw-mini-picker-grid">
                {grid.cells.map((day, idx) =>
                  day === null ? (
                    <span key={`p-b-${idx}`} />
                  ) : (
                    <button
                      key={`p-d-${day}`}
                      type="button"
                      className={`cw-picker-day ${
                        specialSet.has(day) ? 'is-special' : ''
                      }`}
                      onClick={() => toggleSpecialDay(day)}
                    >
                      {day}
                    </button>
                  )
                )}
              </div>
            </section>
          </div>
        </div>

        <div className="cw-modal-foot">
          <div className="cw-month-dots">
            {MONTH_NAMES.map((mn, i) => {
              const hasPic = Boolean(project.months[i].photo);
              return (
                <button
                  key={mn}
                  type="button"
                  className={`cw-month-dot ${i === monthIndex ? 'is-active' : ''} ${
                    hasPic ? 'has-photo' : ''
                  }`}
                  onClick={() => onSelectMonth(i)}
                  title={`${mn}${hasPic ? ' (photo added)' : ''}`}
                >
                  {mn.slice(0, 1)}
                </button>
              );
            })}
          </div>
          <button type="button" className="cw-btn cw-btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
