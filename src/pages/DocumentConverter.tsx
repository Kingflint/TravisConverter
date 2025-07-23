import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FileUploadZone } from "@/components/FileUploadZone";
import { AdvancedSettings } from "@/components/AdvancedSettings";
import { HowToSection } from "@/components/HowToSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { useState } from "react";

const DocumentConverter = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [settings, setSettings] = useState({
    outputFormat: 'pdf',
    quality: 'high',
    pageSize: 'A4',
    orientation: 'portrait'
  });

  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Document Converter" }]} />
        </div>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">Document Converter</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Convert document files online
              </p>
            </div>

            <FileUploadZone 
              onFilesSelected={handleFilesSelected}
              acceptedFileTypes=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.rtf"
              maxFileSize={1024 * 1024 * 1024} // 1GB
            />
            <AdvancedSettings settings={settings} onSettingsChange={setSettings} />
          </div>
        </section>

        <HowToSection type="document" />
        
        <section className="py-16">
          <div className="container px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Convert Any Document</h3>
                <p className="text-muted-foreground">
                  Support more than 40 document conversions. You can convert your files to DOC, PDF, HTML, PPT, ODP, and more.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">High Quality</h3>
                <p className="text-muted-foreground">
                  We use both open source and proprietary software to make sure our conversions are of the highest quality.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Free & Secure</h3>
                <p className="text-muted-foreground">
                  Our Document converter is free and works on any web browser. We guarantee file security and privacy. Files are protected with 256-bit SSL encryption and automatically delete after a few hours.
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

export default DocumentConverter;