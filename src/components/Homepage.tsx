import { useState, useEffect } from "react";
import { Header } from "./Header";
import { FileUploadZone } from "./FileUploadZone";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { ChevronDown, FileText, Globe, Shield } from "lucide-react";
import { FileConversionItem, ConversionFile } from "./FileConversionItem";
import { detectFileFormat, formatFileSize } from "@/utils/formatDetection";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Homepage = () => {
  const [conversionFiles, setConversionFiles] = useState<ConversionFile[]>([]);
  const { toast } = useToast();

  const handleFilesSelected = (selectedFiles: File[]) => {
    const newConversionFiles: ConversionFile[] = selectedFiles.map(file => {
      const inputFormat = detectFileFormat(file);
      if (!inputFormat) {
        toast({
          title: "Unsupported file format",
          description: `File "${file.name}" is not supported for conversion.`,
          variant: "destructive",
        });
        return null;
      }

      return {
        id: crypto.randomUUID(),
        file,
        inputFormat,
        status: 'pending' as const,
        progress: 0,
        settings: {
          quality: 90,
          dpi: 300,
          compression: 'medium',
          orientation: 'portrait',
          colorSpace: 'rgb',
          preserveMetadata: false,
          resolution: '1920x1080',
          bitrate: inputFormat.category === 'audio' ? 320 : 1000,
        },
      };
    }).filter(Boolean) as ConversionFile[];

    setConversionFiles(prev => [...prev, ...newConversionFiles]);
  };

  const handleUpdateFile = (id: string, updates: Partial<ConversionFile>) => {
    setConversionFiles(prev => 
      prev.map(file => file.id === id ? { ...file, ...updates } : file)
    );
  };

  const handleRemoveFile = (id: string) => {
    setConversionFiles(prev => prev.filter(file => file.id !== id));
  };

  const handleStartConversion = async (id: string) => {
    const file = conversionFiles.find(f => f.id === id);
    if (!file || !file.outputFormat) return;

    try {
      // Update status to uploading
      handleUpdateFile(id, { status: 'uploading', progress: 0 });

      // Create conversion job in database
      const { data: job, error: jobError } = await supabase
        .from('conversion_jobs' as any)
        .insert({
          file_name: file.file.name,
          original_format: file.inputFormat.extension,
          target_format: file.outputFormat.extension,
          status: 'queued'
        })
        .select()
        .single();

      if (jobError) throw jobError;

      // Simulate upload progress
      for (let progress = 0; progress <= 100; progress += 10) {
        await new Promise(resolve => setTimeout(resolve, 200));
        handleUpdateFile(id, { progress });
      }

      // Upload file to storage
      const fileName = `${Date.now()}-${file.file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('original-files')
        .upload(fileName, file.file);

      if (uploadError) throw uploadError;

      // Update job with file path
      await supabase
        .from('conversion_jobs' as any)
        .update({ original_file_path: fileName })
        .eq('id', (job as any).id);

      // Update status to queued
      handleUpdateFile(id, { status: 'queued', progress: 0 });

      // Start conversion via edge function
      const { data: conversionResult, error: conversionError } = await supabase.functions.invoke('convert-file', {
        body: {
          jobId: (job as any).id,
          inputFormat: file.inputFormat.extension,
          outputFormat: file.outputFormat.extension,
          originalFilePath: fileName,
          settings: file.settings
        }
      });

      if (conversionError) throw conversionError;

      // Poll for completion (simulate real-time updates)
      const pollInterval = setInterval(async () => {
        const { data: updatedJob } = await supabase
          .from('conversion_jobs' as any)
          .select('*')
          .eq('id', (job as any).id)
          .single();

        if (updatedJob) {
          if ((updatedJob as any).status === 'converting') {
            // Simulate progress
            const currentFile = conversionFiles.find(f => f.id === id);
            const newProgress = Math.min((currentFile?.progress || 0) + 15, 90);
            handleUpdateFile(id, { status: 'converting', progress: newProgress });
          } else if ((updatedJob as any).status === 'completed') {
            clearInterval(pollInterval);
            
            // Get download URL
            const { data: { publicUrl } } = supabase.storage
              .from('converted-files')
              .getPublicUrl((updatedJob as any).converted_file_path);

            handleUpdateFile(id, { 
              status: 'completed', 
              progress: 100,
              downloadUrl: publicUrl 
            });

            toast({
              title: "Conversion completed",
              description: `${file.file.name} has been converted successfully.`,
            });
          } else if ((updatedJob as any).status === 'error') {
            clearInterval(pollInterval);
            handleUpdateFile(id, { 
              status: 'error', 
              errorMessage: (updatedJob as any).error_message || 'Conversion failed' 
            });

            toast({
              title: "Conversion failed",
              description: (updatedJob as any).error_message || 'An error occurred during conversion.',
              variant: "destructive",
            });
          }
        }
      }, 2000);

      // Set timeout to clear interval after 5 minutes
      setTimeout(() => clearInterval(pollInterval), 300000);

    } catch (error) {
      console.error('Conversion error:', error);
      handleUpdateFile(id, { 
        status: 'error', 
        errorMessage: error instanceof Error ? error.message : 'Unknown error occurred' 
      });

      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : 'Failed to start conversion.',
        variant: "destructive",
      });
    }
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
                Easily convert files from one format to another, online.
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

        {/* File Conversion Queue */}
        {conversionFiles.length > 0 && (
          <section className="py-8 bg-muted/30">
            <div className="container px-4">
              <div className="max-w-6xl mx-auto">
                <h2 className="text-2xl font-semibold mb-6 text-foreground">
                  File Conversion Queue
                </h2>
                <div className="space-y-4">
                  {conversionFiles.map((file) => (
                    <FileConversionItem
                      key={file.id}
                      conversionFile={file}
                      onUpdateFile={handleUpdateFile}
                      onRemoveFile={handleRemoveFile}
                      onStartConversion={handleStartConversion}
                    />
                  ))}
                </div>
                <div className="mt-6 flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    {conversionFiles.length} file{conversionFiles.length !== 1 ? 's' : ''} in queue
                  </p>
                  <Button 
                    variant="outline" 
                    onClick={() => setConversionFiles([])}
                    disabled={conversionFiles.some(f => f.status === 'converting' || f.status === 'uploading')}
                  >
                    Clear All
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Features Section */}
        <section className="py-16">
          <div className="container px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                  <FileText className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-4 text-foreground">Convert Any File</h3>
                <p className="text-muted-foreground leading-relaxed">
                  FreeConvert supports more than 1500 file conversions. 
                  You can convert videos, images, audio files, or e-books. 
                  The conversion is handled online, so you don't need 
                  to install any tools on your device.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                  <Globe className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-4 text-foreground">Works Anywhere</h3>
                <p className="text-muted-foreground leading-relaxed">
                  FreeConvert is an online file converter. So it works on 
                  Windows, Mac, Linux, or any mobile device. All major 
                  browsers are supported, and there's no need to install 
                  any software.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                  <Shield className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-4 text-foreground">Privacy Guaranteed</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We know that file security and privacy are important to you. 
                  That is why we use 256-bit SSL encryption when handling 
                  uploaded files. We'll never look at or take ownership of your content.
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