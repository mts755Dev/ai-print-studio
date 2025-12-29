import { jsPDF } from 'jspdf';
import { Template } from './types';
import { mmToPixels, getFullDimensions } from './templates';

export interface ExportOptions {
  format: 'pdf' | 'png' | 'jpg';
  includeBleed: boolean;
  includeCropMarks: boolean;
  includeColorBars: boolean;
  colorProfile: 'RGB' | 'CMYK';
  resolution: number; // DPI
  fileName?: string;
}

export interface PrintMetadata {
  template: Template;
  createdAt: Date;
  colorProfile: string;
  dimensions: string;
  bleed: string;
  resolution: string;
}

/**
 * Export canvas as print-ready PDF with bleed, crop marks, and color profile
 */
export async function exportToPrintReadyPDF(
  canvas: HTMLCanvasElement,
  template: Template,
  options: ExportOptions
): Promise<Blob> {
  const fullDims = getFullDimensions(template);

  // Create PDF with exact dimensions
  const pdf = new jsPDF({
    orientation: template.width > template.height ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [fullDims.width, fullDims.height],
    compress: true,
  });

  // Add the canvas image
  const imgData = canvas.toDataURL('image/jpeg', 1.0);
  pdf.addImage(
    imgData,
    'JPEG',
    0,
    0,
    fullDims.width,
    fullDims.height,
    undefined,
    'FAST'
  );

  // Add crop marks if requested
  if (options.includeCropMarks) {
    addCropMarks(pdf, template);
  }

  // Add bleed area indicators if requested
  if (options.includeBleed) {
    addBleedIndicators(pdf, template);
  }

  // Add color bars if requested
  if (options.includeColorBars) {
    addColorBars(pdf, template);
  }

  // Add metadata
  addPrintMetadata(pdf, template, options);

  return pdf.output('blob');
}

/**
 * Add crop marks to PDF
 */
function addCropMarks(pdf: jsPDF, template: Template): void {
  const bleed = template.bleed;
  const width = template.width + bleed * 2;
  const height = template.height + bleed * 2;
  const markLength = 5; // mm
  const markOffset = 2; // mm from edge

  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.25);

  // Top-left
  pdf.line(
    bleed - markOffset,
    bleed - markOffset - markLength,
    bleed - markOffset,
    bleed - markOffset
  );
  pdf.line(
    bleed - markOffset - markLength,
    bleed - markOffset,
    bleed - markOffset,
    bleed - markOffset
  );

  // Top-right
  pdf.line(
    width - bleed + markOffset,
    bleed - markOffset - markLength,
    width - bleed + markOffset,
    bleed - markOffset
  );
  pdf.line(
    width - bleed + markOffset,
    bleed - markOffset,
    width - bleed + markOffset + markLength,
    bleed - markOffset
  );

  // Bottom-left
  pdf.line(
    bleed - markOffset,
    height - bleed + markOffset,
    bleed - markOffset,
    height - bleed + markOffset + markLength
  );
  pdf.line(
    bleed - markOffset - markLength,
    height - bleed + markOffset,
    bleed - markOffset,
    height - bleed + markOffset
  );

  // Bottom-right
  pdf.line(
    width - bleed + markOffset,
    height - bleed + markOffset,
    width - bleed + markOffset,
    height - bleed + markOffset + markLength
  );
  pdf.line(
    width - bleed + markOffset,
    height - bleed + markOffset,
    width - bleed + markOffset + markLength,
    height - bleed + markOffset
  );
}

/**
 * Add bleed area indicators (dashed lines showing safe area)
 */
function addBleedIndicators(pdf: jsPDF, template: Template): void {
  const bleed = template.bleed;
  const width = template.width + bleed * 2;
  const height = template.height + bleed * 2;

  pdf.setDrawColor(255, 0, 0);
  pdf.setLineWidth(0.1);

  // Draw bleed boundary (solid line, dashed not supported in jsPDF)
  pdf.rect(bleed, bleed, template.width, template.height);

  // Draw safe area
  const safe = template.safeArea;
  pdf.setDrawColor(0, 0, 255);
  pdf.rect(
    bleed + safe.left,
    bleed + safe.top,
    template.width - safe.left - safe.right,
    template.height - safe.top - safe.bottom
  );
}

/**
 * Add CMYK color bars for print verification
 */
function addColorBars(pdf: jsPDF, template: Template): void {
  const fullDims = getFullDimensions(template);
  const barHeight = 3; // mm
  const barWidth = fullDims.width / 8;
  const y = fullDims.height - barHeight - 2;

  // CMYK color bars (simplified for RGB PDF)
  const colors = [
    [0, 255, 255], // Cyan
    [255, 0, 255], // Magenta
    [255, 255, 0], // Yellow
    [0, 0, 0], // Black
    [255, 255, 255], // White
    [255, 0, 0], // Red
    [0, 255, 0], // Green
    [0, 0, 255], // Blue
  ];

  colors.forEach((color, i) => {
    pdf.setFillColor(color[0], color[1], color[2]);
    pdf.rect(i * barWidth, y, barWidth, barHeight, 'F');
  });
}

/**
 * Add print metadata to PDF
 */
function addPrintMetadata(
  pdf: jsPDF,
  template: Template,
  options: ExportOptions
): void {
  const metadata = {
    title: `Print Design - ${template.name}`,
    subject: 'Print-ready design with bleed and safe areas',
    author: 'AI Print Studio',
    keywords: `${template.shape}, ${options.colorProfile}, ${options.resolution}DPI`,
    creator: 'AI Print Studio MVP',
  };

  pdf.setProperties(metadata);

  // Add text metadata at bottom
  pdf.setFontSize(6);
  pdf.setTextColor(128, 128, 128);
  const fullDims = getFullDimensions(template);
  const metaText = `${template.name} | ${fullDims.width}x${fullDims.height}mm | ${options.resolution}DPI | ${options.colorProfile} | Bleed: ${template.bleed}mm`;
  pdf.text(metaText, fullDims.width / 2, fullDims.height - 0.5, {
    align: 'center',
  });
}

/**
 * Export as high-resolution PNG
 */
export async function exportToPNG(
  canvas: HTMLCanvasElement,
  options: ExportOptions
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to create PNG blob'));
        }
      },
      'image/png',
      1.0
    );
  });
}

/**
 * Export as high-resolution JPG
 */
export async function exportToJPG(
  canvas: HTMLCanvasElement,
  options: ExportOptions,
  quality: number = 0.95
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to create JPG blob'));
        }
      },
      'image/jpeg',
      quality
    );
  });
}

/**
 * Main export function that routes to appropriate format
 */
export async function exportDesign(
  canvas: HTMLCanvasElement,
  template: Template,
  options: ExportOptions
): Promise<Blob> {
  switch (options.format) {
    case 'pdf':
      return exportToPrintReadyPDF(canvas, template, options);
    case 'png':
      return exportToPNG(canvas, options);
    case 'jpg':
      return exportToJPG(canvas, options);
    default:
      throw new Error(`Unsupported format: ${options.format}`);
  }
}

/**
 * Download the exported file
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

