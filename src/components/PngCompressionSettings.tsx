import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Image } from "lucide-react";

export interface PngCompressionOptions {
  pngCompressionQuality: number;
  pngCompressionSpeed: number;
  pngColors: number;
  compressPngResizeOutput: 'keep_original' | 'by_width' | 'by_height' | 'by_width_height' | 'by_percentage';
  targetWidth?: number;
  targetHeight?: number;
  resizePercentage?: number;
}

interface PngCompressionSettingsProps {
  settings: PngCompressionOptions;
  onSettingsChange: (settings: PngCompressionOptions) => void;
}

export const PngCompressionSettings: React.FC<PngCompressionSettingsProps> = ({
  settings,
  onSettingsChange
}) => {
  const [localSettings, setLocalSettings] = useState<PngCompressionOptions>({
    pngCompressionQuality: 60,
    pngCompressionSpeed: 4,
    pngColors: 256,
    compressPngResizeOutput: 'keep_original',
    targetWidth: 0,
    targetHeight: 0,
    resizePercentage: 100,
    ...settings
  });
  const [isOpen, setIsOpen] = useState(false);

  const handleSettingChange = (key: keyof PngCompressionOptions, value: any) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    onSettingsChange(newSettings);
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-full max-w-4xl mx-auto mt-6">
      <CollapsibleTrigger asChild>
        <Button variant="outline" className="w-full justify-between">
          Advanced settings (optional)
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-4">
        <div className="border rounded-lg p-6 bg-card">
          <div className="mb-6">
            <div className="flex items-center">
              <Image className="w-4 h-4 mr-2" />
              <h3 className="text-lg font-semibold">PNG Options</h3>
            </div>
          </div>
          
          <div className="space-y-6">
            {/* Image Quality */}
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Image Quality</Label>
                <div className="flex items-center space-x-4 mt-2">
                  <Slider
                    value={[localSettings.pngCompressionQuality]}
                    onValueChange={(value) => handleSettingChange('pngCompressionQuality', value[0])}
                    max={100}
                    min={1}
                    step={1}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    value={localSettings.pngCompressionQuality}
                    onChange={(e) => handleSettingChange('pngCompressionQuality', parseInt(e.target.value) || 60)}
                    className="w-20"
                    min={1}
                    max={100}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Lower values give better compression (at the cost of image quality).
                </p>
              </div>
            </div>

            {/* Compression Speed */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Compression Speed</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  value={localSettings.pngCompressionSpeed}
                  onChange={(e) => handleSettingChange('pngCompressionSpeed', parseInt(e.target.value) || 4)}
                  className="w-20"
                  min={1}
                  max={9}
                />
                <Select
                  value={localSettings.pngCompressionSpeed.toString()}
                  onValueChange={(value) => handleSettingChange('pngCompressionSpeed', parseInt(value))}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 (Fastest)</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="4">4 (Default)</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="6">6</SelectItem>
                    <SelectItem value="7">7</SelectItem>
                    <SelectItem value="8">8</SelectItem>
                    <SelectItem value="9">9 (Best)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-gray-500">
                Slower speeds yield better compression and quality but take more time to analyze.
              </p>
            </div>

            {/* Number of Colors */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Number of Colors</Label>
              <Select
                value={localSettings.pngColors.toString()}
                onValueChange={(value) => handleSettingChange('pngColors', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="4">4</SelectItem>
                  <SelectItem value="8">8</SelectItem>
                  <SelectItem value="16">16</SelectItem>
                  <SelectItem value="32">32</SelectItem>
                  <SelectItem value="64">64</SelectItem>
                  <SelectItem value="128">128</SelectItem>
                  <SelectItem value="256">256</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                You can reduce the number of colors to compress PNG files further.
              </p>
            </div>

            {/* Resize Output Image */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Resize Output Image</Label>
              <Select
                value={localSettings.compressPngResizeOutput}
                onValueChange={(value: 'keep_original' | 'by_width' | 'by_height' | 'by_width_height' | 'by_percentage') => 
                  handleSettingChange('compressPngResizeOutput', value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="keep_original">Keep original size</SelectItem>
                  <SelectItem value="by_width">Enter Width (px)</SelectItem>
                  <SelectItem value="by_height">Enter Height (px)</SelectItem>
                  <SelectItem value="by_width_height">Enter Width X Height (px)</SelectItem>
                  <SelectItem value="by_percentage">As a percentage</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                Downscale/resize images to save even more on file size.
              </p>
            </div>

            {/* Resize options */}
            {localSettings.compressPngResizeOutput === 'by_width' && (
              <div>
                <Label className="text-sm font-medium">Enter Width (px)</Label>
                <Input
                  type="number"
                  value={localSettings.targetWidth || 0}
                  onChange={(e) => handleSettingChange('targetWidth', parseInt(e.target.value) || 0)}
                  className="mt-2"
                  min={0}
                  max={50000}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter target width in pixels (0 - 50000). If no height is specified, we will keep the image's aspect ratio intact.
                </p>
              </div>
            )}

            {localSettings.compressPngResizeOutput === 'by_height' && (
              <div>
                <Label className="text-sm font-medium">Enter Height (px)</Label>
                <Input
                  type="number"
                  value={localSettings.targetHeight || 0}
                  onChange={(e) => handleSettingChange('targetHeight', parseInt(e.target.value) || 0)}
                  className="mt-2"
                  min={0}
                  max={50000}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter target height in pixels (0 - 50000). If no width is specified, we will keep the image's aspect ratio intact.
                </p>
              </div>
            )}

            {localSettings.compressPngResizeOutput === 'by_width_height' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Enter Width (px)</Label>
                  <Input
                    type="number"
                    value={localSettings.targetWidth || 0}
                    onChange={(e) => handleSettingChange('targetWidth', parseInt(e.target.value) || 0)}
                    className="mt-2"
                    min={0}
                    max={50000}
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium">Enter Height (px)</Label>
                  <Input
                    type="number"
                    value={localSettings.targetHeight || 0}
                    onChange={(e) => handleSettingChange('targetHeight', parseInt(e.target.value) || 0)}
                    className="mt-2"
                    min={0}
                    max={50000}
                  />
                </div>
              </div>
            )}

            {localSettings.compressPngResizeOutput === 'by_percentage' && (
              <div>
                <Label className="text-sm font-medium">Resize Percentage</Label>
                <Input
                  type="number"
                  value={localSettings.resizePercentage || 100}
                  onChange={(e) => handleSettingChange('resizePercentage', parseInt(e.target.value) || 100)}
                  className="mt-2"
                  min={1}
                  max={1000}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter resize percentage (1 - 1000%). 100% means original size, 50% means half size.
                </p>
              </div>
            )}
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}; 