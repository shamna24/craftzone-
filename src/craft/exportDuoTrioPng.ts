import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { FONT_STYLES, PHOTO_FILTER_CSS } from './calendarData';
import { StickerArt } from './stickers';
import {
  FRAME_THEMES,
  type DuoTrioProject,
  type FrameLayoutId,
  type FramePhotoSlot,
} from './duoTrioTypes';

export interface FrameRect {
  x: number; // px in base frame
  y: number;
  w: number;
  h: number;
  rotate?: number; // degrees
  polaroid?: boolean;
}

export interface FrameGeometry {
  width: number;
  height: number;
  slots: FrameRect[];
  captionY: number;
  captionAreaH: number;
}

export function getFrameGeometry(project: DuoTrioProject): FrameGeometry {
  const pad = project.paddingSize;
  const gap = project.gapSize;
  const capH = project.showCaption ? 64 : 0;
  const sproutPad = project.showSprockets ? 20 : 0;

  const layout: FrameLayoutId = project.layout;

  switch (layout) {
    case 'duo-vertical': {
      const width = 420;
      const innerW = width - (pad + sproutPad) * 2;
      const slotH = Math.round(innerW * 0.72);
      const height = pad + slotH * 2 + gap + (capH || pad);
      return {
        width,
        height,
        slots: [
          { x: pad + sproutPad, y: pad, w: innerW, h: slotH },
          { x: pad + sproutPad, y: pad + slotH + gap, w: innerW, h: slotH },
        ],
        captionY: pad + slotH * 2 + gap,
        captionAreaH: capH,
      };
    }

    case 'duo-horizontal': {
      const width = 680;
      const innerW = width - pad * 2;
      const slotW = (innerW - gap) / 2;
      const slotH = Math.round(slotW * 1.15);
      const height = pad + slotH + (capH || pad);
      return {
        width,
        height,
        slots: [
          { x: pad, y: pad, w: slotW, h: slotH },
          { x: pad + slotW + gap, y: pad, w: slotW, h: slotH },
        ],
        captionY: pad + slotH,
        captionAreaH: capH,
      };
    }

    case 'duo-editorial': {
      const width = 460;
      const innerW = width - (pad + sproutPad) * 2;
      const topH = Math.round(innerW * 0.96);
      const botH = Math.round(innerW * 0.56);
      const height = pad + topH + gap + botH + (capH || pad);
      return {
        width,
        height,
        slots: [
          { x: pad + sproutPad, y: pad, w: innerW, h: topH },
          { x: pad + sproutPad, y: pad + topH + gap, w: innerW, h: botH },
        ],
        captionY: pad + topH + gap + botH,
        captionAreaH: capH,
      };
    }

    case 'duo-polaroid-pair': {
      const width = 640;
      const height = 430 + capH;
      return {
        width,
        height,
        slots: [
          { x: 64, y: 42, w: 268, h: 300, rotate: -5.5, polaroid: true },
          { x: 308, y: 58, w: 268, h: 300, rotate: 4.8, polaroid: true },
        ],
        captionY: 420,
        captionAreaH: capH,
      };
    }

    case 'trio-strip': {
      const width = 340;
      const innerW = width - (pad + sproutPad) * 2;
      const slotH = Math.round(innerW * 0.78);
      const height = pad + slotH * 3 + gap * 2 + (capH || pad);
      return {
        width,
        height,
        slots: [
          { x: pad + sproutPad, y: pad, w: innerW, h: slotH },
          { x: pad + sproutPad, y: pad + slotH + gap, w: innerW, h: slotH },
          { x: pad + sproutPad, y: pad + (slotH + gap) * 2, w: innerW, h: slotH },
        ],
        captionY: pad + slotH * 3 + gap * 2,
        captionAreaH: capH,
      };
    }

    case 'trio-row': {
      const width = 760;
      const innerW = width - pad * 2;
      const slotW = (innerW - gap * 2) / 3;
      const slotH = Math.round(slotW * 1.18);
      const topSprocket = project.showSprockets ? 22 : 0;
      const height = pad + topSprocket * 2 + slotH + (capH || pad);
      return {
        width,
        height,
        slots: [
          { x: pad, y: pad + topSprocket, w: slotW, h: slotH },
          { x: pad + slotW + gap, y: pad + topSprocket, w: slotW, h: slotH },
          { x: pad + (slotW + gap) * 2, y: pad + topSprocket, w: slotW, h: slotH },
        ],
        captionY: pad + topSprocket * 2 + slotH,
        captionAreaH: capH,
      };
    }

    case 'trio-hero-two': {
      const width = 500;
      const innerW = width - (pad + sproutPad) * 2;
      const topH = Math.round(innerW * 0.7);
      const botW = (innerW - gap) / 2;
      const botH = Math.round(botW * 0.96);
      const height = pad + topH + gap + botH + (capH || pad);
      return {
        width,
        height,
        slots: [
          { x: pad + sproutPad, y: pad, w: innerW, h: topH },
          { x: pad + sproutPad, y: pad + topH + gap, w: botW, h: botH },
          { x: pad + sproutPad + botW + gap, y: pad + topH + gap, w: botW, h: botH },
        ],
        captionY: pad + topH + gap + botH,
        captionAreaH: capH,
      };
    }

    case 'trio-scrapbook': {
      const width = 660;
      const height = 470 + capH;
      return {
        width,
        height,
        slots: [
          { x: 48, y: 40, w: 235, h: 262, rotate: -6, polaroid: true },
          { x: 378, y: 38, w: 235, h: 262, rotate: 6.5, polaroid: true },
          { x: 212, y: 158, w: 236, h: 262, rotate: -1.5, polaroid: true },
        ],
        captionY: 460,
        captionAreaH: capH,
      };
    }
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

function tracePhotoClip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  shape: DuoTrioProject['photoShape']
) {
  ctx.beginPath();
  if (shape === 'arch') {
    const r = Math.min(w / 2, h * 0.55);
    const br = Math.min(8, w * 0.04);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - br);
    ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
    ctx.lineTo(x + br, y + h);
    ctx.arcTo(x, y + h, x, y + h - br, br);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
    return;
  }
  const r = shape === 'soft' ? Math.min(12, w * 0.045) : 0;
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function drawCoverPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  slot: FramePhotoSlot,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
  } else {
    drawW = w;
    drawH = w / imgRatio;
  }
  drawW *= slot.zoom;
  drawH *= slot.zoom;

  const px = slot.posX / 100;
  const py = slot.posY / 100;
  const dx = x + (w - drawW) * px;
  const dy = y + (h - drawH) * py;

  ctx.filter = PHOTO_FILTER_CSS[slot.filter]?.css ?? 'none';
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.filter = 'none';
}

