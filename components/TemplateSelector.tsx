'use client';

import { Template } from '@/lib/types';
import { TEMPLATES } from '@/lib/templates';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Circle, Square, RectangleHorizontal, Layers } from 'lucide-react';

interface TemplateSelectorProps {
  selectedTemplate?: Template;
  onSelectTemplate: (template: Template) => void;
}

export function TemplateSelector({
  selectedTemplate,
  onSelectTemplate,
}: TemplateSelectorProps) {
  const getShapeIcon = (shape: Template['shape']) => {
    switch (shape) {
      case 'circle':
        return <Circle className="w-4 h-4" />;
      case 'square':
        return <Square className="w-4 h-4" />;
      case 'rectangle':
        return <RectangleHorizontal className="w-4 h-4" />;
      default:
        return <Square className="w-4 h-4" />;
    }
  };

  return (
    <Card className="border-2 border-slate-200">
      <CardHeader className="bg-slate-50 border-b-2 border-slate-200">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
            <Layers className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <CardTitle className="text-lg">Product Template</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Choose your print product
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <Select
          value={selectedTemplate?.id}
          onValueChange={(id) => {
            const template = TEMPLATES.find((t) => t.id === id);
            if (template) onSelectTemplate(template);
          }}
        >
          <SelectTrigger className="h-10 border-slate-200 hover:border-orange-500 transition-colors">
            <SelectValue placeholder="Select a template" />
          </SelectTrigger>
          <SelectContent>
            {TEMPLATES.map((template) => (
              <SelectItem 
                key={template.id} 
                value={template.id}
                className="cursor-pointer"
              >
                <div className="flex items-center gap-3 py-1">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    {getShapeIcon(template.shape)}
                  </div>
                  <div>
                    <span className="font-medium">{template.name}</span>
                    <span className="text-slate-500 text-xs ml-2">
                      {template.width}×{template.height}mm
                    </span>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedTemplate && (
          <div className="mt-5 p-4 bg-slate-50 border-2 border-slate-200 rounded-lg">
            <h4 className="text-sm font-semibold text-slate-900 mb-4">Specifications</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Shape</span>
                <div className="flex items-center gap-2">
                  {getShapeIcon(selectedTemplate.shape)}
                  <span className="text-sm font-semibold text-slate-900 capitalize">
                    {selectedTemplate.shape}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Dimensions</span>
                <span className="text-sm font-semibold text-slate-900">
                  {selectedTemplate.width} × {selectedTemplate.height} mm
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Bleed</span>
                <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded border border-orange-200">
                  {selectedTemplate.bleed} mm
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Resolution</span>
                <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded border border-orange-200">
                  {selectedTemplate.dpi} DPI
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Color Profile</span>
                <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded border border-orange-200">
                  {selectedTemplate.colorProfile}
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
