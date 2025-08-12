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

interface CropSettings {
  width: number;
  height: number;
  positionX: number;
  positionY: number;
  isAspectRatioLocked: boolean;
  aspectRatio: string;
  outputFormat: string;
}

interface CropOverlay {
  x: number;
  y: number;
  width: number;
  height: number;
  isDragging: boolean;
  isResizing: boolean;
  resizeHandle: string | null;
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

const CropImage = () => {
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();

  const [cropSettings, setCropSettings] = useState<CropSettings>({
    width: 0,
    height: 0,
    positionX: 0,
    positionY: 0,
    isAspectRatioLocked: false,
    aspectRatio: 'free',
    outputFormat: 'png'
  });

  const [cropOverlay, setCropOverlay] = useState<CropOverlay>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    isDragging: false,
    isResizing: false,
    resizeHandle: null
  });

  const outputFormats = [
    { value: 'png', label: 'PNG' },
    { value: 'jpg', label: 'JPG' },
    { value: 'webp', label: 'WebP' },
    { value: 'gif', label: 'GIF' },
    { value: 'bmp', label: 'BMP' },
    { value: 'tiff', label: 'TIFF' }
  ];

  const aspectRatios = [
    { value: 'free', label: 'Free' },
    { value: '1:1', label: 'Square (1:1)' },
    { value: '4:3', label: 'Standard (4:3)' },
    { value: '16:9', label: 'Widescreen (16:9)' },
    { value: '3:2', label: 'Photo (3:2)' },
    { value: '9:16', label: 'Portrait (9:16)' },
    { value: '1.91:1', label: 'Facebook Post (1.91:1)' },
    { value: '2.7:1', label: 'Facebook Cover (2.7:1)' },
    { value: '2:3', label: 'Pinterest Pin (2:3)' },
    { value: '4:1', label: 'LinkedIn Cover (4:1)' }
  ];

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

          // Set default crop settings to center of image
          const defaultWidth = Math.min(800, img.naturalWidth);
          const defaultHeight = Math.min(600, img.naturalHeight);
          const defaultX = Math.floor((img.naturalWidth - defaultWidth) / 2);
          const defaultY = Math.floor((img.naturalHeight - defaultHeight) / 2);

          setCropSettings(prev => ({
            ...prev,
            width: defaultWidth,
            height: defaultHeight,
            positionX: defaultX,
            positionY: defaultY
          }));

          // Set default crop overlay
          setCropOverlay({
            x: defaultX,
            y: defaultY,
            width: defaultWidth,
            height: defaultHeight,
            isDragging: false,
            isResizing: false,
            resizeHandle: null
          });

          resolve(true);
        };
        img.onerror = reject;
      });

      toast({
        title: "Image uploaded successfully",
        description: "Your image is ready for cropping.",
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

  const handleAspectRatioChange = (ratio: string) => {
    if (!uploadedImage) return;

    setCropSettings(prev => {
      const newSettings = { ...prev, aspectRatio: ratio };

      if (ratio === 'free') {
        newSettings.isAspectRatioLocked = false;
      } else {
        newSettings.isAspectRatioLocked = true;
        // Calculate new dimensions based on aspect ratio
        const [widthRatio, heightRatio] = ratio.split(':').map(Number);
        const aspectRatio = widthRatio / heightRatio;

        // Calculate the maximum possible crop area that fits within image bounds
        const maxWidth = Math.max(MIN_CROP_SIZE, uploadedImage.width - prev.positionX);
        const maxHeight = Math.max(MIN_CROP_SIZE, uploadedImage.height - prev.positionY);

        // Calculate dimensions that maintain aspect ratio and fit within bounds
        let newWidth, newHeight;

        // Try to fit the aspect ratio within the available space
        const widthFromHeight = Math.round(maxHeight * aspectRatio);
        const heightFromWidth = Math.round(maxWidth / aspectRatio);

        if (widthFromHeight <= maxWidth) {
          // Height constraint is more limiting
          newWidth = widthFromHeight;
          newHeight = maxHeight;
        } else {
          // Width constraint is more limiting
          newWidth = maxWidth;
          newHeight = heightFromWidth;
        }

        // Ensure minimum size
        newWidth = Math.max(MIN_CROP_SIZE, newWidth);
        newHeight = Math.max(MIN_CROP_SIZE, newHeight);

        // Ensure we don't exceed maximum bounds
        newWidth = Math.min(newWidth, maxWidth);
        newHeight = Math.min(newHeight, maxHeight);

        newSettings.width = newWidth;
        newSettings.height = newHeight;

        // Update crop overlay
        setCropOverlay(prevOverlay => ({
          ...prevOverlay,
          width: newWidth,
          height: newHeight
        }));
      }

      return newSettings;
    });
  };



  const handleCropSettingsChange = (field: keyof CropSettings, value: number | string | boolean) => {
    if (!uploadedImage) return;

    if (typeof value === 'number') {
      const newValue = Math.max(0, value);

      if (field === 'width' || field === 'height') {
        setCropSettings(prev => {
          const newSettings = { ...prev };

          if (field === 'width') {
            // Constrain width to image bounds
            const maxWidth = Math.max(MIN_CROP_SIZE, uploadedImage.width - prev.positionX);
            newSettings.width = Math.min(newValue, maxWidth);

            if (prev.isAspectRatioLocked && prev.aspectRatio !== 'free') {
              const [widthRatio, heightRatio] = prev.aspectRatio.split(':').map(Number);
              const aspectRatio = widthRatio / heightRatio;
              const newHeight = Math.round(newSettings.width / aspectRatio);

              // Check if new height would exceed image bounds
              const maxHeight = uploadedImage.height - prev.positionY;
              if (newHeight > maxHeight) {
                // Adjust both dimensions to fit within bounds while maintaining aspect ratio
                const heightFromWidth = Math.round(maxWidth / aspectRatio);
                const widthFromHeight = Math.round(maxHeight * aspectRatio);

                if (heightFromWidth <= maxHeight) {
                  // Width constraint is more limiting
                  newSettings.width = maxWidth;
                  newSettings.height = heightFromWidth;
                } else {
                  // Height constraint is more limiting
                  newSettings.width = widthFromHeight;
                  newSettings.height = maxHeight;
                }
              } else {
                newSettings.height = newHeight;
              }
            }
          } else {
            // Constrain height to image bounds
            const maxHeight = Math.max(MIN_CROP_SIZE, uploadedImage.height - prev.positionY);
            newSettings.height = Math.min(newValue, maxHeight);

            if (prev.isAspectRatioLocked && prev.aspectRatio !== 'free') {
              const [widthRatio, heightRatio] = prev.aspectRatio.split(':').map(Number);
              const aspectRatio = widthRatio / heightRatio;
              const newWidth = Math.round(newSettings.height * aspectRatio);

              // Check if new width would exceed image bounds
              const maxWidth = uploadedImage.width - prev.positionX;
              if (newWidth > maxWidth) {
                // Adjust both dimensions to fit within bounds while maintaining aspect ratio
                const heightFromWidth = Math.round(maxWidth / aspectRatio);
                const widthFromHeight = Math.round(maxHeight * aspectRatio);

                if (heightFromWidth <= maxHeight) {
                  // Width constraint is more limiting
                  newSettings.width = maxWidth;
                  newSettings.height = heightFromWidth;
                } else {
                  // Height constraint is more limiting
                  newSettings.width = widthFromHeight;
                  newSettings.height = maxHeight;
                }
              } else {
                newSettings.width = newWidth;
              }
            }
          }

          // Update crop overlay
          setCropOverlay(prevOverlay => ({
            ...prevOverlay,
            width: newSettings.width,
            height: newSettings.height
          }));

          return newSettings;
        });
      } else if (field === 'positionX') {
        const maxX = Math.max(0, uploadedImage.width - cropSettings.width);
        const clampedValue = Math.max(0, Math.min(newValue, maxX));

        setCropSettings(prev => ({ ...prev, positionX: clampedValue }));
        setCropOverlay(prev => ({ ...prev, x: clampedValue }));
      } else if (field === 'positionY') {
        const maxY = Math.max(0, uploadedImage.height - cropSettings.height);
        const clampedValue = Math.max(0, Math.min(newValue, maxY));

        setCropSettings(prev => ({ ...prev, positionY: clampedValue }));
        setCropOverlay(prev => ({ ...prev, y: clampedValue }));
      }
    } else {
      setCropSettings(prev => ({ ...prev, [field]: value }));
    }
  };

  const toggleAspectRatioLock = () => {
    setCropSettings(prev => ({ ...prev, isAspectRatioLocked: !prev.isAspectRatioLocked }));
  };

  // Mouse event handlers for interactive crop overlay
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!containerRef.current || !uploadedImage) return;

    const rect = containerRef.current.getBoundingClientRect();
    const imageWidth = uploadedImage.width;
    const imageHeight = uploadedImage.height;

    // Convert mouse position to image coordinates
    const mouseX = ((e.clientX - rect.left) / rect.width) * imageWidth;
    const mouseY = ((e.clientY - rect.top) / rect.height) * imageHeight;

    setCropOverlay(prev => {
      if (prev.isDragging) {
        // Handle dragging with strict boundary constraints
        const maxX = Math.max(0, imageWidth - prev.width);
        const maxY = Math.max(0, imageHeight - prev.height);

        // Calculate new position based on mouse position
        let newX = mouseX - prev.width / 2;
        let newY = mouseY - prev.height / 2;

        // Clamp to image bounds
        newX = Math.max(0, Math.min(newX, maxX));
        newY = Math.max(0, Math.min(newY, maxY));

        // Update crop settings
        setCropSettings(cropSettings => ({ ...cropSettings, positionX: newX, positionY: newY }));

        return { ...prev, x: newX, y: newY };
      } else if (prev.isResizing) {
        // Handle resizing
        const handle = prev.resizeHandle;
        let newX = prev.x;
        let newY = prev.y;
        let newWidth = prev.width;
        let newHeight = prev.height;

        switch (handle) {
          case 'nw':
            newWidth = Math.max(MIN_CROP_SIZE, prev.x + prev.width - mouseX);
            newHeight = Math.max(MIN_CROP_SIZE, prev.y + prev.height - mouseY);
            newX = Math.min(mouseX, prev.x + prev.width - MIN_CROP_SIZE);
            newY = Math.min(mouseY, prev.y + prev.height - MIN_CROP_SIZE);
            break;
          case 'ne':
            newWidth = Math.max(MIN_CROP_SIZE, mouseX - prev.x);
            newHeight = Math.max(MIN_CROP_SIZE, prev.y + prev.height - mouseY);
            newY = Math.min(mouseY, prev.y + prev.height - MIN_CROP_SIZE);
            break;
          case 'sw':
            newWidth = Math.max(MIN_CROP_SIZE, prev.x + prev.width - mouseX);
            newHeight = Math.max(MIN_CROP_SIZE, mouseY - prev.y);
            newX = Math.min(mouseX, prev.x + prev.width - MIN_CROP_SIZE);
            break;
          case 'se':
            newWidth = Math.max(MIN_CROP_SIZE, mouseX - prev.x);
            newHeight = Math.max(MIN_CROP_SIZE, mouseY - prev.y);
            break;
          case 'n':
            newHeight = Math.max(MIN_CROP_SIZE, prev.y + prev.height - mouseY);
            newY = Math.min(mouseY, prev.y + prev.height - MIN_CROP_SIZE);
            break;
          case 's':
            newHeight = Math.max(MIN_CROP_SIZE, mouseY - prev.y);
            break;
          case 'w':
            newWidth = Math.max(MIN_CROP_SIZE, prev.x + prev.width - mouseX);
            newX = Math.min(mouseX, prev.x + prev.width - MIN_CROP_SIZE);
            break;
          case 'e':
            newWidth = Math.max(MIN_CROP_SIZE, mouseX - prev.x);
            break;
          case 'n1': // Top 1/3
          case 'n2': // Top 2/3
            newHeight = Math.max(MIN_CROP_SIZE, prev.y + prev.height - mouseY);
            newY = Math.min(mouseY, prev.y + prev.height - MIN_CROP_SIZE);
            break;
          case 's1': // Bottom 1/3
          case 's2': // Bottom 2/3
            newHeight = Math.max(MIN_CROP_SIZE, mouseY - prev.y);
            break;
          case 'w1': // Left 1/3
          case 'w2': // Left 2/3
            newWidth = Math.max(MIN_CROP_SIZE, prev.x + prev.width - mouseX);
            newX = Math.min(mouseX, prev.x + prev.width - MIN_CROP_SIZE);
            break;
          case 'e1': // Right 1/3
          case 'e2': // Right 2/3
            newWidth = Math.max(MIN_CROP_SIZE, mouseX - prev.x);
            break;
        }

        // Ensure crop area stays within image bounds
        let finalWidth = newWidth;
        let finalHeight = newHeight;
        let finalX = newX;
        let finalY = newY;

        // Apply aspect ratio constraints if locked
        if (cropSettings.isAspectRatioLocked && cropSettings.aspectRatio !== 'free') {
          const [widthRatio, heightRatio] = cropSettings.aspectRatio.split(':').map(Number);
          const aspectRatio = widthRatio / heightRatio;

          // Determine which dimension to prioritize based on the resize handle
          const isWidthPrimary = ['e', 'w', 'e1', 'e2', 'w1', 'w2', 'ne', 'nw', 'se', 'sw'].includes(handle);

          if (isWidthPrimary) {
            finalHeight = Math.round(finalWidth / aspectRatio);
          } else {
            finalWidth = Math.round(finalHeight * aspectRatio);
          }

          // Ensure the calculated dimensions fit within image bounds
          const maxWidth = imageWidth - finalX;
          const maxHeight = imageHeight - finalY;

          if (finalWidth > maxWidth || finalHeight > maxHeight) {
            // Recalculate to fit within bounds while maintaining aspect ratio
            const widthFromHeight = Math.round(maxHeight * aspectRatio);
            const heightFromWidth = Math.round(maxWidth / aspectRatio);

            if (widthFromHeight <= maxWidth) {
              // Height constraint is more limiting
              finalWidth = widthFromHeight;
              finalHeight = maxHeight;
            } else {
              // Width constraint is more limiting
              finalWidth = maxWidth;
              finalHeight = heightFromWidth;
            }
          }
        }

        // Constrain size to image bounds
        const constrainedSize = constrainCropSize(finalWidth, finalHeight, imageWidth, imageHeight, finalX, finalY);

        // Adjust position if size was constrained
        if (constrainedSize.width !== finalWidth || constrainedSize.height !== finalHeight) {
          // Recalculate position to keep the crop area within bounds
          finalX = Math.max(0, Math.min(finalX, imageWidth - constrainedSize.width));
          finalY = Math.max(0, Math.min(finalY, imageHeight - constrainedSize.height));
        }

        const constrainedPosition = constrainCropPosition(finalX, finalY, constrainedSize.width, constrainedSize.height, imageWidth, imageHeight);

        // Update crop settings
        setCropSettings(cropSettings => ({
          ...cropSettings,
          positionX: constrainedPosition.x,
          positionY: constrainedPosition.y,
          width: constrainedSize.width,
          height: constrainedSize.height
        }));

        return {
          ...prev,
          x: constrainedPosition.x,
          y: constrainedPosition.y,
          width: constrainedSize.width,
          height: constrainedSize.height
        };
      }
      return prev;
    });
  }, [containerRef, uploadedImage]);

  const handleMouseUp = useCallback(() => {
    setCropOverlay(prev => ({
      ...prev,
      isDragging: false,
      isResizing: false,
      resizeHandle: null
    }));
  }, []);

  useEffect(() => {
    if (cropOverlay.isDragging || cropOverlay.isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [cropOverlay.isDragging, cropOverlay.isResizing, handleMouseMove, handleMouseUp]);

  // Add constraints for crop box
  const MIN_CROP_SIZE = 50;
  const MAX_CROP_SIZE = 10000;

  const constrainCropSize = (width: number, height: number, imageWidth: number, imageHeight: number, positionX: number = 0, positionY: number = 0) => {
    // Ensure minimum size
    const minWidth = Math.max(MIN_CROP_SIZE, width);
    const minHeight = Math.max(MIN_CROP_SIZE, height);

    // Calculate maximum size based on current position and image bounds
    const maxWidth = Math.min(MAX_CROP_SIZE, imageWidth - positionX);
    const maxHeight = Math.min(MAX_CROP_SIZE, imageHeight - positionY);

    return {
      width: Math.min(minWidth, maxWidth),
      height: Math.min(minHeight, maxHeight)
    };
  };

  const constrainCropPosition = (x: number, y: number, width: number, height: number, imageWidth: number, imageHeight: number) => {
    // Ensure crop stays within image bounds
    const maxX = Math.max(0, imageWidth - width);
    const maxY = Math.max(0, imageHeight - height);

    return {
      x: Math.max(0, Math.min(x, maxX)),
      y: Math.max(0, Math.min(y, maxY))
    };
  };

  const removeImage = () => {
    if (uploadedImage?.url) {
      URL.revokeObjectURL(uploadedImage.url);
    }
    setUploadedImage(null);
    setCropOverlay({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      isDragging: false,
      isResizing: false,
      resizeHandle: null
    });
  };

  const resetCrop = () => {
    if (uploadedImage) {
      const defaultWidth = Math.min(800, uploadedImage.width);
      const defaultHeight = Math.min(600, uploadedImage.height);
      const defaultX = Math.floor((uploadedImage.width - defaultWidth) / 2);
      const defaultY = Math.floor((uploadedImage.height - defaultHeight) / 2);

      setCropSettings(prev => ({
        ...prev,
        width: defaultWidth,
        height: defaultHeight,
        positionX: defaultX,
        positionY: defaultY
      }));

      setCropOverlay({
        x: defaultX,
        y: defaultY,
        width: defaultWidth,
        height: defaultHeight,
        isDragging: false,
        isResizing: false,
        resizeHandle: null
      });
    }
  };

  const handleCrop = async () => {
    if (!uploadedImage) return;

    // Validate crop settings
    if (cropSettings.width <= 0 || cropSettings.height <= 0) {
      toast({
        title: "Invalid crop dimensions",
        description: "Crop width and height must be positive.",
        variant: "destructive",
      });
      return;
    }

    if (cropSettings.positionX + cropSettings.width > uploadedImage.width ||
      cropSettings.positionY + cropSettings.height > uploadedImage.height) {
      toast({
        title: "Invalid crop position",
        description: "Crop area must be within image boundaries.",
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
          crop: {
            options: {
              x: Math.round(cropSettings.positionX),
              y: Math.round(cropSettings.positionY),
              width: Math.round(cropSettings.width),
              height: Math.round(cropSettings.height),
              output_format: cropSettings.outputFormat
            }
          }
        }
      };

      formData.append('input_body', JSON.stringify(inputBody));

      console.log('Sending crop request:', inputBody);

      const response = await fetch(`${BASE_URL}/api/image_tools/crop-image`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      console.log('Crop response:', result);

      if (!response.ok) {
        throw new Error(result.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      if (result.success) {
        setUploadedImage(prev => prev ? {
          ...prev,
          conversionStatus: 'completed',
          downloadUrl: `${BASE_URL}${result.download_url}`
        } : null);

        toast({
          title: "Image cropped successfully",
          description: `Cropped to ${Math.round(cropSettings.width)}×${Math.round(cropSettings.height)} pixels.`,
        });
      } else {
        throw new Error(result.message || 'Crop operation failed');
      }

    } catch (error) {
      console.error('Crop error:', error);
      setUploadedImage(prev => prev ? { ...prev, conversionStatus: 'error' } : null);

      toast({
        title: "Crop failed",
        description: error instanceof Error ? error.message : "Failed to crop image. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    if (uploadedImage?.downloadUrl) {
      const link = document.createElement('a');
      link.href = uploadedImage.downloadUrl;
      link.download = `cropped_${uploadedImage.name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Only show SEOHead when no image is uploaded */}
      {!uploadedImage && (
        <SEOHead
          title="Crop Image"
          description="Crop images with precision using interactive overlay and aspect ratio controls."
          keywords="image crop tool, crop image online, aspect ratio crop, social media crop"
        />
      )}
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Crop Image" }]} />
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
                    <h1 className="text-4xl md:text-5xl font-bold mb-6">Crop Image</h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                      Crop images with precision using interactive overlay and aspect ratio controls.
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

                      {/* Crop Overlay */}
                      {cropOverlay.width > 0 && cropOverlay.height > 0 && (
                        <>
                          {/* Crop Rectangle */}
                          <div
                            className="absolute border-2 border-white shadow-lg"
                            style={{
                              left: `${(cropOverlay.x / uploadedImage.width) * 100}%`,
                              top: `${(cropOverlay.y / uploadedImage.height) * 100}%`,
                              width: `${(cropOverlay.width / uploadedImage.width) * 100}%`,
                              height: `${(cropOverlay.height / uploadedImage.height) * 100}%`,
                              cursor: cropOverlay.isDragging ? 'grabbing' : 'grab'
                            }}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setCropOverlay(prev => ({ ...prev, isDragging: true }));
                            }}
                          >
                            {/* Rule of Thirds Grid - 9 lines (3x3) */}
                            <div className="w-full h-full relative">
                              {/* Vertical lines */}
                              <div className="absolute left-1/3 top-0 w-px h-full bg-white opacity-50"></div>
                              <div className="absolute left-2/3 top-0 w-px h-full bg-white opacity-50"></div>
                              {/* Horizontal lines */}
                              <div className="absolute top-1/3 left-0 w-full h-px bg-white opacity-50"></div>
                              <div className="absolute top-2/3 left-0 w-full h-px bg-white opacity-50"></div>
                            </div>

                            {/* Resize Handles - 12 dots (3 per side) */}
                            {/* Corners */}
                            <div className="absolute -top-1 -left-1 w-2 h-2 bg-white rounded-full cursor-nw-resize"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'nw' })); }} />
                            <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full cursor-ne-resize"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'ne' })); }} />
                            <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-white rounded-full cursor-sw-resize"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'sw' })); }} />
                            <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-white rounded-full cursor-se-resize"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'se' })); }} />

                            {/* Edges - 1/3 positions */}
                            <div className="absolute -top-1 left-1/3 w-2 h-2 bg-white rounded-full cursor-n-resize transform -translate-x-1"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'n1' })); }} />
                            <div className="absolute -top-1 left-2/3 w-2 h-2 bg-white rounded-full cursor-n-resize transform -translate-x-1"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'n2' })); }} />
                            <div className="absolute -bottom-1 left-1/3 w-2 h-2 bg-white rounded-full cursor-s-resize transform -translate-x-1"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 's1' })); }} />
                            <div className="absolute -bottom-1 left-2/3 w-2 h-2 bg-white rounded-full cursor-s-resize transform -translate-x-1"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 's2' })); }} />
                            <div className="absolute -left-1 top-1/3 w-2 h-2 bg-white rounded-full cursor-w-resize transform -translate-y-1"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'w1' })); }} />
                            <div className="absolute -left-1 top-2/3 w-2 h-2 bg-white rounded-full cursor-w-resize transform -translate-y-1"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'w2' })); }} />
                            <div className="absolute -right-1 top-1/3 w-2 h-2 bg-white rounded-full cursor-e-resize transform -translate-y-1"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'e1' })); }} />
                            <div className="absolute -right-1 top-2/3 w-2 h-2 bg-white rounded-full cursor-e-resize transform -translate-y-1"
                              onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'e2' })); }} />
                          </div>
                        </>
                      )}
                    </div>

                    {/* Crop Info */}
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">
                        Crop: {Math.round(cropOverlay.x)}×{Math.round(cropOverlay.y)} • {Math.round(cropOverlay.width)}×{Math.round(cropOverlay.height)} pixels
                      </p>
                    </div>

                    {/* Save As (inline) */}
                    <div className="flex items-center space-x-2">
                      <Label htmlFor="output-format" className="whitespace-nowrap">Save as</Label>
                      <Select
                        value={cropSettings.outputFormat}
                        onValueChange={(value) => setCropSettings(prev => ({ ...prev, outputFormat: value }))}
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

                  {/* Right Side - Crop Settings (1/3 width) */}
                  <div className="lg:col-span-1 space-y-6">
                    <div className="bg-card rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg">Image Crop Settings</h3>
                      </div>

                      {/* Aspect Ratio */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between">
                          <Label className="text-sm font-medium">Aspect Ratio</Label>
                          <Toggle
                            pressed={cropSettings.isAspectRatioLocked}
                            onPressedChange={toggleAspectRatioLock}
                            size="sm"
                          >
                            {cropSettings.isAspectRatioLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          </Toggle>
                        </div>
                        <Select
                          value={cropSettings.aspectRatio}
                          onValueChange={handleAspectRatioChange}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select aspect ratio" />
                          </SelectTrigger>
                          <SelectContent>
                            {aspectRatios.map((ratio) => (
                              <SelectItem key={ratio.value} value={ratio.value}>
                                {ratio.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>



                      {/* Crop Dimensions */}
                      <div className="space-y-2 mb-4">
                        <Label className="text-sm font-medium">Crop Dimensions</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label htmlFor="crop-width" className="text-xs">Width</Label>
                            <Input
                              id="crop-width"
                              type="number"
                              value={Math.round(cropSettings.width)}
                              onChange={(e) => handleCropSettingsChange('width', parseInt(e.target.value) || 0)}
                              min="1"
                              max={uploadedImage.width}
                              className="text-sm"
                            />
                          </div>
                          <div>
                            <Label htmlFor="crop-height" className="text-xs">Height</Label>
                            <Input
                              id="crop-height"
                              type="number"
                              value={Math.round(cropSettings.height)}
                              onChange={(e) => handleCropSettingsChange('height', parseInt(e.target.value) || 0)}
                              min="1"
                              max={uploadedImage.height}
                              className="text-sm"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Crop Position */}
                      <div className="space-y-2 mb-4">
                        <Label className="text-sm font-medium">Crop Position</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label htmlFor="position-x" className="text-xs">Position X</Label>
                            <Input
                              id="position-x"
                              type="number"
                              value={Math.round(cropSettings.positionX)}
                              onChange={(e) => handleCropSettingsChange('positionX', parseInt(e.target.value) || 0)}
                              min="0"
                              max={uploadedImage.width - cropSettings.width}
                              className="text-sm"
                            />
                          </div>
                          <div>
                            <Label htmlFor="position-y" className="text-xs">Position Y</Label>
                            <Input
                              id="position-y"
                              type="number"
                              value={Math.round(cropSettings.positionY)}
                              onChange={(e) => handleCropSettingsChange('positionY', parseInt(e.target.value) || 0)}
                              min="0"
                              max={uploadedImage.height - cropSettings.height}
                              className="text-sm"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2 mt-6">
                        <Button
                          onClick={handleCrop}
                          disabled={uploadedImage.conversionStatus === 'converting'}
                          className="w-full"
                        >
                          {uploadedImage.conversionStatus === 'converting' ? (
                            <>
                              <RotateCw className="w-4 h-4 mr-2 animate-spin" />
                              Cropping...
                            </>
                          ) : (
                            <>
                              Crop Image
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                          )}
                        </Button>

                        <Button
                          onClick={resetCrop}
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          Reset Crop
                        </Button>

                        {/* Download Button */}
                        {uploadedImage.conversionStatus === 'completed' && uploadedImage.downloadUrl && (
                          <Button
                            onClick={handleDownload}
                            variant="outline"
                            className="w-full"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Download Cropped Image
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

export default CropImage;