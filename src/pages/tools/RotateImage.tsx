import React, { useState, useRef, useEffect } from 'react';
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { SEOHead } from '@/components/SEOHead';
import { Footer } from "@/components/Footer";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RotateCw, RotateCcw, Download, ArrowRight, RotateCw as ResetIcon } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { BASE_URL } from "@/services/backendConversionService";

interface RotationSettings {
  totalRotation: number;
  straightenAngle: number;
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

const RotateImage = () => {
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const { toast } = useToast();

  const [rotationSettings, setRotationSettings] = useState<RotationSettings>({
    totalRotation: 0,
    straightenAngle: 0,
    outputFormat: 'png'
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const gridTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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
      setRotationSettings(prev => ({
        ...prev,
        totalRotation: 0,
        straightenAngle: 0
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

  const clampRotation = (angle: number): number => {
    return Math.max(-360, Math.min(360, angle));
  };

  const handleRotationChange = (direction: 'cw' | 'ccw') => {
    setRotationSettings(prev => {
      const newRotation = direction === 'cw'
        ? prev.totalRotation + 90
        : prev.totalRotation - 90;
      return { ...prev, totalRotation: clampRotation(newRotation) };
    });
  };

  const handleStraightenChange = (angle: number) => {
    const clampedAngle = Math.max(-45, Math.min(45, angle));
    setRotationSettings(prev => ({ ...prev, straightenAngle: clampedAngle }));

    // Show grid when adjusting straighten
    setShowGrid(true);

    // Clear existing timeout
    if (gridTimeoutRef.current) {
      clearTimeout(gridTimeoutRef.current);
    }

    // Hide grid after 2 seconds of inactivity
    gridTimeoutRef.current = setTimeout(() => {
      setShowGrid(false);
    }, 2000);
  };

  const resetRotation = () => {
    setRotationSettings(prev => ({
      ...prev,
      totalRotation: 0,
      straightenAngle: 0
    }));
  };

  const calculateTotalRotation = () => {
    return rotationSettings.totalRotation + rotationSettings.straightenAngle;
  };

  const getRotationTransform = () => {
    const totalAngle = calculateTotalRotation();
    return `rotate(${totalAngle}deg)`;
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (gridTimeoutRef.current) {
        clearTimeout(gridTimeoutRef.current);
      }
    };
  }, []);

  const handleRotate = async () => {
    if (!uploadedImage) return;

    // Validate rotation settings
    const totalAngle = calculateTotalRotation();
    if (totalAngle === 0) {
      toast({
        title: 'No rotation applied',
        description: 'Please apply some rotation before processing',
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setUploadedImage(prev => prev ? { ...prev, conversionStatus: 'converting' } : null);

    try {
      const formData = new FormData();
      formData.append('file', uploadedImage.file);

      // Convert to clockwise rotations and straighten angle format
      const clockwiseRotations = Math.floor(totalAngle / 90) % 4;
      const straightenAngle = totalAngle - (clockwiseRotations * 90);

      const requestBody = {
        tasks: {
          rotate: {
            options: {
              clockwise_rotations: rotationSettings.totalRotation / 90,
              straighten_angle: rotationSettings.straightenAngle,
              output_format: rotationSettings.outputFormat
            }
          }
        }
      };

      formData.append('input_body', JSON.stringify(requestBody));

      const response = await fetch(`${BASE_URL}/api/image_tools/rotate-image`, {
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

        const direction = totalAngle > 0 ? 'clockwise' : 'counter-clockwise';
        const absAngle = Math.abs(totalAngle);

        toast({
          title: `Image rotated successfully`,
          description: `Rotated by ${absAngle}° ${direction}`,
          variant: "default",
        });
      } else {
        throw new Error(result.message || 'Failed to rotate image');
      }
    } catch (error) {
      console.error('Error rotating image:', error);
      setUploadedImage(prev => prev ? { ...prev, conversionStatus: 'error' } : null);
      toast({
        title: 'Rotation failed',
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
      link.download = `rotated_${uploadedImage.name}`;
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
    setRotationSettings({
      totalRotation: 0,
      straightenAngle: 0,
      outputFormat: 'png'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Only show SEOHead when no image is uploaded */}
      {!uploadedImage && (
        <SEOHead
          title="Rotate Image"
          description="Rotate your images clockwise, counter-clockwise, or straighten them with precision. Free online image rotation tool."
        />
      )}
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Rotate Image" }]} />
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
                              value={rotationSettings.outputFormat}
                              onValueChange={(value) => setRotationSettings(prev => ({ ...prev, outputFormat: value }))}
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
                            style={{ transform: getRotationTransform() }}
                          />
                        </div>

                        {/* Straighten Overlay Grid */}
                        {showGrid && (
                          <div className="absolute inset-0 pointer-events-none">
                            {/* Horizontal lines */}
                            <div className="absolute top-1/4 left-0 right-0 h-px bg-blue-500 opacity-60"></div>
                            <div className="absolute top-1/2 left-0 right-0 h-px bg-blue-500 opacity-60"></div>
                            <div className="absolute top-3/4 left-0 right-0 h-px bg-blue-500 opacity-60"></div>

                            {/* Vertical lines */}
                            <div className="absolute top-0 bottom-0 left-1/4 w-px bg-blue-500 opacity-60"></div>
                            <div className="absolute top-0 bottom-0 left-1/2 w-px bg-blue-500 opacity-60"></div>
                            <div className="absolute top-0 bottom-0 left-3/4 w-px bg-blue-500 opacity-60"></div>

                            {/* Center crosshair */}
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                              <div className="w-4 h-4 border-2 border-red-500 rounded-full opacity-80"></div>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 text-center">
                        <p className="text-sm text-gray-600">
                          Original: {uploadedImage.width} × {uploadedImage.height} • {uploadedImage.size}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Rotation Controls */}
                  <div className="xl:col-span-1">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <h2 className="text-xl font-semibold text-gray-900 mb-6">Rotation Settings</h2>

                      {/* Rotation by Direction */}
                      <div className="mb-6">
                        <Label className="text-sm font-medium text-gray-700 mb-3 block">Rotation by Direction</Label>
                        <div className="flex flex-col gap-3">
                          <Button
                            variant="outline"
                            size="lg"
                            onClick={() => handleRotationChange('ccw')}
                            className="w-full"
                            disabled={isProcessing}
                          >
                            <RotateCcw className="w-5 h-5 mr-2" />
                            Counter Clockwise
                          </Button>
                          <Button
                            variant="outline"
                            size="lg"
                            onClick={() => handleRotationChange('cw')}
                            className="w-full"
                            disabled={isProcessing}
                          >
                            <RotateCw className="w-5 h-5 mr-2" />
                            Clockwise
                          </Button>
                        </div>
                        <div className="mt-2 text-sm text-gray-500">
                          Current: {rotationSettings.totalRotation}° ({rotationSettings.totalRotation > 0 ? 'clockwise' : 'counter-clockwise'})
                        </div>
                      </div>

                      {/* Straighten Tool with Slider */}
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-3">
                          <Label className="text-sm font-medium text-gray-700">Straighten Tool</Label>
                          <span className="text-sm font-semibold text-gray-900">
                            {rotationSettings.straightenAngle}°
                          </span>
                        </div>
                        <div className="relative">
                          <input
                            type="range"
                            min="-45"
                            max="45"
                            step="1"
                            value={rotationSettings.straightenAngle}
                            onChange={(e) => handleStraightenChange(Number(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            disabled={isProcessing}
                            style={{
                              background: `linear-gradient(to right, #ef4444 0%, #ef4444 ${((rotationSettings.straightenAngle + 45) / 90) * 100}%, #e5e7eb ${((rotationSettings.straightenAngle + 45) / 90) * 100}%, #e5e7eb 100%)`,
                              WebkitAppearance: 'none',
                              appearance: 'none'
                            }}
                          />
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>-45°</span>
                            <span>0°</span>
                            <span>+45°</span>
                          </div>
                        </div>
                        {showGrid && (
                          <div className="mt-2 text-xs text-blue-600">
                            Grid overlay active - use to align image
                          </div>
                        )}
                      </div>

                      {/* Total Rotation Display */}
                      <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm font-medium text-gray-700 mb-1">Total Rotation</div>
                        <div className="text-lg font-semibold text-gray-900">
                          {calculateTotalRotation()}°
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-3">
                        <Button
                          onClick={handleRotate}
                          disabled={isProcessing || (rotationSettings.totalRotation === 0 && rotationSettings.straightenAngle === 0)}
                          className="w-full bg-red-600 hover:bg-red-700 text-white"
                        >
                          {isProcessing ? (
                            'Rotating...'
                          ) : (
                            <>
                              <ArrowRight className="w-4 h-4 mr-2" />
                              Rotate Image
                            </>
                          )}
                        </Button>

                        <Button
                          variant="outline"
                          onClick={resetRotation}
                          disabled={isProcessing || (rotationSettings.totalRotation === 0 && rotationSettings.straightenAngle === 0)}
                          className="w-full"
                        >
                          <ResetIcon className="w-4 h-4 mr-2" />
                          Reset Rotation
                        </Button>

                        {uploadedImage?.conversionStatus === 'completed' && uploadedImage.downloadUrl && (
                          <Button
                            variant="outline"
                            onClick={handleDownload}
                            className="w-full"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Rotated Image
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

export default RotateImage;