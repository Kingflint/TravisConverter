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
import { Download, Video, Play, Shield, Zap } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { backendConversionService } from "@/services/backendConversionService";

interface ConvertedFile {
  id: string;
  originalFile: File;
  status: 'pending' | 'converting' | 'completed' | 'error';
  progress: number;
  downloadUrl?: string;
}

const GifToMp4 = () => {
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

        // Use the backend service to convert GIF to MP4
        const result = await backendConversionService.convertFile(file.originalFile, 'mp4');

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
            description: `${file.originalFile.name} converted to MP4 successfully.`,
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
            <Breadcrumb items={[{ label: "GIF to MP4 Converter" }]} />
          </div>
          
          <section className="py-16 bg-gradient-subtle">
            <div className="container px-4">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Badge variant="secondary" className="text-sm">
                      <Play className="w-4 h-4 mr-1" />
                      GIF
                    </Badge>
                    <span className="text-muted-foreground">→</span>
                    <Badge variant="secondary" className="text-sm">
                      <Video className="w-4 h-4 mr-1" />
                      MP4
                    </Badge>
                  </div>
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">GIF to MP4</h1>
                  <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Convert GIF to MP4 online, for free.
                  </p>
                </div>

                <ConsistentFileUpload
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes=".gif"
                  maxFileSize={1024 * 1024 * 1024} // 1GB
                  allowMultiple={false}
                  outputFormats={['mp4']}
                  defaultOutputFormat="mp4"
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
                              Convert to MP4
                            </Button>
                          )}
                        </div>
                        
                        <div className="space-y-4">
                          {files.map((file) => (
                            <div key={file.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                              <Play className="w-8 h-8 text-primary" />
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
                                    <a href={file.downloadUrl} download={file.originalFile.name.replace('.gif', '.mp4')}>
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
                  <h3 className="text-lg font-semibold mb-4">How to Convert GIF to MP4?</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">1</div>
                      <p className="text-sm text-muted-foreground">Click the "Choose GIF Files" button to select your GIF files</p>
                    </div>
                    <div className="text-center">
                      <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">2</div>
                      <p className="text-sm text-muted-foreground">Click on the blue "Convert" button to start the conversion</p>
                    </div>
                    <div className="text-center">
                      <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">3</div>
                      <p className="text-sm text-muted-foreground">When the status change to "Done" click the "Download MP4" button</p>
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
                      Simply upload your GIF files and click convert. We take care of the rest!
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <Video className="w-12 h-12 mx-auto mb-4 text-primary" />
                    <h3 className="font-semibold mb-2">Best Quality</h3>
                    <p className="text-sm text-muted-foreground">
                      Make high-quality MP4 videos that are identical to your original GIF
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
                    <h3 className="font-semibold mb-2">Free & Secure</h3>
                    <p className="text-sm text-muted-foreground">
                      Our GIF to MP4 converter is free and works on any web browser
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* FAQ */}
              <Card className="mb-8">
                <CardContent className="p-6">
                  <Accordion type="single" collapsible>
                    <AccordionItem value="item-1">
                      <AccordionTrigger>Why should I convert GIF to MP4?</AccordionTrigger>
                      <AccordionContent>
                        We all love GIFs but MP4 is much better at compressing lengthy content. So, if file size matters, it makes sense to convert GIF to MP4.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-2">
                      <AccordionTrigger>How to embed MP4?</AccordionTrigger>
                      <AccordionContent>
                        We generate a streamable MP4 that can be embedded using the HTML5 video element. Use the loop attribute to mimic a GIF animation. Your page load times will be much faster due to the smaller mp4 file size.
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>

              {/* Other Tools */}
              <Card className="mb-8">
                <CardContent className="p-6">
                  <Collapsible>
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" className="w-full justify-between">
                        <span className="font-semibold">Other GIF tools by FreeConvert.com</span>
                        <Video className="w-4 h-4" />
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-4">
                      <div className="grid md:grid-cols-2 gap-3">
                        <Button variant="outline" size="sm" className="justify-start">
                          GIF to APNG Converter - Convert GIFs to APNG format easily
                        </Button>
                        <Button variant="outline" size="sm" className="justify-start">
                          MP4 to GIF Converter - Turn MP4 videos into high-quality GIFs
                        </Button>
                        <Button variant="outline" size="sm" className="justify-start">
                          Video to GIF Converter - Quickly convert videos into animated GIFs
                        </Button>
                        <Button variant="outline" size="sm" className="justify-start">
                          GIF Compressor - Compress GIFs while preserving quality
                        </Button>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </WidthSyncProvider>
  );
};

export default GifToMp4;
