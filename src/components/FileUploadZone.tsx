import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Upload, ChevronDown, Cloud, HardDrive, Link as LinkIcon, X, FileIcon, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { backendConversionService } from "@/services/backendConversionService";

interface FormatSettings {
  // Image settings
  quality?: number;
  width?: number;
  height?: number;
  
  // Document settings
  pageRange?: string;
  
  // Video settings
  bitrate?: string;
  resolution?: string;
  frameRate?: number;
  
  // Audio settings
  audioQuality?: string;
  sampleRate?: number;
}

interface SelectedFile {
  id: string;
  file: File;
  name: string;
  size: string;
  extension: string;
  inputType: string;
  outputFormat?: string;
  possibleOutputs: string[];
  settings?: FormatSettings;
  conversionStatus?: 'idle' | 'converting' | 'completed' | 'error';
  downloadUrl?: string;
  progress?: number;
  error?: string;
}

interface FileUploadZoneProps {
  onFilesSelected: (files: File[], formats: { [fileId: string]: string }, settings: { [fileId: string]: FormatSettings }) => void;
  acceptedFileTypes?: string;
  maxFileSize?: number;
  showConvertButton?: boolean;
}

export const FileUploadZone = ({ 
  onFilesSelected, 
  acceptedFileTypes = "*", 
  maxFileSize = 1024 * 1024 * 1024, // 1GB
  showConvertButton = true
}: FileUploadZoneProps) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [showUrlDialog, setShowUrlDialog] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [currentSettingsFileId, setCurrentSettingsFileId] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const { toast } = useToast();

  // File type to output format mappings
  const formatMappings: { [key: string]: string[] } = {
    // Images
    'image': ['jpg', 'png', 'webp', 'gif', 'bmp', 'tiff', 'svg'],
    'png': ['jpg', 'webp', 'gif', 'bmp', 'tiff', 'svg', 'pdf'],
    'jpg': ['png', 'webp', 'gif', 'bmp', 'tiff', 'svg', 'pdf'],
    'jpeg': ['png', 'webp', 'gif', 'bmp', 'tiff', 'svg', 'pdf'],
    'webp': ['jpg', 'png', 'gif', 'bmp', 'tiff', 'svg', 'pdf'],
    'gif': ['jpg', 'png', 'webp', 'bmp', 'tiff', 'mp4'],
    'svg': ['png', 'jpg', 'webp', 'pdf'],
    'heic': ['jpg', 'png', 'webp', 'pdf'],
    'jfif': ['jpg', 'png', 'webp', 'pdf'],
    
    // Videos
    'video': ['mp4', 'avi', 'mov', 'webm', 'mkv', 'wmv', 'mp3'],
    'mp4': ['avi', 'mov', 'webm', 'mkv', 'wmv', 'gif', 'mp3'],
    'avi': ['mp4', 'mov', 'webm', 'mkv', 'wmv', 'gif', 'mp3'],
    'mov': ['mp4', 'avi', 'webm', 'mkv', 'wmv', 'gif', 'mp3'],
    'webm': ['mp4', 'avi', 'mov', 'mkv', 'wmv', 'gif', 'mp3'],
    'mkv': ['mp4', 'avi', 'mov', 'webm', 'wmv', 'gif', 'mp3'],
    'wmv': ['mp4', 'avi', 'mov', 'webm', 'mkv', 'gif', 'mp3'],
    
    // Audio
    'audio': ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'],
    'mp3': ['wav', 'aac', 'flac', 'ogg', 'm4a'],
    'wav': ['mp3', 'aac', 'flac', 'ogg', 'm4a'],
    'aac': ['mp3', 'wav', 'flac', 'ogg', 'm4a'],
    'flac': ['mp3', 'wav', 'aac', 'ogg', 'm4a'],
    'ogg': ['mp3', 'wav', 'aac', 'flac', 'm4a'],
    'm4a': ['mp3', 'wav', 'aac', 'flac', 'ogg'],
    
    // Documents
    'pdf': ['docx', 'txt', 'html', 'jpg', 'png', 'epub'],
    'docx': ['pdf', 'txt', 'html', 'odt', 'rtf'],
    'doc': ['pdf', 'txt', 'html', 'docx', 'odt', 'rtf'],
    'txt': ['pdf', 'docx', 'html', 'rtf'],
    'html': ['pdf', 'docx', 'txt'],
    'epub': ['pdf', 'txt', 'mobi'],
    'mobi': ['epub', 'pdf', 'txt'],
    
    // Archives
    'zip': ['rar', '7z', 'tar', 'gz'],
    'rar': ['zip', '7z', 'tar', 'gz'],
    '7z': ['zip', 'rar', 'tar', 'gz'],
    'tar': ['zip', 'rar', '7z', 'gz'],
    'gz': ['zip', 'rar', '7z', 'tar']
  };

  const validateFileSize = (file: File): boolean => {
    if (file.size > maxFileSize) {
      toast({
        title: "File too large",
        description: `"${file.name}" exceeds the 1GB size limit.`,
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileExtension = (filename: string): string => {
    return filename.split('.').pop()?.toUpperCase() || 'FILE';
  };

  const detectFileType = (file: File): { inputType: string; possibleOutputs: string[] } => {
    // Get extension from filename
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    
    // Get main type from MIME type
    const mimeType = file.type.split('/')[0];
    
    // Check for specific format mappings first
    if (formatMappings[extension]) {
      return {
        inputType: extension,
        possibleOutputs: formatMappings[extension]
      };
    }
    
    // Fall back to MIME type categories
    if (formatMappings[mimeType]) {
      return {
        inputType: mimeType,
        possibleOutputs: formatMappings[mimeType]
      };
    }
    
    // Default fallback
    return {
      inputType: extension || 'unknown',
      possibleOutputs: ['pdf', 'txt']
    };
  };

  const handleFileSelection = (files: File[]) => {
    const validFiles = files.filter(validateFileSize);
    if (validFiles.length === 0) return;

    const newSelectedFiles: SelectedFile[] = validFiles.map(file => {
      const { inputType, possibleOutputs } = detectFileType(file);
      return {
        id: crypto.randomUUID(),
        file,
        name: file.name,
        size: formatFileSize(file.size),
        extension: getFileExtension(file.name),
        inputType,
        possibleOutputs,
        outputFormat: possibleOutputs[0], // Default to first option
        settings: {}, // Default empty settings
        conversionStatus: 'idle'
      };
    });

    setSelectedFiles(prev => [...prev, ...newSelectedFiles]);
    
    // Create format mapping for parent component
    const formats: { [fileId: string]: string } = {};
    const settings: { [fileId: string]: FormatSettings } = {};
    newSelectedFiles.forEach(file => {
      formats[file.id] = file.outputFormat!;
      settings[file.id] = file.settings!;
    });
    
    onFilesSelected(validFiles, formats, settings);
  };

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      rejectedFiles.forEach(({ file, errors }) => {
        errors.forEach((error: any) => {
          if (error.code === 'file-too-large') {
            toast({
              title: "File too large",
              description: `"${file.name}" exceeds the 1GB size limit.`,
              variant: "destructive",
            });
          }
        });
      });
    }
    
    if (acceptedFiles.length > 0) {
      handleFileSelection(acceptedFiles);
    }
  }, [handleFileSelection]);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    maxSize: maxFileSize,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    onDropAccepted: () => setIsDragActive(false),
    onDropRejected: () => setIsDragActive(false),
  });

  const handleUrlUpload = async () => {
    if (!urlInput.trim()) return;

    try {
      const response = await fetch(urlInput);
      if (!response.ok) throw new Error('Failed to fetch file from URL');
      
      const blob = await response.blob();
      
      // Validate file size
      if (blob.size > maxFileSize) {
        toast({
          title: "File too large",
          description: "The file from URL exceeds the 1GB size limit.",
          variant: "destructive",
        });
        return;
      }
      
      const filename = urlInput.split('/').pop() || 'downloaded-file';
      const file = new File([blob], filename, { type: blob.type });
      
      handleFileSelection([file]);
      setShowUrlDialog(false);
      setUrlInput("");
      
      toast({
        title: "File added",
        description: `Successfully added ${filename}`,
      });
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Failed to download file from URL. Please check the URL and try again.",
        variant: "destructive",
      });
    }
  };

  const handleCloudUpload = (provider: string) => {
    // Simulate cloud upload for now
    toast({
      title: "Cloud Upload",
      description: `${provider} integration would allow you to select files from your cloud storage.`,
    });
  };

  const removeSelectedFile = (id: string) => {
    setSelectedFiles(prev => {
      const updated = prev.filter(f => f.id !== id);
      const files = updated.map(f => f.file);
      const formats: { [fileId: string]: string } = {};
      const settings: { [fileId: string]: FormatSettings } = {};
      updated.forEach(file => {
        formats[file.id] = file.outputFormat!;
        settings[file.id] = file.settings!;
      });
      onFilesSelected(files, formats, settings);
      return updated;
    });
  };

  const handleOutputFormatChange = (fileId: string, newFormat: string) => {
    setSelectedFiles(prev => {
      const updated = prev.map(file => 
        file.id === fileId ? { ...file, outputFormat: newFormat } : file
      );
      
      const files = updated.map(f => f.file);
      const formats: { [fileId: string]: string } = {};
      const settings: { [fileId: string]: FormatSettings } = {};
      updated.forEach(file => {
        formats[file.id] = file.outputFormat!;
        settings[file.id] = file.settings!;
      });
      onFilesSelected(files, formats, settings);
      
      return updated;
    });
  };

  const handleSettingsClick = (fileId: string) => {
    setCurrentSettingsFileId(fileId);
    setShowSettingsModal(true);
  };

  const handleSettingsUpdate = (fileId: string, newSettings: FormatSettings) => {
    setSelectedFiles(prev => {
      const updated = prev.map(file => 
        file.id === fileId ? { ...file, settings: { ...file.settings, ...newSettings } } : file
      );
      
      const files = updated.map(f => f.file);
      const formats: { [fileId: string]: string } = {};
      const settings: { [fileId: string]: FormatSettings } = {};
      updated.forEach(file => {
        formats[file.id] = file.outputFormat!;
        settings[file.id] = file.settings!;
      });
      onFilesSelected(files, formats, settings);
      
      return updated;
    });
    setShowSettingsModal(false);
  };

  const mapSettingsToBackend = (settings: FormatSettings, outputFormat: string) => {
    const backendOptions: any = {};
    
    // Image settings
    if (settings.quality !== undefined) {
      backendOptions.quality = settings.quality;
    }
    if (settings.width && settings.height) {
      backendOptions.resize = [settings.width, settings.height];
    }
    
    // Video settings
    if (settings.bitrate) {
      backendOptions.video_bitrate = settings.bitrate;
    }
    if (settings.resolution) {
      backendOptions.video_resolution = settings.resolution;
    }
    if (settings.frameRate) {
      backendOptions.video_fps = settings.frameRate.toString();
    }
    
    // Audio settings
    if (settings.audioQuality) {
      const qualityMap: { [key: string]: string } = {
        'low': '128k',
        'medium': '192k', 
        'high': '320k',
        'lossless': 'lossless'
      };
      backendOptions.audio_bitrate = qualityMap[settings.audioQuality];
    }
    if (settings.sampleRate) {
      backendOptions.audio_sample_rate = settings.sampleRate;
    }
    
    // Document settings (page range would need custom handling)
    if (settings.pageRange) {
      backendOptions.page_range = settings.pageRange;
    }
    
    return backendOptions;
  };

  const handleConvertAll = async () => {
    const filesToConvert = selectedFiles.filter(f => f.outputFormat && f.conversionStatus === 'idle');
    
    if (filesToConvert.length === 0) {
      toast({
        title: "No files to convert",
        description: "Please select files and output formats first.",
        variant: "destructive"
      });
      return;
    }

    // Mark all files as converting
    setSelectedFiles(prev => 
      prev.map(file => 
        filesToConvert.some(f => f.id === file.id) 
          ? { ...file, conversionStatus: 'converting', progress: 0 } 
          : file
      )
    );

    // Convert files one by one
    for (const file of filesToConvert) {
      try {
        const backendOptions = mapSettingsToBackend(file.settings || {}, file.outputFormat!);
        
        // Determine category based on input type
        let category = 'image';
        if (['video', 'mp4', 'avi', 'mov', 'webm', 'mkv', 'wmv'].includes(file.inputType)) {
          category = 'video';
        } else if (['audio', 'mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'].includes(file.inputType)) {
          category = 'audio';
        } else if (['pdf', 'docx', 'doc', 'txt', 'html', 'epub', 'mobi'].includes(file.inputType)) {
          category = 'document';
        }

        const result = await backendConversionService.convertFile(
          file.file,
          file.outputFormat!,
          backendOptions,
          category
        );

        setSelectedFiles(prev => 
          prev.map(f => 
            f.id === file.id 
              ? { 
                  ...f, 
                  conversionStatus: 'completed', 
                  progress: 100,
                  downloadUrl: result.export_url 
                }
              : f
          )
        );

        toast({
          title: "Conversion completed",
          description: `${file.name} has been converted successfully.`,
        });

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Conversion failed';
        
        setSelectedFiles(prev => 
          prev.map(f => 
            f.id === file.id 
              ? { 
                  ...f, 
                  conversionStatus: 'error', 
                  error: errorMessage 
                }
              : f
          )
        );

        toast({
          title: "Conversion failed",
          description: `Failed to convert ${file.name}: ${errorMessage}`,
          variant: "destructive"
        });
      }
    }
  };

  const handleDownload = async (file: SelectedFile) => {
    if (!file.downloadUrl) return;
    
    try {
      const response = await fetch(file.downloadUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${file.name.split('.')[0]}.${file.outputFormat}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Download started",
        description: `Downloading ${a.download}`,
      });
    } catch (error) {
      toast({
        title: "Download failed", 
        description: "Failed to download the converted file.",
        variant: "destructive"
      });
    }
  };

  const handleDownload1 = async () => {
    const response = await fetch("https://9439c8e75ff6.ngrok-free.app/export/videos/6e6f45cb-b3eb-4ce4-a8c8-7c47dd48b3bc.mp4?ngrok-skip-browser-warning=true");
    const blob = await response.blob();

    // Create a temporary link element to trigger download
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "filename";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  const renderSettingsContent = () => {
    if (!currentSettingsFileId) return null;
    
    const currentFile = selectedFiles.find(f => f.id === currentSettingsFileId);
    if (!currentFile) return null;

    const currentSettings = currentFile.settings || {};
    const fileType = currentFile.inputType;
    const isImage = ['image', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'heic', 'jfif', 'bmp', 'tiff'].includes(fileType);
    const isVideo = ['video', 'mp4', 'avi', 'mov', 'webm', 'mkv', 'wmv'].includes(fileType);
    const isAudio = ['audio', 'mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'].includes(fileType);
    const isDocument = ['pdf', 'docx', 'doc', 'txt', 'html', 'epub', 'mobi'].includes(fileType);

    return (
      <div className="space-y-6 py-4">
            <button onClick={handleDownload1}>
      Download 
    </button>

        {isImage && (
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-foreground">Image Settings</h4>

            
            <div className="space-y-2">
              <Label>Quality ({currentSettings.quality || 95}%)</Label>
              <Slider
                value={[currentSettings.quality || 95]}
                onValueChange={(value) => handleSettingsUpdate(currentSettingsFileId, { ...currentSettings, quality: value[0] })}
                min={10}
                max={100}
                step={5}
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="width">Width (px)</Label>
                <Input
                  id="width"
                  type="number"
                  placeholder="Auto"
                  value={currentSettings.width || ''}
                  onChange={(e) => handleSettingsUpdate(currentSettingsFileId, { ...currentSettings, width: parseInt(e.target.value) || undefined })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height">Height (px)</Label>
                <Input
                  id="height"
                  type="number"
                  placeholder="Auto"
                  value={currentSettings.height || ''}
                  onChange={(e) => handleSettingsUpdate(currentSettingsFileId, { ...currentSettings, height: parseInt(e.target.value) || undefined })}
                />
              </div>
            </div>
          </div>
        )}

        {isVideo && (
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-foreground">Video Settings</h4>
            
            <div className="space-y-2">
              <Label htmlFor="bitrate">Bitrate</Label>
              <Select
                value={currentSettings.bitrate || 'auto'}
                onValueChange={(value) => handleSettingsUpdate(currentSettingsFileId, { ...currentSettings, bitrate: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background border-border shadow-lg z-50">
                  <SelectItem value="auto">Auto</SelectItem>
                  <SelectItem value="500k">500 kbps</SelectItem>
                  <SelectItem value="1M">1 Mbps</SelectItem>
                  <SelectItem value="2M">2 Mbps</SelectItem>
                  <SelectItem value="5M">5 Mbps</SelectItem>
                  <SelectItem value="10M">10 Mbps</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="resolution">Resolution</Label>
              <Select
                value={currentSettings.resolution || 'original'}
                onValueChange={(value) => handleSettingsUpdate(currentSettingsFileId, { ...currentSettings, resolution: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background border-border shadow-lg z-50">
                  <SelectItem value="original">Original</SelectItem>
                  <SelectItem value="480p">480p</SelectItem>
                  <SelectItem value="720p">720p (HD)</SelectItem>
                  <SelectItem value="1080p">1080p (Full HD)</SelectItem>
                  <SelectItem value="1440p">1440p (2K)</SelectItem>
                  <SelectItem value="2160p">2160p (4K)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Frame Rate ({currentSettings.frameRate || 30} fps)</Label>
              <Slider
                value={[currentSettings.frameRate || 30]}
                onValueChange={(value) => handleSettingsUpdate(currentSettingsFileId, { ...currentSettings, frameRate: value[0] })}
                min={15}
                max={60}
                step={5}
                className="w-full"
              />
            </div>
          </div>
        )}

        {isAudio && (
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-foreground">Audio Settings</h4>
            
            <div className="space-y-2">
              <Label htmlFor="audioQuality">Quality</Label>
              <Select
                value={currentSettings.audioQuality || 'high'}
                onValueChange={(value) => handleSettingsUpdate(currentSettingsFileId, { ...currentSettings, audioQuality: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background border-border shadow-lg z-50">
                  <SelectItem value="low">Low (128 kbps)</SelectItem>
                  <SelectItem value="medium">Medium (192 kbps)</SelectItem>
                  <SelectItem value="high">High (320 kbps)</SelectItem>
                  <SelectItem value="lossless">Lossless</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sampleRate">Sample Rate</Label>
              <Select
                value={currentSettings.sampleRate?.toString() || '44100'}
                onValueChange={(value) => handleSettingsUpdate(currentSettingsFileId, { ...currentSettings, sampleRate: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background border-border shadow-lg z-50">
                  <SelectItem value="22050">22.05 kHz</SelectItem>
                  <SelectItem value="44100">44.1 kHz</SelectItem>
                  <SelectItem value="48000">48 kHz</SelectItem>
                  <SelectItem value="96000">96 kHz</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {isDocument && (
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-foreground">Document Settings</h4>
            
            <div className="space-y-2">
              <Label htmlFor="pageRange">Page Range</Label>
              <Input
                id="pageRange"
                placeholder="e.g., 1-5, 10, 15-20 (leave empty for all pages)"
                value={currentSettings.pageRange || ''}
                onChange={(e) => handleSettingsUpdate(currentSettingsFileId, { ...currentSettings, pageRange: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Specify pages to convert. Examples: "1-3" for pages 1 to 3, "1,3,5" for specific pages
              </p>
            </div>
          </div>
        )}

        {!isImage && !isVideo && !isAudio && !isDocument && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No specific settings available for this file type.</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Main upload area */}
      <div 
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-16 transition-all duration-300 cursor-pointer ${
          isDragActive 
            ? "border-primary bg-upload-active" 
            : "border-upload-border bg-upload-zone hover:border-primary/50"
        }`}
      >
        <input {...getInputProps()} />
        <div className="text-center space-y-6">
          {/* Choose Files Button with Dropdown */}
          <div className="flex justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  size="lg"
                  className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-3 text-base font-medium"
                >
                  <Upload className="w-5 h-5 mr-2" />
                  Choose Files
                  <ChevronDown className="w-4 h-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-56 bg-background border border-border shadow-lg z-50 p-1">
                <DropdownMenuLabel className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Upload Source
                </DropdownMenuLabel>
                
                <DropdownMenuItem 
                  className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors focus:bg-accent focus:text-accent-foreground" 
                  onClick={(e) => {
                    e.stopPropagation();
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.multiple = true;
                    input.accept = acceptedFileTypes;
                    input.onchange = (event) => {
                      const files = Array.from((event.target as HTMLInputElement).files || []);
                      if (files.length > 0) {
                        handleFileSelection(files);
                      }
                    };
                    input.click();
                  }}
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 mr-3">
                    <Upload className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">From Device</span>
                    <span className="text-xs text-muted-foreground">Select files locally</span>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-1" />
                
                <DropdownMenuLabel className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Cloud Storage
                </DropdownMenuLabel>
                
                <DropdownMenuItem 
                  className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors focus:bg-accent focus:text-accent-foreground" 
                  onClick={() => handleCloudUpload('Dropbox')}
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-md bg-blue-500/10 mr-3">
                    <Cloud className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">Dropbox</span>
                    <span className="text-xs text-muted-foreground">Import from Dropbox</span>
                  </div>
                </DropdownMenuItem>
                
                <DropdownMenuItem 
                  className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors focus:bg-accent focus:text-accent-foreground" 
                  onClick={() => handleCloudUpload('Google Drive')}
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-md bg-green-500/10 mr-3">
                    <HardDrive className="w-4 h-4 text-green-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">Google Drive</span>
                    <span className="text-xs text-muted-foreground">Import from Drive</span>
                  </div>
                </DropdownMenuItem>
                
                <DropdownMenuItem 
                  className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors focus:bg-accent focus:text-accent-foreground" 
                  onClick={() => handleCloudUpload('OneDrive')}
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-md bg-purple-500/10 mr-3">
                    <HardDrive className="w-4 h-4 text-purple-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">OneDrive</span>
                    <span className="text-xs text-muted-foreground">Import from OneDrive</span>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-1" />
                
                <DropdownMenuItem 
                  className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors focus:bg-accent focus:text-accent-foreground" 
                  onClick={() => setShowUrlDialog(true)}
                >
                   <div className="flex items-center justify-center w-8 h-8 rounded-md bg-orange-500/10 mr-3">
                    <LinkIcon className="w-4 h-4 text-orange-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">From URL</span>
                    <span className="text-xs text-muted-foreground">Download from link</span>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* File Size Limit */}
          <div className="text-sm text-muted-foreground">
            Max file size 1GB.{" "}
            <Button asChild variant="link" className="p-0 h-auto text-sm text-primary">
              <Link to="/auth">Sign Up</Link>
            </Button>
            {" "}for more
          </div>

          {/* Terms */}
          <p className="text-xs text-muted-foreground">
            By proceeding, you agree to our{" "}
            <Button variant="link" className="p-0 h-auto text-xs text-primary underline">
              Terms of Use
            </Button>
          </p>
        </div>
      </div>

      {/* Selected Files Preview */}
      {selectedFiles.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-foreground">Selected Files ({selectedFiles.length})</h3>
            {showConvertButton && (
              <Button 
                onClick={handleConvertAll}
                disabled={selectedFiles.some(f => f.conversionStatus === 'converting') || selectedFiles.every(f => !f.outputFormat)}
                className="bg-primary hover:bg-primary-hover text-primary-foreground"
              >
                {selectedFiles.some(f => f.conversionStatus === 'converting') ? 'Converting...' : 'Convert All'}
              </Button>
            )}
          </div>
          <div className="space-y-3">
            {selectedFiles.map((selectedFile) => (
            <div key={selectedFile.id} className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
                    <FileIcon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-foreground truncate max-w-xs">
                      {selectedFile.name}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{selectedFile.extension}</span>
                      <span>•</span>
                      <span>{selectedFile.size}</span>
                      <span>•</span>
                      <span className="text-primary">{selectedFile.inputType.toUpperCase()}</span>
                      {selectedFile.conversionStatus && selectedFile.conversionStatus !== 'idle' && (
                        <>
                          <span>•</span>
                          <span className={`font-medium ${
                            selectedFile.conversionStatus === 'completed' ? 'text-green-600' :
                            selectedFile.conversionStatus === 'converting' ? 'text-blue-600' :
                            selectedFile.conversionStatus === 'error' ? 'text-red-600' : ''
                          }`}>
                            {selectedFile.conversionStatus.toUpperCase()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {selectedFile.conversionStatus === 'completed' && selectedFile.downloadUrl ? (
                    <Button
                      size="sm"
                      onClick={() => handleDownload(selectedFile)}
                      className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                    >
                      Download
                    </Button>
                  ) : (
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs text-muted-foreground">Convert to:</span>
                      <div className="flex items-center gap-1">
                        <Select
                          value={selectedFile.outputFormat}
                          onValueChange={(value) => handleOutputFormatChange(selectedFile.id, value)}
                          disabled={selectedFile.conversionStatus === 'converting'}
                        >
                          <SelectTrigger className="w-20 h-7 text-xs bg-background border-border z-50">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-background border-border shadow-lg z-50">
                            {selectedFile.possibleOutputs.map((format) => (
                              <SelectItem 
                                key={format} 
                                value={format}
                                className="text-xs hover:bg-accent"
                              >
                                {format.toUpperCase()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSettingsClick(selectedFile.id)}
                          className="h-7 w-7 p-0"
                          disabled={selectedFile.conversionStatus === 'converting'}
                        >
                          <Settings className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSelectedFile(selectedFile.id)}
                    className="h-8 w-8 p-0"
                    disabled={selectedFile.conversionStatus === 'converting'}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              {/* Progress bar for converting files */}
              {selectedFile.conversionStatus === 'converting' && (
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                    <span>Converting...</span>
                    <span>{selectedFile.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${selectedFile.progress || 0}%` }}
                    />
                  </div>
                </div>
              )}
              
              {/* Error message */}
              {selectedFile.conversionStatus === 'error' && selectedFile.error && (
                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-600">
                  {selectedFile.error}
                </div>
              )}
            </div>
            ))}
          </div>
        </div>
      )}

      {/* URL Upload Dialog */}
      <Dialog open={showUrlDialog} onOpenChange={setShowUrlDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload from URL</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="url">File URL</Label>
              <Input
                id="url"
                placeholder="https://example.com/file.pdf"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleUrlUpload()}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowUrlDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleUrlUpload} disabled={!urlInput.trim()}>
                Upload
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Modal */}
      <Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
        <DialogContent className="sm:max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Conversion Settings</DialogTitle>
          </DialogHeader>
          {renderSettingsContent()}
          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setShowSettingsModal(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};