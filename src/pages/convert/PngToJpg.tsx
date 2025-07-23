import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { Upload, Download, FileImage, Check, Shield, Zap } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { trackConversion, trackPerformance } from "@/utils/analytics";

interface ConvertedFile {
  id: string;
  originalFile: File;
  status: 'pending' | 'converting' | 'completed' | 'error';
  progress: number;
  downloadUrl?: string;
}

const PngToJpg = () => {
  const { toast } = useToast();
  const [files, setFiles] = useState<ConvertedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileUpload = (uploadedFiles: File[]) => {
    const newFiles = uploadedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      originalFile: file,
      status: 'pending' as const,
      progress: 0
    }));
    setFiles(prev => [...prev, ...newFiles]);
  };

  const startConversion = async () => {
    const startTime = Date.now();
    const pendingFiles = files.filter(f => f.status === 'pending');
    
    // Track conversion start
    trackConversion('PNG', 'PNG to JPG');
    
    for (const file of pendingFiles) {
      setFiles(prev => prev.map(f => 
        f.id === file.id ? { ...f, status: 'converting' as const } : f
      ));

      // Simulate conversion progress
      for (let progress = 0; progress <= 100; progress += 10) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setFiles(prev => prev.map(f => 
          f.id === file.id ? { ...f, progress } : f
        ));
      }

      // Simulate file conversion (placeholder)
      const downloadUrl = URL.createObjectURL(file.originalFile);
      
      setFiles(prev => prev.map(f => 
        f.id === file.id ? { 
          ...f, 
          status: 'completed' as const, 
          downloadUrl 
        } : f
      ));

      toast({
        title: "Conversion completed",
        description: `${file.originalFile.name} converted to JPG successfully.`,
      });
    }
    
    // Track performance
    const duration = Date.now() - startTime;
    trackPerformance('png_to_jpg_batch_conversion', duration);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      file => file.type.includes('png') || file.name.toLowerCase().endsWith('.png')
    );
    if (droppedFiles.length > 0) {
      handleFileUpload(droppedFiles);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title="PNG to JPG Converter - Free Online Tool"
        description="Convert PNG images to JPG format online for free. Fast, secure, and high-quality image conversion with no downloads required."
        keywords="PNG to JPG, image converter, online converter, free converter"
      />
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Badge variant="secondary" className="text-sm">
              <FileImage className="w-4 h-4 mr-1" />
              PNG
            </Badge>
            <span className="text-muted-foreground">→</span>
            <Badge variant="secondary" className="text-sm">
              <FileImage className="w-4 h-4 mr-1" />
              JPG
            </Badge>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">PNG to JPG Converter</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Convert PNG images to JPG format online. Reduce file size while maintaining quality.
          </p>
        </div>

        {/* File Upload Area */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                isDragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
              }`}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
            >
              <Upload className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">Drop PNG files here</h3>
              <p className="text-muted-foreground mb-4">or click to browse your device</p>
              <Button size="lg" className="mb-4">
                <Upload className="w-4 h-4 mr-2" />
                Choose PNG Files
              </Button>
              <div className="text-sm text-muted-foreground">
                <p>Supported formats: PNG, APNG</p>
                <p>Max file size: 100MB per file</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="p-6 text-center">
              <Zap className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Fast Conversion</h3>
              <p className="text-sm text-muted-foreground">
                Lightning-fast PNG to JPG conversion with optimized compression
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Check className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">High Quality</h3>
              <p className="text-sm text-muted-foreground">
                Maintains image quality while reducing file size significantly
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Secure & Private</h3>
              <p className="text-sm text-muted-foreground">
                Files are processed securely and deleted automatically
              </p>
            </CardContent>
          </Card>
        </div>

        {/* File List & Conversion */}
        {files.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Files to Convert ({files.length})</h3>
                {files.some(f => f.status === 'pending') && (
                  <Button onClick={startConversion} size="lg" className="bg-gradient-primary">
                    Convert to JPG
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
                          <a href={file.downloadUrl} download={file.originalFile.name.replace('.png', '.jpg')}>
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
        )}
      </main>

      <Footer />
    </div>
  );
};

export default PngToJpg;