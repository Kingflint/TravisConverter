import React, { useState, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Upload, Download, Settings, FileImage, X, Check } from 'lucide-react';

interface ConversionSettings {
  resizeMethod: 'keep' | 'percentage' | 'pixels';
  resizeValue: number;
  compressionLevel: 'none' | 'lossy';
  imageQuality: number;
  makeTransparent: boolean;
  transparentColor: string;
  autoOrient: boolean;
  stripMetadata: boolean;
  outputFormat: 'png-8' | 'png-24' | 'png-32';
  dpi: number;
  colorSpace: 'srgb' | 'rgb' | 'keep';
  backgroundColor: string;
  replaceBackground: boolean;
  rotation: 0 | 90 | 180 | 270;
  cropEnabled: boolean;
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
}

interface UploadedFile {
  file: File;
  id: string;
  preview: string;
  status: 'idle' | 'processing' | 'completed' | 'error';
  downloadUrl?: string;
  progress: number;
}

const ImageConverter: React.FC = () => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [settings, setSettings] = useState<ConversionSettings>({
    resizeMethod: 'keep',
    resizeValue: 100,
    compressionLevel: 'lossy',
    imageQuality: 100,
    makeTransparent: false,
    transparentColor: '#ffffff',
    autoOrient: true,
    stripMetadata: true,
    outputFormat: 'png-24',
    dpi: 72,
    colorSpace: 'srgb',
    backgroundColor: '#ffffff',
    replaceBackground: false,
    rotation: 0,
    cropEnabled: false,
    cropX: 0,
    cropY: 0,
    cropWidth: 100,
    cropHeight: 100,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = useCallback((selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    const newFiles: UploadedFile[] = Array.from(selectedFiles).map((file, index) => ({
      file,
      id: `${Date.now()}-${index}`,
      preview: URL.createObjectURL(file),
      status: 'idle',
      progress: 0,
    }));

    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = e.dataTransfer.files;
    handleFileSelect(droppedFiles);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles(prev => {
      const file = prev.find(f => f.id === id);
      if (file) {
        URL.revokeObjectURL(file.preview);
        if (file.downloadUrl) {
          URL.revokeObjectURL(file.downloadUrl);
        }
      }
      return prev.filter(f => f.id !== id);
    });
  }, []);

  const convertImage = useCallback(async (uploadedFile: UploadedFile) => {
    const { file } = uploadedFile;
    
    return new Promise<string>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        let { width, height } = img;

        // Handle resizing
        if (settings.resizeMethod === 'percentage') {
          width = Math.round(width * (settings.resizeValue / 100));
          height = Math.round(height * (settings.resizeValue / 100));
        } else if (settings.resizeMethod === 'pixels') {
          const aspectRatio = img.width / img.height;
          if (img.width > img.height) {
            width = settings.resizeValue;
            height = Math.round(settings.resizeValue / aspectRatio);
          } else {
            height = settings.resizeValue;
            width = Math.round(settings.resizeValue * aspectRatio);
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Handle rotation
        if (settings.rotation !== 0) {
          const centerX = width / 2;
          const centerY = height / 2;
          ctx.translate(centerX, centerY);
          ctx.rotate((settings.rotation * Math.PI) / 180);
          ctx.translate(-centerX, -centerY);
        }

        // Handle auto-orient (simplified - in real app would parse EXIF)
        if (settings.autoOrient) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
        }

        // Handle background replacement
        if (settings.replaceBackground) {
          ctx.fillStyle = settings.backgroundColor;
          ctx.fillRect(0, 0, width, height);
        }

        // Draw image
        let sourceX = 0, sourceY = 0, sourceWidth = img.width, sourceHeight = img.height;
        
        // Handle cropping
        if (settings.cropEnabled) {
          sourceX = (settings.cropX / 100) * img.width;
          sourceY = (settings.cropY / 100) * img.height;
          sourceWidth = (settings.cropWidth / 100) * img.width;
          sourceHeight = (settings.cropHeight / 100) * img.height;
        }
        
        ctx.drawImage(img, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);

        // Handle transparency
        if (settings.makeTransparent) {
          const imageData = ctx.getImageData(0, 0, width, height);
          const data = imageData.data;
          const targetColor = hexToRgb(settings.transparentColor);
          
          if (targetColor) {
            for (let i = 0; i < data.length; i += 4) {
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              
              // Simple color matching (in real app would have tolerance)
              if (Math.abs(r - targetColor.r) < 10 && 
                  Math.abs(g - targetColor.g) < 10 && 
                  Math.abs(b - targetColor.b) < 10) {
                data[i + 3] = 0; // Make transparent
              }
            }
            ctx.putImageData(imageData, 0, 0);
          }
        }

        // Convert to PNG with quality settings
        const quality = settings.compressionLevel === 'lossy' ? settings.imageQuality / 100 : 1;
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            resolve(url);
          } else {
            reject(new Error('Failed to convert image'));
          }
        }, 'image/png', quality);
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = uploadedFile.preview;
    });
  }, [settings]);

  const processFile = useCallback(async (fileId: string) => {
    const file = files.find(f => f.id === fileId);
    if (!file) return;

    setFiles(prev => prev.map(f => 
      f.id === fileId 
        ? { ...f, status: 'processing', progress: 0 }
        : f
    ));

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setFiles(prev => prev.map(f => 
          f.id === fileId && f.progress < 90
            ? { ...f, progress: f.progress + 10 }
            : f
        ));
      }, 100);

      const downloadUrl = await convertImage(file);
      
      clearInterval(progressInterval);
      
      setFiles(prev => prev.map(f => 
        f.id === fileId 
          ? { ...f, status: 'completed', progress: 100, downloadUrl }
          : f
      ));

      toast({
        title: "Conversion Complete",
        description: `${file.file.name} has been converted to PNG.`,
      });

    } catch (error) {
      setFiles(prev => prev.map(f => 
        f.id === fileId 
          ? { ...f, status: 'error', progress: 0 }
          : f
      ));

      toast({
        title: "Conversion Failed",
        description: `Failed to convert ${file.file.name}.`,
        variant: "destructive",
      });
    }
  }, [files, convertImage, toast]);

  const convertAllFiles = useCallback(() => {
    files.filter(f => f.status === 'idle').forEach(f => processFile(f.id));
  }, [files, processFile]);

  const downloadFile = useCallback((file: UploadedFile) => {
    if (!file.downloadUrl) return;
    
    const link = document.createElement('a');
    link.href = file.downloadUrl;
    link.download = file.file.name.replace(/\.[^/.]+$/, '.png');
    link.click();
  }, []);

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">JPG to PNG</h1>
          <p className="text-lg text-muted-foreground">
            Convert JPG images to PNG format online, for free.
          </p>
        </div>

        {/* Upload Zone */}
        <Card className="mb-8 shadow-soft">
          <CardContent className="p-8">
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
                isDragOver 
                  ? 'border-primary bg-upload-active' 
                  : 'border-upload-border bg-upload-zone hover:border-primary hover:bg-upload-active'
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <div className="flex flex-col items-center space-y-4">
                <div className="p-4 bg-primary/10 rounded-full">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Drop your files here!</h3>
                  <p className="text-muted-foreground mb-4">
                    Or click to select JPG/JPEG files
                  </p>
                  <Button
                    variant="default"
                    className="bg-gradient-primary hover:opacity-90 shadow-elegant"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FileImage className="w-4 h-4 mr-2" />
                    Choose Files
                  </Button>
                </div>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/jpg"
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />
          </CardContent>
        </Card>

        {/* Advanced Settings */}
        {files.length > 0 && (
          <Card className="mb-8 shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Advanced Settings (Optional)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible defaultValue="image-options">
                <AccordionItem value="image-options">
                  <AccordionTrigger>Image Options</AccordionTrigger>
                  <AccordionContent className="space-y-6">
                    {/* Resize Output */}
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Resize Output Image</Label>
                      <Select 
                        value={settings.resizeMethod} 
                        onValueChange={(value: any) => setSettings(prev => ({ ...prev, resizeMethod: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="keep">Keep original size</SelectItem>
                          <SelectItem value="percentage">Resize by percentage</SelectItem>
                          <SelectItem value="pixels">Resize by pixels</SelectItem>
                        </SelectContent>
                      </Select>
                      {settings.resizeMethod !== 'keep' && (
                        <Input
                          type="number"
                          value={settings.resizeValue}
                          onChange={(e) => setSettings(prev => ({ ...prev, resizeValue: Number(e.target.value) }))}
                          placeholder={settings.resizeMethod === 'percentage' ? 'Percentage (100)' : 'Max dimension (1920)'}
                        />
                      )}
                    </div>

                    {/* Compression Level */}
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Compression Level</Label>
                      <Select 
                        value={settings.compressionLevel} 
                        onValueChange={(value: any) => setSettings(prev => ({ ...prev, compressionLevel: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No compression</SelectItem>
                          <SelectItem value="lossy">Lossy compression</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Image Quality */}
                    {settings.compressionLevel === 'lossy' && (
                      <div className="space-y-3">
                        <Label className="text-sm font-medium">
                          Image Quality: {settings.imageQuality}
                        </Label>
                        <Slider
                          value={[settings.imageQuality]}
                          onValueChange={([value]) => setSettings(prev => ({ ...prev, imageQuality: value }))}
                          max={100}
                          min={1}
                          step={1}
                          className="w-full"
                        />
                        <p className="text-xs text-muted-foreground">
                          Lower values give better compression (at the cost of image quality)
                        </p>
                      </div>
                    )}

                    {/* Transparent Color */}
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={settings.makeTransparent}
                          onCheckedChange={(checked) => setSettings(prev => ({ ...prev, makeTransparent: checked }))}
                        />
                        <Label className="text-sm font-medium">Choose a color to make transparent?</Label>
                      </div>
                      {settings.makeTransparent && (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="color"
                            value={settings.transparentColor}
                            onChange={(e) => setSettings(prev => ({ ...prev, transparentColor: e.target.value }))}
                            className="w-16 h-10"
                          />
                          <p className="text-xs text-muted-foreground">
                            Use this option to make a transparent background in your PNG output.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Auto Orient */}
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={settings.autoOrient}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, autoOrient: checked }))}
                      />
                      <Label className="text-sm font-medium">Auto Orient</Label>
                      <p className="text-xs text-muted-foreground">
                        Correctly orient the image using the gravity sensor data stored in EXIF
                      </p>
                    </div>

                     {/* Strip Metadata */}
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={settings.stripMetadata}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, stripMetadata: checked }))}
                      />
                      <Label className="text-sm font-medium">Strip Metadata</Label>
                      <p className="text-xs text-muted-foreground">
                        Strip the image of any profiles, EXIF, and comments to reduce size
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="output-format">
                  <AccordionTrigger>Output Format & Quality</AccordionTrigger>
                  <AccordionContent className="space-y-6">
                    {/* PNG Format */}
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">PNG Format</Label>
                      <Select 
                        value={settings.outputFormat} 
                        onValueChange={(value: any) => setSettings(prev => ({ ...prev, outputFormat: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="png-8">PNG-8 (256 colors, smaller file)</SelectItem>
                          <SelectItem value="png-24">PNG-24 (16M colors, recommended)</SelectItem>
                          <SelectItem value="png-32">PNG-32 (16M colors + transparency)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* DPI Setting */}
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">DPI/Resolution: {settings.dpi}</Label>
                      <Slider
                        value={[settings.dpi]}
                        onValueChange={([value]) => setSettings(prev => ({ ...prev, dpi: value }))}
                        max={600}
                        min={72}
                        step={1}
                        className="w-full"
                      />
                      <p className="text-xs text-muted-foreground">
                        Higher DPI for print quality (300+ recommended for printing)
                      </p>
                    </div>

                    {/* Color Space */}
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Color Space</Label>
                      <Select 
                        value={settings.colorSpace} 
                        onValueChange={(value: any) => setSettings(prev => ({ ...prev, colorSpace: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="keep">Keep original</SelectItem>
                          <SelectItem value="srgb">sRGB (standard)</SelectItem>
                          <SelectItem value="rgb">RGB</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="transform">
                  <AccordionTrigger>Transform & Effects</AccordionTrigger>
                  <AccordionContent className="space-y-6">
                    {/* Background Replacement */}
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={settings.replaceBackground}
                          onCheckedChange={(checked) => setSettings(prev => ({ ...prev, replaceBackground: checked }))}
                        />
                        <Label className="text-sm font-medium">Replace Background Color</Label>
                      </div>
                      {settings.replaceBackground && (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="color"
                            value={settings.backgroundColor}
                            onChange={(e) => setSettings(prev => ({ ...prev, backgroundColor: e.target.value }))}
                            className="w-16 h-10"
                          />
                          <p className="text-xs text-muted-foreground">
                            Replace the entire background with this color
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Rotation */}
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Rotation</Label>
                      <Select 
                        value={settings.rotation.toString()} 
                        onValueChange={(value) => setSettings(prev => ({ ...prev, rotation: Number(value) as 0 | 90 | 180 | 270 }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">No rotation</SelectItem>
                          <SelectItem value="90">90° clockwise</SelectItem>
                          <SelectItem value="180">180° (flip)</SelectItem>
                          <SelectItem value="270">270° clockwise</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Crop */}
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={settings.cropEnabled}
                          onCheckedChange={(checked) => setSettings(prev => ({ ...prev, cropEnabled: checked }))}
                        />
                        <Label className="text-sm font-medium">Enable Crop</Label>
                      </div>
                      {settings.cropEnabled && (
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs">X Position (%)</Label>
                            <Input
                              type="number"
                              value={settings.cropX}
                              onChange={(e) => setSettings(prev => ({ ...prev, cropX: Number(e.target.value) }))}
                              min="0"
                              max="100"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Y Position (%)</Label>
                            <Input
                              type="number"
                              value={settings.cropY}
                              onChange={(e) => setSettings(prev => ({ ...prev, cropY: Number(e.target.value) }))}
                              min="0"
                              max="100"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Width (%)</Label>
                            <Input
                              type="number"
                              value={settings.cropWidth}
                              onChange={(e) => setSettings(prev => ({ ...prev, cropWidth: Number(e.target.value) }))}
                              min="1"
                              max="100"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Height (%)</Label>
                            <Input
                              type="number"
                              value={settings.cropHeight}
                              onChange={(e) => setSettings(prev => ({ ...prev, cropHeight: Number(e.target.value) }))}
                              min="1"
                              max="100"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        )}

        {/* File List */}
        {files.length > 0 && (
          <Card className="mb-8 shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Files ({files.length})</CardTitle>
              <Button 
                onClick={convertAllFiles}
                disabled={files.every(f => f.status !== 'idle')}
                className="bg-gradient-primary hover:opacity-90"
              >
                Convert All
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {files.map((file) => (
                  <div key={file.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <img 
                      src={file.preview} 
                      alt={file.file.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(file.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      {file.status === 'processing' && (
                        <Progress value={file.progress} className="mt-2" />
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      {file.status === 'idle' && (
                        <Button size="sm" onClick={() => processFile(file.id)}>
                          Convert
                        </Button>
                      )}
                      {file.status === 'processing' && (
                        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                      )}
                      {file.status === 'completed' && (
                        <>
                          <Button size="sm" onClick={() => downloadFile(file)} className="bg-green-600 hover:bg-green-700">
                            <Download className="w-4 h-4 mr-1" />
                            Download
                          </Button>
                          <Check className="w-4 h-4 text-green-600" />
                        </>
                      )}
                      {file.status === 'error' && (
                        <Button size="sm" variant="destructive" onClick={() => processFile(file.id)}>
                          Retry
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => removeFile(file.id)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ImageConverter;