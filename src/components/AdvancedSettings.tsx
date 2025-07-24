import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp } from "lucide-react";

interface AdvancedSettingsProps {
  settings: any;
  onSettingsChange: (settings: any) => void;
}

export const AdvancedSettings = ({ settings, onSettingsChange }: AdvancedSettingsProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const updateSetting = (key: string, value: any) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  const validateNumericInput = (value: string, min: number = 0, max: number = 10000): string => {
    if (value === '') return '';
    const numValue = parseInt(value);
    if (isNaN(numValue)) return '';
    if (numValue < min) return min.toString();
    if (numValue > max) return max.toString();
    return numValue.toString();
  };

  const sanitizeColorInput = (value: string): string => {
    // Ensure hex color format
    if (value.startsWith('#') && /^#[0-9A-Fa-f]{6}$/.test(value)) {
      return value;
    }
    return '#ffffff';
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-full max-w-4xl mx-auto mt-6">
      <CollapsibleTrigger asChild>
        <Button variant="outline" className="w-full">
          Advanced settings (optional)
          {isOpen ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle>Advanced Conversion Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Output Format Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="output-format">Output Format</Label>
                <Select value={settings.outputFormat} onValueChange={(value) => updateSetting('outputFormat', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select output format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="png">PNG</SelectItem>
                    <SelectItem value="jpg">JPG</SelectItem>
                    <SelectItem value="webp">WebP</SelectItem>
                    <SelectItem value="gif">GIF</SelectItem>
                    <SelectItem value="bmp">BMP</SelectItem>
                    <SelectItem value="tiff">TIFF</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="png-variant">PNG Variant</Label>
                <Select value={settings.pngVariant} onValueChange={(value) => updateSetting('pngVariant', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select PNG variant" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="png-8">PNG-8 (256 colors)</SelectItem>
                    <SelectItem value="png-24">PNG-24 (16M colors)</SelectItem>
                    <SelectItem value="png-32">PNG-32 (16M colors + transparency)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Resize Settings */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="resize-image"
                  checked={settings.resizeImage}
                  onCheckedChange={(checked) => updateSetting('resizeImage', checked)}
                />
                <Label htmlFor="resize-image">Resize Output Image</Label>
              </div>

              {settings.resizeImage && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="resize-method">Resize Method</Label>
                    <Select value={settings.resizeMethod} onValueChange={(value) => updateSetting('resizeMethod', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage</SelectItem>
                        <SelectItem value="pixels">Custom Pixels</SelectItem>
                        <SelectItem value="preset">Preset Dimensions</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="width">Width</Label>
                    <Input
                      id="width"
                      type="number"
                      value={settings.width || ""}
                      onChange={(e) => updateSetting('width', validateNumericInput(e.target.value, 1, 9999))}
                      placeholder="Auto"
                      min="1"
                      max="9999"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="height">Height</Label>
                    <Input
                      id="height"
                      type="number"
                      value={settings.height || ""}
                      onChange={(e) => updateSetting('height', validateNumericInput(e.target.value, 1, 9999))}
                      placeholder="Auto"
                      min="1"
                      max="9999"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Quality and Compression */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="enable-compression"
                  checked={settings.enableCompression}
                  onCheckedChange={(checked) => updateSetting('enableCompression', checked)}
                />
                <Label htmlFor="enable-compression">Enable Compression</Label>
              </div>

              {settings.enableCompression && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="compression-type">Compression Type</Label>
                    <Select value={settings.compressionType} onValueChange={(value) => updateSetting('compressionType', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select compression type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lossless">Lossless</SelectItem>
                        <SelectItem value="lossy">Lossy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quality">Image Quality: {settings.quality}%</Label>
                    <Slider
                      value={[settings.quality || 100]}
                      onValueChange={(value) => updateSetting('quality', value[0])}
                      max={100}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                    <p className="text-sm text-muted-foreground">
                      Lower values give better compression (at the cost of image quality)
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* DPI Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="dpi">DPI (Dots Per Inch)</Label>
                <Input
                  id="dpi"
                  type="number"
                  value={settings.dpi || ""}
                  onChange={(e) => updateSetting('dpi', validateNumericInput(e.target.value, 72, 600))}
                  placeholder="72"
                  min="72"
                  max="600"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="color-space">Color Space</Label>
                <Select value={settings.colorSpace} onValueChange={(value) => updateSetting('colorSpace', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select color space" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sRGB">sRGB</SelectItem>
                    <SelectItem value="Adobe RGB">Adobe RGB</SelectItem>
                    <SelectItem value="ProPhoto RGB">ProPhoto RGB</SelectItem>
                    <SelectItem value="CMYK">CMYK</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Background and Transparency */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="transparent-background"
                  checked={settings.transparentBackground}
                  onCheckedChange={(checked) => updateSetting('transparentBackground', checked)}
                />
                <Label htmlFor="transparent-background">Make Background Transparent</Label>
              </div>

              {!settings.transparentBackground && (
                <div className="space-y-2">
                  <Label htmlFor="background-color">Background Color</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="background-color"
                      type="color"
                      value={settings.backgroundColor || "#ffffff"}
                      onChange={(e) => updateSetting('backgroundColor', e.target.value)}
                      className="w-16 h-10"
                    />
                    <Input
                      type="text"
                      value={settings.backgroundColor || "#ffffff"}
                      onChange={(e) => updateSetting('backgroundColor', sanitizeColorInput(e.target.value))}
                      placeholder="#ffffff"
                      className="flex-1"
                      pattern="^#[0-9A-Fa-f]{6}$"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Additional Options */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="auto-orient"
                  checked={settings.autoOrient}
                  onCheckedChange={(checked) => updateSetting('autoOrient', checked)}
                />
                <Label htmlFor="auto-orient">Auto Orient</Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Correctly orient the image using the gravity sensor data stored in EXIF
              </p>

              <div className="flex items-center space-x-2">
                <Switch
                  id="strip-metadata"
                  checked={settings.stripMetadata}
                  onCheckedChange={(checked) => updateSetting('stripMetadata', checked)}
                />
                <Label htmlFor="strip-metadata">Strip Metadata</Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Strip the image of any profiles, EXIF, and comments to reduce size
              </p>
            </div>

            {/* Rotation and Cropping */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="rotation">Rotation (degrees)</Label>
                <Select value={settings.rotation?.toString()} onValueChange={(value) => updateSetting('rotation', parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="No rotation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0°</SelectItem>
                    <SelectItem value="90">90°</SelectItem>
                    <SelectItem value="180">180°</SelectItem>
                    <SelectItem value="270">270°</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="enable-cropping"
                    checked={settings.enableCropping}
                    onCheckedChange={(checked) => updateSetting('enableCropping', checked)}
                  />
                  <Label htmlFor="enable-cropping">Enable Cropping</Label>
                </div>
              </div>
            </div>

            {settings.enableCropping && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="crop-x">X Position</Label>
                  <Input
                    id="crop-x"
                    type="number"
                    value={settings.cropX || ""}
                    onChange={(e) => updateSetting('cropX', validateNumericInput(e.target.value, 0, 9999))}
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="crop-y">Y Position</Label>
                  <Input
                    id="crop-y"
                    type="number"
                    value={settings.cropY || ""}
                    onChange={(e) => updateSetting('cropY', validateNumericInput(e.target.value, 0, 9999))}
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="crop-width">Crop Width</Label>
                  <Input
                    id="crop-width"
                    type="number"
                    value={settings.cropWidth || ""}
                    onChange={(e) => updateSetting('cropWidth', validateNumericInput(e.target.value, 1, 9999))}
                    placeholder="Auto"
                    min="1"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="crop-height">Crop Height</Label>
                  <Input
                    id="crop-height"
                    type="number"
                    value={settings.cropHeight || ""}
                    onChange={(e) => updateSetting('cropHeight', validateNumericInput(e.target.value, 1, 9999))}
                    placeholder="Auto"
                    min="1"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </CollapsibleContent>
    </Collapsible>
  );
};