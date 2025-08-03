import React from 'react';
import { Header } from '@/components/Header';
import { Breadcrumb } from '@/components/Breadcrumb';
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { UploadedFile } from '@/hooks/useFileUpload';

const ImageToGif = () => {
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
            { label: 'Image to GIF' }
          ]} 
        />
        
        <div className="grid lg:grid-cols-[1fr_400px] gap-8 mt-8">
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-4">Image to GIF Converter</h1>
              <p className="text-muted-foreground">
                Convert multiple images into an animated GIF. Upload images in the order you want them to appear.
              </p>
            </div>
            
            <ConsistentFileUpload
              acceptedFormats={['jpg', 'jpeg', 'png', 'bmp', 'webp']}
              outputFormats={outputFormats}
              onConvert={handleConvert}
              title="Select Image Files"
              subtitle="Drop image files here or click to browse"
              maxFileSize={50}
            />
          </div>
          
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-lg border">
              <h3 className="font-semibold mb-4">Animation Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Frame Duration (ms)</label>
                  <input type="number" className="w-full mt-1 p-2 border rounded" defaultValue="500" min="100" max="5000" />
                </div>
                <div>
                  <label className="text-sm font-medium">Loop</label>
                  <select className="w-full mt-1 p-2 border rounded">
                    <option>Infinite</option>
                    <option>Once</option>
                    <option>Custom</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Size</label>
                  <select className="w-full mt-1 p-2 border rounded">
                    <option>Original</option>
                    <option>Small (300px)</option>
                    <option>Medium (600px)</option>
                    <option>Large (1000px)</option>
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

export default ImageToGif;
