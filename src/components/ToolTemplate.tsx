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

interface ToolConfig {
  title: string;
  description: string;
  inputFormat: string;
  category: string;
  acceptedFileTypes: string;
  maxFileSize: number;
  icon?: React.ReactNode;
}

interface ToolTemplateProps {
  config: ToolConfig;
}

export const ToolTemplate = ({ config }: ToolTemplateProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [settings, setSettings] = useState({
    outputFormat: config.inputFormat,
    quality: 'high',
    resolution: 'original',
  });

  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title={config.title}
        description={config.description}
        keywords={`${config.inputFormat} tool, file editing, online tool, ${config.category} editor`}
      />
      <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: config.title }]} />
        </div>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4">
                {config.icon}
                {config.inputFormat.toUpperCase()} Tool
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
                <h3 className="text-xl font-semibold mb-4">Professional Results</h3>
                <p className="text-muted-foreground">
                  Use our advanced {config.title.toLowerCase()} tool to achieve professional-quality results.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Easy to Use</h3>
                <p className="text-muted-foreground">
                  Simple interface with powerful features makes file editing accessible to everyone.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Fast Processing</h3>
                <p className="text-muted-foreground">
                  Quick processing with real-time preview to see your changes instantly.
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