import { METRICS_IMAGE_SIDE, UPLOAD_IMAGE_SIDE, UPLOAD_JPEG_QUALITY } from '../constants';

/** Pixels darker / brighter than these (0-255) count as clipped shadows / highlights. */
const DARK_LEVEL = 25;
const BRIGHT_LEVEL = 235;

export function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not read this image.'));
    image.src = url;
  });
}

/** Draw the image onto a canvas whose longest side is at most `maxSide`. */
function drawScaled(image, maxSide) {
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Brightness (0-255) of every pixel, plus the share of clipped shadows and highlights. */
function readBrightness(canvas) {
  const { width, height } = canvas;
  const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
  const brightness = new Float32Array(width * height);
  let sum = 0;
  let dark = 0;
  let bright = 0;

  for (let i = 0, p = 0; i < pixels.length; i += 4, p++) {
    const y = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
    brightness[p] = y;
    sum += y;
    if (y < DARK_LEVEL) dark++;
    else if (y > BRIGHT_LEVEL) bright++;
  }

  const count = width * height;
  return { brightness, mean: sum / count, darkFrac: dark / count, brightFrac: bright / count };
}

/** Standard deviation of brightness. Low = flat or washed-out. */
function contrastOf(brightness, mean) {
  let squares = 0;
  for (const value of brightness) squares += (value - mean) ** 2;
  return Math.sqrt(squares / brightness.length);
}

/**
 * Variance of the 4-neighbour Laplacian: the classic blur test.
 * Few edges = low variance = blurry. Measured on a fixed-size copy, so big and small
 * photos are compared fairly.
 */
function laplacianVariance(brightness, width, height) {
  let sum = 0;
  let sumSquares = 0;
  let count = 0;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const laplacian =
        brightness[i - 1] +
        brightness[i + 1] +
        brightness[i - width] +
        brightness[i + width] -
        4 * brightness[i];
      sum += laplacian;
      sumSquares += laplacian * laplacian;
      count++;
    }
  }

  const mean = sum / count;
  return sumSquares / count - mean * mean;
}

/**
 * Numbers the server cannot measure without the pixels: size, sharpness, exposure, contrast.
 * Lighting is read from the whole image, never from the face, so skin tone cannot affect it.
 */
export function computeMetrics(image) {
  const canvas = drawScaled(image, METRICS_IMAGE_SIDE);
  const { brightness, mean, darkFrac, brightFrac } = readBrightness(canvas);

  return {
    width: image.naturalWidth,
    height: image.naturalHeight,
    sharpness: laplacianVariance(brightness, canvas.width, canvas.height),
    darkFrac,
    brightFrac,
    contrast: contrastOf(brightness, mean),
  };
}

/** A smaller JPEG copy of the photo to send to the AI (keeps the upload small and fast). */
export const toUploadJpeg = (image) =>
  drawScaled(image, UPLOAD_IMAGE_SIDE).toDataURL('image/jpeg', UPLOAD_JPEG_QUALITY);
