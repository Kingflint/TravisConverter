import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, FileImage } from "lucide-react";

export interface GifCompressionOptions {
  gif_undo_optimization: boolean;
  gif_compression_level: number;
  gif_compress_reduce_frames: string;
  gif_optimize_transparency: boolean;
  gif_color: string;
  gif_compress_number_of_colors: number;
}

interface GifCompressionSettingsProps {
  settings: GifCompressionOptions;
  onSettingsChange: (settings: GifCompressionOptions) => void;
}

export const GifCompressionSettings: React.FC<GifCompressionSettingsProps> = ({
  settings,
  onSettingsChange
}) => {
  const [localSettings, setLocalSettings] = useState<GifCompressionOptions>({
    gif_undo_optimization: false,
    gif_compression_level: 75,
    gif_compress_reduce_frames: 'no-change',
    gif_optimize_transparency: false,
    gif_color: 'reduce',
    gif_compress_number_of_colors: 256,
    ...settings
  });
  const [isOpen, setIsOpen] = useState(false);

  const handleSettingChange = (key: keyof GifCompressionOptions, value: any) => {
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
              <FileImage className="w-4 h-4 mr-2" />
              <h3 className="text-lg font-semibold">GIF Options</h3>
            </div>
          </div>
          
          <div className="space-y-6">
            {/* Compression Level */}
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Compression level</Label>
                <div className="flex items-center space-x-4 mt-2">
                  <Slider
                    value={[localSettings.gif_compression_level]}
                    onValueChange={(value) => handleSettingChange('gif_compression_level', value[0])}
                    max={100}
                    min={1}
                    step={1}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    value={localSettings.gif_compression_level}
                    onChange={(e) => handleSettingChange('gif_compression_level', parseInt(e.target.value) || 75)}
                    className="w-20"
                    min={1}
                    max={100}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Applies lossy LZW compression. Default (75) is a good balance between compression & quality. Higher values compress more.
                </p>
              </div>
            </div>

            {/* Drop Frames to reduce the file size */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Drop Frames to reduce the file size?</Label>
              <Select
                value={localSettings.gif_compress_reduce_frames}
                onValueChange={(value) => handleSettingChange('gif_compress_reduce_frames', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="no-change">None</SelectItem>
                  <SelectItem value="remove-duplicate">Remove Duplicate Frames</SelectItem>
                  <SelectItem value="drop-2nd">Drop every 2nd frame</SelectItem>
                  <SelectItem value="drop-3rd">Drop every 3rd frame</SelectItem>
                  <SelectItem value="drop-4th">Drop every 4th frame</SelectItem>
                  <SelectItem value="drop-5th">Drop every 5th frame</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                For certain types of GIFs, you maybe able to reduce file size further by dropping frames.
              </p>
            </div>

            {/* Reduce colors */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Reduce colors?</Label>
              <Select
                value={localSettings.gif_color}
                onValueChange={(value) => handleSettingChange('gif_color', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="reduce">Reduce the number of colors</SelectItem>
                  <SelectItem value="reduce-dither">Reduce the number of colors and dither</SelectItem>
                  <SelectItem value="single-table">Use a single color table</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                See "Advanced GIF Compressor" section below for more info.
              </p>
            </div>

            {/* Number of colors - only show if color reduction is enabled */}
            {localSettings.gif_color !== 'none' && (
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Number of colors?</Label>
                  <div className="flex items-center space-x-4 mt-2">
                    <Slider
                      value={[localSettings.gif_compress_number_of_colors]}
                      onValueChange={(value) => handleSettingChange('gif_compress_number_of_colors', value[0])}
                      max={256}
                      min={2}
                      step={1}
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      value={localSettings.gif_compress_number_of_colors}
                      onChange={(e) => handleSettingChange('gif_compress_number_of_colors', parseInt(e.target.value) || 256)}
                      className="w-20"
                      min={2}
                      max={256}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Please set a value between 2 - 256
                  </p>
                </div>
              </div>
            )}

            {/* Optimize Transparency */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="optimize_transparency"
                  checked={localSettings.gif_optimize_transparency}
                  onCheckedChange={(checked) => handleSettingChange('gif_optimize_transparency', checked)}
                />
                <Label htmlFor="optimize_transparency" className="text-sm font-medium">
                  Optimize Transparency
                </Label>
              </div>
              <p className="text-xs text-gray-500">
                Replace repeating/duplicate color pixels with transparency for better compression
              </p>
            </div>

            {/* Undo Optimizations */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="undo_optimization"
                  checked={localSettings.gif_undo_optimization}
                  onCheckedChange={(checked) => handleSettingChange('gif_undo_optimization', checked)}
                />
                <Label htmlFor="undo_optimization" className="text-sm font-medium">
                  Undo Optimizations
                </Label>
              </div>
              <p className="text-xs text-gray-500">
                May increase file size. Better for fixing buggy GIFs
              </p>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}; 