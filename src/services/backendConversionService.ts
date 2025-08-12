export const BASE_URL = 'https://66de8a7da45c.ngrok-free.app';

export interface ConversionOptions {
  quality?: number;
  width?: number | string;
  height?: number | string;
  dpi?: number;
  compression?: 'none' | 'low' | 'medium' | 'high';
  orientation?: 'portrait' | 'landscape';
  colorSpace?: 'rgb' | 'cmyk' | 'grayscale';
  preserveMetadata?: boolean;
  resolution?: string;
  bitrate?: number;
  // Backend-specific options (will be transformed)
  resize?: [number, number];
  preserve_transparency?: boolean;
  video_codec?: string;
  audio_codec?: string;
  video_filter_flip?: string;
  video_filter_rotate?: string;
  video_fps?: string;
  audio_filter_volume?: number;
  cut_start?: string;
  cut_end?: string;
  page_size?: string;
  preserve_formatting?: boolean;
  extract_images?: boolean;
  extract_text?: boolean;
  preserve_structure?: boolean;
  extract_all_pages?: boolean;
  trim_start?: string;
  trim_end?: string;
  fps?: number;
  loop_count?: number;
  transparency?: boolean;
  optimize_background?: boolean;
}

export interface VideoCompressionOptions {
  videoCodec?: string;
  videoBitrate?: number;
  compressionLevel?: number;
  resolution?: string;
  frameRate?: string;
  removeAudio?: boolean;
  audioCodec?: string;
  audioBitrate?: number;
  twoPassEncoding?: boolean;
  optimizeForWeb?: boolean;
}

export interface AudioCompressionOptions {
  compressionMethod?: 'target_file_size_percentage' | 'target_file_size_mb' | 'target_audio_quality';
  targetSizePercentage?: number;
  targetSizeMB?: number;
  audioQuality?: 'high' | 'medium' | 'low';
}

export interface WavCompressionOptions {
  compressionLevel?: 'low' | 'medium' | 'strong';
}

export interface ImageCompressionOptions {
  // No options needed for simple image compression
}

export interface JpegCompressionOptions {
  compressionMethod?: 'by_quality' | 'target_file_size' | 'target_file_size_percentage' | 'lossless';
  imageQuality?: number;
  targetFileSize?: number;
  targetFileSizePercentage?: number;
  compressionType?: 'progressive' | 'normal';
  resizeOutput?: 'keep_original_size' | 'by_width' | 'by_height' | 'by_width_height' | 'by_percentage';
  targetWidth?: number;
  targetHeight?: number;
  resizePercentage?: number;
  useGrayscale?: boolean;
  reduceChromaSampling?: boolean;
}

export interface PngCompressionOptions {
  pngCompressionQuality?: number;
  pngCompressionSpeed?: number;
  pngColors?: number;
  compressPngResizeOutput?: 'keep_original' | 'by_width' | 'by_height' | 'by_width_height' | 'by_percentage';
  targetWidth?: number;
  targetHeight?: number;
  resizePercentage?: number;
}

export interface PdfCompressionOptions {
  compression_level?: 'no_compression' | 'high' | 'medium' | 'low';
  convert_to_gray?: boolean;
}

export interface GifCompressionOptions {
  gif_undo_optimization?: boolean;
  gif_compression_level?: number;
  gif_compress_reduce_frames?: string;
  gif_optimize_transparency?: boolean;
  gif_color?: string;
  gif_compress_number_of_colors?: number;
}

export interface ConversionResult {
  success: boolean;
  export_url?: string;
  output_format?: string;
  input_format?: string;
  conversion_method?: string;
  dimensions?: {
    width: number;
    height: number;
  };
  compression_stats?: {
    original_size: number;
    compressed_size: number;
    compression_ratio: string;
    size_reduction: string;
  };
  settings_used?: any;
  error?: string;
  message?: string;
}

export interface GifConversionOptions {
  trim_start?: string;
  trim_end?: string;
  width?: number;
  height?: number;
  fps?: number;
  loop_count?: number;
  compression?: number;
  transparency?: boolean;
  optimize_background?: boolean;
}

