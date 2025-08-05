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
import { Scissors, Upload, Play, Pause, RotateCw, Settings, Code, Lock, ArrowRight, Plus, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { backendConversionService } from "@/services/backendConversionService";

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
  const [videoRef, setVideoRef] = useState<HTMLVideoElement | null>(null);
  const [containerRef, setContainerRef] = useState<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const { toast } = useToast();

  const [cropSettings, setCropSettings] = useState<CropSettings>({
    aspectRatio: 'freeform',
    orientation: 'landscape',
    width: 960,
    height: 540,
    positionX: 480,
    positionY: 270,
    outputFormat: 'mp4'
  });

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

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleVideoRef = (ref: HTMLVideoElement | null) => {
    setVideoRef(ref);
    if (ref) {
      ref.addEventListener('timeupdate', () => {
        setCurrentTime(ref.currentTime);
      });
    }
  };

  const handleContainerRef = (ref: HTMLDivElement | null) => {
    setContainerRef(ref);
  };

  const togglePlayPause = () => {
    if (videoRef) {
      if (isPlaying) {
        videoRef.pause();
      } else {
        videoRef.play();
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

        if (prev.orientation === 'landscape') {
          newSettings.width = Math.round(prev.height * ratio);
          newSettings.height = prev.height;
        } else {
          newSettings.width = prev.width;
          newSettings.height = Math.round(prev.width / ratio);
        }
      }

      return newSettings;
    });

    // Update overlay
    setCropOverlay(prev => ({
      ...prev,
      width: cropSettings.width,
      height: cropSettings.height
    }));
  };

  const handleOrientationChange = (orientation: 'landscape' | 'portrait') => {
    setCropSettings(prev => {
      const newSettings = { ...prev, orientation };

      if (uploadedVideo) {
        if (orientation === 'landscape') {
          newSettings.width = Math.max(prev.width, prev.height);
          newSettings.height = Math.min(prev.width, prev.height);
        } else {
          newSettings.width = Math.min(prev.width, prev.height);
          newSettings.height = Math.max(prev.width, prev.height);
        }
      }

      return newSettings;
    });

    // Update overlay
    setCropOverlay(prev => ({
      ...prev,
      width: cropSettings.width,
      height: cropSettings.height
    }));
  };

  const handleCropSettingsChange = (field: keyof CropSettings, value: number) => {
    setCropSettings(prev => ({ ...prev, [field]: value }));

    // Update overlay position/size
    if (field === 'positionX' || field === 'positionY' || field === 'width' || field === 'height') {
      setCropOverlay(prev => ({
        ...prev,
        x: field === 'positionX' ? value : prev.x,
        y: field === 'positionY' ? value : prev.y,
        width: field === 'width' ? value : prev.width,
        height: field === 'height' ? value : prev.height
      }));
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

    setCropSettings(prev => ({ ...prev }));

    // Update status to converting
    setUploadedVideo(prev => prev ? { ...prev, conversionStatus: 'converting' } : null);

    try {
      const formData = new FormData();
      formData.append('file', uploadedVideo.file);

      const inputBody = {
        tasks: {
          crop: {
            options: {
              x: cropSettings.positionX,
              y: cropSettings.positionY,
              width: cropSettings.width,
              height: cropSettings.height,
              output_format: cropSettings.outputFormat
            }
          }
        }
      };

      formData.append('input_body', JSON.stringify(inputBody));

      const response = await fetch('http://localhost:5000/api/video_tools/crop-video', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Crop operation failed');
      }

      const result = await response.json();

      if (result.success) {
        setUploadedVideo(prev => prev ? {
          ...prev,
          conversionStatus: 'completed',
          downloadUrl: result.download_url
        } : null);

        toast({
          title: "Video cropped successfully",
          description: "Your cropped video is ready for download.",
        });
      } else {
        throw new Error(result.message || 'Crop operation failed');
      }

    } catch (error) {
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

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Crop Video"
        description="Crop video files to remove unwanted areas and focus on the important content."
        keywords="video crop tool, video editing, online video editor, crop video online"
      />
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Crop Video" }]} />
        </div>

        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="max-w-6xl mx-auto">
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

              {!uploadedVideo ? (
                <ConsistentFileUpload
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes="video/*"
                  maxFileSize={1024 * 1024 * 1024} // 1GB
                  category="video"
                  allowMultiple={false}
                />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Side - Video Player with Crop Overlay */}
                  <div className="space-y-6">
                    {/* Video Player with Crop Overlay */}
                    <div className="relative bg-black rounded-lg overflow-hidden">
                      <div
                        ref={handleContainerRef}
                        className="relative w-full h-64"
                      >
                        <video
                          ref={handleVideoRef}
                          className="w-full h-full object-contain"
                          controls
                          src={uploadedVideo.url}
                        />

                        {/* Crop Overlay */}
                        <div
                          className="absolute border-2 border-white border-dashed pointer-events-none"
                          style={{
                            left: `${(cropOverlay.x / (uploadedVideo.width || 1)) * 100}%`,
                            top: `${(cropOverlay.y / (uploadedVideo.height || 1)) * 100}%`,
                            width: `${(cropOverlay.width / (uploadedVideo.width || 1)) * 100}%`,
                            height: `${(cropOverlay.height / (uploadedVideo.height || 1)) * 100}%`
                          }}
                        >
                          {/* Resize handles */}
                          <div className="absolute -top-1 -left-1 w-2 h-2 bg-white rounded-full cursor-nw-resize" />
                          <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full cursor-ne-resize" />
                          <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-white rounded-full cursor-sw-resize" />
                          <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-white rounded-full cursor-se-resize" />
                          <div className="absolute top-1/2 -left-1 w-2 h-2 bg-white rounded-full cursor-w-resize" />
                          <div className="absolute top-1/2 -right-1 w-2 h-2 bg-white rounded-full cursor-e-resize" />
                          <div className="absolute -top-1 left-1/2 w-2 h-2 bg-white rounded-full cursor-n-resize" />
                          <div className="absolute -bottom-1 left-1/2 w-2 h-2 bg-white rounded-full cursor-s-resize" />
                        </div>
                      </div>
                    </div>

                    {/* Subtitle */}
                    <div className="text-center text-white text-sm">
                      and welcome back to FrontendExpert.
                    </div>

                    {/* Output Format */}
                    <div className="space-y-2">
                      <Label htmlFor="output-format">Save as</Label>
                      <Select
                        value={cropSettings.outputFormat}
                        onValueChange={(value) => setCropSettings(prev => ({ ...prev, outputFormat: value }))}
                      >
                        <SelectTrigger>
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

                  {/* Right Side - Video Crop Settings */}
                  <div className="space-y-6">
                    <div className="bg-card rounded-lg p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-lg">Video Crop Settings</h3>
                        <div className="flex space-x-2">
                          <Settings className="w-4 h-4 text-muted-foreground" />
                          <Code className="w-4 h-4 text-muted-foreground" />
                        </div>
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
                      <div className="space-y-2 mb-4">
                        <Label>Orientation</Label>
                        <Toggle
                          pressed={cropSettings.orientation === 'landscape'}
                          onPressedChange={() => handleOrientationChange('landscape')}
                          className="w-full"
                        >
                          Landscape
                        </Toggle>
                      </div>

                      {/* Width and Height */}
                      <div className="space-y-2 mb-4">
                        <Label>Width x Height (px)</Label>
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            value={cropSettings.width}
                            onChange={(e) => handleCropSettingsChange('width', parseInt(e.target.value) || 0)}
                            min="0"
                            max="10000"
                            className="flex-1"
                          />
                          <Lock className="w-4 h-4 text-muted-foreground" />
                          <Input
                            type="number"
                            value={cropSettings.height}
                            onChange={(e) => handleCropSettingsChange('height', parseInt(e.target.value) || 0)}
                            min="0"
                            max="10000"
                            className="flex-1"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Enter crop rectangle's width and height in pixels (0 - 10000). Odd dimension numbers will be rounded down to the nearest even number.
                        </p>
                      </div>

                      {/* Position X */}
                      <div className="space-y-2 mb-4">
                        <Label htmlFor="position-x">Position-X</Label>
                        <Input
                          id="position-x"
                          type="number"
                          value={cropSettings.positionX}
                          onChange={(e) => handleCropSettingsChange('positionX', parseInt(e.target.value) || 0)}
                          min="0"
                        />
                        <p className="text-xs text-muted-foreground">
                          Enter the x-coordinate of the crop rectangle's top left position.
                        </p>
                      </div>

                      {/* Position Y */}
                      <div className="space-y-2 mb-4">
                        <Label htmlFor="position-y">Position-Y</Label>
                        <Input
                          id="position-y"
                          type="number"
                          value={cropSettings.positionY}
                          onChange={(e) => handleCropSettingsChange('positionY', parseInt(e.target.value) || 0)}
                          min="0"
                        />
                        <p className="text-xs text-muted-foreground">
                          Enter the y-coordinate of the crop rectangle's top left position.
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
                        className="w-full bg-purple-600 hover:bg-purple-700"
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

                      {/* Floating Action Button */}
                      <Button
                        size="icon"
                        className="fixed bottom-6 left-6 w-12 h-12 rounded-full bg-purple-600 hover:bg-purple-700 shadow-lg"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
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