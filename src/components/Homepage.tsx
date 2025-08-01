import { useState, useCallback, useEffect } from "react";
import { Header } from "./Header";
import { FileUploadZone } from "./FileUploadZone";
import { UploadedFileItem } from "./UploadedFileItem";
import { BatchConversionControls } from "./BatchConversionControls";
import { ConversionHistory, ConversionHistoryItem } from "./ConversionHistory";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ChevronDown, FileText, Globe, Shield } from "lucide-react";
import { detectFileFormat, formatFileSize, FileFormat, SUPPORTED_FORMATS } from "@/utils/formatDetection";
import { backendConversionService } from "@/services/backendConversionService";
import { ConversionOptions } from "@/components/ConversionSettings";
import { useToast } from "@/hooks/use-toast";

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

const Homepage = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [conversionHistory, setConversionHistory] = useState<ConversionHistoryItem[]>([]);
  const [isBatchConverting, setIsBatchConverting] = useState(false);
  const { toast } = useToast();

  // Auto-cleanup expired files from history
  useEffect(() => {
    const checkExpiredFiles = () => {
      const now = new Date();
      setConversionHistory(prev => 
        prev.filter(item => item.expiresAt.getTime() > now.getTime())
      );
    };

    // Check every minute for expired files
    const interval = setInterval(checkExpiredFiles, 60000);
    return () => clearInterval(interval);
  }, []);

  // Add completed conversions to history
  const addToHistory = useCallback((file: UploadedFile) => {
    if (file.conversionStatus === 'completed' && file.downloadUrl && file.selectedOutputFormat) {
      const historyItem: ConversionHistoryItem = {
        id: crypto.randomUUID(),
        originalFileName: file.file.name,
        originalFormat: file.detectedFormat.extension,
        targetFormat: file.selectedOutputFormat.extension,
        fileSize: file.file.size,
        downloadUrl: file.downloadUrl,
        convertedAt: new Date(),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes from now
      };

      setConversionHistory(prev => [historyItem, ...prev]);
      
      // Set auto-cleanup for this specific file
      setTimeout(() => {
        setConversionHistory(prev => prev.filter(item => item.id !== historyItem.id));
      }, 10 * 60 * 1000); // 10 minutes
    }
  }, []);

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
      prev.map(file => {
        if (file.id === fileId) {
          const updatedFile = { ...file, ...updates };
          // Add to history when file conversion is completed
          if (updates.conversionStatus === 'completed' && file.conversionStatus !== 'completed') {
            addToHistory(updatedFile);
          }
          return updatedFile;
        }
        return file;
      })
    );
  }, [addToHistory]);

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
      // Mark all files as converting
      filesToConvert.forEach(file => {
        updateFile(file.id, { conversionStatus: 'converting', progress: 0 });
      });

      await backendConversionService.batchConvert(
        filesToConvert.map(file => file.file),
        filesToConvert[0].selectedOutputFormat!.extension,
        filesToConvert[0].settings || {},
        filesToConvert[0].detectedFormat.category,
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
        title: "Batch conversion started",
        description: "Your files are being processed.",
      });

    } catch (error) {
      toast({
        title: "Batch conversion failed",
        description: "Some files failed to start conversion. Please try again.",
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

    const downloadUrls = completedFiles.map(file => ({
      name: `${file.file.name.split('.')[0]}.${file.selectedOutputFormat!.extension}`,
      url: file.downloadUrl!
    }));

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
            a.download = `${file.file.name.split('.')[0]}.${file.selectedOutputFormat!.extension}`;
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

  // History handlers
  const handleHistoryDownload = async (item: ConversionHistoryItem) => {
    try {
      const response = await fetch(item.downloadUrl);
      if (!response.ok) throw new Error(`Download failed: ${response.status}`);
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `${item.originalFileName.split('.')[0]}.${item.targetFormat}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Failed to download the file.",
        variant: "destructive"
      });
    }
  };

  const handleClearHistory = () => {
    setConversionHistory([]);
    toast({
      title: "History cleared",
      description: "All conversion history has been cleared."
    });
  };

  const handleRemoveHistoryItem = (id: string) => {
    setConversionHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="text-center mb-12">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
                File Converter
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Easily convert files from one format to another, online. Support for batch conversion.
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              <FileUploadZone 
                onFilesSelected={handleFilesSelected}
                acceptedFileTypes="*/*"
                maxFileSize={1024 * 1024 * 1024} // 1GB
              />
            </div>
          </div>
        </section>

        {/* Batch Controls & Files Section */}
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

        {/* Conversion History Section */}
        {conversionHistory.length > 0 && (
          <section className="py-8 bg-background">
            <div className="container px-4">
              <div className="max-w-6xl mx-auto">
                <ConversionHistory
                  history={conversionHistory}
                  onDownload={handleHistoryDownload}
                  onClearHistory={handleClearHistory}
                  onRemoveItem={handleRemoveHistoryItem}
                />
              </div>
            </div>
          </section>
        )}
        <section className="py-16">
          <div className="container px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                  <FileText className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-4 text-foreground">Convert Any File</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Convert multiple files at once with our batch conversion feature. 
                  Support for images, documents, videos, audio files, and more. 
                  All processing is handled securely online.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                  <Globe className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-4 text-foreground">Works Anywhere</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Our file converter works on any device with a web browser. 
                  No software installation required. Convert files on 
                  Windows, Mac, Linux, or mobile devices.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                  <Shield className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-4 text-foreground">Privacy Guaranteed</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Your files are processed securely with 256-bit SSL encryption. 
                  We never store your files permanently and your data 
                  remains completely private and secure.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Homepage;