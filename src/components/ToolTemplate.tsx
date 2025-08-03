import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from "@/components/ConsistentFileUpload";
import { UploadedFileItem } from "@/components/UploadedFileItem";
import { BatchConversionControls } from "@/components/BatchConversionControls";
import { AdvancedSettings } from "@/components/AdvancedSettings";
import { HowToSection } from "@/components/HowToSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { useState, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { detectFileFormat, FileFormat, SUPPORTED_FORMATS } from "@/utils/formatDetection";
import { backendConversionService } from "@/services/backendConversionService";
import { ConversionOptions } from "@/components/ConversionSettings";
import { useToast } from "@/hooks/use-toast";
import { WidthSyncProvider } from "@/contexts/WidthSyncContext";

interface ToolConfig {
  title: string;
  description: string;
  inputFormat: string;
  category: 'video' | 'audio' | 'image' | 'document' | 'archive';
  acceptedFileTypes: string;
  maxFileSize: number;
  icon?: React.ReactNode;
}

interface ToolTemplateProps {
  config: ToolConfig;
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

export const ToolTemplate = ({ config }: ToolTemplateProps) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [settings, setSettings] = useState({
    outputFormat: config.inputFormat,
    quality: 80,
    resolution: 'original',
  });
  const { toast } = useToast();

  const handleFilesSelected = (selectedFiles: File[]) => {
    const newUploadedFiles: UploadedFile[] = selectedFiles.map((file, index) => {
      const detectedFormat = detectFileFormat(file);
      if (!detectedFormat) {
        toast({
          title: "Unsupported file format",
          description: `File "${file.name}" is not supported.`,
          variant: "destructive",
        });
        return null;
      }

      const fileId = crypto.randomUUID();
      
      return {
        id: fileId,
        file,
        detectedFormat,
        selectedOutputFormat: detectedFormat, // Same format for tools
        conversionStatus: 'idle'
      };
    }).filter(Boolean) as UploadedFile[];

    setUploadedFiles(prev => [...prev, ...newUploadedFiles]);
    
    if (newUploadedFiles.length > 0) {
      toast({
        title: "Files uploaded successfully",
        description: `${newUploadedFiles.length} file(s) ready for processing.`,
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

  const handleRemoveFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const handleBatchProcess = async () => {
    const filesToProcess = uploadedFiles.filter(f => f.conversionStatus === 'idle');
    
    if (filesToProcess.length === 0) {
      toast({
        title: "No files ready for processing",
        description: "Please upload files to process.",
        variant: "destructive"
      });
      return;
    }

    setIsBatchProcessing(true);
    
    try {
      // Use tool-specific backend service
      if (config.title.toLowerCase().includes('gif')) {
        // For GIF Maker, create GIF from multiple images
        await backendConversionService.batchConvert(
          filesToProcess.map(file => file.file),
          'gif',
          settings,
          config.category,
          (fileIndex: number, progress: number) => {
            const file = filesToProcess[fileIndex];
            if (file) {
              updateFile(file.id, {
                conversionStatus: 'converting',
                progress
              });
            }
            
            toast({
              title: `Processing ${fileIndex + 1} of ${filesToProcess.length}`,
              description: `Processing ${filesToProcess[fileIndex]?.file.name}...`,
            });
          },
          (fileIndex: number, result: any) => {
            const file = filesToProcess[fileIndex];
            if (file) {
              updateFile(file.id, {
                conversionResult: result,
                conversionStatus: 'completed',
                progress: 100,
                downloadUrl: result.export_url
              });
            }
            
            toast({
              title: `File ${fileIndex + 1} processed`,
              description: `${file?.file.name} has been processed successfully.`,
            });
          },
          (fileIndex: number, error: string) => {
            const file = filesToProcess[fileIndex];
            if (file) {
              updateFile(file.id, {
                conversionStatus: 'error',
                progress: 0
              });
            }
            
            toast({
              title: `File ${fileIndex + 1} failed`,
              description: `${file?.file.name}: ${error}`,
              variant: "destructive"
            });
          }
        );
      }

      toast({
        title: "Batch processing completed",
        description: "All files have been processed successfully.",
      });

    } catch (error) {
      toast({
        title: "Batch processing failed",
        description: "Some files failed to process. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsBatchProcessing(false);
    }
  };

  const handleBatchDownload = async () => {
    const completedFiles = uploadedFiles.filter(f => f.conversionStatus === 'completed' && f.downloadUrl);
    
    if (completedFiles.length === 0) {
      toast({
        title: "No files ready for download",
        description: "Complete some processing first.",
        variant: "destructive"
      });
      return;
    }

    try {
      completedFiles.forEach((file, index) => {
        setTimeout(() => {
          const link = document.createElement('a');
          link.href = file.downloadUrl!;
          link.download = `processed_${file.file.name}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, index * 500);
      });
      
      toast({
        title: "Download started",
        description: `Downloading ${completedFiles.length} processed files...`,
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
          keywords={`${config.inputFormat} tool, file editing, online tool, ${config.category} editor`}
        />
        <Header />
      
        <main>
          <div className="container px-4">
            <Breadcrumb items={[{ label: "Tools" }, { label: config.title }]} />
          </div>
          
          <section className="py-16 bg-gradient-subtle">
            <div className="container px-4">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <Badge variant="secondary" className="mb-4">
                    {config.icon}
                    {config.inputFormat.toUpperCase()} Tool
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
                />
              </div>
            </div>
          </section>

          {/* File Processing Section */}
          {uploadedFiles.length > 0 && (
            <section className="py-8 bg-muted/30">
              <div className="container px-4">
                <div className="max-w-4xl mx-auto">
                  <h2 className="text-2xl font-semibold mb-6 text-foreground">
                    File Processing Center
                  </h2>
                  
                  {/* Batch Controls */}
                  <BatchConversionControls
                    files={uploadedFiles}
                    onUpdateFile={updateFile}
                    onBatchConvert={handleBatchProcess}
                    onBatchDownload={handleBatchDownload}
                    isConverting={isBatchProcessing}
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
                        disabled={isBatchProcessing}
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
                               onFormatSelect={() => {}} // No format selection for tools
                               onUpdateFile={(updates) => updateFile(uploadedFile.id, updates)}
                               disabled={isBatchProcessing}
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
                             onFormatSelect={() => {}} // No format selection for tools
                             onUpdateFile={(updates) => updateFile(uploadedFile.id, updates)}
                             disabled={isBatchProcessing}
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
                <div className="max-w-4xl mx-auto">
                  <AdvancedSettings settings={settings} onSettingsChange={setSettings} />
                </div>
              </div>
            </section>
          )}

          <HowToSection type={config.category as "video" | "audio" | "image" | "document"} />
          
          <section className="py-16">
            <div className="container px-4">
              <div className="max-w-4xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="text-center">
                    <h3 className="text-xl font-semibold mb-4">Professional Results</h3>
                    <p className="text-muted-foreground">
                      Use our advanced {config.title.toLowerCase()} tool to achieve professional-quality results.
                    </p>
                  </div>
                  
                  <div className="text-center">
                    <h3 className="text-xl font-semibold mb-4">Easy to Use</h3>
                    <p className="text-muted-foreground">
                      Simple interface with powerful features makes file editing accessible to everyone.
                    </p>
                  </div>
                  
                  <div className="text-center">
                    <h3 className="text-xl font-semibold mb-4">Fast Processing</h3>
                    <p className="text-muted-foreground">
                      Quick processing with real-time preview to see your changes instantly.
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