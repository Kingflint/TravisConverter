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
    title: "Convert",
    sections: [
      {
        title: "Video & Audio",
        items: [
          { title: "Video Converter", href: "/video-converter" },
          { title: "Audio Converter", href: "/audio-converter" },
          { title: "MP3 Converter", href: "/convert/mp3-converter" },
          { title: "MP4 to MP3", href: "/convert/mp4-to-mp3" },
          { title: "Video to MP3", href: "/convert/video-to-mp3" },
          { title: "MP4 Converter", href: "/convert/mp4-converter" },
          { title: "MOV to MP4", href: "/convert/mov-to-mp4" },
          { title: "MP3 to OGG", href: "/convert/mp3-to-ogg" },
        ]
      },
      {
        title: "Image",
        items: [
          { title: "Image Converter", href: "/image-converter" },
          { title: "WEBP to PNG", href: "/convert/webp-to-png" },
          { title: "JFIF to PNG", href: "/convert/jfif-to-png" },
          { title: "PNG to SVG", href: "/convert/png-to-svg" },
          { title: "HEIC to JPG", href: "/convert/heic-to-jpg" },
          { title: "HEIC to PNG", href: "/convert/heic-to-png" },
          { title: "WEBP to JPG", href: "/convert/webp-to-jpg" },
          { title: "SVG Converter", href: "/convert/svg-converter" },
        ]
      },
      {
        title: "PDF & Documents",
        items: [
          { title: "PDF Converter", href: "/convert/pdf-converter" },
          { title: "Document Converter", href: "/document-converter" },
          { title: "Ebook Converter", href: "/convert/ebook-converter" },
          { title: "PDF to Word", href: "/convert/pdf-to-word" },
          { title: "PDF to JPG", href: "/convert/pdf-to-jpg" },
          { title: "PDF to EPUB", href: "/convert/pdf-to-epub" },
          { title: "EPUB to PDF", href: "/convert/epub-to-pdf" },
          { title: "HEIC to PDF", href: "/convert/heic-to-pdf" },
          { title: "DOCX to PDF", href: "/convert/docx-to-pdf" },
          { title: "JPG to PDF", href: "/convert/jpg-to-pdf" },
        ]
      },
      {
        title: "GIF",
        items: [
          { title: "Video to GIF", href: "/convert/video-to-gif" },
          { title: "MP4 to GIF", href: "/convert/mp4-to-gif" },
          { title: "WEBM to GIF", href: "/convert/webm-to-gif" },
          { title: "APNG to GIF", href: "/convert/apng-to-gif" },
          { title: "GIF to MP4", href: "/convert/gif-to-mp4" },
          { title: "GIF to APNG", href: "/convert/gif-to-apng" },
          { title: "Image to GIF", href: "/convert/image-to-gif" },
        ]
      },
      {
        title: "Others",
        items: [
          { title: "Unit Converter", href: "/convert/unit-converter" },
          { title: "Time Converter", href: "/convert/time-converter" },
          { title: "Archive Converter", href: "/convert/archive-converter" },
        ]
      }
    ]
  },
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
  },
  {
    title: "API",
    sections: [
      {
        title: "Documentation",
        items: [
          { title: "API Job Builder", href: "/api/job-builder" },
          { title: "API Documentation", href: "/api/documentation" },
        ]
      },
      {
        title: "Conversion APIs",
        items: [
          { title: "File Conversion API", href: "/api/file-conversion" },
          { title: "Image Conversion API", href: "/api/image-conversion" },
          { title: "Audio Conversion API", href: "/api/audio-conversion" },
          { title: "Document Conversion API", href: "/api/document-conversion" },
          { title: "PDF Conversion API", href: "/api/pdf-conversion" },
          { title: "MP4 Conversion API", href: "/api/mp4-conversion" },
          { title: "Video Conversion API", href: "/api/video-conversion" },
        ]
      },
      {
        title: "Specific APIs",
        items: [
          { title: "JPG to PDF API", href: "/api/jpg-to-pdf" },
          { title: "Video to MP3 API", href: "/api/video-to-mp3" },
          { title: "HEIC to JPG API", href: "/api/heic-to-jpg" },
          { title: "PDF to JPG API", href: "/api/pdf-to-jpg" },
          { title: "Webp to PNG API", href: "/api/webp-to-png" },
          { title: "PDF to WORD API", href: "/api/pdf-to-word" },
          { title: "MP4 to MP3 API", href: "/api/mp4-to-mp3" },
          { title: "Webp to JPG API", href: "/api/webp-to-jpg" },
          { title: "WORD to PDF API", href: "/api/word-to-pdf" },
          { title: "HTML to PDF API", href: "/api/html-to-pdf" },
          { title: "Website Screenshot API", href: "/api/website-screenshot" },
        ]
      },
      {
        title: "Compression APIs",
        items: [
          { title: "Video Compression API", href: "/api/video-compression" },
          { title: "Compress PDF API", href: "/api/compress-pdf" },
          { title: "Image Compression API", href: "/api/image-compression" },
        ]
      }
    ]
  }
];