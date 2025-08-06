import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Image } from "lucide-react";

export interface JpegCompressionOptions {
  compressionMethod: 'by_quality' | 'target_file_size' | 'target_file_size_percentage' | 'lossless';
  imageQuality?: number;
  targetFileSize?: number;
  targetFileSizePercentage?: number;
  compressionType: 'progressive' | 'normal';
  resizeOutput: 'keep_original_size' | 'by_width' | 'by_height' | 'by_width_height' | 'by_percentage';
  targetWidth?: number;
  targetHeight?: number;
  resizePercentage?: number;
  useGrayscale: boolean;
  reduceChromaSampling: boolean;
}

interface JpegCompressionSettingsProps {
  settings: JpegCompressionOptions;
  onSettingsChange: (settings: JpegCompressionOptions) => void;
}

export const JpegCompressionSettings: React.FC<JpegCompressionSettingsProps> = ({
  settings,
  onSettingsChange
}) => {
  const [localSettings, setLocalSettings] = useState<JpegCompressionOptions>({
    compressionMethod: 'by_quality',
    imageQuality: 66,
    targetFileSize: 100,
    targetFileSizePercentage: 20,
    compressionType: 'progressive',
    resizeOutput: 'keep_original_size',
    targetWidth: 0,
    targetHeight: 0,
    resizePercentage: 100,
    useGrayscale: false,
    reduceChromaSampling: true,
    ...settings
  });
  const [isOpen, setIsOpen] = useState(false);

  const handleSettingChange = (key: keyof JpegCompressionOptions, value: any) => {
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
              <h3 className="text-lg font-semibold">JPEG Options</h3>
            </div>
          </div>
          
          <div className="space-y-6">
            {/* Compression Method */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Compression method</Label>
              <Select
                value={localSettings.compressionMethod}
                onValueChange={(value: 'by_quality' | 'target_file_size' | 'target_file_size_percentage' | 'lossless') => 
                  handleSettingChange('compressionMethod', value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="by_quality">By Image Quality</SelectItem>
                  <SelectItem value="target_file_size">Enter Target File Size</SelectItem>
                  <SelectItem value="target_file_size_percentage">Enter Target File Size Percentage</SelectItem>
                  <SelectItem value="lossless">Compress Losslessly</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                Select how do you want to compress JPEG. You can compress to a certain file size, quality, or even use a lossless method.
              </p>
            </div>

            {/* Image Quality */}
            {localSettings.compressionMethod === 'by_quality' && (
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Select Image Quality</Label>
                  <div className="flex items-center space-x-4 mt-2">
                    <Slider
                      value={[localSettings.imageQuality || 66]}
                      onValueChange={(value) => handleSettingChange('imageQuality', value[0])}
                      max={100}
                      min={1}
                      step={1}
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      value={localSettings.imageQuality || 66}
                      onChange={(e) => handleSettingChange('imageQuality', parseInt(e.target.value) || 66)}
                      className="w-20"
                      min={1}
                      max={100}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Lower values give better compression (at the cost of image quality). Default (66) is a good balance between image quality and compression.
                  </p>
                </div>
              </div>
            )}

            {/* Target File Size */}
            {localSettings.compressionMethod === 'target_file_size' && (
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Select Target Size (Kb)</Label>
                  <Input
                    type="number"
                    value={localSettings.targetFileSize || 100}
                    onChange={(e) => handleSettingChange('targetFileSize', parseInt(e.target.value) || 100)}
                    className="mt-2"
                    min={1}
                    max={102400}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter a max file size for your JPEG image in KB (Maximum 102400KB or 100 MB).
                  </p>
                </div>
              </div>
            )}

            {/* Target File Size Percentage */}
            {localSettings.compressionMethod === 'target_file_size_percentage' && (
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Target File Size (%)</Label>
                  <div className="flex items-center space-x-4 mt-2">
                    <Slider
                      value={[localSettings.targetFileSizePercentage || 20]}
                      onValueChange={(value) => handleSettingChange('targetFileSizePercentage', value[0])}
                      max={100}
                      min={1}
                      step={1}
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      value={localSettings.targetFileSizePercentage || 20}
                      onChange={(e) => handleSettingChange('targetFileSizePercentage', parseInt(e.target.value) || 20)}
                      className="w-20"
                      min={1}
                      max={100}
                    />
                    <span className="text-sm text-gray-500">%</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Specify the target size as a percentage of the original size. For example, a 10Mb file would become 1Mb if you select 10%.
                  </p>
                </div>
              </div>
            )}

            {/* Compression Type */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Compression Type</Label>
              <Select
                value={localSettings.compressionType}
                onValueChange={(value: 'progressive' | 'normal') => 
                  handleSettingChange('compressionType', value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="progressive">Progressive</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                Progressive compression yield better results for 10KB or larger JPEGs. Plus your images will render progressively!
              </p>
            </div>

            {/* Resize Output Image */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Resize Output Image</Label>
              <Select
                value={localSettings.resizeOutput}
                onValueChange={(value: 'keep_original_size' | 'by_width' | 'by_height' | 'by_width_height' | 'by_percentage') => 
                  handleSettingChange('resizeOutput', value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="keep_original_size">Keep original size</SelectItem>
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
            {localSettings.resizeOutput === 'by_width' && (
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

            {localSettings.resizeOutput === 'by_height' && (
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

            {localSettings.resizeOutput === 'by_width_height' && (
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

            {localSettings.resizeOutput === 'by_percentage' && (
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

            {/* Reduce Chroma sampling */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="reduceChromaSampling"
                checked={localSettings.reduceChromaSampling}
                onCheckedChange={(checked) => handleSettingChange('reduceChromaSampling', checked)}
              />
              <Label htmlFor="reduceChromaSampling" className="text-sm font-medium">
                Reduce Chroma sampling to 4:2:0
              </Label>
              <span className="text-xs text-gray-500">(Recommended)</span>
            </div>

            {/* Use grayscale */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="useGrayscale"
                checked={localSettings.useGrayscale}
                onCheckedChange={(checked) => handleSettingChange('useGrayscale', checked)}
              />
              <Label htmlFor="useGrayscale" className="text-sm font-medium">
                Use grayscale color space
              </Label>
              <span className="text-xs text-gray-500">Choose for black and white or grayscale images.</span>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}; 