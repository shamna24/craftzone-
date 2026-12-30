import {
  SLOT_META,
  buildInterleavedSequence,
  getMergedMetrics,
  type StripMergeProject,
  type StripSourcePhoto,
} from './stripMergeTypes';

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

/**
 * Renders a source photo cropped to exact physical aspect ratio (sourceWidthPx × sourceHeightPx)
 * matching the user's zoom / panX / panY framing controls.
 */
function renderFittedSourceCanvas(
  img: HTMLImageElement,
  photo: StripSourcePhoto,
  targetW: number,
  targetH: number
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = targetW;
  c.height = targetH;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const imgRatio = img.width / img.height;
  const boxRatio = targetW / targetH;
  let drawW = targetW;
  let drawH = targetH;
  if (imgRatio > boxRatio) {
    drawH = targetH;
    drawW = targetH * imgRatio;
  } else {
    drawW = targetW;
    drawH = targetW / imgRatio;
  }
  drawW *= photo.zoom;
  drawH *= photo.zoom;

  const dx = (targetW - drawW) * (photo.posX / 100);
  const dy = (targetH - drawH) * (photo.posY / 100);
  ctx.drawImage(img, dx, dy, drawW, drawH);
  return c;
}

/**
 * Exports a TRUE 300 DPI PNG of the interleaved vertical strip optical-illusion sheet.
 * `fullPaper = true` exports the entire A4/Letter/A3 Landscape sheet centered at 1:1 scale.
 * `fullPaper = false` exports just the merged strip frame (with its cream border).
 */
