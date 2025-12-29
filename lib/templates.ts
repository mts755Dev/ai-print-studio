import { Template } from './types';

// Predefined print product templates
export const TEMPLATES: Template[] = [
  {
    id: 'mug-circular',
    name: 'Mug - Circular Design',
    shape: 'circle',
    width: 80,
    height: 80,
    bleed: 3,
    safeArea: { top: 5, right: 5, bottom: 5, left: 5 },
    textPosition: {
      x: 50, // centered
      y: 85,
      maxWidth: 70,
      align: 'center',
    },
    imageArea: {
      x: 0,
      y: 0,
      width: 80,
      height: 80,
    },
    dpi: 300,
    colorProfile: 'CMYK',
  },
  {
    id: 'tshirt-front',
    name: 'T-Shirt - Front Print',
    shape: 'rectangle',
    width: 280,
    height: 350,
    bleed: 5,
    safeArea: { top: 10, right: 10, bottom: 10, left: 10 },
    textPosition: {
      x: 50,
      y: 90,
      maxWidth: 260,
      align: 'center',
    },
    imageArea: {
      x: 0,
      y: 0,
      width: 280,
      height: 320,
    },
    dpi: 300,
    colorProfile: 'CMYK',
  },
  {
    id: 'poster-a4',
    name: 'Poster - A4',
    shape: 'rectangle',
    width: 210,
    height: 297,
    bleed: 3,
    safeArea: { top: 10, right: 10, bottom: 10, left: 10 },
    textPosition: {
      x: 50,
      y: 88,
      maxWidth: 190,
      align: 'center',
    },
    imageArea: {
      x: 0,
      y: 0,
      width: 210,
      height: 260,
    },
    dpi: 300,
    colorProfile: 'CMYK',
  },
  {
    id: 'phone-case',
    name: 'Phone Case',
    shape: 'rectangle',
    width: 70,
    height: 145,
    bleed: 2,
    safeArea: { top: 15, right: 5, bottom: 15, left: 5 },
    textPosition: {
      x: 50,
      y: 90,
      maxWidth: 60,
      align: 'center',
    },
    imageArea: {
      x: 0,
      y: 0,
      width: 70,
      height: 130,
    },
    dpi: 300,
    colorProfile: 'RGB',
  },
  {
    id: 'coaster-round',
    name: 'Coaster - Round',
    shape: 'circle',
    width: 95,
    height: 95,
    bleed: 3,
    safeArea: { top: 8, right: 8, bottom: 8, left: 8 },
    textPosition: {
      x: 50,
      y: 80,
      maxWidth: 70,
      align: 'center',
    },
    imageArea: {
      x: 0,
      y: 0,
      width: 95,
      height: 95,
    },
    dpi: 300,
    colorProfile: 'CMYK',
  },
  {
    id: 'tote-bag',
    name: 'Tote Bag',
    shape: 'square',
    width: 300,
    height: 300,
    bleed: 5,
    safeArea: { top: 15, right: 15, bottom: 15, left: 15 },
    textPosition: {
      x: 50,
      y: 85,
      maxWidth: 270,
      align: 'center',
    },
    imageArea: {
      x: 0,
      y: 0,
      width: 300,
      height: 255,
    },
    dpi: 300,
    colorProfile: 'CMYK',
  },
];

export function getTemplateById(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export function getTemplatesByShape(shape: Template['shape']): Template[] {
  return TEMPLATES.filter((t) => t.shape === shape);
}

// Calculate pixel dimensions from mm at given DPI
export function mmToPixels(mm: number, dpi: number): number {
  return Math.round((mm * dpi) / 25.4);
}

// Calculate mm from pixels at given DPI
export function pixelsToMm(pixels: number, dpi: number): number {
  return (pixels * 25.4) / dpi;
}

// Get the full dimensions including bleed
export function getFullDimensions(template: Template) {
  return {
    width: template.width + template.bleed * 2,
    height: template.height + template.bleed * 2,
    widthPx: mmToPixels(template.width + template.bleed * 2, template.dpi),
    heightPx: mmToPixels(template.height + template.bleed * 2, template.dpi),
  };
}

// Get safe area coordinates in pixels
export function getSafeAreaInPixels(template: Template) {
  const fullDims = getFullDimensions(template);
  return {
    x: mmToPixels(template.bleed + template.safeArea.left, template.dpi),
    y: mmToPixels(template.bleed + template.safeArea.top, template.dpi),
    width: mmToPixels(
      template.width - template.safeArea.left - template.safeArea.right,
      template.dpi
    ),
    height: mmToPixels(
      template.height - template.safeArea.top - template.safeArea.bottom,
      template.dpi
    ),
  };
}

