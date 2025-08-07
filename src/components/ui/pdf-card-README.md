# PdfCard Component

A reusable rounded rectangle UI component for PDF tools with selection, preview, and floating toolbox features.

## Features

### Core Features
- **Rounded rectangle card** with subtle shadow and border
- **Checkbox for selection** in top-left corner
- **Preview image** takes up most of the card area
- **Title text** displayed below the image
- **Page number badge** in top-right corner

### Interactive Features
- **Floating toolbox** on mouse hover (top-right corner)
- **Zoom in icon** with hover effects
- **Rotate icon** with hover effects
- **Copy/Duplicate icon** with hover effects
- **Delete icon** with hover effects
- **Image rotation overlay** with center rotation button
- **Selection state** with visual feedback
- **Responsive design** for different screen sizes

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `id` | `string` | - | Unique identifier for the card |
| `title` | `string` | - | Title text displayed below the image |
| `previewUrl` | `string` | `undefined` | URL for the preview image |
| `pageNumber` | `number` | `undefined` | Page number to display in badge |
| `totalPages` | `number` | `undefined` | Total pages for display (e.g., "1/5") |
| `isSelected` | `boolean` | `false` | Whether the card is selected |
| `onSelectionChange` | `(isSelected: boolean) => void` | `undefined` | Callback when selection changes |
| `onZoom` | `() => void` | `undefined` | Callback when zoom button is clicked |
| `onRotate` | `() => void` | `undefined` | Callback when rotate button is clicked |
| `onDuplicate` | `() => void` | `undefined` | Callback when duplicate button is clicked |
| `onDelete` | `() => void` | `undefined` | Callback when delete button is clicked |
| `className` | `string` | `undefined` | Additional CSS classes |
| `showPageNumber` | `boolean` | `true` | Whether to show the page number badge |
| `showToolbox` | `boolean` | `true` | Whether to show the floating toolbox |
| `showRotationIcon` | `boolean` | `false` | Whether to show the rotation icon overlay |
| `showDeleteIcon` | `boolean` | `true` | Whether to show the delete icon in toolbox |
| `imageRotation` | `number` | `0` | Current rotation angle of the preview image |
| `onImageRotate` | `(rotation: number) => void` | `undefined` | Callback when image rotation changes |

## Usage Examples

### Basic Usage

```tsx
import { PdfCard } from '@/components/ui/pdf-card';

<PdfCard
  id="page-1"
  title="Page 1"
  previewUrl="/path/to/preview.jpg"
  pageNumber={1}
  totalPages={5}
  isSelected={false}
  onSelectionChange={(isSelected) => console.log('Selected:', isSelected)}
  onZoom={() => console.log('Zoom clicked')}
  onRotate={() => console.log('Rotate clicked')}
  onDuplicate={() => console.log('Duplicate clicked')}
  onDelete={() => console.log('Delete clicked')}
  showRotationIcon={true}
  imageRotation={0}
  onImageRotate={(rotation) => console.log('Image rotated to:', rotation)}
/>
```

### Without Preview Image

```tsx
<PdfCard
  id="page-2"
  title="Page 2"
  pageNumber={2}
  totalPages={5}
  isSelected={true}
  onSelectionChange={handleSelectionChange}
/>
```

### Without Toolbox

```tsx
<PdfCard
  id="page-3"
  title="Page 3"
  previewUrl="/path/to/preview.jpg"
  pageNumber={3}
  totalPages={5}
  showToolbox={false}
  showRotationIcon={false}
  showDeleteIcon={false}
  onSelectionChange={handleSelectionChange}
/>
```

### Without Page Number

```tsx
<PdfCard
  id="page-4"
  title="Page 4"
  previewUrl="/path/to/preview.jpg"
  showPageNumber={false}
  onSelectionChange={handleSelectionChange}
  onZoom={handleZoom}
  onRotate={handleRotate}
/>
```

### Custom Styling

```tsx
<PdfCard
  id="page-5"
  title="Custom Styled Page"
  previewUrl="/path/to/preview.jpg"
  pageNumber={5}
  totalPages={5}
  className="border-2 border-purple-200 hover:border-purple-400"
  onSelectionChange={handleSelectionChange}
/>
```

