import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { Upload, Download, Video, Play, Shield, Zap } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { backendConversionService } from "@/services/backendConversionService";

interface ConvertedFile {
  id: string;
  originalFile: File;
  status: 'pending' | 'converting' | 'completed' | 'error';
  progress: number;
  downloadUrl?: string;
}

const Mp4ToGif = () => {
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
    const pendingFiles = files.filter(f => f.status === 'pending');
    
    for (const file of pendingFiles) {
      try {
        // Set status to converting
        setFiles(prev => prev.map(f => 
          f.id === file.id ? { ...f, status: 'converting' as const, progress: 0 } : f
        ));

        // Use the backend service to convert MP4 to GIF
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

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      file => file.name.toLowerCase().endsWith('.mp4')
    );
    if (droppedFiles.length > 0) {
      handleFileUpload(droppedFiles);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Badge variant="secondary" className="text-sm">
              <Video className="w-4 h-4 mr-1" />
              MP4
            </Badge>
            <span className="text-muted-foreground">→</span>
            <Badge variant="secondary" className="text-sm">
              <Play className="w-4 h-4 mr-1" />
              GIF
            </Badge>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">MP4 to GIF Converter</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Best tool to convert MP4 to GIF animations online, for free.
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
              <h3 className="text-xl font-semibold mb-2">Drop MP4 files here</h3>
              <p className="text-muted-foreground mb-4">or click to browse your device</p>
              <Button size="lg" className="mb-4" onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.mp4,video/mp4';
                input.multiple = true;
                input.onchange = (e) => {
                  const target = e.target as HTMLInputElement;
                  if (target.files) {
                    const selectedFiles = Array.from(target.files).filter(
                      file => file.name.toLowerCase().endsWith('.mp4')
                    );
                    if (selectedFiles.length > 0) {
                      handleFileUpload(selectedFiles);
                    }
                  }
                };
                input.click();
              }}>
                <Upload className="w-4 h-4 mr-2" />
                Choose Files
              </Button>
              <div className="text-sm text-muted-foreground">
                <p>Max file size 1GB. Sign Up for more</p>
                <p>By uploading, you agree to our Terms of Use</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How it works */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">How to Convert MP4 to GIF?</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">1</div>
                <p className="text-sm text-muted-foreground">Click the "Choose Files" button and select your MP4 video.</p>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">2</div>
                <p className="text-sm text-muted-foreground">Click the "Convert to GIF" button to create the GIF.</p>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">3</div>
                <p className="text-sm text-muted-foreground">When the status change to "Done", click the "Download GIF" button</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="p-6 text-center">
              <Zap className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Easy to Use</h3>
              <p className="text-sm text-muted-foreground">
                Simply upload your MP4 file and select your trim. Our MP4 to GIF tool can convert even large MP4 files to GIF in just a few seconds!
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Play className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Best Quality</h3>
              <p className="text-sm text-muted-foreground">
                Create best quality GIF animations from your MP4 videos using our FPS (Frames Per Second) and GIF size features.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Free & Secure</h3>
              <p className="text-sm text-muted-foreground">
                Our MP4 to GIF converter is free and works on any browser. Plus, we use 256-bit SSL encryption and remove your files after a few hours for privacy
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Settings */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <Collapsible>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-between">
                  <span className="font-semibold">MP4 to GIF Settings</span>
                  <Video className="w-4 h-4" />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Here's how you can get the best results with our MP4 to GIF converter</h4>
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li><strong>1. Trim Start:</strong> Use this if you want to convert your MP4 to GIF starting from a specific position of the video. Leave empty to convert MP4 to GIF from the beginning of the video.</li>
                      <li><strong>2. Trim End:</strong> Use this if you want to convert your MP4 to GIF up to a specific position in the video.</li>
                      <li><strong>3. FPS Higher:</strong> FPS (Frames Per Second) creates a high-quality "video-like" GIF.</li>
                      <li><strong>4. Width:</strong> Specify the GIF width in pixels.</li>
                      <li><strong>5. Copy Position:</strong> You can easily specify the GIF start and end position using these buttons. Simply play the video to the position you like and use these buttons to copy the position.</li>
                    </ul>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </CardContent>
        </Card>

        {/* Other Tools */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <Collapsible>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-between">
                  <span className="font-semibold">Other GIF tools by FreeConvert.com</span>
                  <Play className="w-4 h-4" />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4">
                <div className="grid md:grid-cols-2 gap-3">
                  <Button variant="outline" size="sm" className="justify-start">
                    GIF to APNG Converter - Convert GIFs to APNG format easily.
                  </Button>
                  <Button variant="outline" size="sm" className="justify-start">
                    GIF to MP4 Converter - Convert GIFs to MP4 for better playback.
                  </Button>
                  <Button variant="outline" size="sm" className="justify-start">
                    Video to GIF Converter - Quickly convert videos into animated GIFs.
                  </Button>
                  <Button variant="outline" size="sm" className="justify-start">
                    GIF Compressor - Compress GIFs while preserving quality.
                  </Button>
                  <Button variant="outline" size="sm" className="justify-start">
                    GIF Maker - Create high-quality GIFs from images.
                  </Button>
                  <Button variant="outline" size="sm" className="justify-start">
                    GIF to PNG Converter - Extract individual PNG frames from GIFs.
                  </Button>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </CardContent>
        </Card>

        {/* File List & Conversion */}
        {files.length > 0 && (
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
                    <Video className="w-8 h-8 text-primary" />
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
                          <a href={file.downloadUrl} download={file.originalFile.name.replace('.mp4', '.gif')}>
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

export default Mp4ToGif;
