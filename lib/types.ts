export interface Template {
  id: string;
  name: string;
  shape: 'circle' | 'rectangle' | 'square' | 'irregular';
  width: number; // in mm
  height: number; // in mm
  bleed: number; // in mm
  safeArea: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  textPosition: {
    x: number; // percentage or absolute
    y: number;
    maxWidth: number;
    align: 'left' | 'center' | 'right';
  };
  imageArea: {
    x: number;
    y: number;
    width: number;
    height: number;
    shape?: string; // SVG path for irregular shapes
  };
  dpi: number;
  colorProfile: 'RGB' | 'CMYK';
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  width: number;
  height: number;
  timestamp: Date;
}

export interface ProductDesign {
  id: string;
  template: Template;
  sourceImage?: string; // Reference photo for facial similarity
  generatedImage?: GeneratedImage;
  customText?: string;
  textStyle?: {
    fontFamily: string;
    fontSize: number;
    color: string;
    fontWeight: string | number;
    letterSpacing?: number;
    lineHeight?: number;
    textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  };
  imageTransform: {
    scale: number;
    x: number;
    y: number;
    rotation: number;
  };
}

export interface ExportOptions {
  format: 'pdf' | 'png' | 'jpg';
  includeBleed: boolean;
  includeCropMarks: boolean;
  colorProfile: 'RGB' | 'CMYK';
  resolution: number; // DPI
}

