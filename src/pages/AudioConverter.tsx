import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from "@/components/ConsistentFileUpload";
import { AudioConversionSettings } from "@/components/AudioConversionSettings";
import { HowToSection } from "@/components/HowToSection";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { WidthSyncProvider } from "@/contexts/WidthSyncContext";

const AudioConverter = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [settings, setSettings] = useState({
    outputFormat: 'mp3',
    quality: 'high',
    sampleRate: '44100',
    bitrate: '320',
    channels: 'stereo'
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
            <Breadcrumb items={[{ label: "Audio Converter" }]} />
          </div>
          
          <section className="py-16 bg-gradient-subtle">
            <div className="container px-4">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">Audio Converter</h1>
                  <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    The best web app to convert audio files online.
                  </p>
                </div>

                <ConsistentFileUpload 
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes="audio/*"
                  maxFileSize={1024 * 1024 * 1024} // 1GB
                />
                
                {files.length > 0 && (
                  <div className="mt-8 flex justify-center">
                    <div className="w-full max-w-4xl">
                      <AudioConversionSettings 
                        inputFormat="mp4"
                        outputFormat={settings.outputFormat}
                        onApply={(payload) => console.log("Audio conversion payload:", payload)}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          <HowToSection type="audio" />
          
          <section className="py-16">
            <div className="container px-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-4">Convert Any Audio</h3>
                  <p className="text-muted-foreground">
                    All in all, this audio converter supports more than 450+ audio conversions to MP3, WAV, AAC, and more.
                  </p>
                </div>
                
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-4">Best Quality</h3>
                  <p className="text-muted-foreground">
                    Easily adjust audio quality, codec, sample rate, and many other settings to achieve the best audio quality.
                  </p>
                </div>
                
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-4">Free & Secure</h3>
                  <p className="text-muted-foreground">
                    This Audio Converter is free and works on any web browser. We guarantee file security and privacy. Files are protected with 256-bit SSL encryption and automatically delete after a few hours.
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

export default AudioConverter;