class BackendConversionService {
  private getEndpointForFormats(inputFormat: string, outputFormat: string, category: string): string {
    // Normalize formats to lowercase and handle common variations
    const input = inputFormat.toLowerCase().replace(/^\./, ''); // Remove leading dot
    const output = outputFormat.toLowerCase().replace(/^\./, ''); // Remove leading dot
    
    // Handle document endpoints - match your exact backend implementation
    if (category === 'document') {
      const specificEndpoints: Record<string, string> = {
        'pdf-docx': '/api/document/pdf-to-word',
        'pdf-word': '/api/document/pdf-to-word',
        'pdf-jpg': '/api/document/pdf-to-jpg',
        'pdf-jpeg': '/api/document/pdf-to-jpg',
        'pdf-epub': '/api/document/pdf-to-epub',
        'epub-pdf': '/api/document/epub-to-pdf',
        'heic-pdf': '/api/document/heic-to-pdf',
        'heif-pdf': '/api/document/heic-to-pdf', // Handle HEIF as HEIC
        'docx-pdf': '/api/document/docx-to-pdf',
        'doc-pdf': '/api/document/docx-to-pdf', // Handle DOC as DOCX
        'jpg-pdf': '/api/document/jpg-to-pdf',
        'jpeg-pdf': '/api/document/jpg-to-pdf',
      };
      
      const key = `${input}-${output}`;
      console.log('Document conversion mapping:', { input, output, key, endpoint: specificEndpoints[key] });
      
      if (specificEndpoints[key]) {
        return specificEndpoints[key];
      }
      
      // Default document conversion for any other combinations
      return '/api/document/document-convert';
    }
    
    // Handle archive conversions
    if (category === 'archive') {
      const archiveEndpoints: Record<string, string> = {
        'zip-rar': '/api/archive/zip-to-rar',
        'rar-zip': '/api/archive/rar-to-zip',
        '7z-zip': '/api/archive/7z-to-zip',
        'targz-zip': '/api/archive/tar-gz-to-zip',
        'tgz-zip': '/api/archive/tar-gz-to-zip'
      };
      
      const archiveKey = `${input}-${output}`;
      console.log('Archive conversion mapping:', { input, output, archiveKey, endpoint: archiveEndpoints[archiveKey] });
      
      if (archiveEndpoints[archiveKey]) {
        return archiveEndpoints[archiveKey];
      }
      
      // Default archive conversion for any other combinations
      return '/api/archive/convert';
    }

    // Handle GIF conversions first
    const gifEndpoints: Record<string, string> = {
      'video-gif': '/api/gif/video-to-gif',
      'mp4-gif': '/api/gif/mp4-to-gif',
      'webm-gif': '/api/gif/webm-to-gif',
      'apng-gif': '/api/gif/apng-to-gif',
      'gif-mp4': '/api/gif/gif-to-mp4',
      'gif-apng': '/api/gif/gif-to-apng',
      'image-gif': '/api/gif/image-to-gif',
      'jpg-gif': '/api/gif/image-to-gif',
      'png-gif': '/api/gif/image-to-gif',
      'jpeg-gif': '/api/gif/image-to-gif'
    };

    const key = `${input}-${output}`;
    if (gifEndpoints[key]) {
      console.log('GIF conversion mapping:', { input, output, key, endpoint: gifEndpoints[key] });
      return gifEndpoints[key];
    }

    // Handle specific image endpoints
    if (category === 'image') {
      const specificEndpoints: Record<string, string> = {
        'webp-png': '/api/image/webp-to-png',
        'jfif-png': '/api/image/jfif-to-png',
        'png-svg': '/api/image/png-to-svg',
        'heic-jpg': '/api/image/heic-to-jpg',
        'heic-png': '/api/image/heic-to-png',
        'webp-jpg': '/api/image/webp-to-jpg',
      };
      
      if (specificEndpoints[key]) {
        return specificEndpoints[key];
      }
      
      // Handle SVG conversion
      if (input === 'svg' || output === 'svg') {
        return '/api/image/svg-convert';
      }
      
      // Default image conversion
      return '/api/image/image-convert';
    }
    
    // Handle video/audio endpoints
    if (category === 'video') {
      if (output === 'mp3' || output === 'wav' || output === 'aac') {
        return '/api/video_audio/video-to-audio';
      }
      return '/api/video_video/video-to-video';
    }
    
    if (category === 'audio') {
      return '/api/audio_audio/audio-to-audio';
    }
    
    return '/api/image/image-convert'; // fallback
  }

