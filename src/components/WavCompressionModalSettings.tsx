import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Music } from "lucide-react";

export interface WavCompressionOptions {
  compressionLevel: 'low' | 'medium' | 'strong';
  targetSizePercentage?: number;
  targetSizeMB?: number;
  audioQuality?: 'high' | 'medium' | 'low';
}

interface WavCompressionModalSettingsProps {
  settings: WavCompressionOptions;
  onSettingsChange: (settings: WavCompressionOptions) => void;
}

export const WavCompressionModalSettings: React.FC<WavCompressionModalSettingsProps> = ({
  settings,
  onSettingsChange
}) => {
  const [localSettings, setLocalSettings] = useState<WavCompressionOptions>({
    compressionLevel: 'medium',
    ...settings
  });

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

  return (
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
  );
}; 