import { ArrowLeft, Check, Layers, Printer, Scissors, Sparkles } from 'lucide-react';
import type { AppSection } from './WorkshopNav';

interface PrintGuidePageProps {
  onNavigate: (section: AppSection) => void;
}

export function PrintGuidePage({ onNavigate }: PrintGuidePageProps) {
  return (
    <main className="cz-home">
      <div className="cz-home-inner cz-guide-inner">
        <button
          type="button"
          className="cz-back-link"
          onClick={() => onNavigate('home')}
        >
          <ArrowLeft size={14} />
          <span>Back to Craft Zone</span>
        </button>

        <section className="cz-hero cz-guide-hero">
          <span className="cz-eyebrow">
            <Sparkles size={12} />
            <span>Workshop Reference</span>
          </span>
          <h1 className="cz-hero-title">Print &amp; Cut Guide</h1>
          <p className="cz-hero-sub">
            Simple settings so your mini 2027 calendar cards and Duo/Trio photo strips print crisp,
            true-to-size, and boutique-grade on the very first sheet.
          </p>
        </section>

        <div className="cz-guide-grid">
          <article className="cz-guide-card">
            <span className="cz-stat-icon is-rose">
              <Printer size={16} />
            </span>
            <h3>Exact Browser Print Settings</h3>
            <ul>
              <li>
                <Check size={13} />
                <span>
                  <strong>Paper size:</strong> Match what you chose in the app (A4 or US Letter).
                </span>
              </li>
              <li>
                <Check size={13} />
                <span>
                  <strong>Scale:</strong> Set to <strong>100%</strong> (never &ldquo;Fit to printable
                  area&rdquo; so card dimensions stay accurate).
                </span>
              </li>
              <li>
                <Check size={13} />
                <span>
                  <strong>Margins:</strong> Set to <strong>None</strong>.
                </span>
              </li>
              <li>
                <Check size={13} />
                <span>
                  <strong>Background graphics:</strong> Turn <strong>ON</strong> so soft cream/sage
                  card tints and washi tapes print nicely.
                </span>
              </li>
            </ul>
          </article>

          <article className="cz-guide-card">
            <span className="cz-stat-icon is-sage">
              <Layers size={16} />
            </span>
            <h3>Recommended Paper</h3>
            <ul>
              <li>
                <Check size={13} />
                <span>
                  <strong>Calendar cards:</strong> <strong>220–300 gsm</strong> matte cardstock or
                  ivory photo paper feels sturdy in a mini wooden stand.
                </span>
              </li>
              <li>
                <Check size={13} />
                <span>
                  <strong>Photo Merge Strips:</strong> <strong>180–260 gsm</strong> glossy or satin
                  photo paper for classic photobooth sheen.
                </span>
              </li>
              <li>
                <Check size={13} />
                <span>
                  <strong>Paste-on mini photos:</strong> Print on thin 120–160 gsm matte paper or
                  photo sticker paper if you left the calendar slots blank!
                </span>
              </li>
            </ul>
          </article>

          <article className="cz-guide-card">
            <span className="cz-stat-icon is-butter">
              <Scissors size={16} />
            </span>
            <h3>Clean Cutting &amp; Finishing</h3>
            <ul>
              <li>
                <Check size={13} />
                <span>
                  Use <strong>Crop Marks</strong> with a metal ruler + craft knife, or a paper
                  trimmer for razor-straight card edges.
                </span>
              </li>
              <li>
                <Check size={13} />
                <span>
                  A <strong>4 mm corner rounder punch</strong> turns simple rectangular Polaroid
                  cards into instant boutique keepsakes.
                </span>
              </li>
              <li>
                <Check size={13} />
                <span>
                  Bundle all 12 cards with a tiny satin ribbon, brass binder clip, or display them
                  one month at a time in a mini easel stand!
                </span>
              </li>
            </ul>
          </article>
        </div>

        <div className="cz-guide-cta">
          <button
            type="button"
            className="cw-btn cw-btn-primary"
            onClick={() => onNavigate('calendar')}
          >
            Go to 2027 Calendar
          </button>
          <button
            type="button"
            className="cw-btn cw-btn-soft"
            onClick={() => onNavigate('photo-merge')}
          >
            Go to Photo Merge Frame
          </button>
        </div>
      </div>
    </main>
  );
}
