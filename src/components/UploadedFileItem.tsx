import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { X, FileIcon, Settings } from "lucide-react";
import { FileFormat, formatFileSize, getCategoryIcon, getAvailableOutputFormats } from "@/utils/formatDetection";
import { ConversionSettings, ConversionOptions } from "./ConversionSettings";

interface UploadedFileItemProps {
  file: File;
  detectedFormat: FileFormat;
  onRemove: () => void;
  onFormatSelect: (outputFormat: FileFormat) => void;
  onSettingsClick?: () => void;
}

export const UploadedFileItem = ({
  file,
  detectedFormat,
  onRemove,
  onFormatSelect,
  onSettingsClick
}: UploadedFileItemProps) => {
  const [selectedOutputFormat, setSelectedOutputFormat] = useState<string>("");
  const [settings, setSettings] = useState<ConversionOptions>({});
  const availableFormats = getAvailableOutputFormats(detectedFormat);

  const handleFormatChange = (formatExtension: string) => {
    setSelectedOutputFormat(formatExtension);
    const format = availableFormats.find(f => f.extension === formatExtension);
    if (format) {
      onFormatSelect(format);
    }
  };

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          {/* File Icon & Info */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0 w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
              <span className="text-lg">{getCategoryIcon(detectedFormat.category)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {file.name}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {detectedFormat.name}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </span>
              </div>
            </div>
          </div>

          {/* Convert To Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              Convert to:
            </span>
            <Select value={selectedOutputFormat} onValueChange={handleFormatChange}>
              <SelectTrigger className="w-32 bg-background border shadow-sm">
                <SelectValue placeholder="Choose format" />
              </SelectTrigger>
              <SelectContent className="bg-background border shadow-elegant z-50 max-h-60">
                {availableFormats.map((format) => (
                  <SelectItem 
                    key={format.extension} 
                    value={format.extension}
                    className="hover:bg-muted cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs">{getCategoryIcon(format.category)}</span>
                      <span className="font-medium">{format.name}</span>
                      <span className="text-xs text-muted-foreground uppercase">
                        .{format.extension}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Settings & Remove */}
          <div className="flex items-center gap-1">
            {selectedOutputFormat && (
              <ConversionSettings
                inputFormat={detectedFormat}
                outputFormat={availableFormats.find(f => f.extension === selectedOutputFormat)!}
                settings={settings}
                onSettingsChange={setSettings}
              />
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};