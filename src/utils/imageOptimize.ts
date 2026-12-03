// src/utils/imageOptimize.ts
// Kompresi & ubah ukuran gambar otomatis ke format WebP di sisi klien sebelum diupload ke Cloudinary.
// File non-gambar, SVG, dan GIF animasi dilewati apa adanya; jika browser tidak mendukung WebP atau
// hasil kompresi lebih besar dari file asli, file asli tetap dipakai agar kualitas tidak turun sia-sia.

export interface OptimizeImageOptions {
  /** Sisi terpanjang maksimum dalam piksel (default: 1920). */
  maxDimension?: number;
  /** Kualitas WebP 0..1 (default: 0.85). */
  quality?: number;
}

const SKIP_TYPES = new Set(['image/svg+xml', 'image/gif']);

/** Hitung dimensi baru dengan mempertahankan rasio aspek. */
export const fitDimensions = (width: number, height: number, maxDimension: number): { width: number; height: number } => {
  if (width <= 0 || height <= 0 || maxDimension <= 0) return { width, height };
  const longest = Math.max(width, height);
  if (longest <= maxDimension) return { width, height };
  const scale = maxDimension / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
};

/** Ganti ekstensi nama file menjadi .webp. */
export const toWebpFileName = (name: string): string => {
  const base = name.replace(/\.[^/.]+$/, '') || 'image';
  return `${base}.webp`;
};

const loadImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar'));
    img.src = url;
  });

const canvasToWebpBlob = (canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> =>
  new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/webp', quality);
    } catch {
      resolve(null);
    }
  });

/**
 * Optimasi file gambar menjadi WebP terkompresi di browser.
 * Aman dipanggil di environment non-browser atau gambar SVG/GIF (langsung mengembalikan file asli).
 */
export const optimizeImageToWebp = async (
  file: File,
  options: OptimizeImageOptions = {},
): Promise<File> => {
  const maxDimension = options.maxDimension ?? 1920;
  const quality = options.quality ?? 0.85;

  if (!file || !file.type.startsWith('image/') || SKIP_TYPES.has(file.type)) {
    return file;
  }
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return file;
  }

  let objectUrl = '';
  try {
    objectUrl = URL.createObjectURL(file);
    const img = await loadImage(objectUrl);
    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;
    if (!srcWidth || !srcHeight) return file;

    const target = fitDimensions(srcWidth, srcHeight, maxDimension);
    const resized = target.width !== srcWidth || target.height !== srcHeight;

    // Jika sudah WebP dan ukurannya sudah pas (tidak perlu di-resize), lewati re-encode jika sudah cukup kecil
    if (file.type === 'image/webp' && !resized && file.size <= 350 * 1024) {
      return file;
    }

    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, target.width, target.height);
    const blob = await canvasToWebpBlob(canvas, quality);
    if (!blob || blob.type !== 'image/webp') return file;

    // Pakai hasil WebP jika lebih kecil dari aslinya, atau jika gambar memang diperkecil resolusinya
    if (blob.size >= file.size && !resized) {
      return file;
    }

    return new File([blob], toWebpFileName(file.name), {
      type: 'image/webp',
      lastModified: file.lastModified || Date.now(),
    });
  } catch {
    return file;
  } finally {
    if (objectUrl) {
      try { URL.revokeObjectURL(objectUrl); } catch { /* abaikan */ }
    }
  }
};
