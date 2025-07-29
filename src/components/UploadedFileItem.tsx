import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { X, Download, RotateCw, AlertCircle } from "lucide-react";
import { FileFormat, formatFileSize, getCategoryIcon, getAvailableOutputFormats } from "@/utils/formatDetection";
import { ConversionSettings, ConversionOptions } from "./ConversionSettings";
import { ConversionService, ConversionJob } from "@/services/conversionService";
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
    
    setIsConverting(true);
    try {
      // Upload file
      toast({ title: "Uploading file..." });
      const filePath = await ConversionService.uploadFile(file);
      
      // Create conversion job
      const jobId = await ConversionService.createConversionJob(
        file.name,
        detectedFormat.extension,
        selectedOutputFormatState,
        filePath
      );
      
      // Start conversion and get initial job data
      const jobData = await ConversionService.startConversion(
        jobId,
        detectedFormat.extension,
        selectedOutputFormatState,
        filePath,
        settings
      );
      
      // Update with initial job data
      setConversionJobState(jobData);
      onUpdateFile?.({ 
        conversionJob: jobData, 
        conversionStatus: 'converting',
        progress: jobData.progress 
      });
      
      // Subscribe to job updates
      const unsubscribe = ConversionService.subscribeToJobUpdates(jobId, (job) => {
        setConversionJobState(job);
        onUpdateFile?.({ 
          conversionJob: job, 
          conversionStatus: job.status,
          progress: job.progress 
        });
        
        if (job.status === 'completed') {
          toast({ title: "Conversion completed!", description: "Your file is ready for download." });
          setIsConverting(false);
          
          // Get download URL
          if (job.converted_file_path) {
            ConversionService.getDownloadUrl(job.converted_file_path).then(downloadUrl => {
              onUpdateFile?.({ downloadUrl });
            });
          }
        } else if (job.status === 'error') {
          toast({ 
            title: "Conversion failed", 
            description: job.error_message || "An error occurred during conversion.",
            variant: "destructive"
          });
          setIsConverting(false);
        }
      });
      
      // Cleanup subscription when component unmounts or conversion completes
      return () => unsubscribe();
      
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
    const urlToUse = downloadUrl || (jobToUse?.converted_file_path ? 
      await ConversionService.getDownloadUrl(jobToUse.converted_file_path) : null);
    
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
    if (!conversionJob) return null;
    
    switch (conversionJob.status) {
      case 'queued':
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
                {selectedOutputFormatState && !conversionJob && (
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
                {conversionJob?.status === 'completed' && (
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
                {conversionJob?.status === 'error' && (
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
                {selectedOutputFormatState && !conversionJob && (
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
        {conversionJob && conversionJob.status !== 'completed' && conversionJob.status !== 'error' && (
          <div className="mt-3 space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Converting...</span>
              <span>{conversionJob.progress}%</span>
            </div>
            <Progress value={conversionJob.progress} className="h-2" />
          </div>
        )}
        
        {/* Error Message */}
        {conversionJob?.status === 'error' && conversionJob.error_message && (
          <div className="mt-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
            {conversionJob.error_message}
          </div>
        )}
      </CardContent>
    </Card>
  );
};