export async function exportDuoTrioPng(project: DuoTrioProject): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const geom = getFrameGeometry(project);
  const theme = FRAME_THEMES[project.theme];
  const font = FONT_STYLES[project.fontStyle];
  const scale = 3; // Crisp print-ready 3× export!

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(geom.width * scale);
  canvas.height = Math.round(geom.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  ctx.scale(scale, scale);

  // Frame background
  ctx.fillStyle = theme.frameBg;
  ctx.fillRect(0, 0, geom.width, geom.height);

  // Outer border
  ctx.strokeStyle = theme.borderColor;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0.75, 0.75, geom.width - 1.5, geom.height - 1.5);

  // Optional inner hairline border
  if (project.showInnerBorder) {
    ctx.strokeStyle = theme.innerBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(9, 9, geom.width - 18, geom.height - 18);
  }

  // Optional film sprockets
  if (project.showSprockets) {
    ctx.fillStyle = theme.sprocketColor;
    if (project.layout === 'trio-row') {
      for (let sx = 18; sx < geom.width - 20; sx += 28) {
        ctx.beginPath();
        ctx.roundRect(sx, 8, 14, 9, 2.5);
        ctx.roundRect(sx, geom.height - 17, 14, 9, 2.5);
        ctx.fill();
      }
    } else if (project.layout !== 'duo-polaroid-pair' && project.layout !== 'trio-scrapbook') {
      for (let sy = 16; sy < geom.height - 22; sy += 26) {
        ctx.beginPath();
        ctx.roundRect(8, sy, 9, 13, 2.2);
        ctx.roundRect(geom.width - 17, sy, 9, 13, 2.2);
        ctx.fill();
      }
    }
  }

  // Draw photos into each slot
  const slotCount = project.mode === 'duo' ? 2 : 3;
  for (let i = 0; i < slotCount; i++) {
    const rect = geom.slots[i];
    const photo = project.slots[i];
    if (!rect) continue;

    ctx.save();
    if (rect.rotate) {
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      ctx.translate(cx, cy);
      ctx.rotate((rect.rotate * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }

    if (rect.polaroid) {
      ctx.shadowColor = 'rgba(30, 22, 18, 0.16)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rect.x - 10, rect.y - 10, rect.w + 20, rect.h + 44);
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = theme.borderColor;
      ctx.lineWidth = 0.8;
      ctx.strokeRect(rect.x - 10, rect.y - 10, rect.w + 20, rect.h + 44);
    }

    const px = rect.x;
    const py = rect.y;
    const pw = rect.w;
    const ph = rect.polaroid ? rect.h - 2 : rect.h;

    tracePhotoClip(ctx, px, py, pw, ph, rect.polaroid ? 'sharp' : project.photoShape);
    ctx.fillStyle = theme.slotBg;
    ctx.fill();

    if (photo) {
      try {
        const img = await loadImage(photo.src);
        ctx.save();
        tracePhotoClip(ctx, px, py, pw, ph, rect.polaroid ? 'sharp' : project.photoShape);
        ctx.clip();
        drawCoverPhoto(ctx, img, photo, px, py, pw, ph);
        ctx.restore();
      } catch {
        // Keep blank mat on load failure
      }
    } else {
      ctx.fillStyle = theme.slotInk;
      ctx.font = `500 13px "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Photo ${i + 1}`, px + pw / 2, py + ph / 2);
    }

    ctx.restore();
  }

  // Draw caption footer
  if (project.showCaption && (project.captionTitle || project.captionDate)) {
    const centerY = geom.captionY + geom.captionAreaH / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (project.captionTitle) {
      ctx.fillStyle = theme.ink;
      ctx.font = `${font.monthWeight} 24px ${font.monthFont}`;
      ctx.fillText(
        project.captionTitle,
        geom.width / 2,
        project.captionDate ? centerY - 8 : centerY
      );
    }
    if (project.captionDate) {
      ctx.fillStyle = theme.inkMuted;
      ctx.font = `500 9.5px "DM Sans", sans-serif`;
      ctx.fillText(
        project.captionDate.toUpperCase(),
        geom.width / 2,
        project.captionTitle ? centerY + 15 : centerY
      );
    }
  }

  // Draw placed stickers
  for (const stk of project.stickers) {
    try {
      let src = stk.customSrc;
      if (!src && stk.kind !== 'custom') {
        const svgMarkup = renderToStaticMarkup(
          createElement(StickerArt, { kind: stk.kind, uid: `exp-${stk.id}` })
        );
        const fullSvg = svgMarkup.includes('xmlns=')
          ? svgMarkup
          : svgMarkup.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
        const blob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
        src = URL.createObjectURL(blob);
      }
      if (!src) continue;
      const img = await loadImage(src);
      const drawW = stk.size;
      const drawH = (img.height / Math.max(1, img.width)) * drawW || drawW;
      const cx = (stk.x / 100) * geom.width;
      const cy = (stk.y / 100) * geom.height;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((stk.rotation * Math.PI) / 180);
      if (stk.flipX) ctx.scale(-1, 1);
      ctx.shadowColor = 'rgba(28, 34, 48, 0.2)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 2;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
      if (stk.kind !== 'custom' && src.startsWith('blob:')) {
        URL.revokeObjectURL(src);
      }
    } catch {
      // Skip sticker cleanly if load fails
    }
  }

  const url = canvas.toDataURL('image/png', 1.0);
  const a = document.createElement('a');
  a.href = url;
  a.download = `atelier-${project.mode}-frame-${new Date().toISOString().slice(0, 10)}.png`;
  a.click();
}
