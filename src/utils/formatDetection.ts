export interface FileFormat {
  extension: string;
  mimeType: string;
  category: 'image' | 'document' | 'video' | 'audio' | 'archive';
  name: string;
}

export const SUPPORTED_FORMATS: Record<string, FileFormat> = {
  // Images
  jpg: { extension: 'jpg', mimeType: 'image/jpeg', category: 'image', name: 'JPEG' },
  jpeg: { extension: 'jpeg', mimeType: 'image/jpeg', category: 'image', name: 'JPEG' },
  png: { extension: 'png', mimeType: 'image/png', category: 'image', name: 'PNG' },
  gif: { extension: 'gif', mimeType: 'image/gif', category: 'image', name: 'GIF' },
  webp: { extension: 'webp', mimeType: 'image/webp', category: 'image', name: 'WebP' },
  svg: { extension: 'svg', mimeType: 'image/svg+xml', category: 'image', name: 'SVG' },
  bmp: { extension: 'bmp', mimeType: 'image/bmp', category: 'image', name: 'BMP' },
  tiff: { extension: 'tiff', mimeType: 'image/tiff', category: 'image', name: 'TIFF' },
  
  // Documents
  pdf: { extension: 'pdf', mimeType: 'application/pdf', category: 'document', name: 'PDF' },
  docx: { extension: 'docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', category: 'document', name: 'Word Document' },
  doc: { extension: 'doc', mimeType: 'application/msword', category: 'document', name: 'Word Document (Legacy)' },
  txt: { extension: 'txt', mimeType: 'text/plain', category: 'document', name: 'Text File' },
  rtf: { extension: 'rtf', mimeType: 'application/rtf', category: 'document', name: 'Rich Text Format' },
  
  // Video
  mp4: { extension: 'mp4', mimeType: 'video/mp4', category: 'video', name: 'MP4' },
  avi: { extension: 'avi', mimeType: 'video/x-msvideo', category: 'video', name: 'AVI' },
  mov: { extension: 'mov', mimeType: 'video/quicktime', category: 'video', name: 'QuickTime' },
  mkv: { extension: 'mkv', mimeType: 'video/x-matroska', category: 'video', name: 'MKV' },
  webm: { extension: 'webm', mimeType: 'video/webm', category: 'video', name: 'WebM' },
  
  // Audio
  mp3: { extension: 'mp3', mimeType: 'audio/mpeg', category: 'audio', name: 'MP3' },
  wav: { extension: 'wav', mimeType: 'audio/wav', category: 'audio', name: 'WAV' },
  flac: { extension: 'flac', mimeType: 'audio/flac', category: 'audio', name: 'FLAC' },
  aac: { extension: 'aac', mimeType: 'audio/aac', category: 'audio', name: 'AAC' },
  
  // Archives
  zip: { extension: 'zip', mimeType: 'application/zip', category: 'archive', name: 'ZIP' },
  rar: { extension: 'rar', mimeType: 'application/vnd.rar', category: 'archive', name: 'RAR' },
  '7z': { extension: '7z', mimeType: 'application/x-7z-compressed', category: 'archive', name: '7-Zip' },
};

export const CONVERSION_MATRIX: Record<string, string[]> = {
  // Image conversions
  image: ['jpg', 'png', 'gif', 'webp', 'svg', 'bmp', 'tiff', 'pdf'],
  
  // Document conversions
  document: ['pdf', 'docx', 'txt', 'rtf', 'jpg', 'png'],
  
  // Video conversions
  video: ['mp4', 'avi', 'mov', 'mkv', 'webm', 'gif', 'mp3'],
  
  // Audio conversions
  audio: ['mp3', 'wav', 'flac', 'aac'],
  
  // Archive conversions
  archive: ['zip', '7z'],
};

export function detectFileFormat(file: File): FileFormat | null {
  // First try to detect by file extension
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (extension && SUPPORTED_FORMATS[extension]) {
    return SUPPORTED_FORMATS[extension];
  }
  
  // Fallback to MIME type detection
  for (const format of Object.values(SUPPORTED_FORMATS)) {
    if (format.mimeType === file.type) {
      return format;
    }
  }
  
  return null;
}

export function getCompatibleFormats(inputFormat: FileFormat): FileFormat[] {
  const compatibleExtensions = CONVERSION_MATRIX[inputFormat.category] || [];
  return compatibleExtensions
    .filter(ext => ext !== inputFormat.extension)
    .map(ext => SUPPORTED_FORMATS[ext])
    .filter(Boolean);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}