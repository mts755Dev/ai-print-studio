'use client';

import { useEffect, useState } from 'react';
import { Template, ProductDesign } from '@/lib/types';
import { getFullDimensions, mmToPixels } from '@/lib/templates';
import { calculateImageFit, FitOptions } from '@/lib/image-fitting';
import { calculateTextPosition, TextStyle } from '@/lib/text-placement';

interface CanvasEditorProps {
  design: ProductDesign;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onUpdate?: (design: ProductDesign) => void;
}

export function CanvasEditor({ design, canvasRef, onUpdate }: CanvasEditorProps) {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    renderCanvas();
  }, [design]);

  const renderCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsLoading(true);

    try {
      const template = design.template;
      const fullDims = getFullDimensions(template);

      // Set canvas size
      canvas.width = fullDims.widthPx;
      canvas.height = fullDims.heightPx;

      // Clear canvas
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw bleed area indicator (light gray)
      ctx.fillStyle = '#f5f5f5';
      const bleedPx = mmToPixels(template.bleed, template.dpi);
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw main area (white)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(
        bleedPx,
        bleedPx,
        mmToPixels(template.width, template.dpi),
        mmToPixels(template.height, template.dpi)
      );

      // Draw safe area indicator (dashed lines)
      ctx.strokeStyle = '#0ea5e9';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1;
      const safe = template.safeArea;
      const safeX = bleedPx + mmToPixels(safe.left, template.dpi);
      const safeY = bleedPx + mmToPixels(safe.top, template.dpi);
      const safeW = mmToPixels(
        template.width - safe.left - safe.right,
        template.dpi
      );
      const safeH = mmToPixels(
        template.height - safe.top - safe.bottom,
        template.dpi
      );
      ctx.strokeRect(safeX, safeY, safeW, safeH);
      ctx.setLineDash([]);

      // Draw generated image if available
      if (design.generatedImage) {
        try {
          await drawImage(ctx, design);
        } catch (error) {
          console.error('Error drawing image:', error);
          // Draw placeholder text if image fails
          ctx.fillStyle = '#ff8c00';
          ctx.font = 'bold 24px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(
            'Image Loading Failed',
            canvas.width / 2,
            canvas.height / 2 - 10
          );
          ctx.font = '16px Arial';
          ctx.fillText(
            'Please try generating again',
            canvas.width / 2,
            canvas.height / 2 + 20
          );
        }
      }

      // Draw text if available
      if (design.customText) {
        try {
          drawText(ctx, design);
        } catch (error) {
          console.error('Error drawing text:', error);
        }
      }

      // Draw template shape outline
      drawTemplateOutline(ctx, template);
    } catch (error) {
      console.error('Error rendering canvas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const drawImage = async (
    ctx: CanvasRenderingContext2D,
    design: ProductDesign
  ) => {
    if (!design.generatedImage) return;

    try {
      // Use proxy API to fetch the image (bypasses CORS)
      const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(design.generatedImage.url)}`;
      const response = await fetch(proxyUrl);
      
      if (!response.ok) {
        throw new Error('Failed to fetch image from proxy');
      }
      
      const blob = await response.blob();
      const imageUrl = URL.createObjectURL(blob);

      return new Promise<void>((resolve, reject) => {
        const img = new Image();

        img.onload = () => {
          const fitOptions: FitOptions = {
            objectFit: 'cover',
            alignX: 'center',
            alignY: 'center',
            zoom: design.imageTransform.scale,
          };

          const transform = calculateImageFit(
            img.width,
            img.height,
            design.template,
            fitOptions
          );

          // Apply circular mask for circular templates
          if (design.template.shape === 'circle') {
            ctx.save();
            const centerX = transform.destX + transform.destWidth / 2;
            const centerY = transform.destY + transform.destHeight / 2;
            const radius = Math.min(transform.destWidth, transform.destHeight) / 2;

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.clip();
          }

          ctx.drawImage(
            img,
            transform.sourceX,
            transform.sourceY,
            transform.sourceWidth,
            transform.sourceHeight,
            transform.destX + design.imageTransform.x,
            transform.destY + design.imageTransform.y,
            transform.destWidth,
            transform.destHeight
          );

          if (design.template.shape === 'circle') {
            ctx.restore();
          }

          // Clean up the object URL
          URL.revokeObjectURL(imageUrl);
          resolve();
        };

        img.onerror = () => {
          URL.revokeObjectURL(imageUrl);
          reject(new Error('Failed to load image'));
        };

        img.src = imageUrl;
      });
    } catch (error) {
      console.error('Error loading image:', error);
      throw error;
    }
  };

  const drawText = (ctx: CanvasRenderingContext2D, design: ProductDesign) => {
    if (!design.customText) return;

    const textStyle: TextStyle = design.textStyle || {
      fontFamily: 'Arial, sans-serif',
      fontSize: 24,
      fontWeight: 'bold',
      color: '#000000',
    };

    const layout = calculateTextPosition(
      design.template,
      design.customText,
      textStyle
    );

    ctx.font = `${textStyle.fontWeight} ${textStyle.fontSize}px ${textStyle.fontFamily}`;
    ctx.fillStyle = textStyle.color;
    ctx.textAlign = layout.align;
    ctx.textBaseline = 'top';

    const x =
      layout.align === 'center'
        ? layout.x + layout.width / 2
        : layout.align === 'right'
          ? layout.x + layout.width
          : layout.x;

    ctx.fillText(design.customText, x, layout.y);

    // Draw text bounding box (debug)
    ctx.strokeStyle = '#f59e0b';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.strokeRect(layout.x, layout.y, layout.width, layout.height);
    ctx.setLineDash([]);
  };

  const drawTemplateOutline = (
    ctx: CanvasRenderingContext2D,
    template: Template
  ) => {
    const bleedPx = mmToPixels(template.bleed, template.dpi);
    const widthPx = mmToPixels(template.width, template.dpi);
    const heightPx = mmToPixels(template.height, template.dpi);

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);

    if (template.shape === 'circle') {
      const centerX = bleedPx + widthPx / 2;
      const centerY = bleedPx + heightPx / 2;
      const radius = Math.min(widthPx, heightPx) / 2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeRect(bleedPx, bleedPx, widthPx, heightPx);
    }
  };

  const getCanvasBlob = (): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        reject(new Error('Canvas not available'));
        return;
      }

      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to create blob'));
        }
      }, 'image/png');
    });
  };

  return (
    <div className="relative">
      {isLoading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10 rounded-lg">
          <div className="bg-white px-6 py-3 rounded-lg shadow-xl flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="font-semibold text-slate-900">Rendering...</span>
          </div>
        </div>
      )}
      <div className="border-2 border-slate-200 rounded-lg overflow-hidden bg-white">
        <canvas
          ref={canvasRef}
          className="max-w-full h-auto"
          style={{
            imageRendering: 'auto',
          }}
        />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="flex items-center gap-2 p-2 bg-red-50 rounded-lg border border-red-200">
          <div className="w-3 h-3 bg-red-600 rounded"></div>
          <span className="text-xs font-medium text-slate-700">Cut line</span>
        </div>
        <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
          <div className="w-3 h-3 border-2 border-dashed border-blue-600 rounded"></div>
          <span className="text-xs font-medium text-slate-700">Safe area</span>
        </div>
        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
          <div className="w-3 h-3 bg-gray-300 rounded"></div>
          <span className="text-xs font-medium text-slate-700">Bleed</span>
        </div>
      </div>
    </div>
  );
}

// Export the canvas ref methods
export type CanvasEditorRef = {
  getCanvasBlob: () => Promise<Blob>;
  renderCanvas: () => void;
};

