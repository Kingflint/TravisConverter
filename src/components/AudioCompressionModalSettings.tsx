import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Music } from "lucide-react";

export interface AudioCompressionOptions {
  compressionMethod: 'target_file_size_percentage' | 'target_file_size_mb' | 'target_audio_quality';
  targetSizePercentage?: number;
  targetSizeMB?: number;
  audioQuality?: 'high' | 'medium' | 'low';
}

interface AudioCompressionModalSettingsProps {
  settings: AudioCompressionOptions;
  onSettingsChange: (settings: AudioCompressionOptions) => void;
}

export const AudioCompressionModalSettings: React.FC<AudioCompressionModalSettingsProps> = ({
  settings,
  onSettingsChange
}) => {
  const [localSettings, setLocalSettings] = useState<AudioCompressionOptions>(settings);

  const handleSettingChange = (key: keyof AudioCompressionOptions, value: any) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    onSettingsChange(newSettings);
  };

  const renderCompressionMethodDescription = () => {
    switch (localSettings.compressionMethod) {
      case 'target_file_size_percentage':
        return 'Compress by reducing file size to a percentage of the original.';
      case 'target_file_size_mb':
        return 'Compress to achieve a specific file size in MB.';
      case 'target_audio_quality':
        return 'Compress by selecting a quality level (affects file size).';
      default:
        return 'Select a compression method.';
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
          Enter desired audio file size in MB (Megabytes), maximum 10240MB(10GB).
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
    <div className="space-y-6">
      
      
      {/* Compression Method */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Compression Method</Label>
        <Select
          value={localSettings.compressionMethod}
          onValueChange={(value: 'target_file_size_percentage' | 'target_file_size_mb' | 'target_audio_quality') => 
            handleSettingChange('compressionMethod', value)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="target_file_size_percentage">Target file size (percentage)</SelectItem>
            <SelectItem value="target_file_size_mb">Target file size (MB)</SelectItem>
            <SelectItem value="target_audio_quality">Target audio quality</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-gray-500">
          {renderCompressionMethodDescription()}
        </p>
      </div>

      {/* Dynamic content based on compression method */}
      {localSettings.compressionMethod === 'target_file_size_percentage' && renderTargetSizePercentageSection()}
      {localSettings.compressionMethod === 'target_file_size_mb' && renderTargetSizeMBSection()}
      {localSettings.compressionMethod === 'target_audio_quality' && renderAudioQualitySection()}
    </div>
  );
}; 