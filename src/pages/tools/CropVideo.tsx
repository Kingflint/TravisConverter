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
import { Scissors, Upload, RotateCw, Lock, ArrowRight, ChevronDown, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BASE_URL } from "@/services/backendConversionService";

interface CropSettings {
  aspectRatio: string;
  orientation: 'landscape' | 'portrait';
  width: number;
  height: number;
  positionX: number;
  positionY: number;
  outputFormat: string;
}

interface UploadedVideo {
  id: string;
  file: File;
  url: string;
  name: string;
  size: string;
  duration?: number;
  width?: number;
  height?: number;
  conversionStatus?: 'idle' | 'converting' | 'completed' | 'error';
  downloadUrl?: string;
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

const CropVideo = () => {
  const [uploadedVideo, setUploadedVideo] = useState<UploadedVideo | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [containerRef, setContainerRef] = useState<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const { toast } = useToast();

  const [cropSettings, setCropSettings] = useState<CropSettings>({
    aspectRatio: '16:9',
    orientation: 'landscape',
    width: 1920,
    height: 1080,
    positionX: 0,
    positionY: 0,
    outputFormat: 'mp4'
  });

  const [isAspectRatioLocked, setIsAspectRatioLocked] = useState(false);

  const [cropOverlay, setCropOverlay] = useState<CropOverlay>({
    x: 480,
    y: 270,
    width: 960,
    height: 540,
    isDragging: false,
    isResizing: false,
    resizeHandle: null
  });

  const aspectRatioOptions = [
    { value: 'freeform', label: 'Freeform' },
    { value: '16:9', label: '16:9 (Widescreen)' },
    { value: '4:3', label: '4:3 (Standard)' },
    { value: '1:1', label: '1:1 (Square)' },
    { value: '9:16', label: '9:16 (Portrait)' },
    { value: '21:9', label: '21:9 (Ultrawide)' },
    { value: 'custom', label: 'Custom' }
  ];

  const outputFormats = [
    { value: 'mp4', label: 'MP4' },
    { value: 'avi', label: 'AVI' },
    { value: 'mov', label: 'MOV' },
    { value: 'webm', label: 'WebM' },
    { value: 'mkv', label: 'MKV' },
    { value: 'wmv', label: 'WMV' }
  ];

  const handleFilesSelected = async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return;

    const file = selectedFiles[0];
    setIsUploading(true);

    try {
      // Create a temporary URL for the video
      const videoUrl = URL.createObjectURL(file);

      // Get video metadata
      const video = document.createElement('video');
      video.src = videoUrl;

      await new Promise((resolve, reject) => {
        video.onloadedmetadata = () => {
          const newVideo: UploadedVideo = {
            id: crypto.randomUUID(),
            file,
            url: videoUrl,
            name: file.name,
            size: formatFileSize(file.size),
            width: video.videoWidth,
            height: video.videoHeight,
            duration: video.duration,
            conversionStatus: 'idle'
          };

          setUploadedVideo(newVideo);

          // Update crop settings with video dimensions
          const centerX = Math.max(0, (video.videoWidth - 960) / 2);
          const centerY = Math.max(0, (video.videoHeight - 540) / 2);

          setCropSettings(prev => ({
            ...prev,
            width: Math.min(960, video.videoWidth),
            height: Math.min(540, video.videoHeight),
            positionX: centerX,
            positionY: centerY
          }));

          setCropOverlay(prev => ({
            ...prev,
            x: centerX,
            y: centerY,
            width: Math.min(960, video.videoWidth),
            height: Math.min(540, video.videoHeight)
          }));

          resolve(true);
        };
        video.onerror = reject;
      });

      toast({
        title: "Video uploaded successfully",
        description: "Your video is ready for cropping.",
      });

    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload video. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // 1. Show all value as int (no decimals)
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.floor(bytes / Math.pow(k, i)) + ' ' + sizes[i];
  };

  const handleContainerRef = (ref: HTMLDivElement | null) => {
    setContainerRef(ref);
  };

  const handleVideoRef = (ref: HTMLVideoElement | null) => {
    videoRef.current = ref;
  };

  // Add video event listener using useEffect to prevent infinite loops
  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      const handleTimeUpdate = () => {
        setCurrentTime(videoElement.currentTime);
      };

      videoElement.addEventListener('timeupdate', handleTimeUpdate);

      return () => {
        videoElement.removeEventListener('timeupdate', handleTimeUpdate);
      };
    }
  }, [uploadedVideo?.url]); // Only re-run when video URL changes

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleAspectRatioChange = (value: string) => {
    setCropSettings(prev => {
      const newSettings = { ...prev, aspectRatio: value };

      if (value !== 'freeform' && value !== 'custom' && uploadedVideo) {
        const [width, height] = value.split(':').map(Number);
        const ratio = width / height;

        let newWidth, newHeight;
        if (prev.orientation === 'landscape') {
          newWidth = Math.round(prev.height * ratio);
          newHeight = prev.height;
        } else {
          newWidth = prev.width;
          newHeight = Math.round(prev.width / ratio);
        }

        // Update overlay with new dimensions
        setCropOverlay(prev => ({
          ...prev,
          width: newWidth,
          height: newHeight
        }));

        return {
          ...newSettings,
          width: newWidth,
          height: newHeight
        };
      }

      return newSettings;
    });
  };

  const handleOrientationChange = (orientation: 'landscape' | 'portrait') => {
    setCropSettings(prev => {
      const newSettings = { ...prev, orientation };

      if (uploadedVideo) {
        let newWidth, newHeight;
        if (orientation === 'landscape') {
          newWidth = Math.max(prev.width, prev.height);
          newHeight = Math.min(prev.width, prev.height);
        } else {
          newWidth = Math.min(prev.width, prev.height);
          newHeight = Math.max(prev.width, prev.height);
        }

        // Update overlay with new dimensions
        setCropOverlay(prev => ({
          ...prev,
          width: newWidth,
          height: newHeight
        }));

        return {
          ...newSettings,
          width: newWidth,
          height: newHeight
        };
      }

      return newSettings;
    });
  };

  const handleCropSettingsChange = (field: keyof CropSettings, value: number) => {
    const newValue = Math.round(value);

    if (isAspectRatioLocked && (field === 'width' || field === 'height')) {
      // Maintain aspect ratio when locked
      const currentRatio = cropSettings.width / cropSettings.height;

      // Prevent division by zero
      if (currentRatio === 0 || !isFinite(currentRatio)) {
        setCropSettings(prev => ({ ...prev, [field]: newValue }));
        return;
      }

      if (field === 'width') {
        const newHeight = Math.round(newValue / currentRatio);
        setCropSettings(prev => ({
          ...prev,
          width: newValue,
          height: newHeight
        }));
        setCropOverlay(prev => ({
          ...prev,
          width: newValue,
          height: newHeight
        }));
      } else if (field === 'height') {
        const newWidth = Math.round(newValue * currentRatio);
        setCropSettings(prev => ({
          ...prev,
          width: newWidth,
          height: newValue
        }));
        setCropOverlay(prev => ({
          ...prev,
          width: newWidth,
          height: newValue
        }));
      }
    } else {
      setCropSettings(prev => ({ ...prev, [field]: newValue }));

      // Update overlay position/size only for position and size fields
      if (field === 'positionX' || field === 'positionY' || field === 'width' || field === 'height') {
        setCropOverlay(prev => ({
          ...prev,
          x: field === 'positionX' ? newValue : prev.x,
          y: field === 'positionY' ? newValue : prev.y,
          width: field === 'width' ? newValue : prev.width,
          height: field === 'height' ? newValue : prev.height
        }));
      }
    }
  };

  const handleCrop = async () => {
    if (!uploadedVideo) return;

    // Validate crop dimensions
    if (cropSettings.width > (uploadedVideo.width || 0) || cropSettings.height > (uploadedVideo.height || 0)) {
      toast({
        title: "Invalid crop dimensions",
        description: "Crop dimensions cannot exceed video dimensions.",
        variant: "destructive",
      });
      return;
    }

    if (cropSettings.positionX + cropSettings.width > (uploadedVideo.width || 0) ||
      cropSettings.positionY + cropSettings.height > (uploadedVideo.height || 0)) {
      toast({
        title: "Invalid crop position",
        description: "Crop area extends beyond video boundaries.",
        variant: "destructive",
      });
      return;
    }

    // Update status to converting
    setUploadedVideo(prev => prev ? { ...prev, conversionStatus: 'converting' } : null);

    try {
      const formData = new FormData();
      formData.append('file', uploadedVideo.file);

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

      const response = await fetch(`${BASE_URL}/api/video_tools/crop-video`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      console.log('Crop response:', result);

      if (!response.ok) {
        throw new Error(result.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      if (result.success) {
        setUploadedVideo(prev => prev ? {
          ...prev,
          conversionStatus: 'completed',
          downloadUrl: `${BASE_URL}${result.download_url}`
        } : null);

        toast({
          title: "Video cropped successfully",
          description: "Your cropped video is ready for download.",
        });
      } else {
        throw new Error(result.message || 'Crop operation failed');
      }

    } catch (error) {
      console.error('Crop error:', error);
      setUploadedVideo(prev => prev ? { ...prev, conversionStatus: 'error' } : null);

      toast({
        title: "Crop failed",
        description: error instanceof Error ? error.message : "Failed to crop video. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    if (uploadedVideo?.downloadUrl) {
      const link = document.createElement('a');
      link.href = uploadedVideo.downloadUrl;
      link.download = `cropped_${uploadedVideo.name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // 2. Put 'Save as' label and extension select inline
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const resetAllOptions = () => {
    if (uploadedVideo) {
      const centerX = Math.max(0, (uploadedVideo.width! - 960) / 2);
      const centerY = Math.max(0, (uploadedVideo.height! - 540) / 2);

      setCropSettings(prev => ({
        ...prev,
        aspectRatio: 'freeform',
        orientation: 'landscape',
        width: Math.min(960, uploadedVideo.width!),
        height: Math.min(540, uploadedVideo.height!),
        positionX: centerX,
        positionY: centerY
      }));

      setCropOverlay(prev => ({
        ...prev,
        x: centerX,
        y: centerY,
        width: Math.min(960, uploadedVideo.width!),
        height: Math.min(540, uploadedVideo.height!)
      }));
    }
  };

  // Mouse event handlers for interactive crop overlay
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!containerRef || !uploadedVideo) return;

    const rect = containerRef.getBoundingClientRect();
    const videoWidth = uploadedVideo.width || 1;
    const videoHeight = uploadedVideo.height || 1;

    // Convert mouse position to video coordinates
    const mouseX = ((e.clientX - rect.left) / rect.width) * videoWidth;
    const mouseY = ((e.clientY - rect.top) / rect.height) * videoHeight;

    setCropOverlay(prev => {
      if (prev.isDragging) {
        // Handle dragging
        const newX = Math.max(0, Math.min(videoWidth - prev.width, mouseX - prev.width / 2));
        const newY = Math.max(0, Math.min(videoHeight - prev.height, mouseY - prev.height / 2));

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
            newWidth = Math.max(50, prev.x + prev.width - mouseX);
            newHeight = Math.max(50, prev.y + prev.height - mouseY);
            newX = mouseX;
            newY = mouseY;
            break;
          case 'ne':
            newWidth = Math.max(50, mouseX - prev.x);
            newHeight = Math.max(50, prev.y + prev.height - mouseY);
            newY = mouseY;
            break;
          case 'sw':
            newWidth = Math.max(50, prev.x + prev.width - mouseX);
            newHeight = Math.max(50, mouseY - prev.y);
            newX = mouseX;
            break;
          case 'se':
            newWidth = Math.max(50, mouseX - prev.x);
            newHeight = Math.max(50, mouseY - prev.y);
            break;
          case 'n':
            newHeight = Math.max(50, prev.y + prev.height - mouseY);
            newY = mouseY;
            break;
          case 's':
            newHeight = Math.max(50, mouseY - prev.y);
            break;
          case 'w':
            newWidth = Math.max(50, prev.x + prev.width - mouseX);
            newX = mouseX;
            break;
          case 'e':
            newWidth = Math.max(50, mouseX - prev.x);
            break;
        }

        // Ensure crop area stays within video bounds and respects constraints
        const constrainedSize = constrainCropSize(newWidth, newHeight, videoWidth, videoHeight);
        const constrainedPosition = constrainCropPosition(newX, newY, constrainedSize.width, constrainedSize.height, videoWidth, videoHeight);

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
  }, [containerRef, uploadedVideo]);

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

  const constrainCropSize = (width: number, height: number, videoWidth: number, videoHeight: number) => {
    return {
      width: Math.max(MIN_CROP_SIZE, Math.min(width, Math.min(MAX_CROP_SIZE, videoWidth))),
      height: Math.max(MIN_CROP_SIZE, Math.min(height, Math.min(MAX_CROP_SIZE, videoHeight)))
    };
  };

  const constrainCropPosition = (x: number, y: number, width: number, height: number, videoWidth: number, videoHeight: number) => {
    return {
      x: Math.max(0, Math.min(x, videoWidth - width)),
      y: Math.max(0, Math.min(y, videoHeight - height))
    };
  };

  const removeVideo = () => {
    if (uploadedVideo?.url) {
      URL.revokeObjectURL(uploadedVideo.url);
    }
    setUploadedVideo(null);
    setCropSettings({
      aspectRatio: '16:9',
      orientation: 'landscape',
      width: 1920,
      height: 1080,
      positionX: 0,
      positionY: 0,
      outputFormat: 'mp4'
    });
    setCropOverlay({
      x: 480,
      y: 270,
      width: 960,
      height: 540,
      isDragging: false,
      isResizing: false,
      resizeHandle: null
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Only show SEOHead when no video is uploaded */}
      {!uploadedVideo && (
        <SEOHead
          title="Crop Video"
          description="Crop video files to remove unwanted areas and focus on the important content."
          keywords="video crop tool, video editing, online video editor, crop video online"
        />
      )}
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Crop Video" }]} />
        </div>

        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="max-w-6xl mx-auto">
              {!uploadedVideo ? (
                <>
                  <div className="text-center mb-12">
                    <Badge variant="secondary" className="mb-4">
                      <Scissors className="w-4 h-4 mr-1" />
                      VIDEO TOOL
                    </Badge>
                    <h1 className="text-4xl md:text-5xl font-bold mb-6">Crop Video</h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                      Crop video files to remove unwanted areas and focus on the important content.
                    </p>
                  </div>

                  <ConsistentFileUpload
                    onFilesSelected={handleFilesSelected}
                    acceptedFileTypes="video/*"
                    maxFileSize={1024 * 1024 * 1024} // 1GB
                    category="video"
                    allowMultiple={false}
                  />
                </>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Side - Video Player with Crop Overlay (2/3 width) */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Video Information */}
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h2 className="text-lg font-semibold">{uploadedVideo.name}</h2>
                        <p className="text-sm text-muted-foreground">
                          {uploadedVideo.size} • {uploadedVideo.width}×{uploadedVideo.height} • {uploadedVideo.duration ? formatTime(uploadedVideo.duration) : 'Unknown duration'}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={removeVideo}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="w-4 h-4 mr-1" />
                        Remove Video
                      </Button>
                    </div>

                    {/* Video Player with Crop Overlay */}
                    <div className="relative bg-black rounded-lg overflow-hidden">
                      <div
                        ref={handleContainerRef}
                        className="relative w-full h-96 lg:h-[500px]"
                      >
                        <video
                          ref={handleVideoRef}
                          className="w-full h-full object-contain"
                          controls
                          src={uploadedVideo.url}
                        />

                        {/* Crop Overlay with 12 handles */}
                        <div
                          className="absolute border-2 border-white border-dashed cursor-move"
                          style={{
                            left: `${(cropOverlay.x / (uploadedVideo.width || 1)) * 100}%`,
                            top: `${(cropOverlay.y / (uploadedVideo.height || 1)) * 100}%`,
                            width: `${(cropOverlay.width / (uploadedVideo.width || 1)) * 100}%`,
                            height: `${(cropOverlay.height / (uploadedVideo.height || 1)) * 100}%`
                          }}
                          onMouseDown={(e) => {
                            if (e.target === e.currentTarget) {
                              setCropOverlay(prev => ({ ...prev, isDragging: true }));
                            }
                          }}
                        >
                          {/* Rule of thirds grid */}
                          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                            <div className="border-r border-b border-white border-dashed opacity-50"></div>
                            <div className="border-r border-b border-white border-dashed opacity-50"></div>
                            <div className="border-b border-white border-dashed opacity-50"></div>
                            <div className="border-r border-b border-white border-dashed opacity-50"></div>
                            <div className="border-r border-b border-white border-dashed opacity-50"></div>
                            <div className="border-b border-white border-dashed opacity-50"></div>
                            <div className="border-r border-white border-dashed opacity-50"></div>
                            <div className="border-r border-white border-dashed opacity-50"></div>
                            <div></div>
                          </div>

                          {/* 12 handles: 3 per side (corners + 1/3, 2/3 positions) */}
                          {/* Top side */}
                          <div className="absolute -top-1 -left-1 w-3 h-3 bg-white rounded-full cursor-nw-resize border border-gray-300" onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'nw' })); }} />
                          <div className="absolute -top-1 left-1/3 w-3 h-3 bg-white rounded-full border border-gray-300" style={{ transform: 'translateX(-50%)' }} onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'n1' })); }} />
                          <div className="absolute -top-1 left-2/3 w-3 h-3 bg-white rounded-full border border-gray-300" style={{ transform: 'translateX(-50%)' }} onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'n2' })); }} />
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full cursor-ne-resize border border-gray-300" onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'ne' })); }} />
                          {/* Right side */}
                          <div className="absolute top-1/3 -right-1 w-3 h-3 bg-white rounded-full border border-gray-300" style={{ transform: 'translateY(-50%)' }} onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'e1' })); }} />
                          <div className="absolute top-2/3 -right-1 w-3 h-3 bg-white rounded-full border border-gray-300" style={{ transform: 'translateY(-50%)' }} onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'e2' })); }} />
                          {/* Bottom side */}
                          <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-white rounded-full cursor-sw-resize border border-gray-300" onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'sw' })); }} />
                          <div className="absolute -bottom-1 left-1/3 w-3 h-3 bg-white rounded-full border border-gray-300" style={{ transform: 'translateX(-50%)' }} onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 's1' })); }} />
                          <div className="absolute -bottom-1 left-2/3 w-3 h-3 bg-white rounded-full border border-gray-300" style={{ transform: 'translateX(-50%)' }} onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 's2' })); }} />
                          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-white rounded-full cursor-se-resize border border-gray-300" onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'se' })); }} />
                          {/* Left side */}
                          <div className="absolute top-1/3 -left-1 w-3 h-3 bg-white rounded-full border border-gray-300" style={{ transform: 'translateY(-50%)' }} onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'w1' })); }} />
                          <div className="absolute top-2/3 -left-1 w-3 h-3 bg-white rounded-full border border-gray-300" style={{ transform: 'translateY(-50%)' }} onMouseDown={(e) => { e.stopPropagation(); setCropOverlay(prev => ({ ...prev, isResizing: true, resizeHandle: 'w2' })); }} />
                        </div>
                      </div>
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

                  {/* Right Side - Video Crop Settings (1/3 width) */}
                  <div className="lg:col-span-1 space-y-6">
                    <div className="bg-card rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg">Video Crop Settings</h3>
                      </div>

                      {/* Aspect Ratio */}
                      <div className="space-y-2 mb-4">
                        <Label htmlFor="aspect-ratio">Aspect Ratio</Label>
                        <Select
                          value={cropSettings.aspectRatio}
                          onValueChange={handleAspectRatioChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select aspect ratio" />
                          </SelectTrigger>
                          <SelectContent>
                            {aspectRatioOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Orientation */}
                      <div className="flex items-center justify-between mb-4">
                        <Label>Orientation</Label>
                        <Button
                          variant="outline"
                          onClick={() => handleOrientationChange(cropSettings.orientation === 'landscape' ? 'portrait' : 'landscape')}
                        >
                          Toggle
                        </Button>
                      </div>

                      {/* Width and Height */}
                      <div className="space-y-2 mb-4">
                        <Label>Width x Height (px)</Label>
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            value={Math.round(cropSettings.width)}
                            onChange={(e) => handleCropSettingsChange('width', parseInt(e.target.value) || 0)}
                            min={MIN_CROP_SIZE}
                            max={MAX_CROP_SIZE}
                            className="flex-1"
                          />
                          <button
                            type="button"
                            onClick={() => setIsAspectRatioLocked(!isAspectRatioLocked)}
                            className={`p-1 rounded transition-colors ${isAspectRatioLocked
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                              }`}
                            title={isAspectRatioLocked ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
                          >
                            <Lock className="w-4 h-4" />
                          </button>
                          <Input
                            type="number"
                            value={Math.round(cropSettings.height)}
                            onChange={(e) => handleCropSettingsChange('height', parseInt(e.target.value) || 0)}
                            min={MIN_CROP_SIZE}
                            max={MAX_CROP_SIZE}
                            className="flex-1"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Enter crop rectangle's width and height in pixels ({MIN_CROP_SIZE} - {MAX_CROP_SIZE}).
                        </p>
                      </div>

                      {/* Position X */}
                      <div className="space-y-2 mb-4">
                        <Label htmlFor="position-x">Position-X</Label>
                        <Input
                          id="position-x"
                          type="number"
                          value={Math.round(cropSettings.positionX)}
                          onChange={(e) => handleCropSettingsChange('positionX', parseInt(e.target.value) || 0)}
                          min="0"
                          max={uploadedVideo?.width || MAX_CROP_SIZE}
                          className="flex-1"
                        />
                        <p className="text-xs text-muted-foreground">
                          Enter the x-coordinate of the crop rectangle's top left position (0 - {uploadedVideo?.width || 'max'}).
                        </p>
                      </div>

                      {/* Position Y */}
                      <div className="space-y-2 mb-4">
                        <Label htmlFor="position-y">Position-Y</Label>
                        <Input
                          id="position-y"
                          type="number"
                          value={Math.round(cropSettings.positionY)}
                          onChange={(e) => handleCropSettingsChange('positionY', parseInt(e.target.value) || 0)}
                          min="0"
                          max={uploadedVideo?.height || MAX_CROP_SIZE}
                          className="flex-1"
                        />
                        <p className="text-xs text-muted-foreground">
                          Enter the y-coordinate of the crop rectangle's top left position (0 - {uploadedVideo?.height || 'max'}).
                        </p>
                      </div>

                      {/* Reset Options */}
                      <div className="mb-6">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={resetAllOptions}
                          className="w-full"
                        >
                          Reset all options
                          <ChevronDown className="w-4 h-4 ml-2" />
                        </Button>
                      </div>

                      {/* Crop Button */}
                      <Button
                        onClick={handleCrop}
                        disabled={uploadedVideo.conversionStatus === 'converting'}
                        className="w-full"
                      >
                        {uploadedVideo.conversionStatus === 'converting' ? (
                          <>
                            <RotateCw className="w-4 h-4 mr-2 animate-spin" />
                            Cropping...
                          </>
                        ) : (
                          <>
                            Crop Video
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </>
                        )}
                      </Button>

                      {/* Download Button */}
                      {uploadedVideo.conversionStatus === 'completed' && uploadedVideo.downloadUrl && (
                        <Button
                          onClick={handleDownload}
                          variant="outline"
                          className="w-full mt-2"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Download Cropped Video
                        </Button>
                      )}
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

export default CropVideo;