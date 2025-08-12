import React, { useState, useRef, useEffect } from 'react';
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { SEOHead } from '@/components/SEOHead';
import { Footer } from "@/components/Footer";
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FlipHorizontal, ArrowUpDown, Download, ArrowRight, RotateCw as ResetIcon } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { BASE_URL } from "@/services/backendConversionService";

interface FlipSettings {
  flipHorizontal: boolean;
  flipVertical: boolean;
  outputFormat: string;
}

interface UploadedImage {
  id: string;
  file: File;
  url: string;
  name: string;
  size: string;
  width: number;
  height: number;
  conversionStatus?: 'idle' | 'converting' | 'completed' | 'error';
  downloadUrl?: string;
}

const FlipImage = () => {
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const { toast } = useToast();

  const [flipSettings, setFlipSettings] = useState<FlipSettings>({
    flipHorizontal: false,
    flipVertical: false,
    outputFormat: 'png'
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFilesSelected = async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return;
    const file = selectedFiles[0];

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid file type',
        description: 'Please select a valid image file (PNG, JPG, WebP, etc.)',
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      toast({
        title: 'File too large',
        description: 'Please select an image smaller than 50MB',
        variant: "destructive",
      });
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const newImage: UploadedImage = {
        id: Date.now().toString(),
        file,
        url,
        name: file.name,
        size: formatFileSize(file.size),
        width: img.naturalWidth,
        height: img.naturalHeight,
        conversionStatus: 'idle'
      };
      setUploadedImage(newImage);
      setFlipSettings(prev => ({
        ...prev,
        flipHorizontal: false,
        flipVertical: false
      }));
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      toast({
        title: 'Invalid image file',
        description: 'The selected file could not be loaded as an image',
        variant: "destructive",
      });
    };

    img.src = url;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFlipHorizontal = () => {
    setFlipSettings(prev => ({
      ...prev,
      flipHorizontal: !prev.flipHorizontal
    }));
  };

  const handleFlipVertical = () => {
    setFlipSettings(prev => ({
      ...prev,
      flipVertical: !prev.flipVertical
    }));
  };

  const resetFlips = () => {
    setFlipSettings(prev => ({
      ...prev,
      flipHorizontal: false,
      flipVertical: false
    }));
  };

  const getFlipTransform = () => {
    const transforms = [];
    if (flipSettings.flipHorizontal) {
      transforms.push('scaleX(-1)');
    }
    if (flipSettings.flipVertical) {
      transforms.push('scaleY(-1)');
    }
    return transforms.join(' ');
  };

  const handleFlip = async () => {
    if (!uploadedImage) return;

    // Validate flip settings
    if (!flipSettings.flipHorizontal && !flipSettings.flipVertical) {
      toast({
        title: 'No flip applied',
        description: 'Please apply some flip before processing',
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setUploadedImage(prev => prev ? { ...prev, conversionStatus: 'converting' } : null);

    try {
      const formData = new FormData();
      formData.append('file', uploadedImage.file);

      const requestBody = {
        tasks: {
          flip: {
            options: {
              flip_horizontal: flipSettings.flipHorizontal,
              flip_vertical: flipSettings.flipVertical,
              output_format: flipSettings.outputFormat
            }
          }
        }
      };

      formData.append('input_body', JSON.stringify(requestBody));

      const response = await fetch(`${BASE_URL}/api/image_tools/flip-image`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        setUploadedImage(prev => prev ? {
          ...prev,
          conversionStatus: 'completed',
          downloadUrl: `${BASE_URL}${result.download_url}`
        } : null);

        const flipTypes = [];
        if (flipSettings.flipHorizontal) flipTypes.push('horizontal');
        if (flipSettings.flipVertical) flipTypes.push('vertical');

        toast({
          title: `Image flipped successfully`,
          description: `Flipped ${flipTypes.join(' and ')}`,
          variant: "default",
        });
      } else {
        throw new Error(result.message || 'Failed to flip image');
      }
    } catch (error) {
      console.error('Error flipping image:', error);
      setUploadedImage(prev => prev ? { ...prev, conversionStatus: 'error' } : null);
      toast({
        title: 'Flip failed',
        description: error instanceof Error ? error.message : 'Please try again or contact support.',
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (uploadedImage?.downloadUrl) {
      const link = document.createElement('a');
      link.href = uploadedImage.downloadUrl;
      link.download = `flipped_${uploadedImage.name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const removeImage = () => {
    if (uploadedImage?.url) {
      URL.revokeObjectURL(uploadedImage.url);
    }
    setUploadedImage(null);
    setFlipSettings({
      flipHorizontal: false,
      flipVertical: false,
      outputFormat: 'png'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Only show SEOHead when no image is uploaded */}
      {!uploadedImage && (
        <SEOHead
          title="Flip Image"
          description="Flip your images horizontally or vertically to create mirror effects. Free online image flip tool."
        />
      )}
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Flip Image" }]} />
        </div>

        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="max-w-6xl mx-auto">

              {!uploadedImage ? (
                <ConsistentFileUpload
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes="image/*"
                  allowMultiple={false}
                />
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  {/* Image Preview */}
                  <div className="xl:col-span-2">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-gray-900">Image Preview</h2>
                        <div className="flex items-center gap-4">
                          {/* Save As (inline) */}
                          <div className="flex items-center space-x-2">
                            <Label htmlFor="output-format" className="whitespace-nowrap">Save as</Label>
                            <Select
                              value={flipSettings.outputFormat}
                              onValueChange={(value) => setFlipSettings(prev => ({ ...prev, outputFormat: value }))}
                            >
                              <SelectTrigger className="w-28">
                                <SelectValue placeholder="Select output format" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="png">PNG</SelectItem>
                                <SelectItem value="jpg">JPG</SelectItem>
                                <SelectItem value="webp">WebP</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={removeImage}
                            className="text-red-600 hover:text-red-700"
                          >
                            Remove Image
                          </Button>
                        </div>
                      </div>

                      {/* Fixed Square Preview Container - 600x600px */}
                      <div className="relative bg-gray-100 rounded-lg overflow-hidden" style={{ width: '600px', height: '600px', margin: '0 auto' }}>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <img
                            src={uploadedImage.url}
                            alt="Uploaded image"
                            className="max-w-full max-h-full object-contain transition-transform duration-300"
                            style={{ transform: getFlipTransform() }}
                          />
                        </div>
                      </div>

                      <div className="mt-4 text-center">
                        <p className="text-sm text-gray-600">
                          Original: {uploadedImage.width} × {uploadedImage.height} • {uploadedImage.size}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Flip Controls */}
                  <div className="xl:col-span-1">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <h2 className="text-xl font-semibold text-gray-900 mb-6">Flip Settings</h2>

                      {/* Flip Controls */}
                      <div className="mb-6">
                        <Label className="text-sm font-medium text-gray-700 mb-3 block">Flip Direction</Label>
                        <div className="flex flex-col gap-3">
                          <Button
                            variant={flipSettings.flipHorizontal ? "default" : "outline"}
                            size="lg"
                            onClick={handleFlipHorizontal}
                            className="w-full"
                            disabled={isProcessing}
                          >
                            <FlipHorizontal className="w-5 h-5 mr-2" />
                            Flip Horizontally
                          </Button>
                          <Button
                            variant={flipSettings.flipVertical ? "default" : "outline"}
                            size="lg"
                            onClick={handleFlipVertical}
                            className="w-full"
                            disabled={isProcessing}
                          >
                            <ArrowUpDown className="w-5 h-5 mr-2" />
                            Flip Vertically
                          </Button>
                        </div>
                      </div>

                      {/* Current Flip Status */}
                      <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm font-medium text-gray-700 mb-1">Current Flips</div>
                        <div className="text-sm text-gray-900">
                          {!flipSettings.flipHorizontal && !flipSettings.flipVertical ? (
                            <span className="text-gray-500">No flips applied</span>
                          ) : (
                            <div className="space-y-1">
                              {flipSettings.flipHorizontal && (
                                <div className="flex items-center">
                                  <FlipHorizontal className="w-4 h-4 mr-2 text-blue-600" />
                                  <span>Horizontal flip applied</span>
                                </div>
                              )}
                              {flipSettings.flipVertical && (
                                <div className="flex items-center">
                                  <ArrowUpDown className="w-4 h-4 mr-2 text-blue-600" />
                                  <span>Vertical flip applied</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-3">
                        <Button
                          onClick={handleFlip}
                          disabled={isProcessing || (!flipSettings.flipHorizontal && !flipSettings.flipVertical)}
                          className="w-full bg-red-600 hover:bg-red-700 text-white"
                        >
                          {isProcessing ? (
                            'Flipping...'
                          ) : (
                            <>
                              <ArrowRight className="w-4 h-4 mr-2" />
                              Flip Image
                            </>
                          )}
                        </Button>

                        <Button
                          variant="outline"
                          onClick={resetFlips}
                          disabled={isProcessing || (!flipSettings.flipHorizontal && !flipSettings.flipVertical)}
                          className="w-full"
                        >
                          <ResetIcon className="w-4 h-4 mr-2" />
                          Reset Flips
                        </Button>

                        {uploadedImage?.conversionStatus === 'completed' && uploadedImage.downloadUrl && (
                          <Button
                            variant="outline"
                            onClick={handleDownload}
                            className="w-full"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Flipped Image
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default FlipImage;