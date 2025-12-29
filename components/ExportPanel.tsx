'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Download, FileText, Loader2, CheckCircle2, Sparkles, Package } from 'lucide-react';
import { ProductDesign } from '@/lib/types';
import { exportDesign, downloadBlob, ExportOptions } from '@/lib/pdf-export';

interface ExportPanelProps {
  design: ProductDesign;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export function ExportPanel({ design, canvasRef }: ExportPanelProps) {
  const [format, setFormat] = useState<'pdf' | 'png' | 'jpg'>('pdf');
  const [resolution, setResolution] = useState(300);
  const [includeBleed, setIncludeBleed] = useState(true);
  const [includeCropMarks, setIncludeCropMarks] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExport = async () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      alert('Canvas not ready. Please wait for the canvas to load or refresh the page.');
      return;
    }

    if (!design.generatedImage) {
      alert('Please generate an image first before exporting.');
      return;
    }

    setIsExporting(true);
    setExportSuccess(false);

    try {
      const options: ExportOptions = {
        format,
        includeBleed,
        includeCropMarks,
        includeColorBars: true,
        colorProfile: design.template.colorProfile,
        resolution,
        fileName: `${design.template.name.replace(/\s+/g, '-')}-${Date.now()}`,
      };

      const blob = await exportDesign(canvas, design.template, options);

      const fileName = `${design.template.name.replace(/\s+/g, '-')}-${Date.now()}.${format}`;
      downloadBlob(blob, fileName);

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (error) {
      console.error('Export error:', error);
      alert(`Failed to export design: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`);
    } finally {
      setIsExporting(false);
    }
  };

  const getFileSize = () => {
    const widthIn = design.template.width / 25.4;
    const heightIn = design.template.height / 25.4;
    const pixels = widthIn * heightIn * resolution * resolution;
    const megapixels = (pixels / 1000000).toFixed(1);
    return `~${megapixels}MP`;
  };

  const ToggleSwitch = ({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) => (
    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-orange-500 transition-colors">
      <Label className="text-sm font-medium text-slate-900 cursor-pointer">{label}</Label>
      <button
        type="button"
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-orange-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-5">
        <div className="space-y-3">
          <Label htmlFor="format" className="text-sm font-semibold text-slate-900">
            File Format
          </Label>
          <Select
            value={format}
            onValueChange={(value) => setFormat(value as typeof format)}
          >
            <SelectTrigger id="format" className="h-10 border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pdf">
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-red-600" />
                  <span>PDF (Recommended)</span>
                </div>
              </SelectItem>
              <SelectItem value="png">
                <div className="flex items-center gap-3">
                  <Package className="w-4 h-4 text-blue-600" />
                  <span>PNG (High Quality)</span>
                </div>
              </SelectItem>
              <SelectItem value="jpg">
                <div className="flex items-center gap-3">
                  <Package className="w-4 h-4 text-purple-600" />
                  <span>JPG (Compressed)</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <Label htmlFor="resolution" className="text-sm font-semibold text-slate-900">
            Resolution (DPI)
          </Label>
          <Select
            value={String(resolution)}
            onValueChange={(value) => setResolution(Number(value))}
          >
            <SelectTrigger id="resolution" className="h-10 border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="150">150 DPI (Draft)</SelectItem>
              <SelectItem value="300">300 DPI (Standard Print)</SelectItem>
              <SelectItem value="600">600 DPI (High Quality)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <ToggleSwitch
            checked={includeBleed}
            onChange={() => setIncludeBleed(!includeBleed)}
            label="Include Bleed Area"
          />
          <ToggleSwitch
            checked={includeCropMarks}
            onChange={() => setIncludeCropMarks(!includeCropMarks)}
            label="Include Crop Marks"
          />
        </div>

        <div className="p-4 bg-slate-50 border-2 border-slate-200 rounded-lg">
          <h4 className="text-sm font-semibold text-slate-900 mb-4">Export Specifications</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Dimensions</span>
              <span className="text-sm font-semibold text-slate-900">
                {design.template.width} × {design.template.height} mm
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Color Profile</span>
              <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded border border-orange-200">
                {design.template.colorProfile}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">File Size</span>
              <span className="text-sm font-semibold text-slate-900">{getFileSize()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Bleed</span>
              <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded border border-orange-200">
                {design.template.bleed} mm
              </span>
            </div>
          </div>
        </div>

        <Button
          onClick={handleExport}
          disabled={isExporting || !design.generatedImage}
          className={`w-full h-12 font-semibold text-base transition-all ${
            exportSuccess
              ? 'bg-green-600 hover:bg-green-700'
              : 'bg-orange-600 hover:bg-orange-700'
          } ${!design.generatedImage ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isExporting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Exporting...
            </>
          ) : exportSuccess ? (
            <>
              <CheckCircle2 className="mr-2 h-5 w-5" />
              Exported Successfully!
            </>
          ) : (
            <>
              <Download className="mr-2 h-5 w-5" />
              Export {format.toUpperCase()}
            </>
          )}
        </Button>

        {!design.generatedImage && (
          <div className="flex items-center justify-center gap-2 p-3 bg-amber-50 border-2 border-amber-200 rounded-lg">
            <span className="text-sm text-amber-800 font-medium">
              Generate an image first to enable export
            </span>
          </div>
        )}

        <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-lg">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 text-sm mb-2">
                Print-Ready Features Included:
              </p>
            </div>
          </div>
          <ul className="space-y-2 ml-13">
            <li className="flex items-center gap-2 text-sm text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Correct color profile ({design.template.colorProfile})</span>
            </li>
            <li className="flex items-center gap-2 text-sm text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Bleed area for safe cutting</span>
            </li>
            <li className="flex items-center gap-2 text-sm text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Crop marks for alignment</span>
            </li>
            <li className="flex items-center gap-2 text-sm text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
              <span>High resolution ({resolution} DPI)</span>
            </li>
            <li className="flex items-center gap-2 text-sm text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Professional metadata</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
