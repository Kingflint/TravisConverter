import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FileText } from "lucide-react";

export interface PdfCompressionOptions {
  compression_level?: 'no_compression' | 'high' | 'medium' | 'low';
  convert_to_gray?: boolean;
}

interface PdfCompressionModalSettingsProps {
  settings: PdfCompressionOptions;
  onSettingsChange: (settings: PdfCompressionOptions) => void;
}

export const PdfCompressionModalSettings: React.FC<PdfCompressionModalSettingsProps> = ({
  settings,
  onSettingsChange
}) => {
  const [localSettings, setLocalSettings] = useState<PdfCompressionOptions>({
    compression_level: 'medium',
    convert_to_gray: false,
    ...settings
  });

  const handleSettingChange = (key: keyof PdfCompressionOptions, value: any) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    onSettingsChange(newSettings);
  };

  const getCompressionDescription = (level: string) => {
    switch (level) {
      case 'no_compression':
        return 'No compression applied, preserves original quality';
      case 'high':
        return 'High compression, smaller file size, average quality';
      case 'medium':
        return 'Balanced compression, good quality with moderate file size reduction';
      case 'low':
        return 'Light compression, best quality with minimal file size reduction';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center">
        <FileText className="w-4 h-4 mr-2" />
        <h3 className="text-lg font-semibold">PDF Options</h3>
      </div>
      
      {/* Compression Level */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Compression Level</Label>
        <Select
          value={localSettings.compression_level || 'medium'}
          onValueChange={(value: 'no_compression' | 'high' | 'medium' | 'low') => 
            handleSettingChange('compression_level', value)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="no_compression">No Compression</SelectItem>
            <SelectItem value="high">High (average quality)</SelectItem>
            <SelectItem value="medium">Medium (good quality)</SelectItem>
            <SelectItem value="low">Low (best quality)</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-gray-500">
          {getCompressionDescription(localSettings.compression_level || 'medium')}
        </p>
      </div>

      {/* Convert to Grayscale */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="convert_to_gray_modal"
            checked={localSettings.convert_to_gray || false}
            onCheckedChange={(checked) => handleSettingChange('convert_to_gray', checked)}
          />
          <Label htmlFor="convert_to_gray_modal" className="text-sm font-medium">
            Convert to grayscale
          </Label>
        </div>
        <p className="text-xs text-gray-500">
          Compress even more by converting your PDF to grayscale. This will remove all color information but can significantly reduce file size.
        </p>
      </div>
    </div>
  );
}; 