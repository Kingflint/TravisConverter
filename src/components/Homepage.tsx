import { useState, useEffect } from "react";
import { Header } from "./Header";
import { FileUploadZone } from "./FileUploadZone";
import { UploadedFileItem } from "./UploadedFileItem";
import { Footer } from "./Footer";
import { Button } from "@/components/ui/button";
import { ChevronDown, FileText, Globe, Shield } from "lucide-react";
import { detectFileFormat, formatFileSize, FileFormat } from "@/utils/formatDetection";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface UploadedFile {
  id: string;
  file: File;
  detectedFormat: FileFormat;
  selectedOutputFormat?: FileFormat;
}

const Homepage = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const { toast } = useToast();

  const handleFilesSelected = (selectedFiles: File[]) => {
    const newUploadedFiles: UploadedFile[] = selectedFiles.map(file => {
      const detectedFormat = detectFileFormat(file);
      if (!detectedFormat) {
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
        detectedFormat,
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

  const handleFormatSelect = (fileId: string, outputFormat: FileFormat) => {
    setUploadedFiles(prev =>
      prev.map(file =>
        file.id === fileId ? { ...file, selectedOutputFormat: outputFormat } : file
      )
    );
  };

  const handleRemoveFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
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

        {/* Uploaded Files Section */}
        {uploadedFiles.length > 0 && (
          <section className="py-8 bg-muted/30">
            <div className="container px-4">
              <div className="max-w-6xl mx-auto">
                <h2 className="text-2xl font-semibold mb-6 text-foreground">
                  Ready for Conversion
                </h2>
                <div className="space-y-4">
                  {uploadedFiles.map((uploadedFile) => (
                    <UploadedFileItem
                      key={uploadedFile.id}
                      file={uploadedFile.file}
                      detectedFormat={uploadedFile.detectedFormat}
                      onRemove={() => handleRemoveFile(uploadedFile.id)}
                      onFormatSelect={(outputFormat) => handleFormatSelect(uploadedFile.id, outputFormat)}
                    />
                  ))}
                </div>
                <div className="mt-6 flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''} ready for conversion
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setUploadedFiles([])}
                    >
                      Clear All
                    </Button>
                    <Button 
                      disabled={!uploadedFiles.some(f => f.selectedOutputFormat)}
                      className="bg-primary hover:bg-primary-hover"
                    >
                      Convert Files
                    </Button>
                  </div>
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