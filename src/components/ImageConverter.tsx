import { useState } from "react";
import { Header } from "./Header";
import { Breadcrumb } from "./Breadcrumb";
import { ConsistentFileUpload } from "./ConsistentFileUpload";
import { AdvancedSettings } from "./AdvancedSettings";
import { HowToSection } from "./HowToSection";
import { MobileAppSection } from "./MobileAppSection";
import { FeatureSection } from "./FeatureSection";
import { ConverterCategories } from "./ConverterCategories";
import { Footer } from "./Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { FileImage, Download, X } from "lucide-react";
import { WidthSyncProvider } from "@/contexts/WidthSyncContext";

interface ConvertedFile {
  id: string;
  originalFile: File;
  convertedBlob?: Blob;
  downloadUrl?: string;
  status: 'pending' | 'converting' | 'completed' | 'error';
  progress: number;
  error?: string;
}

const ImageConverter = () => {
  const { toast } = useToast();
  const [files, setFiles] = useState<ConvertedFile[]>([]);
  const [settings, setSettings] = useState({
    outputFormat: 'png',
    pngVariant: 'png-32',
    resizeImage: false,
    resizeMethod: 'percentage',
    width: '',
    height: '',
    enableCompression: false,
    compressionType: 'lossless',
    quality: 100,
    dpi: '',
    colorSpace: 'sRGB',
    transparentBackground: false,
    backgroundColor: '#ffffff',
    autoOrient: false,
    stripMetadata: false,
    rotation: 0,
    enableCropping: false,
    cropX: '',
    cropY: '',
    cropWidth: '',
    cropHeight: ''
  });

  const handleFilesSelected = (selectedFiles: File[]) => {
    const newFiles = selectedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      originalFile: file,
      status: 'pending' as const,
      progress: 0
    }));
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(file => file.id !== id));
  };

  const startConversion = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending');
    
    for (const file of pendingFiles) {
      try {
        setFiles(prev => prev.map(f => 
          f.id === file.id ? { ...f, status: 'converting' as const, progress: 0 } : f
        ));

        for (let progress = 0; progress <= 100; progress += 10) {
          await new Promise(resolve => setTimeout(resolve, 100));
          setFiles(prev => prev.map(f => 
            f.id === file.id ? { ...f, progress } : f
          ));
        }

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = URL.createObjectURL(file.originalFile);
        });

        let { width, height } = img;
        if (settings.resizeImage && settings.width && settings.height) {
          width = parseInt(settings.width);
          height = parseInt(settings.height);
        }

        canvas.width = width;
        canvas.height = height;

        if (ctx) {
          if (!settings.transparentBackground) {
            ctx.fillStyle = settings.backgroundColor;
            ctx.fillRect(0, 0, width, height);
          }
          if (settings.rotation !== 0) {
            ctx.translate(width / 2, height / 2);
            ctx.rotate((settings.rotation * Math.PI) / 180);
            ctx.translate(-width / 2, -height / 2);
          }
          ctx.drawImage(img, 0, 0, width, height);
        }

        const blob = await new Promise<Blob>((resolve) => {
          canvas.toBlob((blob) => {
            resolve(blob!);
          }, `image/${settings.outputFormat}`, settings.quality / 100);
        });

        const downloadUrl = URL.createObjectURL(blob);

        setFiles(prev => prev.map(f => 
          f.id === file.id ? { 
            ...f, 
            status: 'completed' as const, 
            progress: 100,
            convertedBlob: blob,
            downloadUrl 
          } : f
        ));

        toast({
          title: "Conversion completed",
          description: `${file.originalFile.name} has been converted successfully.`,
        });

      } catch (error) {
        setFiles(prev => prev.map(f => 
          f.id === file.id ? { ...f, status: 'error' as const, error: 'Conversion failed' } : f
        ));

        toast({
          title: "Conversion failed",
          description: `Failed to convert ${file.originalFile.name}`,
          variant: "destructive",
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
          <Breadcrumb items={[{ label: "Image Converter" }]} />
        </div>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">Image Converter</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Convert images online, for free.
              </p>
            </div>

            <ConsistentFileUpload 
              onFilesSelected={handleFilesSelected}
              acceptedFileTypes="image/*"
              maxFileSize={1024 * 1024 * 1024} // 1GB
            />
            <AdvancedSettings settings={settings} onSettingsChange={setSettings} />
          </div>
        </section>

        <div className="container px-4 py-8">
          <MobileAppSection />
        </div>

        <HowToSection type="image" />
        
        <section className="py-16">
          <div className="container px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Convert Any Image</h3>
                <p className="text-muted-foreground">
                  Convert more than 800 image formats to JPG, PNG, SVG, GIF, WebP, and more.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Best Quality</h3>
                <p className="text-muted-foreground">
                  We use both open source and proprietary software to make sure our conversions are of the highest quality.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Free & Secure</h3>
                <p className="text-muted-foreground">
                  Our Image converter is free and works on any web browser. We guarantee file security and privacy. Files are protected with 256-bit SSL encryption and automatically delete after a few hours.
                </p>
              </div>
            </div>
          </div>
        </section>

        <FeatureSection />
        <ConverterCategories />

        {files.length > 0 && (
          <section className="py-8">
            <div className="container px-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold">Files to Convert ({files.length})</h3>
                    <Button variant="outline" size="sm" onClick={() => setFiles([])} className="text-destructive">
                      <X className="w-4 h-4 mr-2" />Clear All
                    </Button>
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
                              <a href={file.downloadUrl} download>
                                <Download className="w-4 h-4 mr-2" />Download
                              </a>
                            </Button>
                          )}
                          <Button variant="outline" size="sm" onClick={() => removeFile(file.id)}>
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    {files.some(f => f.status === 'pending') && (
                      <div className="flex justify-center pt-4">
                        <Button onClick={startConversion} size="lg" className="bg-gradient-primary">
                          Convert {files.filter(f => f.status === 'pending').length} Files
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}
      </main>

        <Footer />
      </div>
    </WidthSyncProvider>
  );
};

export default ImageConverter;