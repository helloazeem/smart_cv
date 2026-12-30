/**
 * Print-ready portrait presets (300 DPI actual-size equivalents)
 */
export const PHOTO_PRESETS = {
  passport: {
    id: 'passport',
    label: 'Passport',
    sublabel: '35 × 45 mm',
    width: 413,
    height: 531,
    aspect: 35 / 45,
    dpiLabel: '413 × 531 px · 35×45 mm (300 DPI)',
  },
  square: {
    id: 'square',
    label: 'Square',
    sublabel: '1 : 1 Avatar',
    width: 600,
    height: 600,
    aspect: 1,
    dpiLabel: '600 × 600 px · 1:1 (300 DPI)',
  },
  portrait: {
    id: 'portrait',
    label: 'Editorial',
    sublabel: '4 : 5 Portrait',
    width: 600,
    height: 750,
    aspect: 4 / 5,
    dpiLabel: '600 × 750 px · 4:5 (300 DPI)',
  },
};

export function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Downscales an image to a lightweight preview (<= maxDim px) for fast AI bounding-box detection.
 */
export async function createSmallPreviewDataUrl(src, maxDim = 512) {
  const img = await loadImageElement(src);
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', 0.8);
}

/**
 * Computes initial zoom & pan offsets (normalized -1..1) to center a detected [ymin, xmin, ymax, xmax] (0..1000)
 * face/head-and-shoulders box nicely inside the target preset aspect ratio.
 */
export function computeSmartCropParams(naturalW, naturalH, box2d, presetId = 'passport') {
  if (!box2d || box2d.length !== 4 || !naturalW || !naturalH) {
    // Graceful upper-center default framing
    return { zoom: 1.05, offsetX: 0, offsetY: 0.08 };
  }

  const [ymin, xmin, ymax, xmax] = box2d;
  const boxCenterX = ((xmin + xmax) / 2) / 1000; // 0..1
  const boxCenterY = ((ymin + ymax) / 2) / 1000; // 0..1
  const boxH = Math.max(0.15, (ymax - ymin) / 1000);

  // Target: head-and-shoulders should occupy ~60% of the output frame height so full face & shoulders are clearly visible
  const preset = PHOTO_PRESETS[presetId] || PHOTO_PRESETS.passport;
  const imgAspect = naturalW / naturalH;
  const baseScaleCoversHeight = imgAspect >= preset.aspect;
  const visibleHeightFraction = baseScaleCoversHeight ? 1 : imgAspect / preset.aspect;

  const desiredZoom = Math.min(2.2, Math.max(1.0, (visibleHeightFraction * 0.6) / boxH));

  // Offset moves the image so boxCenter aligns to (0.5, 0.44) (clean headroom)
  const offsetX = Math.max(-0.5, Math.min(0.5, 0.5 - boxCenterX));
  const offsetY = Math.max(-0.5, Math.min(0.5, 0.44 - boxCenterY));

  return {
    zoom: Number(desiredZoom.toFixed(2)),
    offsetX: Number(offsetX.toFixed(3)),
    offsetY: Number(offsetY.toFixed(3)),
  };
}

/**
 * Crops the portrait region out of a passport scan image using Gemini's [ymin, xmin, ymax, xmax] (0-1000) box
 * and returns a clean standalone JPEG Data URL ready for PhotoStudio.
 */
export async function cropRegionFromImage(src, box2d) {
  const img = await loadImageElement(src);
  const [ymin, xmin, ymax, xmax] = box2d;

  // Add a tiny 4% padding around the detected passport photo box
  const padY = (ymax - ymin) * 0.04;
  const padX = (xmax - xmin) * 0.04;

  const sy = Math.max(0, ((ymin - padY) / 1000) * img.naturalHeight);
  const sx = Math.max(0, ((xmin - padX) / 1000) * img.naturalWidth);
  const ey = Math.min(img.naturalHeight, ((ymax + padY) / 1000) * img.naturalHeight);
  const ex = Math.min(img.naturalWidth, ((xmax + padX) / 1000) * img.naturalWidth);

  const sw = Math.max(10, ex - sx);
  const sh = Math.max(10, ey - sy);

  // Upscale cleanly if small so it stays crisp
  const targetMin = 600;
  const scale = Math.max(1, targetMin / Math.max(sw, sh));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg', 0.94);
}

/**
 * Renders the final print-ready resized photo onto an offscreen canvas at exact preset dimensions.
 */
export async function renderProcessedPhoto(
  src,
  {
    presetId = 'passport',
    zoom = 1,
    offsetX = 0,
    offsetY = 0,
    rotation = 0,
    autoEnhance = false,
  } = {}
) {
  const preset = PHOTO_PRESETS[presetId] || PHOTO_PRESETS.passport;
  const img = await loadImageElement(src);

  const canvas = document.createElement('canvas');
  canvas.width = preset.width;
  canvas.height = preset.height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (autoEnhance) {
    ctx.filter = 'contrast(1.06) brightness(1.04) saturate(1.05)';
  }

  const rad = (rotation * Math.PI) / 180;
  const isRotated90 = Math.abs(rotation % 180) === 90;
  const effW = isRotated90 ? img.naturalHeight : img.naturalWidth;
  const effH = isRotated90 ? img.naturalWidth : img.naturalHeight;

  // Base cover scale so the image fills the preset canvas completely at zoom = 1
  const coverScale = Math.max(canvas.width / effW, canvas.height / effH);
  const finalScale = coverScale * zoom;

  const drawW = img.naturalWidth * finalScale;
  const drawH = img.naturalHeight * finalScale;

  // Translate to center + user pan offset
  const panX = offsetX * canvas.width * zoom;
  const panY = offsetY * canvas.height * zoom;

  ctx.save();
  ctx.translate(canvas.width / 2 + panX, canvas.height / 2 + panY);
  ctx.rotate(rad);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  return canvas.toDataURL('image/jpeg', 0.92);
}
