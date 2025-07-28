export interface NavItem {
  title: string;
  href: string;
}

export interface NavSection {
  title: string;
  icon?: string;
  items: NavItem[];
}

export interface NavCategory {
  title: string;
  sections: NavSection[];
}

export const navigationData: NavCategory[] = [
  {
    title: "Compress",
    sections: [
      {
        title: "Video & Audio",
        items: [
          { title: "Video Compressor", href: "/compress/video-compressor" },
          { title: "MP3 Compressor", href: "/compress/mp3-compressor" },
          { title: "WAV Compressor", href: "/compress/wav-compressor" },
        ]
      },
      {
        title: "Image",
        items: [
          { title: "Image Compressor", href: "/compress/image-compressor" },
          { title: "JPEG Compressor", href: "/compress/jpeg-compressor" },
          { title: "PNG Compressor", href: "/compress/png-compressor" },
        ]
      },
      {
        title: "PDF & Documents",
        items: [
          { title: "PDF Compressor", href: "/compress/pdf-compressor" },
        ]
      },
      {
        title: "GIF",
        items: [
          { title: "GIF Compressor", href: "/compress/gif-compressor" },
        ]
      }
    ]
  },
  {
    title: "Tools",
    sections: [
      {
        title: "Video Tools",
        items: [
          { title: "Crop Video", href: "/tools/crop-video" },
          { title: "Trim Video", href: "/tools/trim-video" },
        ]
      },
      {
        title: "Image Tools",
        items: [
          { title: "GIF Maker", href: "/tools/gif-maker" },
          { title: "Resize Image", href: "/tools/resize-image" },
          { title: "Crop Image", href: "/tools/crop-image" },
          { title: "Color Picker", href: "/tools/color-picker" },
          { title: "Rotate Image", href: "/tools/rotate-image" },
          { title: "Flip Image", href: "/tools/flip-image" },
          { title: "Image Enlarger", href: "/tools/image-enlarger" },
        ]
      },
      {
        title: "PDF Tools",
        items: [
          { title: "PDF Merge", href: "/tools/pdf-merge" },
          { title: "PDF Split", href: "/tools/pdf-split" },
          { title: "Flatten PDF", href: "/tools/flatten-pdf" },
          { title: "Unlock PDF", href: "/tools/unlock-pdf" },
          { title: "Rotate PDF", href: "/tools/rotate-pdf" },
          { title: "Extract image from PDF", href: "/tools/extract-image-from-pdf" },
        ]
      }
    ]
  }
];