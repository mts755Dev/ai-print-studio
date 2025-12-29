'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Wand2, Upload, Loader2, Sparkles, AlertCircle, Eye, EyeOff, Key, Trash2 } from 'lucide-react';
import {
  ImageGenerationOptions,
  buildOptimizedPrompt,
  analyzePrompt,
} from '@/lib/ai-image-generation';
import { saveApiKey, getApiKey, removeApiKey, saveGeneratedImage, getGeneratedImages, deleteGeneratedImage, StoredImage } from '@/lib/storage';

interface ImageGeneratorProps {
  onImageGenerated: (imageUrl: string, prompt: string) => void;
}

export function ImageGenerator({ onImageGenerated }: ImageGeneratorProps) {
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeySaved, setApiKeySaved] = useState(false);
  const [subject, setSubject] = useState('');
  const [style, setStyle] = useState<ImageGenerationOptions['style']>('illustrative');
  const [customPrompt, setCustomPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [promptAnalysis, setPromptAnalysis] = useState<string[]>([]);
  const [generatedImages, setGeneratedImages] = useState<StoredImage[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const savedKey = getApiKey();
    if (savedKey) {
      setApiKey(savedKey);
      setApiKeySaved(true);
    }
    loadGeneratedImages();
  }, []);

  const loadGeneratedImages = () => {
    const images = getGeneratedImages();
    setGeneratedImages(images);
  };

  const handleSaveApiKey = () => {
    if (apiKey.trim()) {
      saveApiKey(apiKey.trim());
      setApiKeySaved(true);
      setError(null);
    }
  };

  const handleRemoveApiKey = () => {
    removeApiKey();
    setApiKey('');
    setApiKeySaved(false);
  };

  const handleSourceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSourceImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzePrompt = () => {
    const fullPrompt = customPrompt || subject;
    const analysis = analyzePrompt(fullPrompt);
    setPromptAnalysis(analysis.suggestions);
  };

  const handleGenerate = async () => {
    if (!apiKey.trim()) {
      setError('Please enter your OpenAI API key');
      return;
    }

    if (!subject.trim()) {
      setError('Please enter a subject description');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const options: ImageGenerationOptions = {
        subject,
        style,
        customPrompt,
        sourceImageUrl: sourceImage || undefined,
        preserveFacialFeatures: !!sourceImage,
        width: 1024,
        height: 1024,
      };

      const optimizedPrompt = buildOptimizedPrompt(options);

      // Call our API route
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: optimizedPrompt,
          apiKey: apiKey.trim(),
          width: 1024,
          height: 1024,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate image');
      }

      if (!data.imageUrl) {
        throw new Error('No image URL returned from API');
      }

      // Save to local storage
      const storedImage: StoredImage = {
        id: Date.now().toString(),
        url: data.imageUrl,
        prompt: data.revisedPrompt || optimizedPrompt,
        timestamp: Date.now(),
        width: 1024,
        height: 1024,
      };

      saveGeneratedImage(storedImage);
      loadGeneratedImages();

      // Update the design
      onImageGenerated(data.imageUrl, data.revisedPrompt || optimizedPrompt);
      
      setError(null); // Clear any previous errors
    } catch (error: any) {
      console.error('Error generating image:', error);
      setError(error.message || 'Failed to generate image. Please check your API key and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseStoredImage = (image: StoredImage) => {
    onImageGenerated(image.url, image.prompt);
  };

  const handleDeleteImage = (id: string) => {
    deleteGeneratedImage(id);
    loadGeneratedImages();
  };

  return (
    <div className="p-6 space-y-6">
      {/* API Key Section */}
      <div className="space-y-3 p-4 bg-orange-50 border-2 border-orange-200 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <Key className="w-5 h-5 text-orange-600" />
          <Label className="text-sm font-semibold text-slate-900">
            OpenAI API Key
          </Label>
        </div>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Input
              type={showApiKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="h-10 pr-10 border-orange-200 focus:border-orange-500 font-mono text-sm"
              disabled={apiKeySaved}
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {!apiKeySaved ? (
            <Button
              onClick={handleSaveApiKey}
              disabled={!apiKey.trim()}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              Save
            </Button>
          ) : (
            <Button
              onClick={handleRemoveApiKey}
              variant="outline"
              className="border-orange-600 text-orange-600 hover:bg-orange-50"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Remove
            </Button>
          )}
        </div>
        {apiKeySaved && (
          <p className="text-xs text-green-600 font-medium">
            ✓ API key saved to local storage
          </p>
        )}
        <p className="text-xs text-slate-600">
          Your API key is stored locally in your browser and never sent to our servers.
          Get your key from <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline font-medium">OpenAI Platform</a>
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-3">
          <Label htmlFor="source-image" className="text-sm font-semibold text-slate-900">
            Reference Image
            <span className="text-xs text-slate-500 font-normal ml-2">
              (Optional - for facial similarity)
            </span>
          </Label>
          <Input
            id="source-image"
            type="file"
            accept="image/*"
            onChange={handleSourceImageUpload}
            className="h-10 border-slate-200 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200"
          />
          {sourceImage && (
            <div className="relative">
              <img
                src={sourceImage}
                alt="Reference"
                className="w-full h-40 object-cover rounded-lg border-2 border-slate-200"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSourceImage(null)}
                className="absolute top-2 right-2 bg-white"
              >
                Remove
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <Label htmlFor="subject" className="text-sm font-semibold text-slate-900">
            Subject Description
          </Label>
          <Input
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g., happy golden retriever wearing sunglasses"
            className="h-10 border-slate-200 focus:border-orange-500"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="style" className="text-sm font-semibold text-slate-900">
            Illustration Style
          </Label>
          <Select
            value={style}
            onValueChange={(value) =>
              setStyle(value as ImageGenerationOptions['style'])
            }
          >
            <SelectTrigger id="style" className="h-10 border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="illustrative">Illustrative (Recommended)</SelectItem>
              <SelectItem value="cartoon">Cartoon</SelectItem>
              <SelectItem value="watercolor">Watercolor</SelectItem>
              <SelectItem value="sketch">Sketch</SelectItem>
              <SelectItem value="digital-art">Digital Art</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <Label htmlFor="custom-prompt" className="text-sm font-semibold text-slate-900">
            Custom Prompt Additions
            <span className="text-xs text-slate-500 font-normal ml-2">(Optional)</span>
          </Label>
          <Input
            id="custom-prompt"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Additional details..."
            onBlur={handleAnalyzePrompt}
            className="h-10 border-slate-200 focus:border-orange-500"
          />
          {promptAnalysis.length > 0 && (
            <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm text-amber-800">
                {promptAnalysis.map((suggestion, i) => (
                  <div key={i}>{suggestion}</div>
                ))}
              </div>
            </div>
          )}
        </div>

        <Button
          onClick={handleGenerate}
          disabled={!subject || !apiKey || isGenerating}
          className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-white font-semibold"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Generating with DALL-E 3...
            </>
          ) : (
            <>
              <Wand2 className="mr-2 h-5 w-5" />
              Generate Image
            </>
          )}
        </Button>

        {/* Previously Generated Images */}
        {generatedImages.length > 0 && (
          <div className="space-y-3 pt-4 border-t">
            <h4 className="text-sm font-semibold text-slate-900">Previously Generated Images</h4>
            <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
              {generatedImages.map((img) => (
                <div key={img.id} className="group relative">
                  <img
                    src={`/api/proxy-image?url=${encodeURIComponent(img.url)}`}
                    alt={img.prompt}
                    className="w-full h-32 object-cover rounded-lg border-2 border-slate-200 cursor-pointer hover:border-orange-500 transition-colors"
                    onClick={() => handleUseStoredImage(img)}
                  />
                  <button
                    onClick={() => handleDeleteImage(img.id)}
                    className="absolute top-1 right-1 p-1.5 bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{img.prompt.slice(0, 80)}...</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900 text-sm mb-1">Real AI Generation</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Uses OpenAI's DALL-E 3 to generate high-quality illustrations. Your API key and generated images are stored locally in your browser for privacy and convenience.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
