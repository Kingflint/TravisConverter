import React from 'react';
import { Header } from '@/components/Header';
import { Breadcrumb } from '@/components/Breadcrumb';
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { UploadedFile } from '@/hooks/useFileUpload';

const WebmToGif = () => {
  const outputFormats = [
    { value: 'gif', label: 'GIF' }
  ];

  const handleConvert = (files: UploadedFile[], outputFormat?: string) => {
    console.log('Converting files:', files, 'to format:', outputFormat);
    // Add your conversion logic here
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Breadcrumb 
          items={[
            { label: 'Home', href: '/' },
            { label: 'Convert', href: '/convert' },
            { label: 'WebM to GIF' }
          ]} 
        />
        
        <div className="grid lg:grid-cols-[1fr_400px] gap-8 mt-8">
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-4">WebM to GIF Converter</h1>
              <p className="text-muted-foreground">
                Convert your WebM video files to animated GIF format with optimized settings.
              </p>
            </div>
            
            <ConsistentFileUpload
              acceptedFormats={['webm']}
              outputFormats={outputFormats}
              onConvert={handleConvert}
              title="Select WebM File"
              subtitle="Drop WebM files here or click to browse"
              maxFileSize={500}
            />
          </div>
          
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-lg border">
              <h3 className="font-semibold mb-4">Optimization Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Quality</label>
                  <select className="w-full mt-1 p-2 border rounded">
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Frame Rate (FPS)</label>
                  <input type="number" className="w-full mt-1 p-2 border rounded" defaultValue="15" min="1" max="30" />
                </div>
                <div>
                  <label className="text-sm font-medium">Dithering</label>
                  <select className="w-full mt-1 p-2 border rounded">
                    <option>Auto</option>
                    <option>None</option>
                    <option>Floyd-Steinberg</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WebmToGif;