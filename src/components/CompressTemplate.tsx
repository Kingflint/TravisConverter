import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from "@/components/ConsistentFileUpload";
import { UploadedFileItem } from "@/components/UploadedFileItem";

import { AdvancedSettings } from "@/components/AdvancedSettings";
import { VideoCompressionSettings } from "@/components/VideoCompressionSettings";
import { AudioCompressionSettings } from "@/components/AudioCompressionSettings";
import { WavCompressionSettings } from "@/components/WavCompressionSettings";
import { JpegCompressionSettings } from "@/components/JpegCompressionSettings";
import { PngCompressionSettings } from "@/components/PngCompressionSettings";
import { PdfCompressionSettings } from "@/components/PdfCompressionSettings";
import { GifCompressionSettings } from "@/components/GifCompressionSettings";
import { HowToCompressSection } from "@/components/HowToCompressSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { useState, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { detectFileFormat, FileFormat, SUPPORTED_FORMATS } from "@/utils/formatDetection";
import { backendConversionService, VideoCompressionOptions, AudioCompressionOptions } from "@/services/backendConversionService";
import { ConversionOptions } from "@/components/ConversionSettings";
import { useToast } from "@/hooks/use-toast";
import { WidthSyncProvider } from "@/contexts/WidthSyncContext";

interface CompressConfig {
  title: string;
  description: string;
  inputFormat: string;
  category?: string;
  acceptedFileTypes: string;
  maxFileSize: number;
  icon?: React.ReactNode;
}

interface CompressTemplateProps {
  config: CompressConfig;
}

interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: string;
  outputFormat?: string;
  fileType?: 'video' | 'audio' | 'image' | 'document' | 'archive' | 'unknown';
  conversionStatus?: 'idle' | 'converting' | 'completed' | 'error';
  progress?: number;
  downloadUrl?: string;
  conversionResult?: any;
  individualSettings?: any; // Individual compression settings per file
}