  async convertFile(
    file: File,
    outputFormat: string,
    options: ConversionOptions = {},
    category: string = 'image'
  ): Promise<ConversionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create the input_body JSON
      const inputBody = {
        tasks: {
          convert: {
            output_format: outputFormat,
            options
          }
        }
      };
      
      formData.append('input_body', JSON.stringify(inputBody));
      
      // Get the appropriate endpoint
      const inputFormat = file.name.split('.').pop() || '';
      const endpoint = this.getEndpointForFormats(inputFormat, outputFormat, category);
      
      console.log('Conversion details:', { inputFormat, outputFormat, category, endpoint });
      
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error Response:', response.status, errorText);
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || errorData.message || `HTTP ${response.status}: ${errorText}`);
        } catch (parseError) {
          throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
        }
      }
      
      const responseText = await response.text();
      console.log('Raw response:', responseText);
      
      let result;
      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      if (result.success) {
        // Convert export_url to full URL and fix path
        let downloadUrl = result.export_url || result.download_url;
        
        if (downloadUrl) {
          // Replace /static/ with /download/ in the path
          if (downloadUrl.includes('/static/')) {
            downloadUrl = downloadUrl.replace('/static/', '/download/');
          }
          
          // Add base URL if not already a full URL
          if (!downloadUrl.startsWith('http')) {
            downloadUrl = `${BASE_URL}${downloadUrl}`;
          }
        }
        
        return {
          ...result,
          export_url: downloadUrl
        };
      } else {
        throw new Error(result.error || result.message || 'Conversion failed');
      }
    } catch (error) {
      console.error('Conversion error:', error);
      throw error;
    }
  }

  async batchConvert(
    files: File[],
    outputFormat: string,
    options: ConversionOptions = {},
    category: string = 'image',
    onProgress?: (fileIndex: number, progress: number) => void,
    onComplete?: (fileIndex: number, result: ConversionResult) => void,
    onError?: (fileIndex: number, error: string) => void
  ): Promise<ConversionResult[]> {
    const results: ConversionResult[] = [];
    
    for (let i = 0; i < files.length; i++) {
      try {
        onProgress?.(i, 0);
        
        const result = await this.convertFile(files[i], outputFormat, options, category);
        
        onProgress?.(i, 100);
        onComplete?.(i, result);
        results.push(result);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Conversion failed';
        onError?.(i, errorMessage);
        results.push({
          success: false,
          error: errorMessage
        });
      }
    }
    
    return results;
  }

  async getSupportedFormats(category: string = 'image'): Promise<string[]> {
    try {
      const endpoint = category === 'document' ? '/api/document/formats' : '/api/image/formats';
      const response = await fetch(`${BASE_URL}${endpoint}`);
      if (!response.ok) {
        throw new Error('Failed to fetch supported formats');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching formats:', error);
      // Fallback to known formats
      if (category === 'document') {
        return ['PDF', 'DOCX', 'EPUB', 'JPG', 'JPEG', 'HEIC'];
      }
      return ['BMP', 'EPS', 'GIF', 'ICO', 'JPEG', 'JPG', 'PNG', 'PSD', 'SVG', 'TGA', 'TIFF', 'WebP', 'HEIC', 'JFIF'];
    }
  }

  async convertToGif(
    file: File,
    options: GifConversionOptions = {}
  ): Promise<ConversionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create the input_body JSON for GIF conversion
      const inputBody = {
        tasks: {
          convert: {
            output_format: 'gif',
            options
          }
        }
      };
      
      formData.append('input_body', JSON.stringify(inputBody));
      
      // Determine correct endpoint based on file type
      const inputFormat = file.name.split('.').pop()?.toLowerCase() || '';
      const isVideoFile = ['mp4', 'avi', 'mov', 'webm', 'mkv', 'flv'].includes(inputFormat);
      const endpoint = isVideoFile ? '/api/gif/video-to-gif' : '/api/gif/image-to-gif';
      
      console.log('GIF conversion details:', { inputFormat: file.type, endpoint, options });
      
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error Response:', response.status, errorText);
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || errorData.message || `HTTP ${response.status}: ${errorText}`);
        } catch (parseError) {
          throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
        }
      }
      
      const responseText = await response.text();
      console.log('Raw GIF conversion response:', responseText);
      
      let result;
      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      if (result.success) {
        // Convert export_url to full URL and fix path
        let downloadUrl = result.export_url || result.download_url;
        
        if (downloadUrl) {
          // Replace /static/ with /download/ in the path
          if (downloadUrl.includes('/static/')) {
            downloadUrl = downloadUrl.replace('/static/', '/download/');
          }
          
          // Add base URL if not already a full URL
          if (!downloadUrl.startsWith('http')) {
            downloadUrl = `${BASE_URL}${downloadUrl}`;
          }
        }
        
        return {
          ...result,
          export_url: downloadUrl
        };
      } else {
        throw new Error(result.error || result.message || 'GIF conversion failed');
      }
    } catch (error) {
      console.error('GIF conversion error:', error);
      throw error;
    }
  }

  async compressVideo(
    file: File,
    options: VideoCompressionOptions = {}
  ): Promise<ConversionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create the input_body JSON for video compression
      const inputBody = {
        tasks: {
          compress: {
            options
          }
        }
      };
      
      formData.append('input_body', JSON.stringify(inputBody));
      
      console.log('Video compression details:', { options, inputBody });
      
      const response = await fetch(`${BASE_URL}/api/video_compression/compress-video`, {
        method: 'POST',
        body: formData,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error Response:', response.status, errorText);
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || errorData.message || `HTTP ${response.status}: ${errorText}`);
        } catch (parseError) {
          throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
        }
      }
      
      const responseText = await response.text();
      console.log('Raw video compression response:', responseText);
      
      let result;
      try {
        result = JSON.parse(responseText);
        console.log('Parsed video compression result:', result);
        console.log('Output format from backend:', result.output_format);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      if (result.success) {
        // Convert export_url to full URL and fix path
        let downloadUrl = result.export_url || result.download_url;
        
        if (downloadUrl) {
          // Replace /static/ with /download/ in the path
          if (downloadUrl.includes('/static/')) {
            downloadUrl = downloadUrl.replace('/static/', '/download/');
          }
          
          // Add base URL if not already a full URL
          if (!downloadUrl.startsWith('http')) {
            downloadUrl = `${BASE_URL}${downloadUrl}`;
          }
        }
        
        return {
          ...result,
          export_url: downloadUrl
        };
      } else {
        throw new Error(result.error || result.message || 'Video compression failed');
      }
    } catch (error) {
      console.error('Video compression error:', error);
      throw error;
    }
  }

  async compressAudio(
    file: File,
    options: AudioCompressionOptions = {}
  ): Promise<ConversionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create the input_body JSON for audio compression - matching the sample structure
      const inputBody = {
        tasks: {
          import: {
            operation: "import/upload"
          },
          compress: {
            operation: "compress",
            input: "import",
            input_format: "mp3",
            output_format: "mp3",
            options: {
              compression_method: options.compressionMethod === 'target_file_size_percentage' ? 'percentage' : 
                               options.compressionMethod === 'target_file_size_mb' ? 'mb' : 
                               options.compressionMethod === 'target_audio_quality' ? 'quality' : 'percentage',
              target_size_percentage: options.targetSizePercentage || 40,
              target_size_mb: options.targetSizeMB || 5,
              audio_quality: options.audioQuality || 'medium'
            }
          },
          "export-url": {
            operation: "export/url",
            input: ["compress"]
          }
        }
      };
      
      formData.append('input_body', JSON.stringify(inputBody));
      
      console.log('Audio compression details:', { options, inputBody });
      
      const response = await fetch(`${BASE_URL}/api/audio_compression/compress-audio`, {
        method: 'POST',
        body: formData,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error Response:', response.status, errorText);
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || errorData.message || `HTTP ${response.status}: ${errorText}`);
        } catch (parseError) {
          throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
        }
      }
      
      const responseText = await response.text();
      console.log('Raw audio compression response:', responseText);
      
      let result;
      try {
        result = JSON.parse(responseText);
        console.log('Parsed audio compression result:', result);
        console.log('Output format from backend:', result.output_format);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      if (result.success) {
        // Convert export_url to full URL and fix path
        let downloadUrl = result.export_url || result.download_url;
        
        if (downloadUrl) {
          // Replace /static/ with /download/ in the path
          if (downloadUrl.includes('/static/')) {
            downloadUrl = downloadUrl.replace('/static/', '/download/');
          }
          
          // Add base URL if not already a full URL
          if (!downloadUrl.startsWith('http')) {
            downloadUrl = `${BASE_URL}${downloadUrl}`;
          }
        }
        
        return {
          ...result,
          export_url: downloadUrl
        };
      } else {
        throw new Error(result.error || result.message || 'Audio compression failed');
      }
    } catch (error) {
      console.error('Audio compression error:', error);
      throw error;
    }
  }

  async compressWav(
    file: File,
    options: WavCompressionOptions = {}
  ): Promise<ConversionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create the input_body JSON for WAV compression
      const inputBody = {
        tasks: {
          import: {
            operation: "import/upload"
          },
          compress: {
            operation: "compress",
            input: "import",
            input_format: "wav",
            output_format: "wav",
            options: {
              wav_compression_level: options.compressionLevel || 'medium'
            }
          },
          "export-url": {
            operation: "export/url",
            input: ["compress"]
          }
        }
      };
      
      formData.append('input_body', JSON.stringify(inputBody));
      
      console.log('WAV compression details:', { options, inputBody });
      
      const response = await fetch(`${BASE_URL}/api/wav_compression/compress-wav`, {
        method: 'POST',
        body: formData,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error Response:', response.status, errorText);
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || errorData.message || `HTTP ${response.status}: ${errorText}`);
        } catch (parseError) {
          throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
        }
      }
      
      const responseText = await response.text();
      console.log('Raw WAV compression response:', responseText);
      
      let result;
      try {
        result = JSON.parse(responseText);
        console.log('Parsed WAV compression result:', result);
        console.log('Output format from backend:', result.output_format);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      if (result.success) {
        // Convert export_url to full URL and fix path
        let downloadUrl = result.export_url || result.download_url;
        
        if (downloadUrl) {
          // Replace /static/ with /download/ in the path
          if (downloadUrl.includes('/static/')) {
            downloadUrl = downloadUrl.replace('/static/', '/download/');
          }
          
          // Add base URL if not already a full URL
          if (!downloadUrl.startsWith('http')) {
            downloadUrl = `${BASE_URL}${downloadUrl}`;
          }
        }
        
        return {
          ...result,
          export_url: downloadUrl
        };
      } else {
        throw new Error(result.error || result.message || 'WAV compression failed');
      }
    } catch (error) {
      console.error('WAV compression error:', error);
      throw error;
    }
  }

  async compressImage(
    file: File,
    options: ImageCompressionOptions = {}
  ): Promise<ConversionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Get file extension to determine input format
      const fileName = file.name.toLowerCase();
      let inputFormat = 'jpeg';
      if (fileName.endsWith('.png')) inputFormat = 'png';
      else if (fileName.endsWith('.webp')) inputFormat = 'webp';
      else if (fileName.endsWith('.bmp')) inputFormat = 'bmp';
      else if (fileName.endsWith('.tiff') || fileName.endsWith('.tif')) inputFormat = 'tiff';
      else if (fileName.endsWith('.gif')) inputFormat = 'gif';
      
      // Create the input_body JSON for image compression
      const inputBody = {
        tasks: {
          import: {
            operation: "import/upload"
          },
          compress: {
            operation: "compress",
            input: "import",
            input_format: inputFormat,
            output_format: inputFormat
          },
          "export-url": {
            operation: "export/url",
            input: ["compress"]
          }
        }
      };
      
      formData.append('input_body', JSON.stringify(inputBody));
      
      console.log('Image compression details:', { options, inputBody });
      
      const response = await fetch(`${BASE_URL}/api/image_compression/compress-image`, {
        method: 'POST',
        body: formData,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error Response:', response.status, errorText);
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || errorData.message || `HTTP ${response.status}: ${errorText}`);
        } catch (parseError) {
          throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
        }
      }
      
      const responseText = await response.text();
      console.log('Raw image compression response:', responseText);
      
      let result;
      try {
        result = JSON.parse(responseText);
        console.log('Parsed image compression result:', result);
        console.log('Output format from backend:', result.output_format);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      if (result.success) {
        // Convert export_url to full URL and fix path
        let downloadUrl = result.export_url || result.download_url;
        
        if (downloadUrl) {
          // Replace /static/ with /download/ in the path
          if (downloadUrl.includes('/static/')) {
            downloadUrl = downloadUrl.replace('/static/', '/download/');
          }
          
          // Add base URL if not already a full URL
          if (!downloadUrl.startsWith('http')) {
            downloadUrl = `${BASE_URL}${downloadUrl}`;
          }
        }
        
        return {
          ...result,
          export_url: downloadUrl
        };
      } else {
        throw new Error(result.error || result.message || 'Image compression failed');
      }
    } catch (error) {
      console.error('Image compression error:', error);
      throw error;
    }
  }

  async compressJpeg(
    file: File,
    options: JpegCompressionOptions = {}
  ): Promise<ConversionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create the input_body JSON for JPEG compression
      const inputBody = {
        tasks: {
          import: {
            operation: "import/upload"
          },
          compress: {
            operation: "compress",
            input: "import",
            input_format: "jpeg",
            output_format: "jpeg",
            options: {
              jpeg_compression_method: options.compressionMethod || 'by_quality',
              jpeg_image_quality: options.imageQuality || 66,
              jpeg_target_file_size: options.targetFileSize || 100,
              jpeg_target_file_size_percentage: options.targetFileSizePercentage || 20,
              jpeg_compression_type: options.compressionType || 'progressive',
              jpeg_resize_output: options.resizeOutput || 'keep_original_size',
              jpeg_target_width: options.targetWidth || 0,
              jpeg_target_height: options.targetHeight || 0,
              jpeg_resize_percentage: options.resizePercentage || 100,
              jpeg_use_grayscale: options.useGrayscale || false,
              jpeg_reduce_chroma_sampling: options.reduceChromaSampling !== false
            }
          },
          "export-url": {
            operation: "export/url",
            input: ["compress"]
          }
        }
      };
      
      formData.append('input_body', JSON.stringify(inputBody));
      
      console.log('JPEG compression details:', { options, inputBody });
      
      const response = await fetch(`${BASE_URL}/api/jpeg_compression/compress-jpeg`, {
        method: 'POST',
        body: formData,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error Response:', response.status, errorText);
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || errorData.message || `HTTP ${response.status}: ${errorText}`);
        } catch (parseError) {
          throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
        }
      }
      
      const responseText = await response.text();
      console.log('Raw JPEG compression response:', responseText);
      
      let result;
      try {
        result = JSON.parse(responseText);
        console.log('Parsed JPEG compression result:', result);
        console.log('Output format from backend:', result.output_format);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      if (result.success) {
        // Convert export_url to full URL and fix path
        let downloadUrl = result.export_url || result.download_url;
        
        if (downloadUrl) {
          // Replace /static/ with /download/ in the path
          if (downloadUrl.includes('/static/')) {
            downloadUrl = downloadUrl.replace('/static/', '/download/');
          }
          
          // Add base URL if not already a full URL
          if (!downloadUrl.startsWith('http')) {
            downloadUrl = `${BASE_URL}${downloadUrl}`;
          }
        }
        
        return {
          ...result,
          export_url: downloadUrl
        };
      } else {
        throw new Error(result.error || result.message || 'JPEG compression failed');
      }
    } catch (error) {
      console.error('JPEG compression error:', error);
      throw error;
    }
  }

  async compressPng(
    file: File,
    options: PngCompressionOptions = {}
  ): Promise<ConversionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create the input_body JSON for PNG compression
      const inputBody = {
        tasks: {
          import: {
            operation: "import/upload"
          },
          compress: {
            operation: "compress",
            input: "import",
            input_format: "png",
            output_format: "png",
            options: {
              png_compression_quality: options.pngCompressionQuality || 60,
              png_compression_speed: options.pngCompressionSpeed || 4,
              png_colors: options.pngColors || 256,
              compress_png_resize_output: options.compressPngResizeOutput || 'keep_original',
              target_width: options.targetWidth || 0,
              target_height: options.targetHeight || 0,
              resize_percentage: options.resizePercentage || 100
            }
          },
          "export-url": {
            operation: "export/url",
            input: ["compress"]
          }
        }
      };
      
      formData.append('input_body', JSON.stringify(inputBody));
      
      console.log('PNG compression details:', { options, inputBody });
      
      const response = await fetch(`${BASE_URL}/api/png_compression/compress-png`, {
        method: 'POST',
        body: formData,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error Response:', response.status, errorText);
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || errorData.message || `HTTP ${response.status}: ${errorText}`);
        } catch (parseError) {
          throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
        }
      }
      
      const responseText = await response.text();
      console.log('Raw PNG compression response:', responseText);
      
      let result;
      try {
        result = JSON.parse(responseText);
        console.log('Parsed PNG compression result:', result);
        console.log('Output format from backend:', result.output_format);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      if (result.success) {
        // Convert export_url to full URL and fix path
        let downloadUrl = result.export_url || result.download_url;
        
        if (downloadUrl) {
          // Replace /static/ with /download/ in the path
          if (downloadUrl.includes('/static/')) {
            downloadUrl = downloadUrl.replace('/static/', '/download/');
          }
          
          // Add base URL if not already a full URL
          if (!downloadUrl.startsWith('http')) {
            downloadUrl = `${BASE_URL}${downloadUrl}`;
          }
        }
        
        return {
          ...result,
          export_url: downloadUrl
        };
      } else {
        throw new Error(result.error || result.message || 'PNG compression failed');
      }
    } catch (error) {
      console.error('PNG compression error:', error);
      throw error;
    }
  }

  async compressPdf(
    file: File,
    options: PdfCompressionOptions = {}
  ): Promise<ConversionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create the input_body JSON for PDF compression
      const inputBody = {
        tasks: {
          import: {
            operation: "import/upload"
          },
          compress: {
            operation: "compress",
            input: "import",
            input_format: "pdf",
            output_format: "pdf",
            options: {
              compression_level: options.compression_level || 'medium',
              convert_to_gray: options.convert_to_gray || false
            }
          },
          "export-url": {
            operation: "export/url",
            input: ["compress"]
          }
        }
      };
      
      formData.append('input_body', JSON.stringify(inputBody));
      
      console.log('PDF compression details:', { options, inputBody });
      
      const response = await fetch(`${BASE_URL}/api/pdf_compression/compress-pdf`, {
        method: 'POST',
        body: formData,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }
      
      const result = await response.json();
      console.log('PDF compression result:', result);
      
      if (result.success) {
        return {
          success: true,
          export_url: result.export_url,
          output_format: result.output_format || 'pdf',
          input_format: result.input_format || 'pdf',
          conversion_method: 'pdf_compression',
          compression_stats: result.compression_stats,
          settings_used: result.settings_used,
          message: result.message
        };
      } else {
        throw new Error(result.error || result.message || 'PDF compression failed');
      }
    } catch (error) {
      console.error('PDF compression error:', error);
      throw error;
    }
  }

  async compressGif(
    file: File,
    options: GifCompressionOptions = {}
  ): Promise<ConversionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create the input_body JSON for GIF compression
      const inputBody = {
        tasks: {
          import: {
            operation: "import/upload"
          },
          compress: {
            operation: "compress",
            input: "import",
            input_format: "gif",
            output_format: "gif",
            options: {
              gif_undo_optimization: options.gif_undo_optimization || false,
              gif_compression_level: options.gif_compression_level || 75,
              gif_compress_reduce_frames: options.gif_compress_reduce_frames || 'no-change',
              gif_optimize_transparency: options.gif_optimize_transparency || false,
              gif_color: options.gif_color || 'reduce',
              gif_compress_number_of_colors: options.gif_compress_number_of_colors || 256
            }
          },
          "export-url": {
            operation: "export/url",
            input: ["compress"]
          }
        }
      };
      
      formData.append('input_body', JSON.stringify(inputBody));
      
      console.log('GIF compression details:', { options, inputBody });
      
      const response = await fetch(`${BASE_URL}/api/gif_compression/compress-gif`, {
        method: 'POST',
        body: formData,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }
      
      const result = await response.json();
      console.log('GIF compression result:', result);
      
      if (result.success) {
        return {
          success: true,
          export_url: result.export_url,
          output_format: result.output_format || 'gif',
          input_format: result.input_format || 'gif',
          conversion_method: 'gif_compression',
          compression_stats: result.compression_stats,
          settings_used: result.settings_used,
          message: result.message
        };
      } else {
        throw new Error(result.error || result.message || 'GIF compression failed');
      }
    } catch (error) {
      console.error('GIF compression error:', error);
      throw error;
    }
  }

  async healthCheck(category: string = 'image'): Promise<boolean> {
    try {
      const endpoint = category === 'document' ? '/api/document/health' : '/api/image/health';
      const response = await fetch(`${BASE_URL}${endpoint}`);
      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}

export const backendConversionService = new BackendConversionService();