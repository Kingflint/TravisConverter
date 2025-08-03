import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from "@/components/ConsistentFileUpload";
import { AdvancedSettings } from "@/components/AdvancedSettings";
import { HowToSection } from "@/components/HowToSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { WidthSyncProvider } from "@/contexts/WidthSyncContext";

const ImageConverter = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [settings, setSettings] = useState({
    outputFormat: 'jpg',
    quality: 'high',
    resolution: 'original',
  });

  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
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
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">Online Image Converter</h1>
                  <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Convert your images to JPG, PNG, WEBP, and more formats with high quality.
                  </p>
                </div>

                <ConsistentFileUpload 
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes="image/*"
                  maxFileSize={50 * 1024 * 1024} // 50MB
                />
                
                {files.length > 0 && (
                  <div className="mt-8">
                    <AdvancedSettings settings={settings} onSettingsChange={setSettings} />
                  </div>
                )}
              </div>
            </div>
          </section>

          <HowToSection type="image" />
          
          <section className="py-16">
            <div className="container px-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-4">Convert Any Image</h3>
                  <p className="text-muted-foreground">
                    Convert more than 100 image formats including JPG, PNG, WEBP, HEIC, SVG, and more.
                  </p>
                </div>
                
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-4">Best Image Quality</h3>
                  <p className="text-muted-foreground">
                    Maintain the highest quality during conversion with advanced compression algorithms.
                  </p>
                </div>
                
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-4">Free & Secure</h3>
                  <p className="text-muted-foreground">
                    Your images are processed securely and automatically deleted after conversion.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <FeatureSection />
        </main>

        <Footer />
      </div>
    </WidthSyncProvider>
  );
};

export default ImageConverter;