## Integration with PDF Tools

### Example: PDF Split Tool

```tsx
import React, { useState } from 'react';
import { PdfCard } from '@/components/ui/pdf-card';

const PdfSplitTool = () => {
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [zoomLevel, setZoomLevel] = useState<Record<string, number>>({});
  const [rotation, setRotation] = useState<Record<string, number>>({});

  const handlePageSelection = (pageNumber: number, isSelected: boolean) => {
    const newSelected = new Set(selectedPages);
    if (isSelected) {
      newSelected.add(pageNumber);
    } else {
      newSelected.delete(pageNumber);
    }
    setSelectedPages(newSelected);
  };

  const handleZoom = (pageId: string) => {
    const currentZoom = zoomLevel[pageId] || 1;
    const newZoom = currentZoom >= 2 ? 1 : currentZoom + 0.5;
    setZoomLevel(prev => ({ ...prev, [pageId]: newZoom }));
  };

  const handleRotate = (pageId: string) => {
    const currentRotation = rotation[pageId] || 0;
    const newRotation = (currentRotation + 90) % 360;
    setRotation(prev => ({ ...prev, [pageId]: newRotation }));
  };

  const handleDuplicate = (pageId: string) => {
    console.log('Duplicating page:', pageId);
    // Add your duplication logic here
  };

  const handleDelete = (pageId: string) => {
    console.log('Deleting page:', pageId);
    // Add your deletion logic here
  };

  const handleImageRotate = (pageId: string, newRotation: number) => {
    setRotation(prev => ({ ...prev, [pageId]: newRotation }));
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {pdfPages.map((page) => (
        <PdfCard
          key={page.id}
          id={page.id}
          title={`Page ${page.pageNumber}`}
          previewUrl={page.previewUrl}
          pageNumber={page.pageNumber}
          totalPages={page.totalPages}
          isSelected={selectedPages.has(page.pageNumber)}
          onSelectionChange={(isSelected) => handlePageSelection(page.pageNumber, isSelected)}
          onZoom={() => handleZoom(page.id)}
          onRotate={() => handleRotate(page.id)}
          onDuplicate={() => handleDuplicate(page.id)}
          onDelete={() => handleDelete(page.id)}
          showRotationIcon={true}
          imageRotation={rotation[page.id] || 0}
          onImageRotate={(newRotation) => handleImageRotate(page.id, newRotation)}
        />
      ))}
    </div>
  );
};
```

## Styling

The component uses Tailwind CSS classes and can be customized with:

- **Custom borders**: Add `border-*` classes
- **Custom shadows**: Override with `shadow-*` classes
- **Custom colors**: Use theme colors or custom colors
- **Custom spacing**: Adjust padding and margins

### Default Styling

```css
/* Base card */
.rounded-xl shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200

/* Selection state */
.ring-2 ring-blue-500 ring-offset-2

/* Checkbox */
.bg-white/90 backdrop-blur-sm border-gray-300 hover:border-blue-500

/* Page number badge */
.bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm

/* Toolbox buttons */
.bg-white/90 backdrop-blur-sm hover:bg-red-50 shadow-md border border-gray-200 hover:border-red-300

/* Preview image */
.aspect-[3/4] bg-gray-50 rounded-lg object-contain transition-transform duration-300 group-hover:scale-105

/* Image rotation */
.transform rotate-${rotation}deg

/* Selection state */
.bg-red-50 (when selected)
```

## Accessibility

The component includes:

- **Keyboard navigation** support
- **Screen reader** friendly labels
- **Focus indicators** for interactive elements
- **ARIA attributes** for selection state
- **Semantic HTML** structure

## Browser Support

- Modern browsers with CSS Grid and Flexbox support
- IE11+ with appropriate polyfills
- Mobile responsive design

## Dependencies

- React 16.8+
- Tailwind CSS
- Lucide React (for icons)
- shadcn/ui components (Button, Checkbox) 