import { useState, useCallback, useRef, useEffect } from "react";
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from "@/components/ConsistentFileUpload";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toggle } from "@/components/ui/toggle";
import { Image, Upload, RotateCw, ArrowRight, X, Lock, Unlock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BASE_URL } from "@/services/backendConversionService";

interface ResizeSettings {
  method: 'size' | 'percentage' | 'preset';
  width: number;
  height: number;
  widthPercent: number;
  heightPercent: number;
  unit: string;
  isAspectRatioLocked: boolean;
  preset: string;
  presetType: string;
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

const ResizeImage = () => {
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();

  const [resizeSettings, setResizeSettings] = useState<ResizeSettings>({
    method: 'size',
    width: 0,
    height: 0,
    widthPercent: 100,
    heightPercent: 100,
    unit: 'px',
    isAspectRatioLocked: true,
    preset: 'instagram',
    presetType: 'post',
    outputFormat: 'png'
  });



  const units = [
    { value: 'px', label: 'Pixels (px)' },
    { value: 'in', label: 'Inches (in)' },
    { value: 'cm', label: 'Centimeters (cm)' },
    { value: 'mm', label: 'Millimeters (mm)' }
  ];

  const outputFormats = [
    { value: 'png', label: 'PNG' },
    { value: 'jpg', label: 'JPG' },
    { value: 'webp', label: 'WebP' },
    { value: 'gif', label: 'GIF' },
    { value: 'bmp', label: 'BMP' },
    { value: 'tiff', label: 'TIFF' }
  ];

  const socialPresets = [
    { value: 'instagram', label: 'Instagram' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'twitter', label: 'Twitter' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'pinterest', label: 'Pinterest' }
  ];

  const presetTypes = [
    { value: 'post', label: 'Post' },
    { value: 'story', label: 'Story' },
    { value: 'profile', label: 'Profile' },
    { value: 'cover', label: 'Cover' },
    { value: 'ad', label: 'Ad' }
  ];

  const presetDimensions: Record<string, Record<string, { width: number; height: number; ratio: string }>> = {
    instagram: {
      post: { width: 1080, height: 1080, ratio: '1:1' },
      story: { width: 1080, height: 1920, ratio: '9:16' },
      profile: { width: 400, height: 400, ratio: '1:1' }
    },
    facebook: {
      post: { width: 1200, height: 630, ratio: '1.91:1' },
      cover: { width: 851, height: 315, ratio: '2.7:1' },
      profile: { width: 400, height: 400, ratio: '1:1' }
    },
    twitter: {
      post: { width: 1200, height: 675, ratio: '16:9' },
      profile: { width: 400, height: 400, ratio: '1:1' }
    },
    youtube: {
      thumbnail: { width: 1280, height: 720, ratio: '16:9' },
      cover: { width: 2560, height: 1440, ratio: '16:9' }
    },
    linkedin: {
      post: { width: 1200, height: 627, ratio: '1.91:1' },
      cover: { width: 1584, height: 396, ratio: '4:1' }
    },
    pinterest: {
      pin: { width: 1000, height: 1500, ratio: '2:3' }
    }
  };

  const handleFilesSelected = async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return;

    const file = selectedFiles[0];
    setIsUploading(true);

    try {
      // Create a temporary URL for the image
      const imageUrl = URL.createObjectURL(file);

      // Get image metadata
      const img = new window.Image();
      img.src = imageUrl;

      await new Promise((resolve, reject) => {
        img.onload = () => {
          const newImage: UploadedImage = {
            id: crypto.randomUUID(),
            file,
            url: imageUrl,
            name: file.name,
            size: formatFileSize(file.size),
            width: img.naturalWidth,
            height: img.naturalHeight,
            conversionStatus: 'idle'
          };

          setUploadedImage(newImage);



          // Set default resize settings
          setResizeSettings(prev => ({
            ...prev,
            width: img.naturalWidth,
            height: img.naturalHeight
          }));

          resolve(true);
        };
        img.onerror = reject;
      });

      toast({
        title: "Image uploaded successfully",
        description: "Your image is ready for resizing.",
      });

    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.floor(bytes / Math.pow(k, i)) + ' ' + sizes[i];
  };

  const handleResizeMethodChange = (method: 'size' | 'percentage' | 'preset') => {
    if (!uploadedImage) return;

    setResizeSettings(prev => {
      const newSettings = { ...prev, method };

      if (method === 'preset') {
        // Update preset dimensions immediately
        const preset = prev.preset;
        const type = prev.presetType;

        console.log('Setting preset method:', { preset, type });
        console.log('Available presets:', Object.keys(presetDimensions));
        console.log('Available types for preset:', presetDimensions[preset] ? Object.keys(presetDimensions[preset]) : 'none');

        if (presetDimensions[preset] && presetDimensions[preset][type]) {
          const dimensions = presetDimensions[preset][type];
          console.log('Setting dimensions:', dimensions);
          newSettings.width = dimensions.width;
          newSettings.height = dimensions.height;
        } else {
          // Fallback to first available type for this preset
          const availableTypes = presetDimensions[preset] ? Object.keys(presetDimensions[preset]) : [];
          if (availableTypes.length > 0) {
            const fallbackType = availableTypes[0];
            const dimensions = presetDimensions[preset][fallbackType];
            console.log('Using fallback type:', fallbackType, dimensions);
            newSettings.presetType = fallbackType;
            newSettings.width = dimensions.width;
            newSettings.height = dimensions.height;
          }
        }
      } else if (method === 'percentage') {
        // Calculate pixel dimensions from percentages
        const widthPixels = Math.round(uploadedImage.width * (prev.widthPercent / 100));
        const heightPixels = Math.round(uploadedImage.height * (prev.heightPercent / 100));
        newSettings.width = widthPixels;
        newSettings.height = heightPixels;
      } else if (method === 'size') {
        // Keep current width/height values
        // If no values set, use original image dimensions
        if (!prev.width && !prev.height) {
          newSettings.width = uploadedImage.width;
          newSettings.height = uploadedImage.height;
        }
      }

      return newSettings;
    });
  };

  const updatePresetDimensions = () => {
    if (!uploadedImage) return;

    setResizeSettings(prev => {
      const preset = prev.preset;
      const type = prev.presetType;

      if (presetDimensions[preset] && presetDimensions[preset][type]) {
        const dimensions = presetDimensions[preset][type];
        return {
          ...prev,
          width: dimensions.width,
          height: dimensions.height
        };
      }
      return prev;
    });
  };

  const handlePresetChange = (preset: string) => {
    setResizeSettings(prev => {
      const newSettings = { ...prev, preset };

      if (prev.method === 'preset') {
        const type = prev.presetType;

        console.log('Changing preset to:', preset, 'with type:', type);

        if (presetDimensions[preset] && presetDimensions[preset][type]) {
          const dimensions = presetDimensions[preset][type];
          console.log('Setting dimensions for preset change:', dimensions);
          newSettings.width = dimensions.width;
          newSettings.height = dimensions.height;
        } else {
          // Fallback to first available type for this preset
          const availableTypes = presetDimensions[preset] ? Object.keys(presetDimensions[preset]) : [];
          if (availableTypes.length > 0) {
            const fallbackType = availableTypes[0];
            const dimensions = presetDimensions[preset][fallbackType];
            console.log('Using fallback type for preset change:', fallbackType, dimensions);
            newSettings.presetType = fallbackType;
            newSettings.width = dimensions.width;
            newSettings.height = dimensions.height;
          }
        }
      }

      return newSettings;
    });
  };

  const handlePresetTypeChange = (presetType: string) => {
    setResizeSettings(prev => {
      const newSettings = { ...prev, presetType };

      if (prev.method === 'preset') {
        const preset = prev.preset;

        console.log('Changing preset type to:', presetType, 'for preset:', preset);

        if (presetDimensions[preset] && presetDimensions[preset][presetType]) {
          const dimensions = presetDimensions[preset][presetType];
          console.log('Setting dimensions for preset type change:', dimensions);
          newSettings.width = dimensions.width;
          newSettings.height = dimensions.height;
        } else {
          console.log('Preset type not found:', presetType, 'for preset:', preset);
        }
      }

      return newSettings;
    });
  };

  const handleResizeSettingsChange = (field: keyof ResizeSettings, value: number | string | boolean) => {
    if (typeof value === 'number') {
      const newValue = Math.max(0, value);

      if (field === 'width' || field === 'height') {
        if (resizeSettings.isAspectRatioLocked && uploadedImage) {
          const aspectRatio = uploadedImage.width / uploadedImage.height;

          if (field === 'width') {
            setResizeSettings(prev => ({
              ...prev,
              width: newValue,
              height: Math.round(newValue / aspectRatio)
            }));
          } else {
            setResizeSettings(prev => ({
              ...prev,
              height: newValue,
              width: Math.round(newValue * aspectRatio)
            }));
          }
        } else {
          setResizeSettings(prev => ({ ...prev, [field]: newValue }));
        }
      } else if (field === 'widthPercent' || field === 'heightPercent') {
        const clampedValue = Math.max(0, Math.min(100, newValue));

        setResizeSettings(prev => {
          const newSettings = { ...prev };

          if (resizeSettings.isAspectRatioLocked && uploadedImage) {
            if (field === 'widthPercent') {
              newSettings.widthPercent = clampedValue;
              newSettings.heightPercent = clampedValue;
            } else {
              newSettings.heightPercent = clampedValue;
              newSettings.widthPercent = clampedValue;
            }
          } else {
            newSettings[field] = clampedValue;
          }

          // Update pixel dimensions if method is percentage
          if (prev.method === 'percentage' && uploadedImage) {
            newSettings.width = Math.round(uploadedImage.width * (newSettings.widthPercent / 100));
            newSettings.height = Math.round(uploadedImage.height * (newSettings.heightPercent / 100));
          }

          return newSettings;
        });
      }
    } else {
      setResizeSettings(prev => ({ ...prev, [field]: value }));
    }
  };

  const toggleAspectRatioLock = () => {
    setResizeSettings(prev => ({ ...prev, isAspectRatioLocked: !prev.isAspectRatioLocked }));
  };



  const removeImage = () => {
    if (uploadedImage?.url) {
      URL.revokeObjectURL(uploadedImage.url);
    }
    setUploadedImage(null);
  };

  const resetResize = () => {
    if (uploadedImage) {
      setResizeSettings(prev => ({
        ...prev,
        width: uploadedImage.width,
        height: uploadedImage.height,
        widthPercent: 100,
        heightPercent: 100
      }));
    }
  };

  const handleResize = async () => {
    if (!uploadedImage) return;

    // Validate resize settings based on method
    if (resizeSettings.method === 'size' && !resizeSettings.width && !resizeSettings.height) {
      toast({
        title: "Invalid settings",
        description: "Please specify at least width or height for size method.",
        variant: "destructive",
      });
      return;
    }

    if (resizeSettings.method === 'percentage' && (resizeSettings.widthPercent <= 0 || resizeSettings.heightPercent <= 0)) {
      toast({
        title: "Invalid settings",
        description: "Percentage values must be greater than 0.",
        variant: "destructive",
      });
      return;
    }

    // Update status to converting
    setUploadedImage(prev => prev ? { ...prev, conversionStatus: 'converting' } : null);

    try {
      const formData = new FormData();
      formData.append('file', uploadedImage.file);

      const inputBody = {
        tasks: {
          resize: {
            options: {
              method: resizeSettings.method,
              width: resizeSettings.width,
              height: resizeSettings.height,
              width_percent: resizeSettings.widthPercent,
              height_percent: resizeSettings.heightPercent,
              unit: resizeSettings.unit,
              maintain_aspect: resizeSettings.isAspectRatioLocked,
              output_format: resizeSettings.outputFormat
            }
          }
        }
      };

      formData.append('input_body', JSON.stringify(inputBody));

      console.log('Sending resize request:', inputBody);
      console.log('Current resize settings:', resizeSettings);
      console.log('Uploaded image:', uploadedImage);

      const response = await fetch(`${BASE_URL}/api/image_tools/resize-image`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      console.log('Resize response:', result);
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        throw new Error(result.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      if (result.success) {
        setUploadedImage(prev => prev ? {
          ...prev,
          conversionStatus: 'completed',
          downloadUrl: `${BASE_URL}${result.download_url}`
        } : null);

        console.log('Resize result:', result);
        console.log('Result keys:', Object.keys(result));
        console.log('Original size:', result.original_size);
        console.log('New size:', result.new_size);

        // Handle different possible response structures
        let originalWidth, originalHeight, newWidth, newHeight;

        if (result.original_size && typeof result.original_size === 'object') {
          originalWidth = result.original_size.width;
          originalHeight = result.original_size.height;
        } else {
          originalWidth = uploadedImage?.width;
          originalHeight = uploadedImage?.height;
        }

        if (result.new_size && typeof result.new_size === 'object') {
          newWidth = result.new_size.width;
          newHeight = result.new_size.height;
        } else {
          newWidth = resizeSettings.width;
          newHeight = resizeSettings.height;
        }

        // Ensure we have valid numbers
        originalWidth = originalWidth || uploadedImage?.width || 0;
        originalHeight = originalHeight || uploadedImage?.height || 0;
        newWidth = newWidth || resizeSettings.width || 0;
        newHeight = newHeight || resizeSettings.height || 0;

        toast({
          title: "Image resized successfully",
          description: `Resized from ${originalWidth}×${originalHeight} to ${newWidth}×${newHeight} pixels.`,
        });
      } else {
        throw new Error(result.message || 'Resize operation failed');
      }

    } catch (error) {
      console.error('Resize error:', error);
      setUploadedImage(prev => prev ? { ...prev, conversionStatus: 'error' } : null);

      toast({
        title: "Resize failed",
        description: error instanceof Error ? error.message : "Failed to resize image. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    if (uploadedImage?.downloadUrl) {
      const link = document.createElement('a');
      link.href = uploadedImage.downloadUrl;
      link.download = `resized_${uploadedImage.name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const getCurrentPresetInfo = () => {
    const preset = resizeSettings.preset;
    const type = resizeSettings.presetType;

    if (presetDimensions[preset] && presetDimensions[preset][type]) {
      return presetDimensions[preset][type];
    }
    return null;
  };

  const getAvailablePresetTypes = (preset: string) => {
    if (presetDimensions[preset]) {
      return Object.keys(presetDimensions[preset]).map(type => ({
        value: type,
        label: type.charAt(0).toUpperCase() + type.slice(1)
      }));
    }
    return [];
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Only show SEOHead when no image is uploaded */}
      {!uploadedImage && (
        <SEOHead
          title="Resize Image"
          description="Resize and crop images with precision using multiple methods and social media presets."
          keywords="image resize tool, image crop, social media image sizes, online image editor"
        />
      )}
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Resize Image" }]} />
        </div>

        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="max-w-6xl mx-auto">
              {!uploadedImage ? (
                <>
                  <div className="text-center mb-12">
                    <Badge variant="secondary" className="mb-4">
                      <Image className="w-4 h-4 mr-1" />
                      IMAGE TOOL
                    </Badge>
                    <h1 className="text-4xl md:text-5xl font-bold mb-6">Resize Image</h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                      Resize and crop images with precision using multiple methods and social media presets.
                    </p>
                  </div>

                  <ConsistentFileUpload
                    onFilesSelected={handleFilesSelected}
                    acceptedFileTypes="image/*"
                    maxFileSize={50 * 1024 * 1024} // 50MB
                    category="image"
                    allowMultiple={false}
                  />
                </>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Side - Image Canvas (2/3 width) */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Image Information */}
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h2 className="text-lg font-semibold">{uploadedImage.name}</h2>
                        <p className="text-sm text-muted-foreground">
                          {uploadedImage.size} • {uploadedImage.width}×{uploadedImage.height} pixels
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={removeImage}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="w-4 h-4 mr-1" />
                        Remove Image
                      </Button>
                    </div>

                    {/* Image Canvas with Crop Overlay */}
                    <div
                      ref={containerRef}
                      className="relative bg-black rounded-lg overflow-hidden cursor-crosshair"
                      style={{ height: '500px' }}
                    >
                      <img
                        src={uploadedImage.url}
                        alt="Uploaded image"
                        className="w-full h-full object-contain"
                        draggable={false}
                      />


                    </div>

                    {/* Image Info */}
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">
                        Original: {uploadedImage.width}×{uploadedImage.height} pixels
                      </p>
                    </div>

                    {/* Save As (inline) */}
                    <div className="flex items-center space-x-2">
                      <Label htmlFor="output-format" className="whitespace-nowrap">Save as</Label>
                      <Select
                        value={resizeSettings.outputFormat}
                        onValueChange={(value) => setResizeSettings(prev => ({ ...prev, outputFormat: value }))}
                      >
                        <SelectTrigger className="w-28">
                          <SelectValue placeholder="Select output format" />
                        </SelectTrigger>
                        <SelectContent>
                          {outputFormats.map((format) => (
                            <SelectItem key={format.value} value={format.value}>
                              {format.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Right Side - Resize Settings (1/3 width) */}
                  <div className="lg:col-span-1 space-y-6">
                    <div className="bg-card rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg">Image Resize Settings</h3>
                      </div>

                      {/* Resize Method Selection */}
                      <div className="space-y-4 mb-6">
                        <div>
                          <Label className="text-sm font-medium">Resize Method</Label>
                          <div className="grid grid-cols-3 gap-2 mt-2">
                            <Button
                              variant={resizeSettings.method === 'size' ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => handleResizeMethodChange('size')}
                              className="text-xs"
                            >
                              By Size
                            </Button>
                            <Button
                              variant={resizeSettings.method === 'percentage' ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => handleResizeMethodChange('percentage')}
                              className="text-xs"
                            >
                              By %
                            </Button>
                            <Button
                              variant={resizeSettings.method === 'preset' ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => handleResizeMethodChange('preset')}
                              className="text-xs"
                            >
                              Preset
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Method-specific settings */}
                      {resizeSettings.method === 'size' && (
                        <div className="space-y-4">
                          <div>
                            <Label className="text-sm font-medium">Units</Label>
                            <Select
                              value={resizeSettings.unit}
                              onValueChange={(value) => setResizeSettings(prev => ({ ...prev, unit: value }))}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {units.map((unit) => (
                                  <SelectItem key={unit.value} value={unit.value}>
                                    {unit.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="flex items-center space-x-2">
                            <div className="flex-1">
                              <Label htmlFor="width" className="text-sm">Width</Label>
                              <Input
                                id="width"
                                type="number"
                                value={resizeSettings.width}
                                onChange={(e) => handleResizeSettingsChange('width', parseInt(e.target.value) || 0)}
                                min="1"
                                className="mt-1"
                              />
                            </div>
                            <div className="flex-1">
                              <Label htmlFor="height" className="text-sm">Height</Label>
                              <Input
                                id="height"
                                type="number"
                                value={resizeSettings.height}
                                onChange={(e) => handleResizeSettingsChange('height', parseInt(e.target.value) || 0)}
                                min="1"
                                className="mt-1"
                              />
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <Toggle
                              pressed={resizeSettings.isAspectRatioLocked}
                              onPressedChange={toggleAspectRatioLock}
                              size="sm"
                            >
                              {resizeSettings.isAspectRatioLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                            </Toggle>
                            <Label className="text-xs">Maintain aspect ratio</Label>
                          </div>
                        </div>
                      )}

                      {resizeSettings.method === 'percentage' && (
                        <div className="space-y-4">
                          <div>
                            <Label className="text-sm font-medium">Units</Label>
                            <Select
                              value={resizeSettings.unit}
                              onValueChange={(value) => setResizeSettings(prev => ({ ...prev, unit: value }))}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {units.map((unit) => (
                                  <SelectItem key={unit.value} value={unit.value}>
                                    {unit.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="flex items-center space-x-2">
                            <div className="flex-1">
                              <Label htmlFor="width-percent" className="text-sm">Width %</Label>
                              <Input
                                id="width-percent"
                                type="number"
                                value={resizeSettings.widthPercent}
                                onChange={(e) => handleResizeSettingsChange('widthPercent', parseFloat(e.target.value) || 0)}
                                min="0"
                                max="100"
                                step="0.1"
                                className="mt-1"
                              />
                            </div>
                            <div className="flex-1">
                              <Label htmlFor="height-percent" className="text-sm">Height %</Label>
                              <Input
                                id="height-percent"
                                type="number"
                                value={resizeSettings.heightPercent}
                                onChange={(e) => handleResizeSettingsChange('heightPercent', parseFloat(e.target.value) || 0)}
                                min="0"
                                max="100"
                                step="0.1"
                                className="mt-1"
                              />
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <Toggle
                              pressed={resizeSettings.isAspectRatioLocked}
                              onPressedChange={toggleAspectRatioLock}
                              size="sm"
                            >
                              {resizeSettings.isAspectRatioLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                            </Toggle>
                            <Label className="text-xs">Maintain aspect ratio</Label>
                          </div>
                        </div>
                      )}

                      {resizeSettings.method === 'preset' && (
                        <div className="space-y-4">
                          <div>
                            <Label className="text-sm font-medium">Platform</Label>
                            <Select
                              value={resizeSettings.preset}
                              onValueChange={handlePresetChange}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {socialPresets.map((preset) => (
                                  <SelectItem key={preset.value} value={preset.value}>
                                    {preset.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label className="text-sm font-medium">Type</Label>
                            <Select
                              value={resizeSettings.presetType}
                              onValueChange={handlePresetTypeChange}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {getAvailablePresetTypes(resizeSettings.preset).map((type) => (
                                  <SelectItem key={type.value} value={type.value}>
                                    {type.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {getCurrentPresetInfo() && (
                            <div className="p-3 bg-muted rounded-lg">
                              <p className="text-sm font-medium">Preset Info</p>
                              <p className="text-sm">
                                {getCurrentPresetInfo()?.width}×{getCurrentPresetInfo()?.height} pixels
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Aspect ratio: {getCurrentPresetInfo()?.ratio}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="space-y-2 mt-6">
                        <Button
                          onClick={handleResize}
                          disabled={uploadedImage.conversionStatus === 'converting'}
                          className="w-full"
                        >
                          {uploadedImage.conversionStatus === 'converting' ? (
                            <>
                              <RotateCw className="w-4 h-4 mr-2 animate-spin" />
                              Resizing...
                            </>
                          ) : (
                            <>
                              Resize Image
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                          )}
                        </Button>

                        <Button
                          onClick={resetResize}
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          Reset Resize
                        </Button>

                        {/* Download Button */}
                        {uploadedImage.conversionStatus === 'completed' && uploadedImage.downloadUrl && (
                          <Button
                            onClick={handleDownload}
                            variant="outline"
                            className="w-full"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Download Resized Image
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

export default ResizeImage;