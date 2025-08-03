import { useState } from "react";
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from "@/components/ConsistentFileUpload";
import { Footer } from "@/components/Footer";
import { WidthSyncProvider } from "@/contexts/WidthSyncContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Download, FileImage, Play, Shield, Zap } from "lucide-react";
import { backendConversionService } from "@/services/backendConversionService";

interface ConvertedFile {
  id: string;
  originalFile: File;
  status: 'pending' | 'converting' | 'completed' | 'error';
  progress: number;
  downloadUrl?: string;
}

const ApngToGif = () => {
  const { toast } = useToast();
  const [files, setFiles] = useState<ConvertedFile[]>([]);

  const handleFilesSelected = (selectedFiles: File[]) => {
    const newFiles = selectedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      originalFile: file,
      status: 'pending' as const,
      progress: 0
    }));
    setFiles(prev => [...prev, ...newFiles]);
  };

  const startConversion = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending');
    
    for (const file of pendingFiles) {
      try {
        // Set status to converting
        setFiles(prev => prev.map(f => 
          f.id === file.id ? { ...f, status: 'converting' as const, progress: 0 } : f
        ));

        // Use the backend service to convert APNG to GIF
        const result = await backendConversionService.convertToGif(file.originalFile, {
          fps: 15,
          width: 500,
          height: 400,
          loop_count: 0,
          transparency: true,
          optimize_background: true
        });

        if (result.success && result.export_url) {
          setFiles(prev => prev.map(f => 
            f.id === file.id ? { 
              ...f, 
              status: 'completed' as const, 
              progress: 100,
              downloadUrl: result.export_url 
            } : f
          ));

          toast({
            title: "Conversion completed",
            description: `${file.originalFile.name} converted to GIF successfully.`,
          });
        } else {
          throw new Error(result.error || 'Conversion failed');
        }
      } catch (error) {
        console.error('Conversion error:', error);
        setFiles(prev => prev.map(f => 
          f.id === file.id ? { 
            ...f, 
            status: 'error' as const, 
            progress: 0 
          } : f
        ));

        toast({
          title: "Conversion failed",
          description: error instanceof Error ? error.message : 'An error occurred during conversion.',
          variant: "destructive"
        });
      }
    }
  };

  return (
    <WidthSyncProvider>
      <div className="min-h-screen bg-background">
        <Header />
        
        <main>
          <div className="container px-4">
            <Breadcrumb items={[{ label: "APNG to GIF Converter" }]} />
          </div>
          
          <section className="py-16 bg-gradient-subtle">
            <div className="container px-4">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Badge variant="secondary" className="text-sm">
                      <Play className="w-4 h-4 mr-1" />
                      APNG
                    </Badge>
                    <span className="text-muted-foreground">→</span>
                    <Badge variant="secondary" className="text-sm">
                      <Play className="w-4 h-4 mr-1" />
                      GIF
                    </Badge>
                  </div>
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">APNG to GIF Converter</h1>
                  <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Quickest way to convert APNG (Animated PNG) to GIF format with preserved animation quality.
                  </p>
                </div>

                <ConsistentFileUpload
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes=".apng,.png"
                  maxFileSize={50 * 1024 * 1024} // 50MB
                  allowMultiple={false}
                  outputFormats={['gif']}
                  defaultOutputFormat="gif"
                />

                {files.length > 0 && (
                  <div className="mt-8">
                    {/* File List & Conversion */}
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-lg font-semibold">Files to Convert ({files.length})</h3>
                          {files.some(f => f.status === 'pending') && (
                            <Button onClick={startConversion} size="lg" className="bg-gradient-primary">
                              Convert to GIF
                            </Button>
                          )}
                        </div>
                        
                        <div className="space-y-4">
                          {files.map((file) => (
                            <div key={file.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                              <FileImage className="w-8 h-8 text-primary" />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">{file.originalFile.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {(file.originalFile.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                                {file.status === 'converting' && <Progress value={file.progress} className="mt-2" />}
                              </div>
                              <div className="flex items-center space-x-2">
                                <Badge variant={
                                  file.status === 'completed' ? 'default' :
                                  file.status === 'error' ? 'destructive' :
                                  file.status === 'converting' ? 'secondary' : 'outline'
                                }>
                                  {file.status === 'pending' && 'Ready'}
                                  {file.status === 'converting' && 'Converting...'}
                                  {file.status === 'completed' && 'Completed'}
                                  {file.status === 'error' && 'Error'}
                                </Badge>
                                {file.status === 'completed' && file.downloadUrl && (
                                  <Button size="sm" asChild>
                                    <a href={file.downloadUrl} download={file.originalFile.name.replace(/\.(apng|png)$/, '.gif')}>
                                      <Download className="w-4 h-4 mr-2" />Download
                                    </a>
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* How it works */}
          <div className="container px-4 py-16">
            <div className="max-w-4xl mx-auto">
              <Card className="mb-8">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">How to Convert APNG to GIF?</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">1</div>
                      <p className="text-sm text-muted-foreground">Select your APNG files by clicking the "Choose APNG Files" button.</p>
                    </div>
                    <div className="text-center">
                      <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">2</div>
                      <p className="text-sm text-muted-foreground">Click the "Convert" button to start the conversion.</p>
                    </div>
                    <div className="text-center">
                      <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">3</div>
                      <p className="text-sm text-muted-foreground">Download the converted GIF file by clicking on the "Download GIF" button.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Features */}
              <div className="grid md:grid-cols-3 gap-6 mb-12">
                <Card>
                  <CardContent className="p-6 text-center">
                    <Play className="w-12 h-12 mx-auto mb-4 text-primary" />
                    <h3 className="font-semibold mb-2">Animation Preserved</h3>
                    <p className="text-sm text-muted-foreground">
                      Perfectly convert APNG files while preserving animation quality and loop count
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <Zap className="w-12 h-12 mx-auto mb-4 text-primary" />
                    <h3 className="font-semibold mb-2">Best Quality</h3>
                    <p className="text-sm text-muted-foreground">
                      Perfectly convert your APNG to GIF while preserving original animation quality
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
                    <h3 className="font-semibold mb-2">Free & Secure</h3>
                    <p className="text-sm text-muted-foreground">
                      This APNG to GIF converter is free and works on any web browser
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </WidthSyncProvider>
  );
};

export default ApngToGif;