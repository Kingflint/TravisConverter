import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { X, Download, RotateCw, AlertCircle } from "lucide-react";
import { FileFormat, formatFileSize, getCategoryIcon, getAvailableOutputFormats } from "@/utils/formatDetection";
import { ConversionSettings, ConversionOptions } from "./ConversionSettings";
import { backendConversionService, ConversionOptions as BackendConversionOptions } from "@/services/backendConversionService";
import { useToast } from "@/hooks/use-toast";
import { useWidthSync } from "@/hooks/useWidthSync";

interface UploadedFileItemProps {
  file: File;
  detectedFormat: FileFormat;
  selectedOutputFormat?: FileFormat;
  conversionResult?: any;
  progress?: number;
  downloadUrl?: string;
  conversionStatus?: 'idle' | 'converting' | 'completed' | 'error';
  onRemove: () => void;
  onFormatSelect: (outputFormat: FileFormat) => void;
  onUpdateFile?: (updates: any) => void;
  onSettingsClick?: () => void;
  disabled?: boolean;
}

export const UploadedFileItem = ({
  file,
  detectedFormat,
  selectedOutputFormat,
  conversionResult,
  progress = 0,
  downloadUrl,
  conversionStatus = 'idle',
  onRemove,
  onFormatSelect,
  onUpdateFile,
  onSettingsClick,
  disabled = false
}: UploadedFileItemProps) => {
  const { ref } = useWidthSync('uploaded-file-item', true);
  const [selectedOutputFormatState, setSelectedOutputFormatState] = useState<string>(
    selectedOutputFormat?.extension || ""
  );
  const [settings, setSettings] = useState<BackendConversionOptions>({});
  const [conversionResultState, setConversionResultState] = useState<any>(conversionResult || null);
  const [isConverting, setIsConverting] = useState(conversionStatus === 'converting');
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();
  
  const availableFormats = getAvailableOutputFormats(detectedFormat);

  // Update state when props change
  useEffect(() => {
    if (selectedOutputFormat?.extension) {
      setSelectedOutputFormatState(selectedOutputFormat.extension);
    }
    if (conversionResult) {
      setConversionResultState(conversionResult);
      console.log('UploadedFileItem - conversionResult received:', conversionResult);
      // Update output format from conversion result if available
      if (conversionResult.output_format) {
        console.log('UploadedFileItem - updating output format to:', conversionResult.output_format);
        setSelectedOutputFormatState(conversionResult.output_format);
      }
    }
    setIsConverting(conversionStatus === 'converting');
  }, [selectedOutputFormat, conversionResult, conversionStatus]);

  const handleFormatChange = (formatExtension: string) => {
    setSelectedOutputFormatState(formatExtension);
    const format = availableFormats.find(f => f.extension === formatExtension);
    if (format) {
      onFormatSelect(format);
    }
  };

  const handleConvert = async () => {
    if (!selectedOutputFormatState) return;
    
    const outputFormat = availableFormats.find(f => f.extension === selectedOutputFormatState);
    if (!outputFormat) return;
    
    setIsConverting(true);
    try {
      toast({ title: "Starting conversion..." });
      
      onUpdateFile?.({ 
        conversionStatus: 'converting',
        progress: 50
      });
      
      const result = await backendConversionService.convertFile(
        file,
        selectedOutputFormatState,
        settings,
        detectedFormat.category
      );
      
      if (result.success) {
        setConversionResultState(result);
        onUpdateFile?.({ 
          conversionResult: result, 
          conversionStatus: 'completed',
          progress: 100,
          downloadUrl: result.export_url
        });
        toast({ title: "Conversion completed!", description: "Your file is ready for download." });
      } else {
        throw new Error(result.error || 'Conversion failed');
      }
      
      setIsConverting(false);
      
    } catch (error) {
      console.error('Conversion error:', error);
      toast({ 
        title: "Conversion failed", 
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive"
      });
      setIsConverting(false);
      onUpdateFile?.({ 
        conversionStatus: 'error',
        progress: 0
      });
    }
  };

  const handleDownload = async () => {
    if (isDownloading) return; // Prevent duplicate downloads
    
    const resultToUse = conversionResultState || conversionResult;
    const urlToUse = downloadUrl || resultToUse?.export_url;
    
    if (!urlToUse) return;
    
    setIsDownloading(true);
    try {
      // Fetch the file with proper headers for ngrok and CORS
      const response = await fetch(urlToUse, {
        method: 'GET',
        headers: {
          'ngrok-skip-browser-warning': 'true'
        },
        mode: 'cors',
        credentials: 'omit'
      });
      
      if (!response.ok) {
        throw new Error(`Download failed: ${response.status}`);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      // Get the correct extension from the conversion result or fallback to selected format
      const outputExtension = conversionResultState?.output_format || selectedOutputFormatState || 'mp4';
      console.log('Download - conversionResultState:', conversionResultState);
      console.log('Download - selectedOutputFormatState:', selectedOutputFormatState);
      console.log('Download - final outputExtension:', outputExtension);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${file.name.split('.')[0]}.${outputExtension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the blob URL
      window.URL.revokeObjectURL(url);
      
      toast({ 
        title: "Download successful", 
        description: "File downloaded successfully."
      });
    } catch (error) {
      console.error('Download error:', error);
      toast({ 
        title: "Download failed", 
        description: "Failed to download the converted file.",
        variant: "destructive"
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const getStatusBadge = () => {
    if (!conversionResult && conversionStatus === 'idle') return null;
    
    const status = conversionStatus;
    
    switch (status) {
      case 'converting':
        return <Badge variant="secondary" className="text-xs">Converting...</Badge>;
      case 'completed':
        return <Badge variant="default" className="text-xs bg-green-500">Ready</Badge>;
      case 'error':
        return <Badge variant="destructive" className="text-xs">Failed</Badge>;
      default:
        return null;
    }
  };

  const getProgressValue = () => {
    return progress || 0;
  };

  const isConversionComplete = () => {
    return conversionStatus === 'completed';
  };

  const isConversionFailed = () => {
    return conversionStatus === 'error';
  };

  const isConversionInProgress = () => {
    return conversionStatus === 'converting' || isConverting;
  };

  return (
    <Card ref={ref} className="w-full">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {/* File Icon & Info */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0 w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
              <span className="text-lg">{getCategoryIcon(detectedFormat.category)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {file.name}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {detectedFormat.name}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </span>
              </div>
            </div>
          </div>

          {/* Convert To Dropdown - Mobile: Full width, Desktop: Fixed width */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-sm text-muted-foreground whitespace-nowrap hidden sm:inline">
                Convert to:
              </span>
              <Select value={selectedOutputFormatState} onValueChange={handleFormatChange}>
                <SelectTrigger className="w-full sm:w-32 bg-background border shadow-sm">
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

            {/* Settings, Actions & Status */}
            <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
              {/* Status Badge */}
              <div className="flex items-center gap-2">
                {getStatusBadge()}
              </div>
              
              <div className="flex items-center gap-1">
                {/* Convert Button */}
                {selectedOutputFormatState && !conversionResult && conversionStatus === 'idle' && (
                  <Button
                    onClick={handleConvert}
                    disabled={isConverting || disabled}
                    size="sm"
                    className="h-8 px-3"
                  >
                    {isConverting ? (
                      <RotateCw className="h-3 w-3 animate-spin mr-1" />
                    ) : null}
                    <span className="hidden sm:inline">Convert</span>
                    <span className="sm:hidden">Conv</span>
                  </Button>
                )}
                
                {/* Download Link */}
                {isConversionComplete() && (
                  <a
                    href={downloadUrl || conversionResultState?.export_url || conversionResult?.export_url}
                    download={`${file.name.split('.')[0]}.${selectedOutputFormatState}`}
                    className="inline-flex items-center justify-center h-8 px-3 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-md transition-colors"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    <span className="hidden sm:inline">Download</span>
                    <span className="sm:hidden">DL</span>
                  </a>
                )}
                
                {/* Error Indicator */}
                {isConversionFailed() && (
                  <Button
                    variant="destructive"
                    size="sm"
                    className="h-8 px-3"
                    disabled
                  >
                    <AlertCircle className="h-3 w-3 mr-1" />
                    <span className="hidden sm:inline">Failed</span>
                    <span className="sm:hidden">Err</span>
                  </Button>
                )}

                {/* Settings */}
                {selectedOutputFormatState && !conversionResult && conversionStatus === 'idle' && (
                  <ConversionSettings
                    inputFormat={detectedFormat}
                    outputFormat={availableFormats.find(f => f.extension === selectedOutputFormatState)!}
                    settings={settings}
                    onSettingsChange={setSettings}
                  />
                )}
                
                {/* Remove Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRemove}
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                  disabled={isConverting || disabled}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        {isConversionInProgress() && (
          <div className="mt-3 space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Converting...</span>
              <span>{getProgressValue()}%</span>
            </div>
            <Progress value={getProgressValue()} className="h-2" />
          </div>
        )}
        
        {/* Error Message */}
        {isConversionFailed() && conversionResult?.error && (
          <div className="mt-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
            {conversionResult.error}
          </div>
        )}
      </CardContent>
    </Card>
  );
};