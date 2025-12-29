'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Type, AlignCenter } from 'lucide-react';
import { TextStyle } from '@/lib/text-placement';

interface TextEditorProps {
  initialText?: string;
  initialStyle?: TextStyle;
  onUpdate: (text: string, style: TextStyle) => void;
}

export function TextEditor({
  initialText = '',
  initialStyle,
  onUpdate,
}: TextEditorProps) {
  const [text, setText] = useState(initialText);
  const [style, setStyle] = useState<TextStyle>(
    initialStyle || {
      fontFamily: 'Arial, sans-serif',
      fontSize: 24,
      fontWeight: 'bold',
      color: '#000000',
      letterSpacing: 0,
      lineHeight: 1.2,
    }
  );

  useEffect(() => {
    onUpdate(text, style);
  }, [text, style]);

  const updateStyle = <K extends keyof TextStyle>(
    key: K,
    value: TextStyle[K]
  ) => {
    setStyle((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-5">
        <div className="space-y-3">
          <Label htmlFor="text-content" className="text-sm font-semibold text-slate-900">
            Text Content
          </Label>
          <div className="relative">
            <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              id="text-content"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter your text..."
              maxLength={50}
              className="h-12 pl-11 text-lg border-slate-200 focus:border-orange-500"
            />
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500">Maximum 50 characters</span>
            <span className={`font-semibold ${text.length >= 45 ? 'text-amber-600' : 'text-slate-600'}`}>
              {text.length}/50
            </span>
          </div>
        </div>

        <div className="h-px bg-slate-200"></div>

        <div className="space-y-3">
          <Label htmlFor="font-family" className="text-sm font-semibold text-slate-900">
            Font Family
          </Label>
          <Select
            value={style.fontFamily}
            onValueChange={(value) => updateStyle('fontFamily', value)}
          >
            <SelectTrigger id="font-family" className="h-10 border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Arial, sans-serif">Arial</SelectItem>
              <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
              <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
              <SelectItem value="Georgia, serif">Georgia</SelectItem>
              <SelectItem value="'Comic Sans MS', cursive">Comic Sans MS</SelectItem>
              <SelectItem value="Impact, sans-serif">Impact</SelectItem>
              <SelectItem value="'Trebuchet MS', sans-serif">Trebuchet MS</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="font-size" className="text-sm font-semibold text-slate-900">
              Font Size
            </Label>
            <span className="px-3 py-1 bg-orange-100 text-orange-700 text-sm font-semibold rounded border border-orange-200">
              {style.fontSize}px
            </span>
          </div>
          <Slider
            id="font-size"
            value={[style.fontSize]}
            onValueChange={([value]) => updateStyle('fontSize', value)}
            min={12}
            max={72}
            step={1}
            className="py-4"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="font-weight" className="text-sm font-semibold text-slate-900">
            Font Weight
          </Label>
          <Select
            value={String(style.fontWeight)}
            onValueChange={(value) => updateStyle('fontWeight', value)}
          >
            <SelectTrigger id="font-weight" className="h-10 border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="300">Light</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="600">Semi-Bold</SelectItem>
              <SelectItem value="bold">Bold</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <Label htmlFor="text-color" className="text-sm font-semibold text-slate-900">
            Text Color
          </Label>
          <div className="flex gap-3">
            <Input
              id="text-color"
              type="color"
              value={style.color}
              onChange={(e) => updateStyle('color', e.target.value)}
              className="w-20 h-10 cursor-pointer border-slate-200"
            />
            <Input
              value={style.color}
              onChange={(e) => updateStyle('color', e.target.value)}
              placeholder="#000000"
              className="flex-1 h-10 font-mono uppercase border-slate-200 focus:border-orange-500"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="letter-spacing" className="text-sm font-semibold text-slate-900">
              Letter Spacing
            </Label>
            <span className="px-3 py-1 bg-orange-100 text-orange-700 text-sm font-semibold rounded border border-orange-200">
              {style.letterSpacing}px
            </span>
          </div>
          <Slider
            id="letter-spacing"
            value={[style.letterSpacing || 0]}
            onValueChange={([value]) => updateStyle('letterSpacing', value)}
            min={-2}
            max={10}
            step={0.5}
            className="py-4"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="text-transform" className="text-sm font-semibold text-slate-900">
            Text Transform
          </Label>
          <Select
            value={style.textTransform || 'none'}
            onValueChange={(value) =>
              updateStyle(
                'textTransform',
                value as TextStyle['textTransform']
              )
            }
          >
            <SelectTrigger id="text-transform" className="h-10 border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="uppercase">UPPERCASE</SelectItem>
              <SelectItem value="lowercase">lowercase</SelectItem>
              <SelectItem value="capitalize">Capitalize</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-lg">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center shrink-0">
              <AlignCenter className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 text-sm mb-1">Fixed Positioning</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Text is automatically placed in the predefined safe area for this template, ensuring consistency across multiple designs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
