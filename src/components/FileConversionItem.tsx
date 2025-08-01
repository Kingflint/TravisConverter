import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Download, FileText, Trash2, AlertCircle } from "lucide-react";
import { FileFormat, getAvailableOutputFormats, formatFileSize } from "@/utils/formatDetection";
import { ConversionSettings, ConversionOptions } from "./ConversionSettings";
import { supabase } from "@/integrations/supabase/client";

export interface ConversionFile {
  id: string;
  file: File;
  inputFormat: FileFormat;
  outputFormat?: FileFormat;
  status: 'pending' | 'uploading' | 'queued' | 'converting' | 'completed' | 'error';
  progress: number;
  errorMessage?: string;
  downloadUrl?: string;
  settings: ConversionOptions;
}

interface FileConversionItemProps {
  conversionFile: ConversionFile;
  onUpdateFile: (id: string, updates: Partial<ConversionFile>) => void;
  onRemoveFile: (id: string) => void;
  onStartConversion: (id: string) => void;
}

export const FileConversionItem = ({ 
  conversionFile, 
  onUpdateFile, 
  onRemoveFile, 
  onStartConversion 
}: FileConversionItemProps) => {
  const [compatibleFormats, setCompatibleFormats] = useState<FileFormat[]>([]);

  useEffect(() => {
    const formats = getAvailableOutputFormats(conversionFile.inputFormat);
    setCompatibleFormats(formats);
    
    // Auto-select first compatible format if none selected
    if (!conversionFile.outputFormat && formats.length > 0) {
      onUpdateFile(conversionFile.id, { outputFormat: formats[0] });
    }
  }, [conversionFile.inputFormat, conversionFile.outputFormat, onUpdateFile, conversionFile.id]);

  const handleOutputFormatChange = (formatExtension: string) => {
    const format = compatibleFormats.find(f => f.extension === formatExtension);
    if (format) {
      onUpdateFile(conversionFile.id, { outputFormat: format });
    }
  };

  const handleSettingsChange = (settings: ConversionOptions) => {
    onUpdateFile(conversionFile.id, { settings });
  };

  const handleConvert = () => {
    if (conversionFile.outputFormat) {
      onStartConversion(conversionFile.id);
    }
  };

  const handleDownload = () => {
    if (conversionFile.downloadUrl) {
      const link = document.createElement('a');
      link.href = conversionFile.downloadUrl;
      link.download = `${conversionFile.file.name.split('.')[0]}.${conversionFile.outputFormat?.extension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const getStatusBadge = () => {
    const statusMap = {
      pending: { label: 'Pending', variant: 'secondary' as const },
      uploading: { label: 'Uploading', variant: 'default' as const },
      queued: { label: 'Queued', variant: 'default' as const },
      converting: { label: 'Converting', variant: 'default' as const },
      completed: { label: 'Completed', variant: 'outline' as const },
      error: { label: 'Error', variant: 'destructive' as const },
    };
    
    const status = statusMap[conversionFile.status];
    return (
      <Badge variant={status.variant} className="text-xs">
        {status.label}
      </Badge>
    );
  };

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="flex items-center justify-between space-x-4">
          {/* File Info */}
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <FileText className="w-8 h-8 text-muted-foreground flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground truncate">
                {conversionFile.file.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(conversionFile.file.size)} • {conversionFile.inputFormat.name}
              </p>
            </div>
          </div>

          {/* Format Selection */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">to</span>
            <Select 
              value={conversionFile.outputFormat?.extension || ""} 
              onValueChange={handleOutputFormatChange}
              disabled={conversionFile.status === 'converting' || conversionFile.status === 'uploading'}
            >
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                {compatibleFormats.map((format) => (
                  <SelectItem key={format.extension} value={format.extension}>
                    {format.extension.toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Settings */}
          {conversionFile.outputFormat && (
            <ConversionSettings
              inputFormat={conversionFile.inputFormat}
              outputFormat={conversionFile.outputFormat}
              settings={conversionFile.settings}
              onSettingsChange={handleSettingsChange}
            />
          )}

          {/* Status */}
          <div className="flex items-center space-x-2">
            {getStatusBadge()}
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {conversionFile.status === 'pending' && conversionFile.outputFormat && (
              <Button onClick={handleConvert} size="sm">
                Convert
              </Button>
            )}
            
            {conversionFile.status === 'completed' && conversionFile.downloadUrl && (
              <a
                href={conversionFile.downloadUrl}
                download={`${conversionFile.file.name.split('.')[0]}.${conversionFile.outputFormat?.extension}`}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 h-9 px-3 border border-input bg-background hover:bg-accent hover:text-accent-foreground"
              >
                <Download className="w-4 h-4 mr-1" />
                Download
              </a>
            )}
            
            {conversionFile.status === 'error' && conversionFile.errorMessage && (
              <Button variant="outline" size="sm" className="text-destructive">
                <AlertCircle className="w-4 h-4 mr-1" />
                Error
              </Button>
            )}

            <Button 
              onClick={() => onRemoveFile(conversionFile.id)} 
              variant="outline" 
              size="sm"
              disabled={conversionFile.status === 'converting' || conversionFile.status === 'uploading'}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Progress Bar */}
        {(conversionFile.status === 'uploading' || conversionFile.status === 'converting') && (
          <div className="mt-3">
            <Progress value={conversionFile.progress} className="w-full" />
            <p className="text-xs text-muted-foreground mt-1">
              {conversionFile.status === 'uploading' ? 'Uploading...' : 'Converting...'} {conversionFile.progress}%
            </p>
          </div>
        )}

        {/* Error Message */}
        {conversionFile.status === 'error' && conversionFile.errorMessage && (
          <div className="mt-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
            {conversionFile.errorMessage}
          </div>
        )}
      </CardContent>
    </Card>
  );
};