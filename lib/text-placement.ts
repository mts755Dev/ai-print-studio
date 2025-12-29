import { Template } from './types';
import { mmToPixels } from './templates';

export interface TextStyle {
  fontFamily: string;
  fontSize: number; // in points
  fontWeight: string | number;
  color: string;
  letterSpacing?: number;
  lineHeight?: number;
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
}

export interface TextLayout {
  x: number; // pixels
  y: number; // pixels
  width: number; // pixels
  height: number; // pixels
  align: 'left' | 'center' | 'right';
  baseline: 'top' | 'middle' | 'bottom';
}

/**
 * Calculate exact text position for a template
 * Ensures consistent placement across multiple templates
 */
export function calculateTextPosition(
  template: Template,
  textContent: string,
  style: TextStyle
): TextLayout {
  const bleedPx = mmToPixels(template.bleed, template.dpi);
  const textPos = template.textPosition;

  // Calculate position based on percentage or absolute values
  let x: number;
  let y: number;

  if (textPos.x <= 100) {
    // Percentage-based positioning
    const templateWidthPx = mmToPixels(template.width, template.dpi);
    x = bleedPx + (templateWidthPx * textPos.x) / 100;
  } else {
    // Absolute positioning
    x = mmToPixels(textPos.x, template.dpi) + bleedPx;
  }

  if (textPos.y <= 100) {
    const templateHeightPx = mmToPixels(template.height, template.dpi);
    y = bleedPx + (templateHeightPx * textPos.y) / 100;
  } else {
    y = mmToPixels(textPos.y, template.dpi) + bleedPx;
  }

  const maxWidth = mmToPixels(textPos.maxWidth, template.dpi);

  // Estimate text height (rough calculation)
  const lines = Math.ceil(
    estimateTextWidth(textContent, style) / maxWidth
  );
  const lineHeightPx = style.fontSize * (style.lineHeight || 1.2);
  const height = lines * lineHeightPx;

  return {
    x,
    y,
    width: maxWidth,
    height,
    align: textPos.align,
    baseline: 'top',
  };
}

/**
 * Estimate text width (rough calculation for canvas)
 * In production, you'd measure on actual canvas
 */
function estimateTextWidth(text: string, style: TextStyle): number {
  // Rough estimate: average character is ~0.6 of font size
  const avgCharWidth = style.fontSize * 0.6;
  return text.length * avgCharWidth;
}

/**
 * Auto-adjust font size to fit within constraints
 */
export function autoSizeFontToFit(
  text: string,
  maxWidth: number,
  maxHeight: number,
  initialFontSize: number,
  minFontSize: number = 12
): number {
  let fontSize = initialFontSize;

  while (fontSize > minFontSize) {
    const estimatedWidth = text.length * fontSize * 0.6;

    if (estimatedWidth <= maxWidth && fontSize <= maxHeight) {
      return fontSize;
    }

    fontSize -= 1;
  }

  return minFontSize;
}

/**
 * Wrap text to fit within width
 */
export function wrapText(
  text: string,
  maxWidth: number,
  style: TextStyle
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const testWidth = estimateTextWidth(testLine, style);

    if (testWidth > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

/**
 * Validate text fits within safe area
 */
export function validateTextInSafeArea(
  layout: TextLayout,
  template: Template
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  const bleedPx = mmToPixels(template.bleed, template.dpi);
  const safeArea = {
    x: bleedPx + mmToPixels(template.safeArea.left, template.dpi),
    y: bleedPx + mmToPixels(template.safeArea.top, template.dpi),
    width: mmToPixels(
      template.width - template.safeArea.left - template.safeArea.right,
      template.dpi
    ),
    height: mmToPixels(
      template.height - template.safeArea.top - template.safeArea.bottom,
      template.dpi
    ),
  };

  if (layout.x < safeArea.x) {
    issues.push('Text extends beyond left safe area');
  }

  if (layout.y < safeArea.y) {
    issues.push('Text extends beyond top safe area');
  }

  if (layout.x + layout.width > safeArea.x + safeArea.width) {
    issues.push('Text extends beyond right safe area');
  }

  if (layout.y + layout.height > safeArea.y + safeArea.height) {
    issues.push('Text extends beyond bottom safe area');
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

/**
 * Get default text styles for different product types
 */
export function getDefaultTextStyle(templateId: string): TextStyle {
  const defaults: Record<string, TextStyle> = {
    'mug-circular': {
      fontFamily: 'Arial, sans-serif',
      fontSize: 24,
      fontWeight: 'bold',
      color: '#000000',
      letterSpacing: 1,
      lineHeight: 1.2,
      textTransform: 'uppercase',
    },
    'tshirt-front': {
      fontFamily: 'Arial, sans-serif',
      fontSize: 48,
      fontWeight: 'bold',
      color: '#000000',
      letterSpacing: 2,
      lineHeight: 1.2,
      textTransform: 'uppercase',
    },
    'poster-a4': {
      fontFamily: 'Georgia, serif',
      fontSize: 36,
      fontWeight: 'normal',
      color: '#000000',
      letterSpacing: 0,
      lineHeight: 1.4,
    },
    'phone-case': {
      fontFamily: 'Arial, sans-serif',
      fontSize: 18,
      fontWeight: 'bold',
      color: '#ffffff',
      letterSpacing: 1,
      lineHeight: 1.2,
    },
    default: {
      fontFamily: 'Arial, sans-serif',
      fontSize: 24,
      fontWeight: 'normal',
      color: '#000000',
      letterSpacing: 0,
      lineHeight: 1.2,
    },
  };

  return defaults[templateId] || defaults.default;
}

