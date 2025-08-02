import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FileUploadZone } from "@/components/FileUploadZone";
import { HowToSection } from "@/components/HowToSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";
import { backendConversionService } from "@/services/backendConversionService";
import { FileText, Download, Loader2, AlertCircle, X } from "lucide-react";
import { WidthSyncProvider } from "@/contexts/WidthSyncContext";

const DocumentConverter = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [outputFormat, setOutputFormat] = useState('pdf');
  const [converting, setConverting] = useState(false);
  const [convertedFiles, setConvertedFiles] = useState<Array<{
    file: File;
    result?: any;
    downloadUrl?: string;
    progress?: number;
    error?: string;
  }>>([]);

  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
    setConvertedFiles(selectedFiles.map(file => ({ file })));
  };

  const handleConvert = async () => {
    if (files.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select files to convert",
        variant: "destructive"
      });
      return;
    }

    setConverting(true);

    try {
      await backendConversionService.batchConvert(
        files,
        outputFormat,
        { page_size: 'A4', preserve_formatting: true },
        'document',
        (fileIndex: number, progress: number) => {
          setConvertedFiles(prev => prev.map((item, index) => 
            index === fileIndex ? { ...item, progress } : item
          ));
          
          toast({
            title: `Processing ${fileIndex + 1} of ${files.length}`,
            description: `Converting ${files[fileIndex]?.name}...`,
          });
        },
        (fileIndex: number, result: any) => {
          setConvertedFiles(prev => prev.map((item, index) => 
            index === fileIndex ? { 
              ...item, 
              result, 
              downloadUrl: result.export_url,
              progress: 100
            } : item
          ));
          
          toast({
            title: `File ${fileIndex + 1} completed`,
            description: `${files[fileIndex]?.name} has been converted successfully.`,
          });
        },
        (fileIndex: number, error: string) => {
          setConvertedFiles(prev => prev.map((item, index) => 
            index === fileIndex ? { 
              ...item, 
              error,
              progress: 0
            } : item
          ));
          
          toast({
            title: `File ${fileIndex + 1} failed`,
            description: `${files[fileIndex]?.name}: ${error}`,
            variant: "destructive"
          });
        }
      );
    } catch (error) {
      toast({
        title: "Conversion failed",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive"
      });
    } finally {
      setConverting(false);
    }
  };

  return (
    <WidthSyncProvider>
      <div className="min-h-screen bg-background">
        <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Document Converter" }]} />
        </div>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">Document Converter</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Convert PDF, DOCX, EPUB and other document formats online
              </p>
            </div>

            {/* Quick Convert Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Button variant="outline" className="h-20 flex flex-col gap-2" asChild>
                <a href="/convert/pdf-to-word">
                  <FileText className="w-6 h-6" />
                  <span className="text-sm">PDF to Word</span>
                </a>
              </Button>
              <Button variant="outline" className="h-20 flex flex-col gap-2" asChild>
                <a href="/convert/pdf-to-jpg">
                  <FileText className="w-6 h-6" />
                  <span className="text-sm">PDF to JPG</span>
                </a>
              </Button>
              <Button variant="outline" className="h-20 flex flex-col gap-2" asChild>
                <a href="/convert/docx-to-pdf">
                  <FileText className="w-6 h-6" />
                  <span className="text-sm">DOCX to PDF</span>
                </a>
              </Button>
              <Button variant="outline" className="h-20 flex flex-col gap-2" asChild>
                <a href="/convert/jpg-to-pdf">
                  <FileText className="w-6 h-6" />
                  <span className="text-sm">JPG to PDF</span>
                </a>
              </Button>
            </div>

            <FileUploadZone 
              onFilesSelected={handleFilesSelected}
              acceptedFileTypes=".pdf,.docx,.epub,.jpg,.jpeg,.heic"
              maxFileSize={100 * 1024 * 1024} // 100MB
            />

            {files.length > 0 && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Convert Options</CardTitle>
                  <CardDescription>Choose output format for your documents</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-4">
                    <Label htmlFor="outputFormat" className="min-w-0 flex-shrink-0">
                      Output Format:
                    </Label>
                    <Select value={outputFormat} onValueChange={setOutputFormat}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pdf">PDF</SelectItem>
                        <SelectItem value="docx">DOCX</SelectItem>
                        <SelectItem value="epub">EPUB</SelectItem>
                        <SelectItem value="jpg">JPG</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={handleConvert}
                      disabled={converting}
                      className="ml-auto"
                    >
                      {converting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Converting...
                        </>
                      ) : (
                        'Convert Files'
                      )}
                    </Button>
                  </div>

                  {/* File List */}
                  <div className="space-y-2">
                    {convertedFiles.map((item, index) => {
                      const fileExtension = item.file.name.split('.').pop()?.toLowerCase() || '';
                      const detectedFormat = {
                        extension: fileExtension,
                        mimeType: item.file.type,
                        category: 'document' as const,
                        displayName: fileExtension.toUpperCase()
                      };
                      
                      const outputFormatObj = {
                        extension: outputFormat,
                        mimeType: `application/${outputFormat}`,
                        category: 'document' as const,
                        displayName: outputFormat.toUpperCase()
                      };

                      return (
                        <div key={`${item.file.name}-${index}`} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <FileText className="w-8 h-8 text-muted-foreground" />
                              <div>
                                <p className="font-medium">{item.file.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {(item.file.size / (1024 * 1024)).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {item.error && (
                                <div className="flex items-center gap-1 text-red-600">
                                  <AlertCircle className="w-4 h-4" />
                                  <span className="text-sm">{item.error}</span>
                                </div>
                              )}
                              {item.downloadUrl && (
                                <a
                                  href={item.downloadUrl}
                                  download
                                  className="inline-flex items-center gap-2 px-3 py-1 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90"
                                >
                                  <Download className="w-4 h-4" />
                                  Download
                                </a>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const newFiles = files.filter((_, i) => i !== index);
                                  setFiles(newFiles);
                                  setConvertedFiles(prev => prev.filter((_, i) => i !== index));
                                }}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                          {item.progress !== undefined && item.progress > 0 && item.progress < 100 && (
                            <Progress value={item.progress} className="w-full" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
            </div>
          </div>
        </section>

        <HowToSection type="document" />
        
        <section className="py-16">
          <div className="container px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Convert Any Document</h3>
                <p className="text-muted-foreground">
                  Support PDF, DOCX, EPUB, JPG, and HEIC conversions. Convert your files to various formats quickly and easily.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">High Quality</h3>
                <p className="text-muted-foreground">
                  We use advanced conversion algorithms to ensure your documents maintain their quality and formatting.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Free & Secure</h3>
                <p className="text-muted-foreground">
                  Our Document converter is free and secure. Files are processed safely and automatically deleted after conversion.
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

export default DocumentConverter;