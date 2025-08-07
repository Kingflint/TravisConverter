import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Music } from "lucide-react";

export interface WavCompressionOptions {
  compressionLevel: 'low' | 'medium' | 'strong';
  targetSizePercentage?: number;
  targetSizeMB?: number;
  audioQuality?: 'high' | 'medium' | 'low';
}

interface WavCompressionSettingsProps {
  settings: WavCompressionOptions;
  onSettingsChange: (settings: WavCompressionOptions) => void;
}

export const WavCompressionSettings: React.FC<WavCompressionSettingsProps> = ({
  settings,
  onSettingsChange
}) => {
  const [localSettings, setLocalSettings] = useState<WavCompressionOptions>({
    compressionLevel: 'medium',
    ...settings
  });
  const [isOpen, setIsOpen] = useState(false);

  const handleSettingChange = (key: keyof WavCompressionOptions, value: any) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    onSettingsChange(newSettings);
  };

  const renderCompressionLevelDescription = () => {
    switch (localSettings.compressionLevel) {
      case 'low':
        return 'Low compression - maintains high quality but results in larger file size.';
      case 'medium':
        return 'Medium compression - balanced quality and file size reduction.';
      case 'strong':
        return 'Strong compression - maximum file size reduction with some quality loss.';
      default:
        return 'Select a compression level.';
    }
  };

  const renderTargetSizePercentageSection = () => (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-medium">Target Size Percentage</Label>
        <div className="flex items-center space-x-4 mt-2">
          <Slider
            value={[localSettings.targetSizePercentage || 40]}
            onValueChange={(value) => handleSettingChange('targetSizePercentage', value[0])}
            max={100}
            min={1}
            step={1}
            className="flex-1"
          />
          <Input
            type="number"
            value={localSettings.targetSizePercentage || 40}
            onChange={(e) => handleSettingChange('targetSizePercentage', parseInt(e.target.value) || 40)}
            className="w-20"
            min={1}
            max={10000}
          />
          <span className="text-sm text-gray-500">%</span>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Select a target file size as a percentage (0 - 10000%) of the original. Smaller values compress more. 
          For example, a 10Mb file would become 4Mb if you select 40%.
        </p>
      </div>
    </div>
  );

  const renderTargetSizeMBSection = () => (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-medium">Target Size (MB)</Label>
        <Input
          type="number"
          value={localSettings.targetSizeMB || 5}
          onChange={(e) => handleSettingChange('targetSizeMB', parseFloat(e.target.value) || 5)}
          className="mt-2"
          min={0.1}
          max={10240}
          step={0.1}
        />
        <p className="text-xs text-gray-500 mt-1">
          Enter desired WAV file size in MB (Megabytes), maximum 10240MB(10GB).
        </p>
      </div>
    </div>
  );

  const renderAudioQualitySection = () => (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-medium">Select Quality</Label>
        <Select
          value={localSettings.audioQuality || 'medium'}
          onValueChange={(value: 'high' | 'medium' | 'low') => handleSettingChange('audioQuality', value)}
        >
          <SelectTrigger className="mt-2">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high">High quality (large file size)</SelectItem>
            <SelectItem value="medium">Medium quality (average file size)</SelectItem>
            <SelectItem value="low">Low quality (small file size)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );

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
          
          <div className="space-y-6">
            {/* Compression Level */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Compression level</Label>
              <Select
                value={localSettings.compressionLevel}
                onValueChange={(value: 'low' | 'medium' | 'strong') => 
                  handleSettingChange('compressionLevel', value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low (large file size)</SelectItem>
                  <SelectItem value="medium">Medium (average file size)</SelectItem>
                  <SelectItem value="strong">Strong (small file size)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                {renderCompressionLevelDescription()}
              </p>
            </div>

            {/* Additional compression options based on level */}
            {localSettings.compressionLevel === 'low' && (
              <div className="space-y-4">
                <p className="text-xs text-gray-500">
                  Low compression maintains the highest audio quality with minimal file size reduction.
                </p>
              </div>
            )}
            
            {localSettings.compressionLevel === 'medium' && (
              <div className="space-y-4">
                <p className="text-xs text-gray-500">
                  Medium compression provides a good balance between quality and file size.
                </p>
              </div>
            )}
            
            {localSettings.compressionLevel === 'strong' && (
              <div className="space-y-4">
                <p className="text-xs text-gray-500">
                  Strong compression maximizes file size reduction but may affect audio quality.
                </p>
              </div>
            )}
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}; 