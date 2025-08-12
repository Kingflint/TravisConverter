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
import { Scissors, Upload, RotateCw, ArrowRight, X, Play, Pause } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BASE_URL } from "@/services/backendConversionService";

interface TrimSettings {
  startTime: number;
  endTime: number;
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

const TrimVideo = () => {
  const [uploadedVideo, setUploadedVideo] = useState<UploadedVideo | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const { toast } = useToast();

  const [trimSettings, setTrimSettings] = useState<TrimSettings>({
    startTime: 0,
    endTime: 0,
    outputFormat: 'mp4'
  });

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

          // Set default trim settings
          setTrimSettings(prev => ({
            ...prev,
            startTime: 0,
            endTime: video.duration || 0
          }));

          resolve(true);
        };
        video.onerror = reject;
      });

      toast({
        title: "Video uploaded successfully",
        description: "Your video is ready for trimming.",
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
    return Math.floor(bytes / Math.pow(k, i)) + ' ' + sizes[i];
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

  const handleTrimSettingsChange = (field: keyof TrimSettings, value: number) => {
    const newValue = Math.max(0, value);

    if (field === 'startTime') {
      // Ensure start time doesn't exceed end time
      const endTime = trimSettings.endTime;
      if (newValue >= endTime) {
        toast({
          title: "Invalid start time",
          description: "Start time must be less than end time.",
          variant: "destructive",
        });
        return;
      }
    } else if (field === 'endTime') {
      // Ensure end time doesn't exceed video duration
      if (uploadedVideo?.duration && newValue > uploadedVideo.duration) {
        toast({
          title: "Invalid end time",
          description: `End time cannot exceed video duration (${formatTime(uploadedVideo.duration)}).`,
          variant: "destructive",
        });
        return;
      }
      // Ensure end time is greater than start time
      if (newValue <= trimSettings.startTime) {
        toast({
          title: "Invalid end time",
          description: "End time must be greater than start time.",
          variant: "destructive",
        });
        return;
      }
    }

    setTrimSettings(prev => ({ ...prev, [field]: newValue }));
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTimeInput = (seconds: number): string => {
    return seconds.toFixed(1);
  };

  const parseTimeInput = (value: string): number => {
    return parseFloat(value) || 0;
  };

  const setStartTimeFromCurrent = () => {
    if (videoRef.current) {
      handleTrimSettingsChange('startTime', videoRef.current.currentTime);
    }
  };

  const setEndTimeFromCurrent = () => {
    if (videoRef.current) {
      handleTrimSettingsChange('endTime', videoRef.current.currentTime);
    }
  };

  const resetTrimSettings = () => {
    if (uploadedVideo?.duration) {
      setTrimSettings(prev => ({
        ...prev,
        startTime: 0,
        endTime: uploadedVideo.duration
      }));
    }
  };

  const removeVideo = () => {
    if (uploadedVideo?.url) {
      URL.revokeObjectURL(uploadedVideo.url);
    }
    setUploadedVideo(null);
    setTrimSettings({
      startTime: 0,
      endTime: 0,
      outputFormat: 'mp4'
    });
  };

  const handleTrim = async () => {
    if (!uploadedVideo) return;

    // Validate trim settings
    if (trimSettings.startTime >= trimSettings.endTime) {
      toast({
        title: "Invalid trim settings",
        description: "Start time must be less than end time.",
        variant: "destructive",
      });
      return;
    }

    if (uploadedVideo.duration && trimSettings.endTime > uploadedVideo.duration) {
      toast({
        title: "Invalid trim settings",
        description: "End time cannot exceed video duration.",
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
          trim: {
            options: {
              start_time: trimSettings.startTime,
              end_time: trimSettings.endTime,
              output_format: trimSettings.outputFormat
            }
          }
        }
      };

      formData.append('input_body', JSON.stringify(inputBody));

      console.log('Sending trim request:', inputBody);

      const response = await fetch(`${BASE_URL}/api/video_tools/trim-video`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      console.log('Trim response:', result);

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
          title: "Video trimmed successfully",
          description: "Your trimmed video is ready for download.",
        });
      } else {
        throw new Error(result.message || 'Trim operation failed');
      }

    } catch (error) {
      console.error('Trim error:', error);
      setUploadedVideo(prev => prev ? { ...prev, conversionStatus: 'error' } : null);

      toast({
        title: "Trim failed",
        description: error instanceof Error ? error.message : "Failed to trim video. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    if (uploadedVideo?.downloadUrl) {
      const link = document.createElement('a');
      link.href = uploadedVideo.downloadUrl;
      link.download = `trimmed_${uploadedVideo.name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Only show SEOHead when no video is uploaded */}
      {!uploadedVideo && (
        <SEOHead
          title="Trim Video"
          description="Trim video files to remove unwanted parts and keep only the important segments."
          keywords="video trim tool, video editing, online video editor, trim video online"
        />
      )}
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Trim Video" }]} />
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
                    <h1 className="text-4xl md:text-5xl font-bold mb-6">Trim Video</h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                      Trim video files to remove unwanted parts and keep only the important segments.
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
                  {/* Left Side - Video Player (2/3 width) */}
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

                    {/* Video Player */}
                    <div className="relative bg-black rounded-lg overflow-hidden">
                      <div className="relative w-full h-96 lg:h-[500px]">
                        <video
                          ref={handleVideoRef}
                          className="w-full h-full object-contain"
                          controls
                          src={uploadedVideo.url}
                        />
                      </div>
                    </div>

                    {/* Current Time Display */}
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">
                        Current Time: {formatTime(currentTime)} / {uploadedVideo.duration ? formatTime(uploadedVideo.duration) : 'Unknown'}
                      </p>
                    </div>

                    {/* Save As (inline) */}
                    <div className="flex items-center space-x-2">
                      <Label htmlFor="output-format" className="whitespace-nowrap">Save as</Label>
                      <Select
                        value={trimSettings.outputFormat}
                        onValueChange={(value) => setTrimSettings(prev => ({ ...prev, outputFormat: value }))}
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

                  {/* Right Side - Video Trim Settings (1/3 width) */}
                  <div className="lg:col-span-1 space-y-6">
                    <div className="bg-card rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg">Video Trim Settings</h3>
                      </div>

                      {/* Video Duration Info */}
                      {uploadedVideo.duration && (
                        <div className="mb-4 p-3 bg-muted rounded-lg">
                          <p className="text-sm font-medium">Video Duration</p>
                          <p className="text-lg font-bold">{formatTime(uploadedVideo.duration)}</p>
                        </div>
                      )}

                      {/* Start Time */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="start-time">Start Time (seconds)</Label>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={setStartTimeFromCurrent}
                            className="text-xs"
                          >
                            Set from current
                          </Button>
                        </div>
                        <Input
                          id="start-time"
                          type="number"
                          step="0.1"
                          value={formatTimeInput(trimSettings.startTime)}
                          onChange={(e) => handleTrimSettingsChange('startTime', parseTimeInput(e.target.value))}
                          min="0"
                          max={uploadedVideo?.duration || 999999}
                          className="flex-1"
                        />
                        <p className="text-xs text-muted-foreground">
                          Start time: {formatTime(trimSettings.startTime)}
                        </p>
                      </div>

                      {/* End Time */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="end-time">End Time (seconds)</Label>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={setEndTimeFromCurrent}
                            className="text-xs"
                          >
                            Set from current
                          </Button>
                        </div>
                        <Input
                          id="end-time"
                          type="number"
                          step="0.1"
                          value={formatTimeInput(trimSettings.endTime)}
                          onChange={(e) => handleTrimSettingsChange('endTime', parseTimeInput(e.target.value))}
                          min="0"
                          max={uploadedVideo?.duration || 999999}
                          className="flex-1"
                        />
                        <p className="text-xs text-muted-foreground">
                          End time: {formatTime(trimSettings.endTime)}
                        </p>
                      </div>

                      {/* Trim Duration */}
                      <div className="mb-4 p-3 bg-muted rounded-lg">
                        <p className="text-sm font-medium">Trim Duration</p>
                        <p className="text-lg font-bold">
                          {formatTime(trimSettings.endTime - trimSettings.startTime)}
                        </p>
                      </div>

                      {/* Reset Options */}
                      <div className="mb-6">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={resetTrimSettings}
                          className="w-full"
                        >
                          Reset to full video
                        </Button>
                      </div>

                      {/* Trim Button */}
                      <Button
                        onClick={handleTrim}
                        disabled={uploadedVideo.conversionStatus === 'converting'}
                        className="w-full"
                      >
                        {uploadedVideo.conversionStatus === 'converting' ? (
                          <>
                            <RotateCw className="w-4 h-4 mr-2 animate-spin" />
                            Trimming...
                          </>
                        ) : (
                          <>
                            Trim Video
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
                          Download Trimmed Video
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

export default TrimVideo;