export async function exportStripMergePng(
  project: StripMergeProject,
  options: { fullPaper: boolean; visibleCount?: number }
): Promise<void> {
  const PX_PER_MM = 300 / 25.4; // exact 300 DPI (11.811 px/mm)
  const metrics = getMergedMetrics(project);
  const sequence = buildInterleavedSequence(project.mode, project.stripsPerPhoto);
  const limit = options.visibleCount ?? sequence.length;

  const outWidthMm = options.fullPaper ? metrics.paper.widthMm : metrics.frameWidthMm;
  const outHeightMm = options.fullPaper ? metrics.paper.heightMm : metrics.frameHeightMm;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(outWidthMm * PX_PER_MM);
  canvas.height = Math.round(outHeightMm * PX_PER_MM);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Full white paper background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Frame origin centered on page (or 0,0 for tight export)
  const frameX = Math.round(((outWidthMm - metrics.frameWidthMm) / 2) * PX_PER_MM);
  const frameY = Math.round(((outHeightMm - metrics.frameHeightMm) / 2) * PX_PER_MM);
  const frameW = Math.round(metrics.frameWidthMm * PX_PER_MM);
  const frameH = Math.round(metrics.frameHeightMm * PX_PER_MM);

  // Warm cream/colored backing frame
  ctx.fillStyle = project.sheetBgColor;
  ctx.fillRect(frameX, frameY, frameW, frameH);

  // Outer cut guide around frame
  if (project.showOuterGuide) {
    ctx.strokeStyle = 'rgba(70, 58, 48, 0.45)';
    ctx.lineWidth = Math.max(1, Math.round(0.25 * PX_PER_MM));
    ctx.setLineDash([Math.round(2 * PX_PER_MM), Math.round(1.5 * PX_PER_MM)]);
    ctx.strokeRect(frameX, frameY, frameW, frameH);
    ctx.setLineDash([]);
  }

  // Exact artwork area inside frame border
  const artX = frameX + Math.round(project.sheetBorderMm * PX_PER_MM);
  const artY = frameY + Math.round(project.sheetBorderMm * PX_PER_MM);
  const stripW = project.stripWidthMm * PX_PER_MM;
  const artH = Math.round(metrics.artworkHeightMm * PX_PER_MM);

  // Pre-render each source photo at exact 300 DPI source resolution
  const sourceW = Math.max(1, Math.round(metrics.sourcePhotoWidthMm * PX_PER_MM));
  const sourceH = Math.max(1, artH);
  const sourceStripW = sourceW / project.stripsPerPhoto;

  const fittedSources: (HTMLCanvasElement | null)[] = [null, null, null];
  for (let p = 0; p < metrics.photoCount; p++) {
    const srcPhoto = project.photos[p];
    if (!srcPhoto) continue;
    try {
      const img = await loadImg(srcPhoto.src);
      fittedSources[p] = renderFittedSourceCanvas(img, srcPhoto, sourceW, sourceH);
    } catch {
      fittedSources[p] = null;
    }
  }

  // Draw interleaved vertical strips cleanly edge-to-edge with zero gaps!
  for (let i = 0; i < Math.min(limit, sequence.length); i++) {
    const item = sequence[i];
    const destX = Math.round(artX + i * stripW);
    const nextDestX = Math.round(artX + (i + 1) * stripW);
    const destW = nextDestX - destX;
    const fitted = fittedSources[item.photoIndex];

    if (fitted) {
      const srcX = (item.stripNumber - 1) * sourceStripW;
      ctx.drawImage(fitted, srcX, 0, sourceStripW, sourceH, destX, artY, destW, artH);
    } else {
      // Clean color-coded placeholder matching A (orange), B (teal), C (blue)
      ctx.fillStyle = SLOT_META[item.photoIndex].accent;
      ctx.fillRect(destX, artY, destW, artH);
      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.font = `600 ${Math.round(3.1 * PX_PER_MM)}px "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.label, destX + destW / 2, artY + artH / 2);
    }

    // Subtle fold/cut tick marks strictly OUTSIDE the photo area
    if (project.showFoldTicks && i > 0) {
      ctx.strokeStyle = 'rgba(42, 34, 28, 0.58)';
      ctx.lineWidth = Math.max(1, Math.round(0.2 * PX_PER_MM));
      const tickLen = Math.round(Math.min(3.2, Math.max(1.8, project.sheetBorderMm * 0.45)) * PX_PER_MM);
      ctx.beginPath();
      // Top tick
      ctx.moveTo(destX, artY - tickLen);
      ctx.lineTo(destX, artY);
      // Bottom tick
      ctx.moveTo(destX, artY + artH);
      ctx.lineTo(destX, artY + artH + tickLen);
      ctx.stroke();
    }

    // Optional tiny strip label in top border (A1, B1, C1...)
    if (project.showStripLabels && project.sheetBorderMm >= 4.5) {
      ctx.fillStyle = 'rgba(48, 38, 32, 0.68)';
      ctx.font = `600 ${Math.round(Math.min(2.2, project.sheetBorderMm * 0.34) * PX_PER_MM)}px "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.label, destX + destW / 2, frameY + (artY - frameY) / 2);
    }
  }

  // Subtle title/spec footer on full paper print (outside frame cut area)
  if (options.fullPaper) {
    const infoY = frameY + frameH + Math.round(5.5 * PX_PER_MM);
    if (infoY < canvas.height - Math.round(3 * PX_PER_MM)) {
      ctx.fillStyle = 'rgba(92, 78, 68, 0.72)';
      ctx.font = `500 ${Math.round(2.7 * PX_PER_MM)}px "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `${project.mode === 'trio' ? 'TRIO 3-IN-1' : 'DUO 2-IN-1'} STRIP MERGE  ·  ${project.stripWidthMm / 10} CM STRIPS × ${metrics.totalStrips}  ·  ${(metrics.artworkWidthMm / 10).toFixed(1)} × ${(metrics.artworkHeightMm / 10).toFixed(1)} CM  ·  300 DPI  ·  PRINT AT 100% SCALE`,
        canvas.width / 2,
        infoY
      );
    }
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png', 1.0)
  );
  if (!blob) throw new Error('PNG export failed');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `strip-merge-${project.mode}-${project.stripWidthMm}mm-300dpi.png`;
  a.click();
  URL.revokeObjectURL(url);
}
