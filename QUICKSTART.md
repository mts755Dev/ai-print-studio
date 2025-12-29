# Quick Start Guide

Get up and running with AI Print Studio in 5 minutes!

## Installation

```bash
cd ai-print-studio
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## First Design in 3 Steps

### Step 1: Select a Template
- Click the "Select Product Template" dropdown
- Choose a product (e.g., "Mug - Circular Design")
- View template specifications on the right

### Step 2: Generate an Image
- Go to the "Generate" tab
- (Optional) Upload a reference photo for facial similarity
- Enter a subject: e.g., "happy golden retriever wearing sunglasses"
- Select style: "Illustrative (Recommended)"
- Click "Generate Image"
- Wait for the AI to create your image

### Step 3: Add Text & Export
- Go to the "Text" tab
- Enter custom text (e.g., "BEST DOG EVER")
- Customize font, size, and color
- Go to the "Export" tab
- Click "Export PDF"
- Your print-ready file will download!

## Understanding the Canvas

The canvas preview shows:
- **Red outline**: Cut line (where the product will be trimmed)
- **Blue dashed line**: Safe area (keep important content inside)
- **Gray area**: Bleed (extends beyond cut for safe printing)

## Print Specifications

All exported files include:
- ✅ Correct color profile (RGB or CMYK)
- ✅ 300 DPI resolution (print quality)
- ✅ 3-5mm bleed area
- ✅ Crop marks and guides
- ✅ Professional metadata

## Tips for Best Results

### Image Generation:
- Be specific in your descriptions
- Use reference photos for consistent faces
- Choose "Illustrative" style for non-photorealistic output
- Keep subjects simple and clear

### Text Placement:
- Keep text short (50 characters max)
- Use bold fonts for better visibility
- High contrast colors work best
- Text auto-positions in safe area

### Export:
- Use PDF for professional printing
- 300 DPI is standard quality
- Always include bleed for print shops
- Enable crop marks for alignment

## Common Templates

| Product | Dimensions | Shape | Best For |
|---------|-----------|-------|----------|
| Mug | 80x80mm | Circle | Logos, faces, simple designs |
| T-Shirt | 280x350mm | Rectangle | Large artwork, statements |
| Poster A4 | 210x297mm | Rectangle | Wall art, prints |
| Phone Case | 70x145mm | Rectangle | Vertical designs |
| Coaster | 95x95mm | Circle | Small graphics |
| Tote Bag | 300x300mm | Square | Bold designs |

## Integrating AI Image Generation

The MVP uses placeholder images. To integrate real AI:

1. Get an API key from:
   - Replicate (recommended)
   - OpenAI
   - Stability AI

2. Add to `.env.local`:
```bash
REPLICATE_API_TOKEN=your_token_here
```

3. Create API route at `app/api/generate-image/route.ts`

4. Update `lib/ai-image-generation.ts` to call your API

See README.md for detailed integration instructions.

## Troubleshooting

**Image not showing?**
- Check browser console for errors
- Ensure image URL is accessible
- Try a different browser

**Export not working?**
- Make sure you generated an image first
- Check that canvas is fully loaded
- Try a different export format

**Text not visible?**
- Increase font size
- Change text color for better contrast
- Ensure text is not empty

## Next Steps

- Customize templates in `lib/templates.ts`
- Add more product types
- Integrate real AI image generation
- Customize colors in `app/globals.css`
- Deploy to Vercel for production

## Need Help?

Check the full README.md for comprehensive documentation, or open an issue on GitHub.

Happy designing! 🎨

