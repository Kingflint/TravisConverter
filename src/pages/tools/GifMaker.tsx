import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from "@/components/ConsistentFileUpload";
import { Footer } from "@/components/Footer";
import { WidthSyncProvider } from "@/contexts/WidthSyncContext";
import { Sparkles } from "lucide-react";
import { useState } from "react";

const GifMaker = () => {
  const [files, setFiles] = useState<File[]>([]);

  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
  };

  return (
    <WidthSyncProvider>
      <div className="min-h-screen bg-background">
        <Header />
      
        <main>
          <div className="container px-4">
            <Breadcrumb items={[{ label: "GIF Maker" }]} />
          </div>
          
          <section className="py-16 bg-gradient-subtle">
            <div className="container px-4">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">
                    <Sparkles className="w-8 h-8 mr-2 inline-block" />
                    GIF Maker
                  </h1>
                  <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Create animated GIFs from videos or image sequences with customizable settings.
                  </p>
                </div>

                <ConsistentFileUpload
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes="video/*,image/*"
                  maxFileSize={500 * 1024 * 1024} // 500MB
                  allowMultiple={true}
                  outputFormats={['gif']}
                  defaultOutputFormat="gif"
                />
                
                {files.length > 0 && (
                  <div className="mt-8">
                    {/* GIF conversion settings will go here */}
                  </div>
                )}
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </WidthSyncProvider>
  );
};

export default GifMaker;