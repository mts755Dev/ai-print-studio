// Local Storage utilities for API keys and generated images

const STORAGE_KEYS = {
  OPENAI_API_KEY: 'ai-print-studio-openai-key',
  GENERATED_IMAGES: 'ai-print-studio-images',
} as const;

// API Key Management
export function saveApiKey(apiKey: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.OPENAI_API_KEY, apiKey);
  } catch (error) {
    console.error('Error saving API key:', error);
  }
}

export function getApiKey(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(STORAGE_KEYS.OPENAI_API_KEY);
  } catch (error) {
    console.error('Error getting API key:', error);
    return null;
  }
}

export function removeApiKey(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.OPENAI_API_KEY);
  } catch (error) {
    console.error('Error removing API key:', error);
  }
}

// Generated Images Storage
export interface StoredImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  width: number;
  height: number;
}

export function saveGeneratedImage(image: StoredImage): void {
  if (typeof window === 'undefined') return;
  try {
    const images = getGeneratedImages();
    images.unshift(image); // Add to beginning
    
    // Keep only last 50 images to avoid storage limits
    const limitedImages = images.slice(0, 50);
    
    localStorage.setItem(STORAGE_KEYS.GENERATED_IMAGES, JSON.stringify(limitedImages));
  } catch (error) {
    console.error('Error saving generated image:', error);
  }
}

export function getGeneratedImages(): StoredImage[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.GENERATED_IMAGES);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error getting generated images:', error);
    return [];
  }
}

export function deleteGeneratedImage(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const images = getGeneratedImages();
    const filtered = images.filter(img => img.id !== id);
    localStorage.setItem(STORAGE_KEYS.GENERATED_IMAGES, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting generated image:', error);
  }
}

export function clearAllImages(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.GENERATED_IMAGES);
  } catch (error) {
    console.error('Error clearing images:', error);
  }
}

