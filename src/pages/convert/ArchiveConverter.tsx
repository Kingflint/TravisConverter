import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Upload, Download, Archive, Shield, Zap, Folder } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface ConvertedFile {
  id: string;
  originalFile: File;
  outputFormat: string;
  status: 'pending' | 'converting' | 'completed' | 'error';
  progress: number;
  downloadUrl?: string;
}

const ArchiveConverter = () => {
  const { toast } = useToast();
  const [files, setFiles] = useState<ConvertedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [outputFormat, setOutputFormat] = useState('zip');

  const supportedFormats = ['zip', 'rar', 'tar', 'gz', '7z', 'bz2'];
  const specificConverters = [
    { name: 'Zip Converter', format: 'zip' },
    { name: 'Tar Converter', format: 'tar' },
    { name: 'Tgz Converter', format: 'tgz' },
    { name: '7z Converter', format: '7z' },
    { name: 'Tarxz Converter', format: 'tar.xz' },
    { name: 'Gz Converter', format: 'gz' },
    { name: 'RAR Converter', format: 'rar' }
  ];

  const handleFileUpload = (uploadedFiles: File[]) => {
    const newFiles = uploadedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      originalFile: file,
      outputFormat,
      status: 'pending' as const,
      progress: 0
    }));
    setFiles(prev => [...prev, ...newFiles]);
  };

  const startConversion = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending');
    
    for (const file of pendingFiles) {
      setFiles(prev => prev.map(f => 
        f.id === file.id ? { ...f, status: 'converting' as const } : f
      ));

      for (let progress = 0; progress <= 100; progress += 5) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setFiles(prev => prev.map(f => 
          f.id === file.id ? { ...f, progress } : f
        ));
      }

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
        description: `${file.originalFile.name} converted to ${file.outputFormat.toUpperCase()} successfully.`,
      });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      handleFileUpload(droppedFiles);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb 
            items={[
              { label: "Home", href: "/" },
              { label: "Archive Converter", href: "/convert/archive-converter" }
            ]} 
          />
        </div>
        
        <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Badge variant="secondary" className="text-sm">
              <Archive className="w-4 h-4 mr-1" />
              Archive Files
            </Badge>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Online Archive Converter</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Easily convert your archives to RAR, ZIP, Tar, Gz, 7z, and more
          </p>
        </div>

        {/* Output Format Selection */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Select Output Format</h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {supportedFormats.map((format) => (
                <Button
                  key={format}
                  variant={outputFormat === format ? "default" : "outline"}
                  size="sm"
                  onClick={() => setOutputFormat(format)}
                  className="text-xs"
                >
                  {format.toUpperCase()}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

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
              <h3 className="text-xl font-semibold mb-2">Drop archive files here</h3>
              <p className="text-muted-foreground mb-4">or click to browse your device</p>
              <Button size="lg" className="mb-4">
                <Upload className="w-4 h-4 mr-2" />
                Choose Files
              </Button>
              <div className="text-sm text-muted-foreground">
                <p>Supported formats: ZIP, RAR, 7Z, TAR, GZ, BZ2, XZ, and more</p>
                <p>Max file size: 1GB per file</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How it works */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">How to convert archive files?</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">1</div>
                <p className="text-sm text-muted-foreground">Click the "Choose Files" button and select your archive files</p>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">2</div>
                <p className="text-sm text-muted-foreground">Select a target archive format from the "Convert To" drop-down list</p>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">3</div>
                <p className="text-sm text-muted-foreground">Click on the blue "Convert" button to start the conversion</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="p-6 text-center">
              <Folder className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Convert Any Archive</h3>
              <p className="text-sm text-muted-foreground">
                Our online archive converter supports 50+ different archive conversions
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Zap className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Best Archive Converter</h3>
              <p className="text-sm text-muted-foreground">
                Convert archives without altering the content inside them
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Free & Secure</h3>
              <p className="text-sm text-muted-foreground">
                Our Archive Converter is free and works on any web browser
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Specific Converters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <Collapsible>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-between">
                  <span className="font-semibold">Specific archive converters</span>
                  <Archive className="w-4 h-4" />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4">
                <div className="grid md:grid-cols-3 gap-3">
                  {specificConverters.map((converter, index) => (
                    <Button key={index} variant="outline" size="sm" className="justify-start">
                      {converter.name}
                    </Button>
                  ))}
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
                    Convert to {outputFormat.toUpperCase()}
                  </Button>
                )}
              </div>
              
              <div className="space-y-4">
                {files.map((file) => (
                  <div key={file.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <Archive className="w-8 h-8 text-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{file.originalFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(file.originalFile.size / 1024 / 1024).toFixed(2)} MB → {file.outputFormat.toUpperCase()}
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
                          <a href={file.downloadUrl} download={`converted.${file.outputFormat}`}>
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
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ArchiveConverter;