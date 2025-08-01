import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Download, Play, Settings, RotateCw } from "lucide-react";
import { FileFormat, getAvailableOutputFormats } from "@/utils/formatDetection";
import { ConversionSettings, ConversionOptions } from "./ConversionSettings";

interface BatchConversionControlsProps {
  files: Array<{
    id: string;
    file: File;
    detectedFormat: FileFormat;
    selectedOutputFormat?: FileFormat;
    settings?: ConversionOptions;
    conversionStatus?: 'idle' | 'converting' | 'completed' | 'error';
    progress?: number;
    downloadUrl?: string;
  }>;
  onUpdateFile: (fileId: string, updates: any) => void;
  onBatchConvert: () => void;
  onBatchDownload: () => void;
  isConverting: boolean;
  completedCount: number;
}

export const BatchConversionControls = ({
  files,
  onUpdateFile,
  onBatchConvert,
  onBatchDownload,
  isConverting,
  completedCount
}: BatchConversionControlsProps) => {
  const [globalOutputFormat, setGlobalOutputFormat] = useState<string>("");
  const [globalSettings, setGlobalSettings] = useState<ConversionOptions>({});
  const [showGlobalSettings, setShowGlobalSettings] = useState(false);

  // Get common output formats available for all uploaded files
  const getCommonOutputFormats = () => {
    if (files.length === 0) return [];
    
    let commonFormats = getAvailableOutputFormats(files[0].detectedFormat);
    
    for (let i = 1; i < files.length; i++) {
      const availableFormats = getAvailableOutputFormats(files[i].detectedFormat);
      commonFormats = commonFormats.filter(format => 
        availableFormats.some(af => af.extension === format.extension)
      );
    }
    
    return commonFormats;
  };

  const commonFormats = getCommonOutputFormats();
  const hasFilesWithSettings = files.some(f => f.selectedOutputFormat);
  const canStartBatch = files.length > 0 && files.every(f => f.selectedOutputFormat);
  const canDownloadBatch = completedCount > 0;
  const overallProgress = files.length > 0 ? (completedCount / files.length) * 100 : 0;

  const handleApplyToAll = () => {
    if (!globalOutputFormat) return;
    
    const outputFormat = commonFormats.find(f => f.extension === globalOutputFormat);
    if (!outputFormat) return;

    files.forEach(file => {
      const availableFormats = getAvailableOutputFormats(file.detectedFormat);
      const compatibleFormat = availableFormats.find(f => f.extension === globalOutputFormat);
      
      if (compatibleFormat) {
        onUpdateFile(file.id, {
          selectedOutputFormat: compatibleFormat,
          settings: globalSettings
        });
      }
    });
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span className="text-lg sm:text-xl">Batch Conversion Controls</span>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="text-xs">{files.length} files</Badge>
            {completedCount > 0 && (
              <Badge variant="default" className="bg-green-500 text-xs">
                {completedCount} completed
              </Badge>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Global Settings */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <Select value={globalOutputFormat} onValueChange={setGlobalOutputFormat}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Apply format to all" />
              </SelectTrigger>
              <SelectContent>
                {commonFormats.map((format) => (
                  <SelectItem key={format.extension} value={format.extension}>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{format.name}</span>
                      <span className="text-xs text-muted-foreground uppercase">
                        .{format.extension}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              {globalOutputFormat && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowGlobalSettings(!showGlobalSettings)}
                  className="flex-1 sm:flex-none"
                >
                  <Settings className="h-4 w-4 mr-1" />
                  Settings
                </Button>
              )}

              <Button
                onClick={handleApplyToAll}
                disabled={!globalOutputFormat}
                variant="secondary"
                size="sm"
                className="flex-1 sm:flex-none"
              >
                Apply to All
              </Button>
            </div>
          </div>

          {showGlobalSettings && globalOutputFormat && (
            <div className="p-4 bg-muted/50 rounded-lg">
              <ConversionSettings
                inputFormat={files[0]?.detectedFormat}
                outputFormat={commonFormats.find(f => f.extension === globalOutputFormat)!}
                settings={globalSettings}
                onSettingsChange={setGlobalSettings}
              />
            </div>
          )}
        </div>

        {/* Batch Progress */}
        {isConverting && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Batch Progress</span>
              <span>{completedCount}/{files.length} files</span>
            </div>
            <Progress value={overallProgress} className="h-2" />
          </div>
        )}

        {/* Batch Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Button
            onClick={onBatchConvert}
            disabled={!canStartBatch || isConverting}
            className="flex-1 sm:max-w-xs"
          >
            {isConverting ? (
              <>
                <RotateCw className="h-4 w-4 mr-2 animate-spin" />
                <span className="hidden sm:inline">Converting...</span>
                <span className="sm:hidden">Converting</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">
                  Convert All ({files.filter(f => f.selectedOutputFormat).length})
                </span>
                <span className="sm:hidden">
                  Convert ({files.filter(f => f.selectedOutputFormat).length})
                </span>
              </>
            )}
          </Button>

          <button
            onClick={onBatchDownload}
            disabled={!canDownloadBatch}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground flex-1 sm:max-w-xs"
          >
            <Download className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Download All ({completedCount})</span>
            <span className="sm:hidden">Download ({completedCount})</span>
          </button>
        </div>

        {files.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            Upload files to start batch conversion
          </div>
        )}
      </CardContent>
    </Card>
  );
};