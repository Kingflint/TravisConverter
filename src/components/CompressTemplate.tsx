import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FileUploadZone } from "@/components/FileUploadZone";
import { AdvancedSettings } from "@/components/AdvancedSettings";
import { HowToSection } from "@/components/HowToSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

interface CompressConfig {
  title: string;
  description: string;
  inputFormat: string;
  category: string;
  acceptedFileTypes: string;
  maxFileSize: number;
  icon?: React.ReactNode;
}

interface CompressTemplateProps {
  config: CompressConfig;
}

export const CompressTemplate = ({ config }: CompressTemplateProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [settings, setSettings] = useState({
    compressionLevel: 'medium',
    quality: 80,
    preserveMetadata: true,
  });

  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title={config.title}
        description={config.description}
        keywords={`${config.inputFormat} compressor, file compression, reduce file size, online compression tool`}
      />
      <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Compress" }, { label: config.title }]} />
        </div>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4">
                {config.icon}
                {config.inputFormat.toUpperCase()} Compressor
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">{config.title}</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                {config.description}
              </p>
            </div>

            <FileUploadZone 
              onFilesSelected={handleFilesSelected}
              acceptedFileTypes={config.acceptedFileTypes}
              maxFileSize={config.maxFileSize}
            />
            <AdvancedSettings settings={settings} onSettingsChange={setSettings} />
          </div>
        </section>

        <HowToSection type={config.category as "video" | "audio" | "image" | "document"} />
        
        <section className="py-16">
          <div className="container px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Reduce File Size</h3>
                <p className="text-muted-foreground">
                  Compress your {config.inputFormat.toUpperCase()} files while maintaining quality and reducing storage space.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Batch Compression</h3>
                <p className="text-muted-foreground">
                  Upload multiple files and compress them all at once with our batch processing feature.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Customizable Settings</h3>
                <p className="text-muted-foreground">
                  Adjust compression levels and quality settings to get the perfect balance of size and quality.
                </p>
              </div>
            </div>
          </div>
        </section>

        <FeatureSection />
      </main>

      <Footer />
    </div>
  );
};