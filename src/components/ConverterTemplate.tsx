import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from "@/components/ConsistentFileUpload";
import { UploadedFileItem } from "@/components/UploadedFileItem";

import { HowToSection } from "@/components/HowToSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { useState, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { detectFileFormat, FileFormat, SUPPORTED_FORMATS, getAvailableOutputFormats } from "@/utils/formatDetection";
import { backendConversionService } from "@/services/backendConversionService";
import { ConversionOptions } from "@/components/ConversionSettings";
import { useToast } from "@/hooks/use-toast";
import { WidthSyncProvider } from "@/contexts/WidthSyncContext";

interface ConverterConfig {
  title: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  category?: string;
  acceptedFileTypes: string;
  maxFileSize: number;
  icon?: React.ReactNode;
}

interface ConverterTemplateProps {
  config: ConverterConfig;
}

interface UploadedFile {
  id: string;
  file: File;
  detectedFormat: FileFormat;
  selectedOutputFormat?: FileFormat;
  settings?: ConversionOptions;
  conversionStatus?: 'idle' | 'converting' | 'completed' | 'error';
  conversionResult?: any;
  progress?: number;
  downloadUrl?: string;
}

export const ConverterTemplate = ({ config }: ConverterTemplateProps) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isBatchConverting, setIsBatchConverting] = useState(false);
  const [settings, setSettings] = useState({
    outputFormat: config.outputFormat,
    quality: 'high',
    resolution: 'original',
  });
  const { toast } = useToast();

  // Check if this is a fixed format route (input-to-output pattern)
  // Fixed format means the output format is predetermined and cannot be changed
  const isFixedFormat = config.outputFormat && (
    // Traditional fixed format (specific input to specific output)
    (config.inputFormat !== "audio" && config.inputFormat !== "video" && config.inputFormat !== "image" && config.inputFormat !== "document" && config.inputFormat !== "pdf" && config.inputFormat !== "archive") ||
    // Cross-category converters (e.g., video-to-mp3, where video input produces audio output)
    (config.title.toLowerCase().includes(" to ") && 
     ((config.category === "video" && config.outputFormat === "mp3") ||
      (config.category === "audio" && ["mp4", "avi", "mov", "webm", "mkv"].includes(config.outputFormat)) ||
      (config.category === "image" && ["mp4", "mp3", "pdf"].includes(config.outputFormat))))
  );
  
  // Get available output formats for generic converters
  const getOutputFormats = () => {
    if (isFixedFormat) {
      return [config.outputFormat];
    }
    
    // For generic converters, return all formats for the category
    if (config.category === 'audio') {
      return ['mp3', 'wav', 'aac', 'flac', 'ogg'];
    } else if (config.category === 'video') {
      return ['mp4', 'avi', 'mov', 'webm', 'mkv'];
    } else if (config.category === 'image') {
      return ['apng', 'bmp', 'eps', 'gif', 'ico', 'jpeg', 'jpg', 'png', 'psd', 'svg', 'tga', 'tiff', 'webp'];
    } else if (config.category === 'document') {
      return ['doc', 'docx', 'html', 'odt', 'pdf', 'ppt', 'pptx', 'ps', 'rtf', 'txt', 'xls', 'xlsx'];
    } else if (config.category === 'archive') {
      return ['7z', 'gz', 'rar', 'tar', 'targz', 'tgz', 'zip'];
    }
    
    return [config.outputFormat];
  };

  const handleFilesSelected = (selectedFiles: File[]) => {
    // The ConsistentFileUpload component now handles all file management
    // This callback is just for compatibility
  };

  const handleConvert = async (files: any[], outputFormat: string, updateFileStatus?: (fileId: string, updates: Partial<UploadedFile>) => void) => {
    if (!files || files.length === 0) {
      toast({
        title: "No files to convert",
        description: "Please select files first.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Load per-file conversion settings if available
      const perFileSettings = JSON.parse(sessionStorage.getItem('fileConversionSettings') || '{}');

      // Process each file individually with its specific output format
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileOutputFormat = file.outputFormat || outputFormat;
        const options = perFileSettings[file.id] || {};
        
        if (updateFileStatus) {
          updateFileStatus(file.id, { 
            progress: 0,
            conversionStatus: 'converting'
          });
        }
        
        try {
          const result = await backendConversionService.convertFile(
            file.file,
            fileOutputFormat,
            options,
            config.category
          );
          
          // Update file status when conversion is successful (only when response.success === true)
          if (updateFileStatus && result.success === true) {
            updateFileStatus(file.id, {
              conversionStatus: 'completed',
              downloadUrl: result.export_url,
              progress: 100
            });
          }
          
          toast({
            title: `File ${i + 1} completed`,
            description: `${file.name} has been converted successfully.`,
          });
        } catch (error) {
          // Update file status when conversion fails
          if (updateFileStatus) {
            updateFileStatus(file.id, {
              conversionStatus: 'error',
              progress: 0
            });
          }
          
          toast({
            title: `File ${i + 1} failed`,
            description: `${file.name}: ${error.message}`,
            variant: "destructive"
          });
        }
      }

      toast({
        title: "Conversion completed",
        description: "All files have been processed successfully.",
      });

    } catch (error) {
      toast({
        title: "Conversion failed",
        description: "Failed to convert files. Please try again.",
        variant: "destructive"
      });
    }
  };

  const updateFile = useCallback((fileId: string, updates: Partial<UploadedFile>) => {
    setUploadedFiles(prev =>
      prev.map(file => 
        file.id === fileId ? { ...file, ...updates } : file
      )
    );
  }, []);

  const handleFormatSelect = (fileId: string, outputFormat: FileFormat) => {
    updateFile(fileId, { selectedOutputFormat: outputFormat });
  };

  const handleRemoveFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const handleBatchConvert = async () => {
    const filesToConvert = uploadedFiles.filter(f => f.selectedOutputFormat && f.conversionStatus === 'idle');
    
    if (filesToConvert.length === 0) {
      toast({
        title: "No files ready for conversion",
        description: "Please select output formats for your files.",
        variant: "destructive"
      });
      return;
    }

    setIsBatchConverting(true);
    
    try {
      await backendConversionService.batchConvert(
        filesToConvert.map(file => file.file),
        filesToConvert[0].selectedOutputFormat!.extension,
        filesToConvert[0].settings || {},
        config.category,
        (fileIndex: number, progress: number) => {
          const file = filesToConvert[fileIndex];
          if (file) {
            updateFile(file.id, {
              conversionStatus: 'converting',
              progress
            });
          }
          
          // Update toast with sequential progress
          toast({
            title: `Processing ${fileIndex + 1} of ${filesToConvert.length}`,
            description: `Converting ${filesToConvert[fileIndex]?.file.name}...`,
          });
        },
        (fileIndex: number, result: any) => {
          const file = filesToConvert[fileIndex];
          if (file) {
            updateFile(file.id, {
              conversionResult: result,
              conversionStatus: 'completed',
              progress: 100,
              downloadUrl: result.export_url
            });
          }
          
          // Show completion for this file
          toast({
            title: `File ${fileIndex + 1} completed`,
            description: `${file?.file.name} has been converted successfully.`,
          });
        },
        (fileIndex: number, error: string) => {
          const file = filesToConvert[fileIndex];
          if (file) {
            updateFile(file.id, {
              conversionStatus: 'error',
              progress: 0
            });
          }
          
          // Show error for this file
          toast({
            title: `File ${fileIndex + 1} failed`,
            description: `${file?.file.name}: ${error}`,
            variant: "destructive"
          });
        }
      );

      toast({
        title: "Batch conversion completed",
        description: "All files have been processed successfully.",
      });

    } catch (error) {
      toast({
        title: "Batch conversion failed",
        description: "Some files failed to convert. Please try again.",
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
        description: "Complete some conversions first.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Download each file individually
      completedFiles.forEach((file, index) => {
        setTimeout(() => {
          const link = document.createElement('a');
          link.href = file.downloadUrl!;
          link.download = `${file.file.name.split('.')[0]}.${file.selectedOutputFormat?.extension}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, index * 500); // Delay each download by 500ms
      });
      
      toast({
        title: "Download started",
        description: `Downloading ${completedFiles.length} files...`,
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
        <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: config.title }]} />
        </div>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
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
                mode="convert"
                outputFormats={getOutputFormats()}
                defaultOutputFormat={config.outputFormat}
                isFixedFormat={isFixedFormat}
                inputFormat={isFixedFormat ? config.inputFormat : undefined}
                onConvert={handleConvert}
                showSettings={config.category !== 'archive'}
              />
            </div>
          </div>
        </section>


        <HowToSection type={config.category as "video" | "audio" | "image" | "document"} />
        
        <section className="py-16">
          <div className="container px-4">
            <div className="max-w-4xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-4">High Quality Conversion</h3>
                  <p className="text-muted-foreground">
                    Convert your {config.inputFormat.toUpperCase()} files to {config.outputFormat.toUpperCase()} with the highest quality possible.
                  </p>
                </div>
                
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-4">Fast & Easy</h3>
                  <p className="text-muted-foreground">
                    Simple drag-and-drop interface with batch conversion support for multiple files.
                  </p>
                </div>
                
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-4">Free & Secure</h3>
                  <p className="text-muted-foreground">
                    Your files are processed securely and automatically deleted after conversion.
                  </p>
                </div>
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