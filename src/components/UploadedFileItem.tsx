import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { X, Download, RotateCw, AlertCircle } from "lucide-react";
import { FileFormat, formatFileSize, getCategoryIcon, getAvailableOutputFormats } from "@/utils/formatDetection";
import { ConversionSettings, ConversionOptions } from "./ConversionSettings";
import { ConversionJob, awsConversionService } from "@/services/awsConversionService";
import { useToast } from "@/hooks/use-toast";

interface UploadedFileItemProps {
  file: File;
  detectedFormat: FileFormat;
  selectedOutputFormat?: FileFormat;
  conversionJob?: ConversionJob;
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
  conversionJob,
  progress = 0,
  downloadUrl,
  conversionStatus = 'idle',
  onRemove,
  onFormatSelect,
  onUpdateFile,
  onSettingsClick,
  disabled = false
}: UploadedFileItemProps) => {
  const [selectedOutputFormatState, setSelectedOutputFormatState] = useState<string>(
    selectedOutputFormat?.extension || ""
  );
  const [settings, setSettings] = useState<ConversionOptions>({});
  const [conversionJobState, setConversionJobState] = useState<ConversionJob | null>(conversionJob || null);
  const [isConverting, setIsConverting] = useState(conversionStatus === 'converting');
  const { toast } = useToast();
  
  const availableFormats = getAvailableOutputFormats(detectedFormat);

  // Update state when props change
  useEffect(() => {
    if (selectedOutputFormat?.extension) {
      setSelectedOutputFormatState(selectedOutputFormat.extension);
    }
    if (conversionJob) {
      setConversionJobState(conversionJob);
    }
    setIsConverting(conversionStatus === 'converting');
  }, [selectedOutputFormat, conversionJob, conversionStatus]);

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
      
      const jobs = await awsConversionService.batchConvert(
        [file],
        outputFormat,
        settings,
        (fileId, status, progressValue) => {
          onUpdateFile?.({ 
            conversionStatus: status,
            progress: progressValue 
          });
        },
        (fileId, job) => {
          setConversionJobState(job);
          onUpdateFile?.({ 
            conversionJob: job, 
            conversionStatus: 'completed',
            progress: 100,
            downloadUrl: job.downloadUrl
          });
          toast({ title: "Conversion completed!", description: "Your file is ready for download." });
          setIsConverting(false);
        },
        (fileId, error) => {
          toast({ 
            title: "Conversion failed", 
            description: error,
            variant: "destructive"
          });
          setIsConverting(false);
          onUpdateFile?.({ 
            conversionStatus: 'error',
            progress: 0
          });
        }
      );
      
    } catch (error) {
      console.error('Conversion error:', error);
      toast({ 
        title: "Conversion failed", 
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive"
      });
      setIsConverting(false);
    }
  };

  const handleDownload = async () => {
    const jobToUse = conversionJobState || conversionJob;
    const urlToUse = downloadUrl || jobToUse?.downloadUrl;
    
    if (!urlToUse) return;
    
    try {
      const link = document.createElement('a');
      link.href = urlToUse;
      link.download = `${file.name.split('.')[0]}.${selectedOutputFormatState}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      toast({ 
        title: "Download failed", 
        description: "Failed to download the converted file.",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = () => {
    if (!conversionJob && conversionStatus === 'idle') return null;
    
    const status = conversionJob?.status || conversionStatus;
    
    switch (status) {
      case 'pending':
      case 'uploading':
      case 'converting':
        return <Badge variant="secondary" className="text-xs">Converting...</Badge>;
      case 'completed':
        return <Badge variant="default" className="text-xs bg-green-500">Ready</Badge>;
      case 'failed':
      case 'error':
        return <Badge variant="destructive" className="text-xs">Failed</Badge>;
      default:
        return null;
    }
  };

  const getProgressValue = () => {
    return conversionJob?.progress || progress || 0;
  };

  const isConversionComplete = () => {
    return conversionJob?.status === 'completed' || conversionStatus === 'completed';
  };

  const isConversionFailed = () => {
    return conversionJob?.status === 'failed' || conversionStatus === 'error';
  };

  const isConversionInProgress = () => {
    const status = conversionJob?.status || conversionStatus;
    return status === 'converting' || status === 'uploading' || status === 'pending' || isConverting;
  };

  return (
    <Card className="w-full">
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
                {selectedOutputFormatState && !conversionJob && conversionStatus === 'idle' && (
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
                
                {/* Download Button */}
                {isConversionComplete() && (
                  <Button
                    onClick={handleDownload}
                    variant="default"
                    size="sm"
                    className="h-8 px-3 bg-green-600 hover:bg-green-700"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    <span className="hidden sm:inline">Download</span>
                    <span className="sm:hidden">DL</span>
                  </Button>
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
                {selectedOutputFormatState && !conversionJob && conversionStatus === 'idle' && (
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
        {isConversionFailed() && conversionJob?.error && (
          <div className="mt-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
            {conversionJob.error}
          </div>
        )}
      </CardContent>
    </Card>
  );
};