export const CompressTemplate = ({ config }: CompressTemplateProps) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isBatchConverting, setIsBatchConverting] = useState(false);
  const [settings, setSettings] = useState<any>({
    // General compression settings
    compressionLevel: 23,
    quality: 80,
    preserveMetadata: true,
    // Video compression settings
    videoCodec: 'h264',
    videoBitrate: 2000,
    resolution: 'original',
    frameRate: 'original',
    removeAudio: false,
    audioCodec: 'aac',
    audioBitrate: 128,
    twoPassEncoding: false,
    optimizeForWeb: true,
    // Audio compression settings
    compressionMethod: 'target_file_size_percentage',
    targetSizePercentage: 40,
    targetSizeMB: 5,
    audioQuality: 'medium',
    // WAV compression settings
    wavCompressionLevel: 'medium',
    // JPEG compression settings
    jpegCompressionMethod: 'by_quality',
    jpegImageQuality: 66,
    jpegTargetFileSize: 100,
    jpegTargetFileSizePercentage: 20,
    jpegCompressionType: 'progressive',
    jpegResizeOutput: 'keep_original_size',
    jpegTargetWidth: 0,
    jpegTargetHeight: 0,
    jpegResizePercentage: 100,
    jpegUseGrayscale: false,
    jpegReduceChromaSampling: true,
    // PNG compression settings
    pngCompressionQuality: 60,
    pngCompressionSpeed: 4,
    pngColors: 256,
    compressPngResizeOutput: 'keep_original',
    targetWidth: 0,
    targetHeight: 0,
    resizePercentage: 100,
    // PDF compression settings
    compression_level: 'medium',
    convert_to_gray: false,
    // GIF compression settings
    gif_undo_optimization: false,
    gif_compression_level: 75,
    gif_compress_reduce_frames: 'no-change',
    gif_optimize_transparency: false,
    gif_color: 'reduce',
    gif_compress_number_of_colors: 256
  });
  const { toast } = useToast();

  const handleFilesSelected = (selectedFiles: File[]) => {
    const newUploadedFiles: UploadedFile[] = selectedFiles.map((file, index) => {
      const detectedFormat = detectFileFormat(file);
      if (!detectedFormat) {
        toast({
          title: "Unsupported file format",
          description: `File "${file.name}" is not supported for compression.`,
          variant: "destructive",
        });
        return null;
      }

      // For compression, we keep the same format
      const fileId = crypto.randomUUID();
      
      return {
        id: fileId,
        file,
        name: file.name,
        size: formatFileSize(file.size),
        outputFormat: detectedFormat.extension,
        fileType: getFileType(file.name),
        conversionStatus: 'idle'
      };
    }).filter(Boolean) as UploadedFile[];

    setUploadedFiles(prev => [...prev, ...newUploadedFiles]);
    
    if (newUploadedFiles.length > 0) {
      toast({
        title: "Files uploaded successfully",
        description: `${newUploadedFiles.length} file(s) ready for compression.`,
      });
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileType = (fileName: string): 'video' | 'audio' | 'image' | 'document' | 'archive' | 'unknown' => {
    const lowerFileName = fileName.toLowerCase();
    const extension = fileName.split('.').pop()?.toLowerCase();
    if (!extension) return 'unknown';

    const videoExtensions = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv', 'm4v', '3gp'];
    const audioExtensions = ['mp3', 'wav', 'aac', 'flac', 'ogg', 'wma', 'm4a', 'aiff'];
    const imageExtensions = ['apng', 'bmp', 'eps', 'gif', 'ico', 'jpeg', 'jpg', 'png', 'psd', 'svg', 'tga', 'tiff', 'webp'];
    const documentExtensions = ['doc', 'docx', 'html', 'odt', 'pdf', 'ppt', 'pptx', 'ps', 'rtf', 'txt', 'xls', 'xlsx'];
    const archiveExtensions = ['7z', 'gz', 'rar', 'tar', 'targz', 'tgz', 'zip'];

    if (videoExtensions.includes(extension)) return 'video';
    if (audioExtensions.includes(extension)) return 'audio';
    if (imageExtensions.includes(extension)) return 'image';
    if (documentExtensions.includes(extension)) return 'document';
    if (archiveExtensions.includes(extension)) return 'archive';
    
    return 'unknown';
  };

  const updateFile = useCallback((fileId: string, updates: Partial<UploadedFile>) => {
    setUploadedFiles(prev =>
      prev.map(file => 
        file.id === fileId ? { ...file, ...updates } : file
      )
    );
  }, []);

  const handleRemoveFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const handleBatchCompress = async (
    filesToProcess: UploadedFile[], 
    outputFormat: string, 
    updateFileStatus?: (fileId: string, updates: Partial<UploadedFile>) => void
  ) => {
    if (filesToProcess.length === 0) {
      toast({
        title: "No files ready for compression",
        description: "Please upload files to compress.",
        variant: "destructive"
      });
      return;
    }

    setIsBatchConverting(true);
    
    try {
      // Process files one by one for compression
      for (let i = 0; i < filesToProcess.length; i++) {
        const file = filesToProcess[i];
        
        try {
          // Update status to converting
          if (updateFileStatus) {
            updateFileStatus(file.id, {
              conversionStatus: 'converting',
              progress: 50
            });
          } else {
            updateFile(file.id, {
              conversionStatus: 'converting',
              progress: 50
            });
          }
          
          toast({
            title: `Processing ${i + 1} of ${filesToProcess.length}`,
            description: `Compressing ${file.file.name}...`,
          });

          let result;
          
          // Use video compression for video files
          if (config.category === 'video') {
            // Get individual file settings from sessionStorage
            const allFileSettings = JSON.parse(sessionStorage.getItem('fileCompressionSettings') || '{}');
            const fileSettings = allFileSettings[file.id];
            const videoSettings = fileSettings || settings;
            
            console.log(`Compressing ${file.file.name} with settings:`, videoSettings);
            result = await backendConversionService.compressVideo(file.file, videoSettings);
                                  } else if (config.category === 'audio') {
                          // Use appropriate audio compression based on file type
                          const allFileSettings = JSON.parse(sessionStorage.getItem('fileCompressionSettings') || '{}');
                          const fileSettings = allFileSettings[file.id];
                          const audioSettings = fileSettings || settings;
                          
                          if (file.file.name.toLowerCase().endsWith('.wav')) {
                            console.log(`Compressing WAV file ${file.file.name} with settings:`, audioSettings);
                            result = await backendConversionService.compressWav(file.file, audioSettings);
                          } else {
                            console.log(`Compressing audio file ${file.file.name} with settings:`, audioSettings);
                            result = await backendConversionService.compressAudio(file.file, audioSettings);
                          }
                        } else if (config.category === 'image') {
                          // Use appropriate image compression based on file type with individual settings
                          const allFileSettings = JSON.parse(sessionStorage.getItem('fileCompressionSettings') || '{}');
                          const fileSettings = allFileSettings[file.id];
                          const imageSettings = fileSettings || settings;
                          console.log('File compression settings lookup:', {
                            fileId: file.id,
                            hasFileSettings: !!fileSettings,
                            fileSettings,
                            globalSettings: settings,
                            finalImageSettings: imageSettings
                          });
                          
                          if (file.file.name.toLowerCase().endsWith('.jpeg') || file.file.name.toLowerCase().endsWith('.jpg')) {
                            console.log(`Compressing JPEG file ${file.file.name} with settings:`, imageSettings);
                            result = await backendConversionService.compressJpeg(file.file, imageSettings);
                          } else if (file.file.name.toLowerCase().endsWith('.png')) {
                            console.log(`Compressing PNG file ${file.file.name} with settings:`, imageSettings);
                            result = await backendConversionService.compressPng(file.file, imageSettings);
                          } else if (file.file.name.toLowerCase().endsWith('.gif')) {
                            console.log(`Compressing GIF file ${file.file.name} with settings:`, imageSettings);
                            result = await backendConversionService.compressGif(file.file, imageSettings);
                          } else {
                            console.log(`Compressing image file ${file.file.name}`);
                            result = await backendConversionService.compressImage(file.file);
                          }
                        } else if (config.category === 'document') {
                          // Use appropriate document compression based on file type with individual settings
                          const allFileSettings = JSON.parse(sessionStorage.getItem('fileCompressionSettings') || '{}');
                          const fileSettings = allFileSettings[file.id];
                          const documentSettings = fileSettings || settings;
                          console.log('Document compression settings lookup:', {
                            fileId: file.id,
                            hasFileSettings: !!fileSettings,
                            fileSettings,
                            globalSettings: settings,
                            finalDocumentSettings: documentSettings
                          });
                          
                          if (file.file.name.toLowerCase().endsWith('.pdf')) {
                            console.log(`Compressing PDF file ${file.file.name} with settings:`, documentSettings);
                            result = await backendConversionService.compressPdf(file.file, documentSettings);
                          } else {
                            console.log(`Compressing document file ${file.file.name}`);
                            result = await backendConversionService.convertFile(
                              file.file,
                              file.outputFormat || 'pdf',
                              settings,
                              config.category
                            );
                          }
                        } else {
            // Use regular conversion for other file types
            result = await backendConversionService.convertFile(
              file.file,
              file.outputFormat || 'mp4',
              settings,
              config.category
            );
          }
          
          // Update file with results
          if (updateFileStatus) {
            updateFileStatus(file.id, {
              conversionResult: result,
              conversionStatus: 'completed',
              progress: 100,
              downloadUrl: result.export_url,
              outputFormat: result.output_format || file.outputFormat // Update with actual output format from response
            });
          } else {
            updateFile(file.id, {
              conversionResult: result,
              conversionStatus: 'completed',
              progress: 100,
              downloadUrl: result.export_url,
              outputFormat: result.output_format || file.outputFormat // Update with actual output format from response
            });
          }
          
          toast({
            title: `File ${i + 1} compressed`,
            description: `${file.file.name} has been compressed successfully.`,
          });
          
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Compression failed';
          
          if (updateFileStatus) {
            updateFileStatus(file.id, {
              conversionStatus: 'error',
              progress: 0
            });
          } else {
            updateFile(file.id, {
              conversionStatus: 'error',
              progress: 0
            });
          }
          
          toast({
            title: `File ${i + 1} failed`,
            description: `${file.file.name}: ${errorMessage}`,
            variant: "destructive"
          });
        }
      }

      const successCount = uploadedFiles.filter(f => f.conversionStatus === 'completed').length;
      toast({
        title: "Batch compression completed",
        description: `${successCount} file(s) compressed successfully.`,
      });

    } catch (error) {
      toast({
        title: "Batch compression failed", 
        description: "Some files failed to compress. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsBatchConverting(false);
    }
  };

  const handleBatchDownload = async () => {
    const completedFiles = uploadedFiles.filter(f => f.conversionStatus === 'completed' && f.downloadUrl);
    
    if (completedFiles.length === 0) {
      toast({
        title: "No files ready for download",
        description: "Complete some compressions first.",
        variant: "destructive"
      });
      return;
    }

    try {
      completedFiles.forEach((file, index) => {
        setTimeout(() => {
          const link = document.createElement('a');
          link.href = file.downloadUrl!;
          
          // Get the correct extension from conversion result or fallback to original
          const outputExtension = file.conversionResult?.output_format || file.outputFormat || 'mp4';
          const originalName = file.file.name.split('.')[0];
          link.download = `compressed_${originalName}.${outputExtension}`;
          
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, index * 500);
      });
      
      toast({
        title: "Download started",
        description: `Downloading ${completedFiles.length} compressed files...`,
      });
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Failed to download files. Please try again.",
        variant: "destructive"
      });
    }
  };

  const completedCount = uploadedFiles.filter(f => f.conversionStatus === 'completed').length;

  return (
    <WidthSyncProvider>
      <div className="min-h-screen bg-background">
        <SEOHead
        title={config.title}
        description={config.description}
        keywords={`${config.inputFormat} compressor, file compression, reduce file size, online compression tool`}
      />
      <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Compress" }, { label: config.title }]} />
        </div>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <Badge variant="secondary" className="mb-4">
                  {config.icon}
                  {config.inputFormat.toUpperCase()} Compressor
                </Badge>
                <h1 className="text-4xl md:text-5xl font-bold mb-6">{config.title}</h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                  {config.description}
                </p>
              </div>

                              <ConsistentFileUpload 
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes={config.acceptedFileTypes}
                  maxFileSize={config.maxFileSize}
                  category={config.category}
                  mode="compress"
                  onConvert={handleBatchCompress}
                />
            </div>
          </div>
        </section>

        {!uploadedFiles.length && (
          <section className="py-8">
            <div className="container px-4">
              <div className="max-w-4xl mx-auto">
                {config.category === 'document' && config.inputFormat === 'pdf' && (
                  <PdfCompressionSettings 
                    settings={settings} 
                    onSettingsChange={setSettings} 
                  />
                )}
                {config.category === 'image' && config.inputFormat === 'png' && (
                  <PngCompressionSettings 
                    settings={settings} 
                    onSettingsChange={setSettings} 
                  />
                )}
                {config.category === 'image' && (config.inputFormat === 'jpeg' || config.inputFormat === 'jpg') && (
                  <JpegCompressionSettings 
                    settings={settings} 
                    onSettingsChange={setSettings} 
                  />
                )}
                {config.category === 'image' && config.inputFormat === 'gif' && (
                  <GifCompressionSettings 
                    settings={settings} 
                    onSettingsChange={setSettings} 
                  />
                )}
                {config.category === 'video' && (
                  <VideoCompressionSettings 
                    settings={settings} 
                    onSettingsChange={setSettings} 
                  />
                )}
                {config.category === 'audio' && config.inputFormat === 'wav' && (
                  <WavCompressionSettings 
                    settings={settings} 
                    onSettingsChange={setSettings} 
                  />
                )}
                {config.category === 'audio' && config.inputFormat !== 'wav' && (
                  <AudioCompressionSettings 
                    settings={settings} 
                    onSettingsChange={setSettings} 
                  />
                )}
                <div className="mt-4 flex justify-end">
                  <Button
                    onClick={() => {
                      sessionStorage.setItem('defaultCompressionSettings', JSON.stringify(settings));
                      toast({ title: 'Default settings saved', description: 'These settings will be applied to all files you add.' });
                    }}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    Apply to All Files
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        <HowToCompressSection type={config.category as "video" | "audio" | "image" | "document"} />
        
        <section className="py-16">
          <div className="container px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Reduce File Size</h3>
                <p className="text-muted-foreground">
                  Compress your {config.inputFormat.toUpperCase()} files while maintaining quality and reducing storage space.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Batch Compression</h3>
                <p className="text-muted-foreground">
                  Upload multiple files and compress them all at once with our batch processing feature.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Customizable Settings</h3>
                <p className="text-muted-foreground">
                  Adjust compression levels and quality settings to get the perfect balance of size and quality.
                </p>
              </div>
            </div>
          </div>
        </section>

        <FeatureSection />
      </main>

        <Footer />
      </div>
    </WidthSyncProvider>
  );
};