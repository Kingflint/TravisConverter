import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FileUploadZone } from "@/components/FileUploadZone";
import { VideoConversionSettings } from "@/components/VideoConversionSettings";
import { HowToSection } from "@/components/HowToSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { useState } from "react";

const VideoConverter = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [settings, setSettings] = useState({
    outputFormat: 'mp4',
    quality: 'high',
    resolution: 'original',
    fps: 'original',
    codec: 'h264',
    bitrate: 'auto'
  });

  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
  };

  const handleDownload = async () => {
    try {
      const response = await fetch("https://9439c8e75ff6.ngrok-free.app/export/videos/6e6f45cb-b3eb-4ce4-a8c8-7c47dd48b3bc.mp4?ngrok-skip-browser-warning=true");
      
      if (!response.ok) {
        throw new Error(`Download failed: ${response.status}`);
      }
      
      const blob = await response.blob();

      // Create a temporary link element to trigger download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = "filename.mp4";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Video Converter" }]} />
        </div>

        <a 
          href="https://9439c8e75ff6.ngrok-free.app/export/videos/6e6f45cb-b3eb-4ce4-a8c8-7c47dd48b3bc.mp4?ngrok-skip-browser-warning=true"
          download="filename.mp4"
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
        >
          Download 
        </a>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">Online Video Converter</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Easily convert your videos to MP4, MOV, MKV, and more.
              </p>
            </div>

            <FileUploadZone 
              onFilesSelected={handleFilesSelected}
              acceptedFileTypes="video/*"
              maxFileSize={1024 * 1024 * 1024} // 1GB
            />
            
            {files.length > 0 && (
              <div className="mt-8">
                <VideoConversionSettings 
                  inputFormat="mp4"
                  outputFormat={settings.outputFormat}
                  onApply={(payload) => console.log("Video conversion payload:", payload)}
                />
              </div>
            )}
          </div>
        </section>

        <HowToSection type="video" />
        
        <section className="py-16">
          <div className="container px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Convert Any Video</h3>
                <p className="text-muted-foreground">
                  Convert more than 60 video formats to popular video extensions such as MP4, MKV, WebM, AVI, and more.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Best Video Converter</h3>
                <p className="text-muted-foreground">
                  Convert videos in the highest quality. You can adjust video bitrate, resolution, and many other settings to achieve the best video quality.
                </p>
              </div>
              
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Free & Secure</h3>
                <p className="text-muted-foreground">
                  Our Video Converter is free and works on any web browser. We guarantee file security and privacy. Files are protected with 256-bit SSL encryption and automatically delete after a few hours.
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

export default VideoConverter;