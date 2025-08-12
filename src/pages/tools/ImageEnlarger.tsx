import React, { useState, useRef, useEffect } from 'react';
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { SEOHead } from '@/components/SEOHead';
import { Footer } from "@/components/Footer";
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ZoomIn, Download, ArrowRight, RotateCw as ResetIcon, Lock, Unlock } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { BASE_URL } from "@/services/backendConversionService";

interface EnlargeSettings {
  scaleMethod: 'percentage' | 'dimensions';
  scalePercentage: number;
  targetWidth: number;
  targetHeight: number;
  isAspectRatioLocked: boolean;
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

const ImageEnlarger = () => {
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const { toast } = useToast();

  const [enlargeSettings, setEnlargeSettings] = useState<EnlargeSettings>({
    scaleMethod: 'percentage',
    scalePercentage: 100,
    targetWidth: 0,
    targetHeight: 0,
    isAspectRatioLocked: true,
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

      // Initialize target dimensions based on original image
      setEnlargeSettings(prev => ({
        ...prev,
        targetWidth: img.naturalWidth,
        targetHeight: img.naturalHeight,
        scalePercentage: 100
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

  const handleScaleMethodChange = (method: 'percentage' | 'dimensions') => {
    setEnlargeSettings(prev => ({
      ...prev,
      scaleMethod: method
    }));
  };

  const handleScalePercentageChange = (percentage: number) => {
    const clampedPercentage = Math.max(33, Math.min(400, percentage));
    setEnlargeSettings(prev => ({
      ...prev,
      scalePercentage: clampedPercentage
    }));

    // Update target dimensions based on percentage
    if (uploadedImage) {
      const newWidth = Math.round((uploadedImage.width * clampedPercentage) / 100);
      const newHeight = Math.round((uploadedImage.height * clampedPercentage) / 100);
      setEnlargeSettings(prev => ({
        ...prev,
        targetWidth: newWidth,
        targetHeight: newHeight
      }));
    }
  };

  const handleDimensionChange = (dimension: 'width' | 'height', value: number) => {
    if (!uploadedImage) return;

    const clampedValue = Math.max(1, value);

    if (dimension === 'width') {
      setEnlargeSettings(prev => ({
        ...prev,
        targetWidth: clampedValue
      }));

      // Update height if aspect ratio is locked
      if (enlargeSettings.isAspectRatioLocked) {
        const aspectRatio = uploadedImage.width / uploadedImage.height;
        const newHeight = Math.round(clampedValue / aspectRatio);
        setEnlargeSettings(prev => ({
          ...prev,
          targetHeight: newHeight
        }));
      }
    } else {
      setEnlargeSettings(prev => ({
        ...prev,
        targetHeight: clampedValue
      }));

      // Update width if aspect ratio is locked
      if (enlargeSettings.isAspectRatioLocked) {
        const aspectRatio = uploadedImage.width / uploadedImage.height;
        const newWidth = Math.round(clampedValue * aspectRatio);
        setEnlargeSettings(prev => ({
          ...prev,
          targetWidth: newWidth
        }));
      }
    }

    // Update percentage based on new dimensions
    const newPercentage = Math.round((clampedValue / (dimension === 'width' ? uploadedImage.width : uploadedImage.height)) * 100);
    setEnlargeSettings(prev => ({
      ...prev,
      scalePercentage: newPercentage
    }));
  };

  const toggleAspectRatioLock = () => {
    setEnlargeSettings(prev => ({
      ...prev,
      isAspectRatioLocked: !prev.isAspectRatioLocked
    }));
  };

  const resetEnlargeSettings = () => {
    if (uploadedImage) {
      setEnlargeSettings(prev => ({
        ...prev,
        scalePercentage: 100,
        targetWidth: uploadedImage.width,
        targetHeight: uploadedImage.height
      }));
    }
  };

  const getPreviewTransform = () => {
    if (!uploadedImage) return '';

    const scaleX = enlargeSettings.targetWidth / uploadedImage.width;
    const scaleY = enlargeSettings.targetHeight / uploadedImage.height;

    return `scale(${scaleX}, ${scaleY})`;
  };

  const handleEnlarge = async () => {
    if (!uploadedImage) return;

    // Validate enlarge settings
    if (enlargeSettings.targetWidth <= 0 || enlargeSettings.targetHeight <= 0) {
      toast({
        title: 'Invalid dimensions',
        description: 'Please set valid target dimensions',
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
          enlarge: {
            options: {
              target_width: enlargeSettings.targetWidth,
              target_height: enlargeSettings.targetHeight,
              scale_percentage: enlargeSettings.scalePercentage,
              preserve_aspect_ratio: enlargeSettings.isAspectRatioLocked,
              output_format: enlargeSettings.outputFormat
            }
          }
        }
      };

      formData.append('input_body', JSON.stringify(requestBody));

      const response = await fetch(`${BASE_URL}/api/image_tools/enlarge-image`, {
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

        const scaleFactor = enlargeSettings.scalePercentage / 100;
        toast({
          title: `Image enlarged successfully`,
          description: `Enlarged to ${enlargeSettings.targetWidth}×${enlargeSettings.targetHeight} (${scaleFactor.toFixed(2)}x)`,
          variant: "default",
        });
      } else {
        throw new Error(result.message || 'Failed to enlarge image');
      }
    } catch (error) {
      console.error('Error enlarging image:', error);
      setUploadedImage(prev => prev ? { ...prev, conversionStatus: 'error' } : null);
      toast({
        title: 'Enlarge failed',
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
      link.download = `enlarged_${uploadedImage.name}`;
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
    setEnlargeSettings({
      scaleMethod: 'percentage',
      scalePercentage: 100,
      targetWidth: 0,
      targetHeight: 0,
      isAspectRatioLocked: true,
      outputFormat: 'png'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Only show SEOHead when no image is uploaded */}
      {!uploadedImage && (
        <SEOHead
          title="Enlarge Image"
          description="Enlarge your images with high-quality scaling. Increase image resolution while maintaining quality and aspect ratio."
        />
      )}
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Enlarge Image" }]} />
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
                              value={enlargeSettings.outputFormat}
                              onValueChange={(value) => setEnlargeSettings(prev => ({ ...prev, outputFormat: value }))}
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
                            style={{ transform: getPreviewTransform() }}
                          />
                        </div>
                      </div>

                      <div className="mt-4 text-center">
                        <p className="text-sm text-gray-600">
                          Original: {uploadedImage.width} × {uploadedImage.height} • {uploadedImage.size}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          Target: {enlargeSettings.targetWidth} × {enlargeSettings.targetHeight} • {enlargeSettings.scalePercentage}%
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Enlarge Controls */}
                  <div className="xl:col-span-1">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <h2 className="text-xl font-semibold text-gray-900 mb-6">Enlarge Settings</h2>

                      {/* Scale Method Selection */}
                      <div className="mb-6">
                        <Label className="text-sm font-medium text-gray-700 mb-3 block">Scale Method</Label>
                        <div className="flex gap-2">
                          <Button
                            variant={enlargeSettings.scaleMethod === 'percentage' ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleScaleMethodChange('percentage')}
                            className="flex-1"
                          >
                            As Percentage
                          </Button>
                          <Button
                            variant={enlargeSettings.scaleMethod === 'dimensions' ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleScaleMethodChange('dimensions')}
                            className="flex-1"
                          >
                            As Dimensions
                          </Button>
                        </div>
                      </div>

                      {/* Percentage-based Scaling */}
                      {enlargeSettings.scaleMethod === 'percentage' && (
                        <div className="mb-6">
                          <div className="flex items-center justify-between mb-3">
                            <Label className="text-sm font-medium text-gray-700">Scale Percentage</Label>
                            <span className="text-sm font-semibold text-gray-900">
                              {enlargeSettings.scalePercentage}%
                            </span>
                          </div>
                          <div className="relative">
                            <input
                              type="range"
                              min="33"
                              max="400"
                              step="1"
                              value={enlargeSettings.scalePercentage}
                              onChange={(e) => handleScalePercentageChange(Number(e.target.value))}
                              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                              disabled={isProcessing}
                              style={{
                                background: `linear-gradient(to right, #ef4444 0%, #ef4444 ${((enlargeSettings.scalePercentage - 33) / 367) * 100}%, #e5e7eb ${((enlargeSettings.scalePercentage - 33) / 367) * 100}%, #e5e7eb 100%)`,
                                WebkitAppearance: 'none',
                                appearance: 'none'
                              }}
                            />
                            <div className="flex justify-between text-xs text-gray-500 mt-1">
                              <span>33%</span>
                              <span>100%</span>
                              <span>400%</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Dimension-based Scaling */}
                      {enlargeSettings.scaleMethod === 'dimensions' && (
                        <div className="mb-6">
                          <Label className="text-sm font-medium text-gray-700 mb-3 block">Target Dimensions</Label>
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <div className="flex-1">
                                <Label className="text-xs text-gray-600 block mb-1">Width</Label>
                                <Input
                                  type="number"
                                  value={enlargeSettings.targetWidth}
                                  onChange={(e) => handleDimensionChange('width', Number(e.target.value))}
                                  disabled={isProcessing}
                                  className="w-full"
                                />
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={toggleAspectRatioLock}
                                className="mt-6"
                                disabled={isProcessing}
                              >
                                {enlargeSettings.isAspectRatioLocked ? (
                                  <Lock className="w-4 h-4" />
                                ) : (
                                  <Unlock className="w-4 h-4" />
                                )}
                              </Button>
                              <div className="flex-1">
                                <Label className="text-xs text-gray-600 block mb-1">Height</Label>
                                <Input
                                  type="number"
                                  value={enlargeSettings.targetHeight}
                                  onChange={(e) => handleDimensionChange('height', Number(e.target.value))}
                                  disabled={isProcessing}
                                  className="w-full"
                                />
                              </div>
                            </div>
                            <div className="text-xs text-gray-500">
                              {enlargeSettings.isAspectRatioLocked ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Current Settings Display */}
                      <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm font-medium text-gray-700 mb-1">Enlarge Preview</div>
                        <div className="text-sm text-gray-900 space-y-1">
                          <div>Original: {uploadedImage.width} × {uploadedImage.height}</div>
                          <div>Target: {enlargeSettings.targetWidth} × {enlargeSettings.targetHeight}</div>
                          <div>Scale: {enlargeSettings.scalePercentage}% ({enlargeSettings.scalePercentage / 100}x)</div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-3">
                        <Button
                          onClick={handleEnlarge}
                          disabled={isProcessing || (enlargeSettings.targetWidth === uploadedImage.width && enlargeSettings.targetHeight === uploadedImage.height)}
                          className="w-full bg-red-600 hover:bg-red-700 text-white"
                        >
                          {isProcessing ? (
                            'Enlarging...'
                          ) : (
                            <>
                              <ZoomIn className="w-4 h-4 mr-2" />
                              Enlarge Image
                            </>
                          )}
                        </Button>

                        <Button
                          variant="outline"
                          onClick={resetEnlargeSettings}
                          disabled={isProcessing || (enlargeSettings.targetWidth === uploadedImage.width && enlargeSettings.targetHeight === uploadedImage.height)}
                          className="w-full"
                        >
                          <ResetIcon className="w-4 h-4 mr-2" />
                          Reset Settings
                        </Button>

                        {uploadedImage?.conversionStatus === 'completed' && uploadedImage.downloadUrl && (
                          <Button
                            variant="outline"
                            onClick={handleDownload}
                            className="w-full"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Enlarged Image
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

export default ImageEnlarger;