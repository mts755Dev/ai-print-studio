// AI Image Generation with Prompt Tuning for Illustrative Style

export interface ImageGenerationOptions {
  sourceImageUrl?: string; // For facial similarity
  style: 'illustrative' | 'cartoon' | 'watercolor' | 'sketch' | 'digital-art';
  subject: string;
  customPrompt?: string;
  preserveFacialFeatures?: boolean;
  width?: number;
  height?: number;
}

// Base prompt modifiers for different illustrative styles
const STYLE_PROMPTS = {
  illustrative:
    'illustration style, digital illustration, artistic, vibrant colors, clean lines, stylized, high quality illustration',
  cartoon:
    'cartoon style, animated, bold colors, playful, character design, animated illustration',
  watercolor:
    'watercolor painting style, soft colors, artistic, painterly, traditional art feel',
  sketch:
    'sketch illustration, hand-drawn, line art, artistic sketch, pencil drawing style',
  'digital-art':
    'digital art, modern illustration, vector style, professional artwork, contemporary design',
};

// Anti-photorealistic modifiers
const ANTI_PHOTOREALISTIC =
  'NOT photorealistic, NOT photograph, NOT realistic photo, illustration only, artistic rendering';

// Facial similarity preservation prompt
const FACIAL_SIMILARITY_PROMPT =
  'maintaining facial structure and features, preserving identity, keeping face characteristics, similar facial appearance';

export function buildOptimizedPrompt(options: ImageGenerationOptions): string {
  const { style, subject, customPrompt, preserveFacialFeatures = true } = options;

  const parts: string[] = [];

  // Add custom prompt first if provided
  if (customPrompt) {
    parts.push(customPrompt);
  }

  // Add subject
  parts.push(subject);

  // Add style modifier
  parts.push(STYLE_PROMPTS[style]);

  // Add anti-photorealistic modifier
  parts.push(ANTI_PHOTOREALISTIC);

  // Add facial similarity if needed
  if (preserveFacialFeatures && options.sourceImageUrl) {
    parts.push(FACIAL_SIMILARITY_PROMPT);
  }

  // Quality enhancers
  parts.push('high quality, professional, detailed, masterpiece, best quality');

  // Negative elements
  parts.push('--neg ugly, blurry, low quality, distorted, deformed, bad anatomy');

  return parts.join(', ');
}

export async function generateImage(
  options: ImageGenerationOptions,
  apiKey?: string
): Promise<{ url: string; prompt: string }> {
  const optimizedPrompt = buildOptimizedPrompt(options);

  // This is a placeholder for the actual API call
  // In production, you would integrate with:
  // - Replicate (Flux, SDXL)
  // - OpenAI DALL-E 3
  // - Stability AI
  // - Midjourney API

  if (!apiKey) {
    console.warn('No API key provided. Using placeholder image.');
    return {
      url: '/api/placeholder-image',
      prompt: optimizedPrompt,
    };
  }

  try {
    // Example with Replicate API (you'll need to implement this)
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: optimizedPrompt,
        sourceImage: options.sourceImageUrl,
        width: options.width || 1024,
        height: options.height || 1024,
        style: options.style,
      }),
    });

    if (!response.ok) {
      throw new Error('Image generation failed');
    }

    const data = await response.json();
    return {
      url: data.imageUrl,
      prompt: optimizedPrompt,
    };
  } catch (error) {
    console.error('Error generating image:', error);
    throw error;
  }
}

// Prompt tuning helper - analyzes and suggests improvements
export function analyzePrompt(prompt: string): {
  isPhotorealistic: boolean;
  hasStyleKeywords: boolean;
  suggestions: string[];
} {
  const lower = prompt.toLowerCase();
  const suggestions: string[] = [];

  const photorealisticKeywords = [
    'photograph',
    'photo',
    'realistic',
    'real',
    'photography',
  ];
  const isPhotorealistic = photorealisticKeywords.some((kw) =>
    lower.includes(kw)
  );

  const styleKeywords = ['illustration', 'art', 'cartoon', 'painted', 'drawn'];
  const hasStyleKeywords = styleKeywords.some((kw) => lower.includes(kw));

  if (isPhotorealistic) {
    suggestions.push(
      'Remove photorealistic keywords to ensure illustrative output'
    );
  }

  if (!hasStyleKeywords) {
    suggestions.push('Add style keywords like "illustration" or "digital art"');
  }

  return {
    isPhotorealistic,
    hasStyleKeywords,
    suggestions,
  };
}

