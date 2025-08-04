export interface FileFormat {
  extension: string;
  mimeType: string;
  category: 'image' | 'document' | 'video' | 'audio' | 'archive';
  name: string;
  displayName?: string; // For backward compatibility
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
  '3gp': { extension: '3gp', mimeType: 'video/3gpp', category: 'video', name: '3GP' },
  flv: { extension: 'flv', mimeType: 'video/x-flv', category: 'video', name: 'FLV' },
  ogv: { extension: 'ogv', mimeType: 'video/ogg', category: 'video', name: 'OGV' },
  wmv: { extension: 'wmv', mimeType: 'video/x-ms-wmv', category: 'video', name: 'WMV' },
  
  // Audio
  mp3: { extension: 'mp3', mimeType: 'audio/mpeg', category: 'audio', name: 'MP3' },
  wav: { extension: 'wav', mimeType: 'audio/wav', category: 'audio', name: 'WAV' },
  flac: { extension: 'flac', mimeType: 'audio/flac', category: 'audio', name: 'FLAC' },
  aac: { extension: 'aac', mimeType: 'audio/aac', category: 'audio', name: 'AAC' },
  ogg: { extension: 'ogg', mimeType: 'audio/ogg', category: 'audio', name: 'OGG' },
  
  // Archives
  zip: { extension: 'zip', mimeType: 'application/zip', category: 'archive', name: 'ZIP' },
  rar: { extension: 'rar', mimeType: 'application/vnd.rar', category: 'archive', name: 'RAR' },
  '7z': { extension: '7z', mimeType: 'application/x-7z-compressed', category: 'archive', name: '7-Zip' },
};

// Specific conversion matrix for each format
export const CONVERSION_MATRIX: Record<string, string[]> = {
  // Image conversions
  jpg: ['png', 'gif', 'webp', 'bmp', 'tiff', 'pdf'],
  jpeg: ['png', 'gif', 'webp', 'bmp', 'tiff', 'pdf'],
  png: ['jpg', 'gif', 'webp', 'bmp', 'tiff', 'pdf'],
  gif: ['jpg', 'png', 'webp', 'bmp', 'mp4'],
  webp: ['jpg', 'png', 'gif', 'bmp', 'tiff'],
  svg: ['png', 'jpg', 'pdf'],
  bmp: ['jpg', 'png', 'gif', 'webp', 'tiff'],
  tiff: ['jpg', 'png', 'gif', 'webp', 'bmp', 'pdf'],
  
  // Document conversions
  pdf: ['docx', 'txt', 'rtf', 'jpg', 'png'],
  docx: ['pdf', 'txt', 'rtf', 'doc'],
  doc: ['pdf', 'txt', 'rtf', 'docx'],
  txt: ['pdf', 'docx', 'rtf'],
  rtf: ['pdf', 'docx', 'txt'],
  
  // Video conversions
  mp4: ['3gp', 'avi', 'flv', 'mkv', 'mov', 'ogv', 'webm', 'wmv', 'gif', 'mp3', 'wav', 'aac', 'flac', 'ogg'],
  avi: ['3gp', 'mp4', 'flv', 'mkv', 'mov', 'ogv', 'webm', 'wmv', 'gif', 'mp3', 'wav', 'aac', 'flac', 'ogg'],
  mov: ['3gp', 'mp4', 'avi', 'flv', 'mkv', 'ogv', 'webm', 'wmv', 'gif', 'mp3', 'wav', 'aac', 'flac', 'ogg'],
  mkv: ['3gp', 'mp4', 'avi', 'flv', 'mov', 'ogv', 'webm', 'wmv', 'gif', 'mp3', 'wav', 'aac', 'flac', 'ogg'],
  webm: ['3gp', 'mp4', 'avi', 'flv', 'mkv', 'mov', 'ogv', 'wmv', 'gif', 'mp3', 'wav', 'aac', 'flac', 'ogg'],
  '3gp': ['mp4', 'avi', 'flv', 'mkv', 'mov', 'ogv', 'webm', 'wmv', 'gif', 'mp3', 'wav', 'aac', 'flac', 'ogg'],
  flv: ['3gp', 'mp4', 'avi', 'mkv', 'mov', 'ogv', 'webm', 'wmv', 'gif', 'mp3', 'wav', 'aac', 'flac', 'ogg'],
  ogv: ['3gp', 'mp4', 'avi', 'flv', 'mkv', 'mov', 'webm', 'wmv', 'gif', 'mp3', 'wav', 'aac', 'flac', 'ogg'],
  wmv: ['3gp', 'mp4', 'avi', 'flv', 'mkv', 'mov', 'ogv', 'webm', 'gif', 'mp3', 'wav', 'aac', 'flac', 'ogg'],
  
  // Audio conversions
  mp3: ['wav', 'flac', 'aac', 'ogg'],
  wav: ['mp3', 'flac', 'aac', 'ogg'],
  flac: ['mp3', 'wav', 'aac', 'ogg'],
  aac: ['mp3', 'wav', 'flac', 'ogg'],
  ogg: ['mp3', 'wav', 'flac', 'aac'],
  
  // Archive conversions
  zip: ['rar', '7z'],
  rar: ['zip', '7z'],
  '7z': ['zip', 'rar'],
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

export function getAvailableOutputFormats(inputFormat: FileFormat): FileFormat[] {
  const availableExtensions = CONVERSION_MATRIX[inputFormat.extension] || [];
  return availableExtensions.map(ext => SUPPORTED_FORMATS[ext]).filter(Boolean);
}

export function getCategoryIcon(category: string): string {
  switch (category) {
    case 'image': return '🖼️';
    case 'document': return '📄';
    case 'video': return '🎥';
    case 'audio': return '🎵';
    case 'archive': return '📦';
    default: return '📁';
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}