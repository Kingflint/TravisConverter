import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Settings } from "lucide-react";
import { FileFormat } from "@/utils/formatDetection";

export interface ConversionOptions {
  quality?: number;
  width?: number | string;
  height?: number | string;
  dpi?: number;
  compression?: 'none' | 'low' | 'medium' | 'high';
  orientation?: 'portrait' | 'landscape';
  colorSpace?: 'rgb' | 'cmyk' | 'grayscale';
  preserveMetadata?: boolean;
  resolution?: string;
  bitrate?: number;
}

interface ConversionSettingsProps {
  inputFormat: FileFormat;
  outputFormat: FileFormat;
  settings: ConversionOptions;
  onSettingsChange: (settings: ConversionOptions) => void;
}

export const ConversionSettings = ({ 
  inputFormat, 
  outputFormat, 
  settings, 
  onSettingsChange 
}: ConversionSettingsProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const updateSetting = (key: keyof ConversionOptions, value: any) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  const renderImageSettings = () => (
    <>
      <div className="space-y-2">
        <Label>Quality: {settings.quality}%</Label>
        <Slider
          value={[settings.quality || 90]}
          onValueChange={(value) => updateSetting('quality', value[0])}
          max={100}
          min={1}
          step={1}
          className="w-full"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="width">Width (px)</Label>
          <Input
            id="width"
            type="text"
            value={settings.width === undefined ? "Auto" : settings.width}
            onChange={(e) => {
              const value = e.target.value;
              if (value.toLowerCase() === "auto" || value === "") {
                updateSetting('width', undefined);
              } else {
                const numValue = parseInt(value);
                if (!isNaN(numValue)) {
                  updateSetting('width', numValue);
                }
              }
            }}
            placeholder="Auto"
            onFocus={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="height">Height (px)</Label>
          <Input
            id="height"
            type="text"
            value={settings.height === undefined ? "Auto" : settings.height}
            onChange={(e) => {
              const value = e.target.value;
              if (value.toLowerCase() === "auto" || value === "") {
                updateSetting('height', undefined);
              } else {
                const numValue = parseInt(value);
                if (!isNaN(numValue)) {
                  updateSetting('height', numValue);
                }
              }
            }}
            placeholder="Auto"
            onFocus={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label>DPI: {settings.dpi}</Label>
        <Slider
          value={[settings.dpi || 300]}
          onValueChange={(value) => updateSetting('dpi', value[0])}
          max={600}
          min={72}
          step={1}
          className="w-full"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="colorSpace">Color Space</Label>
        <Select value={settings.colorSpace || 'rgb'} onValueChange={(value) => updateSetting('colorSpace', value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rgb">RGB</SelectItem>
            <SelectItem value="cmyk">CMYK</SelectItem>
            <SelectItem value="grayscale">Grayscale</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );

  const renderDocumentSettings = () => (
    <>
      <div className="space-y-2">
        <Label htmlFor="orientation">Orientation</Label>
        <Select value={settings.orientation || 'portrait'} onValueChange={(value) => updateSetting('orientation', value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="portrait">Portrait</SelectItem>
            <SelectItem value="landscape">Landscape</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="compression">Compression</Label>
        <Select value={settings.compression || 'medium'} onValueChange={(value) => updateSetting('compression', value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );

  const renderVideoSettings = () => (
    <>
      <div className="space-y-2">
        <Label htmlFor="resolution">Resolution</Label>
        <Select value={settings.resolution || '1920x1080'} onValueChange={(value) => updateSetting('resolution', value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="640x480">640x480 (SD)</SelectItem>
            <SelectItem value="1280x720">1280x720 (HD)</SelectItem>
            <SelectItem value="1920x1080">1920x1080 (Full HD)</SelectItem>
            <SelectItem value="3840x2160">3840x2160 (4K)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Bitrate: {settings.bitrate} kbps</Label>
        <Slider
          value={[settings.bitrate || 1000]}
          onValueChange={(value) => updateSetting('bitrate', value[0])}
          max={10000}
          min={100}
          step={100}
          className="w-full"
        />
      </div>
    </>
  );

  const renderAudioSettings = () => (
    <>
      <div className="space-y-2">
        <Label>Bitrate: {settings.bitrate} kbps</Label>
        <Slider
          value={[settings.bitrate || 320]}
          onValueChange={(value) => updateSetting('bitrate', value[0])}
          max={320}
          min={64}
          step={32}
          className="w-full"
        />
      </div>

      <div className="space-y-2">
        <Label>Quality: {settings.quality}%</Label>
        <Slider
          value={[settings.quality || 90]}
          onValueChange={(value) => updateSetting('quality', value[0])}
          max={100}
          min={1}
          step={1}
          className="w-full"
        />
      </div>
    </>
  );

  const renderSettings = () => {
    switch (outputFormat.category) {
      case 'image':
        return renderImageSettings();
      case 'document':
        return renderDocumentSettings();
      case 'video':
        return renderVideoSettings();
      case 'audio':
        return renderAudioSettings();
      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent 
        className="sm:max-w-md"
        onPointerDownOutside={(e) => {
          // Prevent closing when clicking inside the dialog content
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Conversion Settings</DialogTitle>
          <DialogDescription>
            Adjust the conversion settings for your file.
          </DialogDescription>
        </DialogHeader>
        <div 
          className="space-y-4 py-4"
          onClick={(e) => e.stopPropagation()}
        >
          {renderSettings()}
          
          <div className="flex items-center space-x-2">
            <Switch
              id="preserveMetadata"
              checked={settings.preserveMetadata || false}
              onCheckedChange={(checked) => updateSetting('preserveMetadata', checked)}
            />
            <Label htmlFor="preserveMetadata">Preserve metadata</Label>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};