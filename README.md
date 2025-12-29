# AI Print Studio MVP

A professional MVP implementation that combines AI-generated images with predefined print product templates. Built with Next.js 15, TypeScript, and shadcn/ui.

## Features

### ✅ 1. Image Style Prompt Tuning
- Refined image-generation prompts for consistent **illustrative output** (not photorealistic)
- Preserves strong facial similarity to source/reference images
- Anti-photorealistic modifiers automatically applied
- Multiple style options: Illustrative, Cartoon, Watercolor, Sketch, Digital Art
- Real-time prompt analysis and suggestions

### ✅ 2. Dynamic Text Placement
- Fixed, consistent text positioning across multiple templates
- Predefined positions in template configuration
- Full text styling control: font, size, weight, color, spacing
- Text transform options (uppercase, lowercase, capitalize)
- Automatic safe area validation

### ✅ 3. Image-to-Template Fitting
- Smart image cropping and alignment for various product shapes
- Support for circles, rectangles, squares, and irregular shapes
- Multiple fit modes: cover, contain, fill
- Alignment controls (horizontal and vertical)
- Zoom and positioning adjustments
- Circular masking for round templates

### ✅ 4. Template and Dimension Matching
- Strict adherence to template dimensions and constraints
- Predefined templates for common print products:
  - Mugs (circular)
  - T-Shirts (rectangular)
  - Posters (A4)
  - Phone Cases
  - Coasters (round)
  - Tote Bags (square)
- Bleed area indicators (3-5mm depending on product)
- Safe area zones with visual guides
- Production-ready resolution (300 DPI standard)

### ✅ 5. Light UI/UX Refinements
- Clean, modern interface with shadcn/ui components
- Tab-based workflow: Generate → Text → Export
- Real-time canvas preview with visual guides
- Color-coded indicators:
  - Red outline: Cut line
  - Blue dashed: Safe area
  - Gray: Bleed area
- Responsive layout for desktop workflows
- Clear status indicators and validation messages

### ✅ 6. Print-Ready File Export
- **PDF export** with complete print specifications:
  - Correct color profiles (RGB/CMYK per template)
  - Bleed areas included
  - Crop marks for alignment
  - Color bars for print verification
  - Professional metadata
- High-resolution export (150-600 DPI options)
- PNG and JPG export alternatives
- File size estimation
- One-click download

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Canvas Rendering**: HTML5 Canvas API
- **PDF Generation**: jsPDF
- **Image Processing**: Fabric.js, Canvas

## Project Structure

```
ai-print-studio/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Main application page
│   └── globals.css         # Global styles and CSS variables
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── CanvasEditor.tsx    # Main canvas rendering component
│   ├── TemplateSelector.tsx # Product template selection
│   ├── ImageGenerator.tsx  # AI image generation interface
│   ├── TextEditor.tsx      # Text customization controls
│   └── ExportPanel.tsx     # Export configuration and download
├── lib/
│   ├── types.ts            # TypeScript interfaces
│   ├── templates.ts        # Template definitions and utilities
│   ├── ai-image-generation.ts  # AI prompt tuning and generation
│   ├── image-fitting.ts    # Smart crop and positioning algorithms
│   ├── text-placement.ts   # Fixed text positioning system
│   ├── pdf-export.ts       # Print-ready PDF generation
│   └── utils.ts            # Utility functions
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Building for Production

```bash
npm run build
npm start
```

## Usage Workflow

1. **Select Template**: Choose a print product template (mug, t-shirt, poster, etc.)
2. **Generate Image**: 
   - Upload a reference photo (optional, for facial similarity)
   - Enter subject description
   - Select illustration style
   - Generate AI image
3. **Add Text**:
   - Enter custom text (up to 50 characters)
   - Customize font, size, color, and styling
   - Text automatically positioned in template-defined location
4. **Export**:
   - Choose format (PDF recommended for print)
   - Select resolution (300 DPI standard)
   - Toggle bleed and crop marks
   - Download print-ready file

## Template Specifications

All templates include:
- **Dimensions**: Specified in millimeters
- **Bleed**: 2-5mm (product-dependent)
- **Safe Areas**: Defined margins to prevent content cutoff
- **Resolution**: 300 DPI standard for quality printing
- **Color Profile**: RGB or CMYK (appropriate for each product)
- **Fixed Text Position**: Consistent placement coordinates

## AI Integration

The MVP is designed to integrate with AI image generation services:

### Recommended Services:
- **Replicate** (Flux, SDXL models)
- **OpenAI** (DALL-E 3)
- **Stability AI** (Stable Diffusion)

### Integration Steps:
1. Add API credentials to environment variables
2. Update `/lib/ai-image-generation.ts` with API calls
3. Implement image URL handling and caching

### Current Implementation:
- Uses placeholder images for MVP demonstration
- Complete prompt optimization system ready for API integration
- Facial similarity preservation logic in place

## Print Specifications

### Export Features:
- **Color Profiles**: Automatic RGB/CMYK selection per template
- **Bleed**: Extended image area for safe cutting
- **Crop Marks**: Alignment guides for print shops
- **Safe Areas**: Content-safe zones marked on canvas
- **Resolution**: 300 DPI standard, up to 600 DPI available
- **Metadata**: Embedded print specifications in PDF

### File Formats:
- **PDF**: Recommended for professional printing
- **PNG**: High-quality transparent backgrounds
- **JPG**: Compressed for web sharing

## Customization

### Adding New Templates:

Edit `lib/templates.ts`:

```typescript
{
  id: 'custom-product',
  name: 'Custom Product',
  shape: 'rectangle',
  width: 200,  // mm
  height: 300, // mm
  bleed: 3,
  safeArea: { top: 10, right: 10, bottom: 10, left: 10 },
  textPosition: {
    x: 50,      // percentage (50 = centered)
    y: 85,      // percentage
    maxWidth: 180,
    align: 'center',
  },
  imageArea: {
    x: 0,
    y: 0,
    width: 200,
    height: 270,
  },
  dpi: 300,
  colorProfile: 'CMYK',
}
```

### Customizing Styles:

Modify color scheme in `app/globals.css` using CSS custom properties.

## MVP Limitations & Future Enhancements

### Current MVP:
- Placeholder AI image generation (ready for API integration)
- Client-side canvas rendering
- Basic text wrapping and positioning
- Standard print formats

### Future Enhancements:
- Real AI image generation API integration
- Advanced face detection for smart cropping
- Batch processing for multiple designs
- Template designer/editor interface
- User authentication and design saving
- Print shop API integration
- More product templates
- Variable data printing support

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile: Limited (desktop workflow recommended)

## License

MIT License - See LICENSE file for details

## Support

For issues or questions, please open an issue on the repository.

---

Built with ❤️ using Next.js, TypeScript, and shadcn/ui
