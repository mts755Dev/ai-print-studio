'use client';

import { useState, useRef } from 'react';
import { ProductDesign, GeneratedImage } from '@/lib/types';
import { TEMPLATES } from '@/lib/templates';
import { CanvasEditor } from '@/components/CanvasEditor';
import { TemplateSelector } from '@/components/TemplateSelector';
import { ImageGenerator } from '@/components/ImageGenerator';
import { TextEditor } from '@/components/TextEditor';
import { ExportPanel } from '@/components/ExportPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TextStyle } from '@/lib/text-placement';
import { Palette, Type, Download, Sparkles, Zap, Check, Package } from 'lucide-react';

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [design, setDesign] = useState<ProductDesign>({
    id: '1',
    template: TEMPLATES[0],
    imageTransform: {
      scale: 1,
      x: 0,
      y: 0,
      rotation: 0,
    },
  });

  const handleTemplateChange = (template: ProductDesign['template']) => {
    setDesign((prev) => ({
      ...prev,
      template,
    }));
  };

  const handleImageGenerated = (imageUrl: string, prompt: string) => {
    const generatedImage: GeneratedImage = {
      url: imageUrl,
      prompt,
      width: 1024,
      height: 1024,
      timestamp: new Date(),
    };

    setDesign((prev) => ({
      ...prev,
      generatedImage,
    }));
  };

  const handleTextUpdate = (text: string, style: TextStyle) => {
    setDesign((prev) => ({
      ...prev,
      customText: text,
      textStyle: style,
    }));
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b-2 border-orange-600 bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  AI Print Studio
                </h1>
                <p className="text-sm text-slate-600">
                  Professional print-ready designs powered by AI
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-4 py-2 bg-orange-100 text-orange-700 rounded-md text-sm font-semibold border border-orange-200">
                MVP v1.0
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">
            Create Professional Print Designs
          </h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            Combine AI-generated illustrations with print-ready templates. Export with bleed, crop marks, and proper color profiles.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Panel - Canvas Preview */}
          <div className="lg:col-span-7 space-y-6">
            {/* Canvas Card */}
            <div className="bg-white rounded-lg border-2 border-slate-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-2 h-2 bg-orange-600 rounded-full"></div>
                    <h2 className="text-xl font-bold text-slate-900">Live Preview</h2>
                  </div>
                  <p className="text-slate-600 font-medium">
                    {design.template.name}
                  </p>
                </div>
                {design.generatedImage && (
                  <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border-2 border-green-500 rounded-md">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-semibold text-green-700">Ready to Export</span>
                  </div>
                )}
              </div>
              <CanvasEditor design={design} canvasRef={canvasRef} />
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-lg border-2 border-slate-200 p-5 hover:border-orange-500 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-orange-600" />
                </div>
                <div className="text-3xl font-bold text-orange-600 mb-1">
                  {design.template.dpi}
                </div>
                <div className="text-sm text-slate-600 font-medium">Resolution (DPI)</div>
              </div>
              
              <div className="bg-white rounded-lg border-2 border-slate-200 p-5 hover:border-orange-500 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="w-5 h-5 text-orange-600" />
                </div>
                <div className="text-3xl font-bold text-orange-600 mb-1">
                  {design.template.bleed}mm
                </div>
                <div className="text-sm text-slate-600 font-medium">Bleed Area</div>
              </div>
              
              <div className="bg-white rounded-lg border-2 border-slate-200 p-5 hover:border-orange-500 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Check className="w-5 h-5 text-orange-600" />
                </div>
                <div className="text-3xl font-bold text-orange-600 mb-1 uppercase">
                  {design.template.colorProfile}
                </div>
                <div className="text-sm text-slate-600 font-medium">Color Profile</div>
              </div>
            </div>
          </div>

          {/* Right Panel - Controls */}
          <div className="lg:col-span-5 space-y-6">
            {/* Template Selector */}
            <TemplateSelector
              selectedTemplate={design.template}
              onSelectTemplate={handleTemplateChange}
            />

            {/* Main Tabs */}
            <div className="bg-white rounded-lg border-2 border-slate-200">
              <Tabs defaultValue="generate" className="w-full">
                <div className="bg-slate-50 border-b-2 border-slate-200 px-4 pt-4">
                  <TabsList className="grid w-full grid-cols-3 bg-white border-2 border-slate-200 p-1">
                    <TabsTrigger 
                      value="generate"
                      className="data-[state=active]:bg-orange-600 data-[state=active]:text-white"
                    >
                      <Palette className="w-4 h-4 mr-2" />
                      Generate
                    </TabsTrigger>
                    <TabsTrigger 
                      value="text"
                      className="data-[state=active]:bg-orange-600 data-[state=active]:text-white"
                    >
                      <Type className="w-4 h-4 mr-2" />
                      Text
                    </TabsTrigger>
                    <TabsTrigger 
                      value="export"
                      className="data-[state=active]:bg-orange-600 data-[state=active]:text-white"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="generate" className="p-0 m-0 border-0">
                  <ImageGenerator onImageGenerated={handleImageGenerated} />
                </TabsContent>

                <TabsContent value="text" className="p-0 m-0 border-0">
                  <TextEditor
                    initialText={design.customText}
                    initialStyle={design.textStyle}
                    onUpdate={handleTextUpdate}
                  />
                </TabsContent>

                <TabsContent value="export" className="p-0 m-0 border-0">
                  <ExportPanel design={design} canvasRef={canvasRef} />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="mt-16">
          <div className="text-center mb-10">
            <h3 className="text-3xl font-bold text-slate-900 mb-3">
              Professional Print Features
            </h3>
            <p className="text-slate-600 text-lg">
              Everything you need for production-ready designs
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg border-2 border-slate-200 p-8 hover:border-orange-500 transition-colors">
              <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center mb-6">
                <Sparkles className="w-8 h-8 text-orange-600" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">AI-Powered Generation</h4>
              <p className="text-slate-600 leading-relaxed mb-4">
                Uses OpenAI DALL-E 3 for consistent illustrative style with facial similarity preservation. Your API key stored securely in your browser.
              </p>
            </div>

            <div className="bg-white rounded-lg border-2 border-slate-200 p-8 hover:border-orange-500 transition-colors">
              <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center mb-6">
                <Type className="w-8 h-8 text-orange-600" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">Fixed Text Placement</h4>
              <p className="text-slate-600 leading-relaxed mb-4">
                Consistent positioning across multiple templates. Full typography control with safe area validation.
              </p>
            </div>

            <div className="bg-white rounded-lg border-2 border-slate-200 p-8 hover:border-orange-500 transition-colors">
              <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center mb-6">
                <Download className="w-8 h-8 text-orange-600" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">Print-Ready Export</h4>
              <p className="text-slate-600 leading-relaxed mb-4">
                PDF with bleed, crop marks, and correct color profiles. Professional metadata included.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-orange-600 bg-white mt-20">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center">
            <p className="text-slate-600 font-medium">
              AI Print Studio - Combining AI-generated images with print templates
            </p>
            <p className="text-slate-500 text-sm mt-2">
              Built with Next.js, TypeScript, and OpenAI DALL-E 3
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
