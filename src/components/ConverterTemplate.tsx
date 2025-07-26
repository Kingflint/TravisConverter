import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FileUploadZone } from "@/components/FileUploadZone";
import { AdvancedSettings } from "@/components/AdvancedSettings";
import { HowToSection } from "@/components/HowToSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

interface ConverterConfig {
  title: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  category: string;
  acceptedFileTypes: string;
  maxFileSize: number;
  icon?: React.ReactNode;
}

interface ConverterTemplateProps {
  config: ConverterConfig;
}

export const ConverterTemplate = ({ config }: ConverterTemplateProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [settings, setSettings] = useState({
    outputFormat: config.outputFormat,
    quality: 'high',
    resolution: 'original',
  });

  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: config.title }]} />
        </div>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4">
                {config.icon}
                {config.inputFormat.toUpperCase()} → {config.outputFormat.toUpperCase()}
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
                <h3 className="text-xl font-semibold mb-4">High Quality Conversion</h3>
                <p className="text-muted-foreground">
                  Convert your {config.inputFormat.toUpperCase()} files to {config.outputFormat.toUpperCase()} with the highest quality possible.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Fast & Easy</h3>
                <p className="text-muted-foreground">
                  Simple drag-and-drop interface with batch conversion support for multiple files.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Free & Secure</h3>
                <p className="text-muted-foreground">
                  Your files are processed securely and automatically deleted after conversion.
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