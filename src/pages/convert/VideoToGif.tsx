import { useState, useRef } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Upload, Video, Play, Shield, Zap, Settings, Grid, Lightbulb, FileVideo, Download } from "lucide-react";
import { backendConversionService, type GifConversionOptions } from "@/services/backendConversionService";

const VideoToGif = () => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [conversionResult, setConversionResult] = useState<{ success: boolean; downloadUrl?: string; error?: string } | null>(null);
  
  // GIF Options state
  const [trimStart, setTrimStart] = useState("00:00:00.00");
  const [trimEnd, setTrimEnd] = useState("00:00:00.00");
  const [width, setWidth] = useState("400");
  const [loopCount, setLoopCount] = useState("0");
  const [preserveTransparency, setPreserveTransparency] = useState(false);
  const [fps, setFps] = useState("15");
  const [compression, setCompression] = useState([10]);
  const [optimizeBackground, setOptimizeBackground] = useState(false);

  const handleFileSelect = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('video/')) {
        setSelectedFile(file);
        const url = URL.createObjectURL(file);
        setVideoUrl(url);
      } else {
        toast({
          title: "Invalid file type",
          description: "Please select a video file.",
          variant: "destructive",
        });
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const copyPlayerTime = (type: 'start' | 'end') => {
    if (videoRef.current) {
      const currentTime = videoRef.current.currentTime;
      const hours = Math.floor(currentTime / 3600);
      const minutes = Math.floor((currentTime % 3600) / 60);
      const seconds = Math.floor(currentTime % 60);
      const milliseconds = Math.floor((currentTime % 1) * 100);
      
      const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
      
      if (type === 'start') {
        setTrimStart(timeString);
      } else {
        setTrimEnd(timeString);
      }
    }
  };

  const resetAllOptions = () => {
    setTrimStart("00:00:00.00");
    setTrimEnd("00:00:00.00");
    setWidth("400");
    setLoopCount("0");
    setPreserveTransparency(false);
    setFps("15");
    setCompression([10]);
    setOptimizeBackground(false);
  };

  const handleConvert = async () => {
    if (!selectedFile) return;
    
    setIsConverting(true);
    setConversionResult(null);
    
    toast({
      title: "Converting to GIF",
      description: "Your video is being converted to GIF...",
    });
    
    try {
      const conversionOptions = {
        trim_start: trimStart !== "00:00:00.00" ? trimStart : undefined,
        trim_end: trimEnd !== "00:00:00.00" ? trimEnd : undefined,
        width: parseInt(width) || 400,
        fps: parseInt(fps) || 15,
        loop_count: parseInt(loopCount) || 0,
        compression: compression[0],
        transparency: preserveTransparency,
        optimize_background: optimizeBackground
      };

      const result = await backendConversionService.convertToGif(
        selectedFile,
        conversionOptions
      );

      if (result.success) {
        setConversionResult({
          success: true,
          downloadUrl: result.export_url
        });
        
        toast({
          title: "Conversion completed",
          description: "Your GIF is ready for download!",
        });
      } else {
        throw new Error(result.error || 'Conversion failed');
      }
    } catch (error) {
      console.error('Conversion error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Conversion failed';
      
      setConversionResult({
        success: false,
        error: errorMessage
      });
      
      toast({
        title: "Conversion failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsConverting(false);
    }
  };

  if (!selectedFile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">
              <Video className="w-4 h-4 mr-1" />Video → GIF
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Video to GIF Converter</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Best tool to convert Video to GIF animations online, for free.
            </p>
          </div>
          
          <Card className="mb-8 max-w-2xl mx-auto">
            <CardContent className="p-8">
              <div 
                className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                  isDragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <Upload className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">Choose Files</h3>
                <Button 
                  size="lg" 
                  onClick={() => fileInputRef.current?.click()}
                  className="mb-2"
                >
                  Upload Videos
                </Button>
                <p className="text-sm text-muted-foreground">
                  Max file size 1GB. <span className="text-primary cursor-pointer">Sign Up</span> for more
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  By proceeding, you agree to our Terms of Use
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={(e) => handleFileSelect(e.target.files)}
                  className="hidden"
                />
              </div>
            </CardContent>
          </Card>

          {/* How to Make a GIF from a Video */}
          <div className="mb-12 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-8">How to Make a GIF from a Video</h2>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">1</span>
                </div>
                <p className="text-sm">Select your video using the "Choose Files" button.</p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">2</span>
                </div>
                <p className="text-sm">Select the part of the video that you want to convert to GIF.</p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">3</span>
                </div>
                <p className="text-sm">Utilize the advanced options available to enhance your GIF output.</p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">4</span>
                </div>
                <p className="text-sm">Click the "Create GIF" button to start making your GIF.</p>
              </div>
            </div>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card>
              <CardContent className="p-6 text-center">
                <Grid className="w-12 h-12 mx-auto mb-4 text-primary" />
                <h3 className="font-semibold mb-2">Easy to Use</h3>
                <p className="text-sm text-muted-foreground">
                  Simply upload your video and select your trim. Our Video to GIF tool can even convert large video files to GIFs in just
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Lightbulb className="w-12 h-12 mx-auto mb-4 text-primary" />
                <h3 className="font-semibold mb-2">Best Quality</h3>
                <p className="text-sm text-muted-foreground">
                  Create best quality GIF animations from video files using our FPS (Frames Per Second) and GIF size features.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
                <h3 className="font-semibold mb-2">Free & Secure</h3>
                <p className="text-sm text-muted-foreground">
                  Our Video to GIF converter is free and works on any browser. We use 256-bit SSL encryption and remove your
                </p>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Video Preview */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <video
                  ref={videoRef}
                  src={videoUrl}
                  controls
                  className="w-full h-auto rounded-lg"
                />
                <div className="mt-4 flex gap-2">
                  <span className="text-sm text-muted-foreground">Use current position as:</span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => copyPlayerTime('start')}
                  >
                    Trim Start
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => copyPlayerTime('end')}
                  >
                    Trim End
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* GIF Options Panel */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  GIF Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Trim Controls */}
                <div className="space-y-4">
                  <div>
                    <Label className="flex items-center gap-2 text-sm font-medium mb-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      Trim start
                    </Label>
                    <div className="space-y-2">
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <div className="text-xs text-muted-foreground mb-2">hh : mm : ss.ms</div>
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            min="0"
                            max="23"
                            value={trimStart.split(':')[0] || '00'}
                            onChange={(e) => {
                              const parts = trimStart.split(':');
                              const newValue = `${e.target.value.padStart(2, '0')}:${parts[1] || '00'}:${parts[2] || '00.00'}`;
                              setTrimStart(newValue);
                            }}
                            className="w-12 text-center text-sm h-8"
                          />
                          <span className="text-muted-foreground">:</span>
                          <Input
                            type="number"
                            min="0"
                            max="59"
                            value={trimStart.split(':')[1] || '00'}
                            onChange={(e) => {
                              const parts = trimStart.split(':');
                              const newValue = `${parts[0] || '00'}:${e.target.value.padStart(2, '0')}:${parts[2] || '00.00'}`;
                              setTrimStart(newValue);
                            }}
                            className="w-12 text-center text-sm h-8"
                          />
                          <span className="text-muted-foreground">:</span>
                          <Input
                            type="number"
                            min="0"
                            max="59"
                            value={trimStart.split(':')[2]?.split('.')[0] || '00'}
                            onChange={(e) => {
                              const parts = trimStart.split(':');
                              const ms = parts[2]?.split('.')[1] || '00';
                              const newValue = `${parts[0] || '00'}:${parts[1] || '00'}:${e.target.value.padStart(2, '0')}.${ms}`;
                              setTrimStart(newValue);
                            }}
                            className="w-12 text-center text-sm h-8"
                          />
                          <span className="text-muted-foreground">.</span>
                          <Input
                            type="number"
                            min="0"
                            max="99"
                            value={trimStart.split('.')[1] || '00'}
                            onChange={(e) => {
                              const mainPart = trimStart.split('.')[0] || '00:00:00';
                              const newValue = `${mainPart}.${e.target.value.padStart(2, '0')}`;
                              setTrimStart(newValue);
                            }}
                            className="w-12 text-center text-sm h-8"
                          />
                          <Button
                            onClick={() => copyPlayerTime('start')}
                            variant="outline"
                            size="sm"
                            className="ml-2 h-8 w-8 p-0"
                          >
                            <Play className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full h-6 text-xs"
                      >
                        Apply
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label className="flex items-center gap-2 text-sm font-medium mb-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      Trim end
                    </Label>
                    <div className="space-y-2">
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <div className="text-xs text-muted-foreground mb-2">hh : mm : ss.ms</div>
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            min="0"
                            max="23"
                            value={trimEnd.split(':')[0] || '00'}
                            onChange={(e) => {
                              const parts = trimEnd.split(':');
                              const newValue = `${e.target.value.padStart(2, '0')}:${parts[1] || '00'}:${parts[2] || '00.00'}`;
                              setTrimEnd(newValue);
                            }}
                            className="w-12 text-center text-sm h-8"
                          />
                          <span className="text-muted-foreground">:</span>
                          <Input
                            type="number"
                            min="0"
                            max="59"
                            value={trimEnd.split(':')[1] || '00'}
                            onChange={(e) => {
                              const parts = trimEnd.split(':');
                              const newValue = `${parts[0] || '00'}:${e.target.value.padStart(2, '0')}:${parts[2] || '00.00'}`;
                              setTrimEnd(newValue);
                            }}
                            className="w-12 text-center text-sm h-8"
                          />
                          <span className="text-muted-foreground">:</span>
                          <Input
                            type="number"
                            min="0"
                            max="59"
                            value={trimEnd.split(':')[2]?.split('.')[0] || '00'}
                            onChange={(e) => {
                              const parts = trimEnd.split(':');
                              const ms = parts[2]?.split('.')[1] || '00';
                              const newValue = `${parts[0] || '00'}:${parts[1] || '00'}:${e.target.value.padStart(2, '0')}.${ms}`;
                              setTrimEnd(newValue);
                            }}
                            className="w-12 text-center text-sm h-8"
                          />
                          <span className="text-muted-foreground">.</span>
                          <Input
                            type="number"
                            min="0"
                            max="99"
                            value={trimEnd.split('.')[1] || '00'}
                            onChange={(e) => {
                              const mainPart = trimEnd.split('.')[0] || '00:00:00';
                              const newValue = `${mainPart}.${e.target.value.padStart(2, '0')}`;
                              setTrimEnd(newValue);
                            }}
                            className="w-12 text-center text-sm h-8"
                          />
                          <Button
                            onClick={() => copyPlayerTime('end')}
                            variant="outline"
                            size="sm"
                            className="ml-2 h-8 w-8 p-0"
                          >
                            <Play className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full h-6 text-xs"
                      >
                        Apply
                      </Button>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Dimensions */}
                <div>
                  <Label htmlFor="width" className="mb-2 block">Width (px)</Label>
                  <Input
                    id="width"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    placeholder="400"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Enter GIF width in pixels (0 - 10000)
                  </p>
                </div>

                {/* Loop Count */}
                <div>
                  <Label htmlFor="loop-count" className="mb-2 block">Loop Count</Label>
                  <Input
                    id="loop-count"
                    value={loopCount}
                    onChange={(e) => setLoopCount(e.target.value)}
                    placeholder="0"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Enter Loop count (0-10000). Leave empty (0) to loop infinitely.
                  </p>
                </div>

                {/* Transparency */}
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="transparency" 
                    checked={preserveTransparency}
                    onCheckedChange={(checked) => setPreserveTransparency(checked as boolean)}
                  />
                  <Label htmlFor="transparency">Preserve transparency (transparent video to transparent GIF)</Label>
                </div>

                <Separator />

                {/* Optimize GIF */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Settings className="w-4 h-4" />
                    <span className="font-medium">Optimize GIF</span>
                  </div>

                  {/* FPS */}
                  <div className="mb-4">
                    <Label htmlFor="fps" className="mb-2 block">FPS</Label>
                    <Select value={fps} onValueChange={setFps}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="15">15</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="24">24</SelectItem>
                        <SelectItem value="30">30</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      Higher FPS (Frames Per Second) produce a smoother animation. 15 is recommended.
                    </p>
                  </div>

                  {/* Compression */}
                  <div className="mb-4">
                    <Label className="mb-2 block">Compression</Label>
                    <div className="px-2">
                      <Slider
                        value={compression}
                        onValueChange={setCompression}
                        max={20}
                        min={1}
                        step={1}
                        className="mb-2"
                      />
                      <div className="text-center text-sm font-medium">{compression[0]}</div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Applies lossy LZW compression. Default (10) is a good balance between compression & quality. Higher values compress more.
                    </p>
                  </div>

                  {/* Background */}
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="background" 
                      checked={optimizeBackground}
                      onCheckedChange={(checked) => setOptimizeBackground(checked as boolean)}
                    />
                    <Label htmlFor="background">
                      Optimize for static background (assign same colors to moving parts of the image)
                    </Label>
                  </div>
                </div>

                <Separator />

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={resetAllOptions}
                  >
                    Reset all options
                  </Button>
                  
                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={handleConvert}
                    disabled={isConverting}
                  >
                    {isConverting ? "Converting..." : "Convert to GIF →"}
                  </Button>

                  {/* Conversion Result */}
                  {conversionResult && (
                    <div className="mt-4 p-4 rounded-lg border">
                      {conversionResult.success ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-green-600">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="font-medium">Conversion completed</span>
                          </div>
                          <Button 
                            className="w-full" 
                            onClick={() => conversionResult.downloadUrl && window.open(conversionResult.downloadUrl)}
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download GIF
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-red-600">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            <span className="font-medium">Conversion failed</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{conversionResult.error}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default VideoToGif;