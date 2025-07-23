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

// Convert dropdown sections
export const convertSections = [
  {
    title: "Video & Audio",
    icon: "Video",
    items: [
      { title: "Video Converter", href: "/video-converter" },
      { title: "Audio Converter", href: "/audio-converter" },
      { title: "MP3 Converter", href: "/convert/mp3-converter" },
      { title: "MP4 to MP3", href: "/convert/mp4-to-mp3" },
      { title: "Video to MP3", href: "/convert/video-to-mp3" },
      { title: "MP4 Converter", href: "/convert/mp4-converter" },
      { title: "MOV to MP4", href: "/convert/mov-to-mp4" },
      { title: "MP3 to OGG", href: "/convert/mp3-to-ogg" }
    ]
  },
  {
    title: "Image",
    icon: "Image",
    items: [
      { title: "Image Converter", href: "/image-converter" },
      { title: "WEBP to PNG", href: "/convert/webp-to-png" },
      { title: "JFIF to PNG", href: "/convert/jfif-to-png" },
      { title: "PNG to SVG", href: "/convert/png-to-svg" },
      { title: "HEIC to JPG", href: "/convert/heic-to-jpg" },
      { title: "HEIC to PNG", href: "/convert/heic-to-png" },
      { title: "WEBP to JPG", href: "/convert/webp-to-jpg" },
      { title: "SVG Converter", href: "/convert/svg-converter" }
    ]
  },
  {
    title: "PDF & Documents",
    icon: "FileText",
    items: [
      { title: "PDF Converter", href: "/convert/pdf-converter" },
      { title: "Document Converter", href: "/convert/document-converter" },
      { title: "Ebook Converter", href: "/convert/ebook-converter" },
      { title: "PDF to Word", href: "/convert/pdf-to-word" },
      { title: "PDF to JPG", href: "/convert/pdf-to-jpg" },
      { title: "PDF to EPUB", href: "/convert/pdf-to-epub" },
      { title: "EPUB to PDF", href: "/convert/epub-to-pdf" },
      { title: "HEIC to PDF", href: "/convert/heic-to-pdf" },
      { title: "DOCX to PDF", href: "/convert/docx-to-pdf" },
      { title: "JPG to PDF", href: "/convert/jpg-to-pdf" }
    ]
  },
  {
    title: "GIF",
    icon: "Zap",
    items: [
      { title: "Video to GIF", href: "/convert/video-to-gif" },
      { title: "MP4 to GIF", href: "/convert/mp4-to-gif" },
      { title: "WEBM to GIF", href: "/convert/webm-to-gif" },
      { title: "APNG to GIF", href: "/convert/apng-to-gif" },
      { title: "GIF to MP4", href: "/convert/gif-to-mp4" },
      { title: "GIF to APNG", href: "/convert/gif-to-apng" },
      { title: "Image to GIF", href: "/convert/image-to-gif" }
    ]
  },
  {
    title: "Others",
    icon: "Folder",
    items: [
      { title: "Unit Converter", href: "/convert/unit-converter" },
      { title: "Time Converter", href: "/convert/time-converter" },
      { title: "Archive Converter", href: "/convert/archive-converter" }
    ]
  }
];

export const navigationData: NavCategory[] = [
  {
    title: "Convert",
    sections: []
  },
  {
    title: "Compress", 
    sections: []
  },
  {
    title: "Tools",
    sections: []
  },
  {
    title: "API",
    sections: []
  }
];