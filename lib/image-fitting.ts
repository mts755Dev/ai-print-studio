import { Template } from './types';
import { mmToPixels } from './templates';

export interface FitOptions {
  objectFit: 'cover' | 'contain' | 'fill';
  alignX: 'left' | 'center' | 'right';
  alignY: 'top' | 'center' | 'bottom';
  zoom: number; // 1 = 100%
}

export interface ImageTransform {
  sourceX: number;
  sourceY: number;
  sourceWidth: number;
  sourceHeight: number;
  destX: number;
  destY: number;
  destWidth: number;
  destHeight: number;
  scale: number;
}

/**
 * Calculate smart crop and positioning for an image to fit template shape
 */
export function calculateImageFit(
  imageWidth: number,
  imageHeight: number,
  template: Template,
  options: FitOptions = {
    objectFit: 'cover',
    alignX: 'center',
    alignY: 'center',
    zoom: 1,
  }
): ImageTransform {
  const imageArea = template.imageArea;
  const targetWidth = mmToPixels(imageArea.width, template.dpi);
  const targetHeight = mmToPixels(imageArea.height, template.dpi);

  const imageAspect = imageWidth / imageHeight;
  const targetAspect = targetWidth / targetHeight;

  let scale: number;
  let sourceWidth: number;
  let sourceHeight: number;
  let sourceX = 0;
  let sourceY = 0;

  switch (options.objectFit) {
    case 'cover':
      // Scale to cover entire area, cropping excess
      if (imageAspect > targetAspect) {
        // Image is wider - fit height, crop width
        scale = targetHeight / imageHeight;
        sourceHeight = imageHeight;
        sourceWidth = targetWidth / scale;
        sourceX = calculateAlignment(
          imageWidth - sourceWidth,
          options.alignX
        );
      } else {
        // Image is taller - fit width, crop height
        scale = targetWidth / imageWidth;
        sourceWidth = imageWidth;
        sourceHeight = targetHeight / scale;
        sourceY = calculateAlignment(
          imageHeight - sourceHeight,
          options.alignY
        );
      }
      break;

    case 'contain':
      // Scale to fit within area, may have empty space
      if (imageAspect > targetAspect) {
        // Image is wider - fit width
        scale = targetWidth / imageWidth;
      } else {
        // Image is taller - fit height
        scale = targetHeight / imageHeight;
      }
      sourceWidth = imageWidth;
      sourceHeight = imageHeight;
      break;

    case 'fill':
      // Stretch to fill
      scale = Math.max(targetWidth / imageWidth, targetHeight / imageHeight);
      sourceWidth = imageWidth;
      sourceHeight = imageHeight;
      break;
  }

  // Apply zoom
  scale *= options.zoom;

  const destWidth = sourceWidth * scale;
  const destHeight = sourceHeight * scale;

  // Calculate destination position (centered in template with bleed)
  const bleedPx = mmToPixels(template.bleed, template.dpi);
  const imageAreaX = mmToPixels(imageArea.x, template.dpi) + bleedPx;
  const imageAreaY = mmToPixels(imageArea.y, template.dpi) + bleedPx;

  let destX = imageAreaX;
  let destY = imageAreaY;

  if (options.objectFit === 'contain') {
    destX += calculateAlignment(targetWidth - destWidth, options.alignX);
    destY += calculateAlignment(targetHeight - destHeight, options.alignY);
  }

  return {
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    destX,
    destY,
    destWidth,
    destHeight,
    scale,
  };
}

function calculateAlignment(
  space: number,
  align: 'left' | 'center' | 'right' | 'top' | 'bottom'
): number {
  switch (align) {
    case 'left':
    case 'top':
      return 0;
    case 'center':
      return space / 2;
    case 'right':
    case 'bottom':
      return space;
    default:
      return space / 2;
  }
}

/**
 * Apply circular mask for circular templates
 */
export function getCircularMaskPath(
  centerX: number,
  centerY: number,
  radius: number
): string {
  return `M ${centerX} ${centerY} m -${radius}, 0 a ${radius},${radius} 0 1,0 ${radius * 2},0 a ${radius},${radius} 0 1,0 -${radius * 2},0`;
}

/**
 * Calculate smart face detection crop
 * This is a placeholder - in production you'd use face detection API
 */
export async function detectFaceAndCrop(
  imageUrl: string
): Promise<{ x: number; y: number; width: number; height: number } | null> {
  // Placeholder for face detection
  // In production, integrate with:
  // - AWS Rekognition
  // - Google Cloud Vision
  // - Azure Face API
  // - face-api.js for client-side detection

  console.log('Face detection would run on:', imageUrl);

  // Return null if no face detected
  // Return coordinates if face found
  return null;
}

/**
 * Smart crop prioritizing faces
 */
export function smartCrop(
  imageWidth: number,
  imageHeight: number,
  targetWidth: number,
  targetHeight: number,
  faceRegion?: { x: number; y: number; width: number; height: number }
): { x: number; y: number; width: number; height: number } {
  if (faceRegion) {
    // Center crop around face
    const faceCenterX = faceRegion.x + faceRegion.width / 2;
    const faceCenterY = faceRegion.y + faceRegion.height / 2;

    const scale = Math.max(
      targetWidth / imageWidth,
      targetHeight / imageHeight
    );

    const cropWidth = targetWidth / scale;
    const cropHeight = targetHeight / scale;

    let x = faceCenterX - cropWidth / 2;
    let y = faceCenterY - cropHeight / 2;

    // Ensure crop stays within bounds
    x = Math.max(0, Math.min(x, imageWidth - cropWidth));
    y = Math.max(0, Math.min(y, imageHeight - cropHeight));

    return { x, y, width: cropWidth, height: cropHeight };
  }

  // Default center crop
  const aspect = targetWidth / targetHeight;
  const imageAspect = imageWidth / imageHeight;

  let width: number;
  let height: number;

  if (imageAspect > aspect) {
    height = imageHeight;
    width = height * aspect;
  } else {
    width = imageWidth;
    height = width / aspect;
  }

  return {
    x: (imageWidth - width) / 2,
    y: (imageHeight - height) / 2,
    width,
    height,
  };
}

