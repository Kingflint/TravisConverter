import { useState, useRef, useEffect } from "react";
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Footer } from "@/components/Footer";
import { WidthSyncProvider } from "@/contexts/WidthSyncContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ConsistentFileUpload } from "@/components/ConsistentFileUpload";
import { 
  Download, Upload, RotateCw, RotateCcw, ZoomIn, ZoomOut, 
  Trash2, Move, Settings, Play, Shield, Zap, GripVertical,
  Plus, RefreshCw, Eye, MoreHorizontal, Palette, Copy, X
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { HowToSection } from "@/components/HowToSection";

interface ImageFile {
  id: string;
  file: File;
  preview: string;
  rotation: number;
  zoom: number;
  order: number;
}

interface GifSettings {
  delay: number;
  loopCount: number;
  width: number;
  height?: number;
  trimImages: boolean;
  fillColor: string;
  alignment: string;
  crossfadeFrames: boolean;
  frameOverlap: boolean;
  compressionLevel: number;
  // Image options (when merge is disabled) - removed since always merging
  resizeMethod: string;
  autoOrient: boolean;
  stripMetadata: boolean;
}

interface ConvertedFile {
  id: string;
  status: 'pending' | 'converting' | 'completed' | 'error';
  progress: number;
  downloadUrl?: string;
  error?: string;
}

const ImageToGif = () => { 
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<ImageFile[]>([]);
  const [conversionState, setConversionState] = useState<ConvertedFile | null>(null);
  const [selectedImageForPreview, setSelectedImageForPreview] = useState<ImageFile | null>(null);
  
  const [settings, setSettings] = useState<GifSettings>({
    delay: 20,
    loopCount: 0,
    width: 480,
    trimImages: false,
    fillColor: "#000000",
    alignment: "",
    crossfadeFrames: false,
    frameOverlap: false,
    compressionLevel: 75,
    // Image options (when merge is disabled)
    resizeMethod: "none",
    autoOrient: true,
    stripMetadata: false
  });

  // Handle file selection from ConsistentFileUpload
  const handleFilesSelected = (files: File[]) => {
    addFiles(files);
  };

  const addFiles = (files: File[]) => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    imageFiles.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newImage: ImageFile = {
          id: `${Date.now()}-${index}`,
          file,
          preview: (e.target as FileReader)?.result as string,
          rotation: 0,
          zoom: 100,
          order: images.length + index
        };
        
        setImages(prev => [...prev, newImage]);
      };
      reader.readAsDataURL(file);
    });

    if (files.length > 0) {
      toast({
        title: "Images uploaded",
        description: `${imageFiles.length} image(s) ready for GIF creation.`,
      });
    }
  };

  // Handle file selection from Add Files button
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    addFiles(files);
    // Clear the input
    if (event.target) {
      event.target.value = '';
    }
  };

  // Handle drag and drop reordering
  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(images);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setImages(items.map((item, index) => ({ ...item, order: index })));
  };

  // Image controls
  const rotateImage = (id: string, direction: 'left' | 'right') => {
    setImages(prev => prev.map(img => 
      img.id === id 
        ? { ...img, rotation: (img.rotation + (direction === 'right' ? 90 : -90)) % 360 }
        : img
    ));
  };

  const adjustImageZoom = (id: string, direction: 'in' | 'out') => {
    setImages(prev => prev.map(img => 
      img.id === id 
        ? { ...img, zoom: Math.max(10, Math.min(200, img.zoom + (direction === 'in' ? 10 : -10))) }
        : img
    ));
  };

  const openImagePreview = (id: string) => {
    const image = images.find(img => img.id === id);
    if (image) {
      setSelectedImageForPreview(image);
    }
  };

  const closeImagePreview = () => {
    setSelectedImageForPreview(null);
  };

  const deleteImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const duplicateImage = (id: string) => {
    const imageToClone = images.find(img => img.id === id);
    if (imageToClone) {
      const newImage: ImageFile = {
        ...imageToClone,
        id: `${Date.now()}-clone`,
        order: images.length
      };
      setImages(prev => [...prev, newImage]);
    }
  };

  // Settings handlers
  const updateSetting = <K extends keyof GifSettings>(key: K, value: GifSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  // Reset all options
  const resetAllOptions = () => {
    setSettings({
      delay: 20,
      loopCount: 0,
      width: 480,
      trimImages: false,
      fillColor: "#000000",
      alignment: "",
      crossfadeFrames: false,
      frameOverlap: false,
      compressionLevel: 75,
      // Image options (when merge is disabled)
      resizeMethod: "none",
      autoOrient: true,
      stripMetadata: false
    });
  };

  // Convert to GIF
  const convertToGif = async () => {
    if (images.length === 0) {
      toast({
        title: "No images selected",
        description: "Please select at least one image to create a GIF.",
        variant: "destructive"
      });
      return;
    }

    setConversionState({
      id: 'gif-conversion',
      status: 'converting',
      progress: 0
    });

    try {
      const formData = new FormData();
      
      // Add all images in order
      images
        .sort((a, b) => a.order - b.order)
        .forEach((img, index) => {
          formData.append('files', img.file);
        });

      // Add conversion settings
      const inputBody = {
        tasks: {
          convert: {
            output_format: 'gif',
            options: {
              fps: Math.round(100 / settings.delay), // Convert delay to FPS
              width: settings.width,
              height: settings.height,
              loop_count: settings.loopCount,
              transparency: true,
              optimize_background: true,
              compression_level: Math.round(settings.compressionLevel / 10),
              // Advanced options
              alignment: settings.alignment || 'center',
              crossfade: settings.crossfadeFrames,
              frame_overlap: settings.frameOverlap,
              trim_images: settings.trimImages,
              merge_all: true, // Always merge images
              fill_color: settings.fillColor,
              // Image transformations
              image_transforms: images.map(img => ({
                id: img.id,
                rotation: img.rotation,
                zoom: img.zoom / 100
              })),
              // Image options (when merge is disabled) - removed since always merging
              resize_method: settings.resizeMethod,
              auto_orient: settings.autoOrient,
              strip_metadata: settings.stripMetadata
            }
          }
        }
      };

      formData.append('input_body', JSON.stringify(inputBody));

      // Simulate progress
      const progressInterval = setInterval(() => {
        setConversionState(prev => prev ? {
          ...prev,
          progress: Math.min(prev.progress + 10, 90)
        } : null);
      }, 200);

      const response = await fetch('http://localhost:5000/api/gif/image-to-gif', {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Conversion failed');
      }

      const result = await response.json();

      if (result.success) {
        let downloadUrl = result.export_url || result.download_url;
        
        if (downloadUrl) {
          if (downloadUrl.includes('/static/')) {
            downloadUrl = downloadUrl.replace('/static/', '/download/');
          }
          if (!downloadUrl.startsWith('http')) {
            downloadUrl = `http://localhost:5000${downloadUrl}`;
          }
        }

        setConversionState({
          id: 'gif-conversion',
          status: 'completed',
              progress: 100,
          downloadUrl
        });

          toast({
            title: "Conversion completed",
          description: `Successfully created GIF from ${images.length} images.`,
          });
        } else {
          throw new Error(result.error || 'Conversion failed');
        }

      } catch (error) {
        console.error('Conversion error:', error);
      setConversionState({
        id: 'gif-conversion',
        status: 'error',
        progress: 0,
        error: error instanceof Error ? error.message : 'Conversion failed'
      });

        toast({
          title: "Conversion failed",
          description: error instanceof Error ? error.message : 'An error occurred during conversion.',
          variant: "destructive"
        });
      }
  };

  // Convert More - Reset to initial state
  const convertMore = () => {
    setImages([]);
    setConversionState(null);
    resetAllOptions();
    
    toast({
      title: "Ready for new conversion",
      description: "Upload new images to create another GIF.",
    });
  };

  return (
    <WidthSyncProvider>
      <div className="min-h-screen bg-background">
        <Header />
        
        <main>
          <div className="container px-4">
            <Breadcrumb items={[{ label: "Image to GIF Converter" }]} />
          </div>
          
          <section className="py-16 bg-gradient-subtle">
            <div className="container px-4">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">Image to GIF Converter</h1>
                  <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Create animated GIFs from multiple images with professional controls and settings.
                  </p>
                </div>

                {/* Standard File Upload - only show when no images */}
                {images.length === 0 && (
                <ConsistentFileUpload
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes="image/*"
                  maxFileSize={50 * 1024 * 1024} // 50MB
                  allowMultiple={true}
                    category="image"
                  />
                )}

                {/* Advanced Interface - only show when images are uploaded */}
                {images.length > 0 && (
                  <div className="space-y-8">
                    {/* Top Row - Add Files and GIF Settings */}
                    <div className="grid lg:grid-cols-[1fr_350px] gap-8">
                      {/* Left Side - Add More Files */}
                      <Card>
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-semibold">Images ({images.length})</h3>
                              <p className="text-sm text-muted-foreground">Drag to reorder, click for controls</p>
                            </div>
                            <div className="space-x-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => fileInputRef.current?.click()}
                              >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Files
                              </Button>
                            </div>
                            <input
                              ref={fileInputRef}
                              type="file"
                              multiple
                              accept="image/*"
                              className="hidden"
                              onChange={handleFileSelect}
                            />
                          </div>
                        </CardContent>
                      </Card>

                      {/* Right Side - GIF Settings (moved here) */}
                      <Card className="sticky top-4">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-2 mb-6">
                            <Settings className="w-5 h-5" />
                            <h3 className="text-lg font-semibold">GIF Options</h3>
                          </div>
                          
                          <div className="space-y-6">
                            {/* Delay */}
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Delay</Label>
                              <Input
                                type="number"
                                min={1}
                                max={1000}
                                value={settings.delay}
                                onChange={(e) => updateSetting('delay', parseInt(e.target.value) || 20)}
                                className="w-full"
                              />
                              <p className="text-xs text-muted-foreground">
                                Delay between frames (in 1/100 of a second). Only applies when creating a GIF from multiple images. Must be within 1-600.
                              </p>
                            </div>

                            {/* Loop Count */}
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Loop Count</Label>
                              <Input
                                type="number"
                                min={0}
                                max={10000}
                                value={settings.loopCount}
                                onChange={(e) => updateSetting('loopCount', parseInt(e.target.value) || 0)}
                                className="w-full"
                              />
                              <p className="text-xs text-muted-foreground">
                                Enter Loop count (0-10000). Leave empty (0) to loop infinitely. Only applies when creating a GIF from multiple images.
                              </p>
                            </div>
                            
                            {/* GIF Width */}
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">GIF width</Label>
                              <Input
                                type="number"
                                min={1}
                                max={10000}
                                value={settings.width}
                                onChange={(e) => updateSetting('width', parseInt(e.target.value) || 480)}
                                className="w-full"
                              />
                              <p className="text-xs text-muted-foreground">
                                Enter GIF width in pixels (0 - 10000).
                              </p>
                            </div>

                            {/* Create GIF Button - Prominent placement */}
                            <Button 
                              onClick={convertToGif} 
                              size="lg" 
                              className="w-full bg-primary hover:bg-primary/90 text-white text-lg py-4"
                              disabled={conversionState?.status === 'converting'}
                            >
                              {conversionState?.status === 'converting' ? (
                                <>Creating GIF...</>
                              ) : (
                                <>Create GIF →</>
                              )}
                            </Button>

                            {/* Reset Button */}
                            <Button 
                              variant="outline" 
                              onClick={resetAllOptions}
                              className="w-full"
                            >
                              Reset all options
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Bottom Row - Images Grid and Advanced Settings */}
                    <div className="grid lg:grid-cols-[1fr_350px] gap-8">
                      {/* Left Side - Images Grid */}
                      <div className="space-y-6">
                        {/* Images Grid */}
                        <Card>
                          <CardContent className="p-6">
                            <DragDropContext onDragEnd={handleDragEnd}>
                              <Droppable droppableId="images" direction="horizontal">
                                {(provided) => (
                                  <div 
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                                  >
                                    {images.map((image, index) => (
                                      <Draggable key={image.id} draggableId={image.id} index={index}>
                                        {(provided, snapshot) => (
                                          <div
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            className={`relative group border rounded-lg overflow-hidden bg-white ${
                                              snapshot.isDragging ? 'shadow-lg' : ''
                                            }`}
                                          >
                                            {/* Drag Handle */}
                                            <div 
                                              {...provided.dragHandleProps}
                                              className="absolute top-2 left-2 z-10 bg-black/50 rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab"
                                            >
                                              <GripVertical className="w-4 h-4 text-white" />
                                            </div>

                                            {/* Image Preview */}
                                            <div className="aspect-square bg-gray-100 flex items-center justify-center overflow-hidden">
                                              <img
                                                src={image.preview}
                                                alt={`Image ${index + 1}`}
                                                className="max-w-full max-h-full object-contain"
                                                style={{
                                                  transform: `rotate(${image.rotation}deg) scale(${image.zoom / 100})`
                                                }}
                                              />
                                            </div>

                                            {/* Controls Overlay */}
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                              <div className="grid grid-cols-2 gap-1">
                                                <Button 
                                                  size="sm" 
                                                  variant="secondary"
                                                  className="w-7 h-7 p-0"
                                                  onClick={() => rotateImage(image.id, 'left')}
                                                  title="Rotate"
                                                >
                                                  <RotateCcw className="w-3 h-3" />
                                                </Button>
                                                <Button 
                                                  size="sm" 
                                                  variant="secondary"
                                                  className="w-7 h-7 p-0"
                                                  onClick={() => openImagePreview(image.id)}
                                                  title="Zoom In"
                                                >
                                                  <ZoomIn className="w-3 h-3" />
                                                </Button>
                                                <Button 
                                                  size="sm" 
                                                  variant="secondary"
                                                  className="w-7 h-7 p-0"
                                                  onClick={() => deleteImage(image.id)}
                                                  title="Delete"
                                                >
                                                  <Trash2 className="w-3 h-3" />
                                                </Button>
                                                <Button 
                                                  size="sm" 
                                                  variant="secondary"
                                                  className="w-7 h-7 p-0"
                                                  onClick={() => duplicateImage(image.id)}
                                                  title="Duplicate"
                                                >
                                                  <Copy className="w-3 h-3" />
                                                </Button>
                                              </div>
                                            </div>

                                            {/* Image Info */}
                                            <div className="p-2 bg-gray-50">
                                              <div className="text-xs text-gray-600 truncate">
                                                {image.file.name}
                                              </div>
                                              <div className="text-xs text-gray-500">
                                                {(image.file.size / 1024 / 1024).toFixed(1)} MB
                                              </div>
                                            </div>
                                          </div>
                                        )}
                                      </Draggable>
                                    ))}
                                    {provided.placeholder}
                                  </div>
                                )}
                              </Droppable>
                            </DragDropContext>
                          </CardContent>
                        </Card>

                        {/* Conversion Status */}
                        {conversionState && (
                          <Card>
                            <CardContent className="p-6">
                              <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold">GIF Creation Status</h3>
                                <Badge variant={
                                  conversionState.status === 'completed' ? 'default' :
                                  conversionState.status === 'error' ? 'destructive' :
                                  conversionState.status === 'converting' ? 'secondary' : 'outline'
                                }>
                                  {conversionState.status === 'pending' && 'Ready'}
                                  {conversionState.status === 'converting' && 'Creating GIF...'}
                                  {conversionState.status === 'completed' && 'Completed'}
                                  {conversionState.status === 'error' && 'Error'}
                                </Badge>
                              </div>
                              
                              {conversionState.status === 'converting' && (
                                <Progress value={conversionState.progress} className="mb-4" />
                              )}

                              {conversionState.status === 'completed' && (
                                <div className="flex flex-col sm:flex-row gap-3">
                                  <Button 
                                    onClick={convertMore} 
                                    variant="outline"
                                    className="flex-1"
                                  >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Convert More
                                  </Button>
                                  {conversionState.downloadUrl && (
                                    <Button 
                                      asChild 
                                      className="flex-1"
                                    >
                                      <a href={conversionState.downloadUrl} download="animated.gif">
                                        <Download className="w-4 h-4 mr-2" />
                                        Download GIF
                                      </a>
                                    </Button>
                                  )}
                                </div>
                              )}

                              {conversionState.status === 'error' && (
                                <div className="text-red-600 text-sm">
                                  {conversionState.error}
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        )}
                      </div>

                      {/* Right Side - Advanced Settings (collapsible) */}
                      <Card className="h-fit">
                        <CardContent className="p-6">
                          <h4 className="text-md font-semibold mb-4">Advanced Options</h4>
                          
                          <div className="space-y-4">
                            {/* Trim Images */}
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id="trim-images"
                                  checked={settings.trimImages}
                                  onCheckedChange={(checked) => updateSetting('trimImages', Boolean(checked))}
                                />
                                <Label htmlFor="trim-images" className="text-sm font-medium">
                                  Trim images ?
                                </Label>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Trim tall images from top & bottom to fit GIF width
                              </p>
                            </div>
                            
                            {/* Fill color for smaller images - only show when Trim Images is NOT selected */}
                            {!settings.trimImages && (
                              <div className="space-y-2">
                                <Label className="text-sm font-medium">Fill color for smaller images</Label>
                                <div className="flex items-center space-x-2">
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <Button
                                        variant="outline"
                                        className="w-12 h-8 p-0 border"
                                        style={{ backgroundColor: settings.fillColor }}
                                      >
                                        <span className="sr-only">Pick a color</span>
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64">
                                      <div className="space-y-3">
                                        <div>
                                          <Label className="text-sm">Color</Label>
                                          <Input
                                            type="color"
                                            value={settings.fillColor}
                                            onChange={(e) => updateSetting('fillColor', e.target.value)}
                                            className="w-full h-10"
                                          />
                                        </div>
                                        <div>
                                          <Label className="text-sm">Hex Code</Label>
                                          <Input
                                            type="text"
                                            value={settings.fillColor}
                                            onChange={(e) => updateSetting('fillColor', e.target.value)}
                                            placeholder="#000000"
                                          />
                                        </div>
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                  <Input
                                    type="text"
                                    value={settings.fillColor}
                                    onChange={(e) => updateSetting('fillColor', e.target.value)}
                                    placeholder="#000000"
                                    className="flex-1"
                                  />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  If the "Trim Images" option is disabled, we need to add a fill to your short images to make up for the height difference. Use this setting to choose a color for that fill.
                                </p>
                              </div>
                            )}

                            {/* Alignment */}
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Alignment</Label>
                              <Select 
                                value={settings.alignment} 
                                onValueChange={(value) => updateSetting('alignment', value)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="- Select -" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="top-left">Top Left</SelectItem>
                                  <SelectItem value="top-middle">Top Middle</SelectItem>
                                  <SelectItem value="top-right">Top Right</SelectItem>
                                  <SelectItem value="middle-left">Middle Left</SelectItem>
                                  <SelectItem value="center">Center</SelectItem>
                                  <SelectItem value="middle-right">Middle Right</SelectItem>
                                  <SelectItem value="bottom-left">Bottom Left</SelectItem>
                                  <SelectItem value="bottom-middle">Bottom Middle</SelectItem>
                                  <SelectItem value="bottom-right">Bottom Right</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            
                            {/* Effects */}
                            <div className="space-y-3">
                              <Label className="text-sm font-medium">Effects</Label>
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id="crossfade"
                                  checked={settings.crossfadeFrames}
                                  onCheckedChange={(checked) => updateSetting('crossfadeFrames', Boolean(checked))}
                                />
                                <Label htmlFor="crossfade" className="text-sm">
                                  Crossfade Frames
                                </Label>
                              </div>
                            </div>
                            
                            {/* GIF Frame Overlap */}
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Gif Frame Overlap</Label>
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id="frame-overlap"
                                  checked={settings.frameOverlap}
                                  onCheckedChange={(checked) => updateSetting('frameOverlap', Boolean(checked))}
                                />
                                <Label htmlFor="frame-overlap" className="text-sm">
                                  Don't Stack Frames
                                </Label>
                              </div>
                            </div>

                            {/* Compression Level */}
                            <div className="space-y-3">
                              <Label className="text-sm font-medium">
                                Compression Level
                              </Label>
                              <div className="flex items-center space-x-3">
                                <span className="text-sm font-medium bg-primary text-primary-foreground px-2 py-1 rounded">
                                  {settings.compressionLevel}
                                </span>
                                <Slider
                                  value={[settings.compressionLevel]}
                                  onValueChange={([value]) => updateSetting('compressionLevel', value)}
                                  min={1}
                                  max={200}
                                  step={1}
                                  className="flex-1"
                                />
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Applies lossy LZW compression. Default (75) is a good balance between compression & quality. Higher values compress more. Please set a value between 1 - 200.
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                )}

                {/* Remove the old fixed bottom button */}
              </div>
            </div>
          </section>

          <HowToSection type="image" />
          
          {/* Features Section */}
          <div className="container px-4 py-16">
            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-3 gap-6 mb-12">
                <Card>
                  <CardContent className="p-6 text-center">
                    <Zap className="w-12 h-12 mx-auto mb-4 text-primary" />
                    <h3 className="font-semibold mb-2">Professional Controls</h3>
                    <p className="text-sm text-muted-foreground">
                      Drag to reorder, rotate, zoom, and fine-tune every aspect of your GIF creation
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <Play className="w-12 h-12 mx-auto mb-4 text-primary" />
                    <h3 className="font-semibold mb-2">Advanced Options</h3>
                    <p className="text-sm text-muted-foreground">
                      Control timing, compression, effects, and output quality with professional settings
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
                    <h3 className="font-semibold mb-2">High Quality Output</h3>
                    <p className="text-sm text-muted-foreground">
                      Create smooth, optimized GIFs with perfect timing and compression
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>

        {/* Image Preview Modal */}
        <Dialog open={!!selectedImageForPreview} onOpenChange={(open) => !open && closeImagePreview()}>
          <DialogContent className="max-w-[90vw] max-h-[90vh] p-0 border-0 bg-transparent shadow-none">
            <div className="relative flex items-center justify-center w-full h-full">
              {selectedImageForPreview && (
                <>
                  {/* Close button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-4 right-4 z-50 text-white hover:bg-white/20 h-10 w-10"
                    onClick={closeImagePreview}
                  >
                    <X className="h-6 w-6" />
                  </Button>
                  
                  {/* Image */}
                  <img
                    src={selectedImageForPreview.preview}
                    alt={selectedImageForPreview.file.name}
                    className="max-w-full max-h-full object-contain rounded-lg"
                    style={{
                      transform: `rotate(${selectedImageForPreview.rotation}deg)`
                    }}
                  />
                  
                  {/* Image info overlay */}
                  <div className="absolute bottom-4 left-4 bg-black/70 text-white px-3 py-2 rounded-lg">
                    <div className="text-sm font-medium">{selectedImageForPreview.file.name}</div>
                    <div className="text-xs opacity-80">
                      {(selectedImageForPreview.file.size / 1024 / 1024).toFixed(1)} MB
                    </div>
                  </div>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <Footer />
      </div>
    </WidthSyncProvider>
  );
};

export default ImageToGif;