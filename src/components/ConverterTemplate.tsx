import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FileUploadZone } from "@/components/FileUploadZone";
import { UploadedFileItem } from "@/components/UploadedFileItem";
import { BatchConversionControls } from "@/components/BatchConversionControls";
import { AdvancedSettings } from "@/components/AdvancedSettings";
import { AudioConversionSettings } from "@/components/AudioConversionSettings";
import { VideoConversionSettings } from "@/components/VideoConversionSettings";
import { HowToSection } from "@/components/HowToSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { useState, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { detectFileFormat, FileFormat, SUPPORTED_FORMATS } from "@/utils/formatDetection";
import { backendConversionService } from "@/services/backendConversionService";
import { ConversionOptions } from "@/components/ConversionSettings";
import { useToast } from "@/hooks/use-toast";

interface ConverterConfig {
  title: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  category: string;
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

  const handleFilesSelected = (selectedFiles: File[], formats: { [fileId: string]: string }, settings: { [fileId: string]: any }) => {
    const newUploadedFiles: UploadedFile[] = selectedFiles.map((file, index) => {
      const detectedFormat = detectFileFormat(file);
      if (!detectedFormat) {
        toast({
          title: "Unsupported file format",
          description: `File "${file.name}" is not supported for conversion.`,
          variant: "destructive",
        });
        return null;
      }

      // Get the file ID from the formats object (we'll use index as fallback)
      const fileId = Object.keys(formats)[index] || crypto.randomUUID();
      const selectedOutputFormatString = formats[fileId];
      const selectedOutputFormat = SUPPORTED_FORMATS[selectedOutputFormatString];

      return {
        id: fileId,
        file,
        detectedFormat,
        selectedOutputFormat,
        conversionStatus: 'idle'
      };
    }).filter(Boolean) as UploadedFile[];

    setUploadedFiles(prev => [...prev, ...newUploadedFiles]);
    
    if (newUploadedFiles.length > 0) {
      toast({
        title: "Files uploaded successfully",
        description: `${newUploadedFiles.length} file(s) ready for conversion.`,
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
        setTimeout(async () => {
          try {
            const response = await fetch(file.downloadUrl!);
            if (!response.ok) throw new Error(`Download failed: ${response.status}`);
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `${file.file.name.split('.')[0]}.${file.selectedOutputFormat?.extension}`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            
            window.URL.revokeObjectURL(url);
          } catch (error) {
            console.error('Download failed:', error);
          }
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
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: config.title }]} />
        </div>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4">
                {config.icon}
                {config.inputFormat.toUpperCase()} → {config.outputFormat.toUpperCase()}
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">{config.title}</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                {config.description}
              </p>
            </div>

            <FileUploadZone 
              onFilesSelected={handleFilesSelected}
              acceptedFileTypes={config.acceptedFileTypes}
              maxFileSize={config.maxFileSize}
            />
          </div>
        </section>

        {/* File Conversion Section */}
        {uploadedFiles.length > 0 && (
          <section className="py-8 bg-muted/30">
            <div className="container px-4">
              <div className="max-w-6xl mx-auto">
                <h2 className="text-2xl font-semibold mb-6 text-foreground">
                  File Conversion Center
                </h2>
                
                {/* Batch Controls */}
                <BatchConversionControls
                  files={uploadedFiles}
                  onUpdateFile={updateFile}
                  onBatchConvert={handleBatchConvert}
                  onBatchDownload={handleBatchDownload}
                  isConverting={isBatchConverting}
                  completedCount={completedCount}
                />

                {/* Files List */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium text-foreground">
                      Uploaded Files ({uploadedFiles.length})
                    </h3>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setUploadedFiles([])}
                      disabled={isBatchConverting}
                    >
                      Clear All
                    </Button>
                  </div>
                  
                  {uploadedFiles.length > 10 ? (
                    <ScrollArea className="h-96 border rounded-lg">
                      <div className="space-y-3 p-4">
                        {uploadedFiles.map((uploadedFile) => (
                           <UploadedFileItem
                             key={uploadedFile.id}
                             file={uploadedFile.file}
                             detectedFormat={uploadedFile.detectedFormat}
                             selectedOutputFormat={uploadedFile.selectedOutputFormat}
                             conversionResult={uploadedFile.conversionResult}
                             progress={uploadedFile.progress}
                             downloadUrl={uploadedFile.downloadUrl}
                             conversionStatus={uploadedFile.conversionStatus || 'idle'}
                             onRemove={() => handleRemoveFile(uploadedFile.id)}
                             onFormatSelect={(outputFormat) => handleFormatSelect(uploadedFile.id, outputFormat)}
                             onUpdateFile={(updates) => updateFile(uploadedFile.id, updates)}
                             disabled={isBatchConverting}
                           />
                        ))}
                      </div>
                    </ScrollArea>
                  ) : (
                    <div className="space-y-3">
                      {uploadedFiles.map((uploadedFile) => (
                         <UploadedFileItem
                           key={uploadedFile.id}
                           file={uploadedFile.file}
                           detectedFormat={uploadedFile.detectedFormat}
                           selectedOutputFormat={uploadedFile.selectedOutputFormat}
                           conversionResult={uploadedFile.conversionResult}
                           progress={uploadedFile.progress}
                           downloadUrl={uploadedFile.downloadUrl}
                           conversionStatus={uploadedFile.conversionStatus || 'idle'}
                           onRemove={() => handleRemoveFile(uploadedFile.id)}
                           onFormatSelect={(outputFormat) => handleFormatSelect(uploadedFile.id, outputFormat)}
                           onUpdateFile={(updates) => updateFile(uploadedFile.id, updates)}
                           disabled={isBatchConverting}
                         />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {!uploadedFiles.length && (
          <section className="py-8">
            <div className="container px-4">
              {config.category === 'audio' ? (
                <AudioConversionSettings />
              ) : config.category === 'video' ? (
                <VideoConversionSettings />
              ) : (
                <AdvancedSettings settings={settings} onSettingsChange={setSettings} />
              )}
            </div>
          </section>
        )}

        <HowToSection type={config.category as "video" | "audio" | "image" | "document"} />
        
        <section className="py-16">
          <div className="container px-4">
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
        </section>

        <FeatureSection />
      </main>

      <Footer />
    </div>
  );
};