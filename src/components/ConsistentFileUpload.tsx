import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Upload, ChevronDown, X, Settings, Cloud, HardDrive, Link, Download, RotateCw, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { VideoConversionSettings } from "@/components/VideoConversionSettings";
import { VideoCompressionSettings } from "@/components/VideoCompressionSettings";
import { VideoCompressionModalSettings } from "@/components/VideoCompressionModalSettings";
import { AudioConversionSettings } from "@/components/AudioConversionSettings";
import { AudioCompressionModalSettings } from "@/components/AudioCompressionModalSettings";
import { AudioCompressionSettings, AudioCompressionOptions } from "@/components/AudioCompressionSettings";
import { WavCompressionModalSettings, WavCompressionOptions } from "@/components/WavCompressionModalSettings";
import { JpegCompressionModalSettings, JpegCompressionOptions } from "@/components/JpegCompressionModalSettings";
import { PngCompressionModalSettings, PngCompressionOptions } from "@/components/PngCompressionModalSettings";
import { PdfCompressionModalSettings, PdfCompressionOptions } from "@/components/PdfCompressionModalSettings";
import { GifCompressionModalSettings, GifCompressionOptions } from "@/components/GifCompressionModalSettings";
import { useWidthSync } from "@/contexts/WidthSyncContext";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: string;
  outputFormat?: string;
  fileType?: 'video' | 'audio' | 'image' | 'document' | 'archive' | 'unknown';
  conversionStatus?: 'idle' | 'converting' | 'completed' | 'error';
  progress?: number;
  downloadUrl?: string;
  conversionResult?: any;
  individualSettings?: any; // Store individual settings per file
}

interface ConsistentFileUploadProps {
  onFilesSelected: (files: File[]) => void;
  acceptedFileTypes?: string;
  maxFileSize?: number;
  allowMultiple?: boolean;
  outputFormats?: string[];
  defaultOutputFormat?: string;
  category?: string;
  isFixedFormat?: boolean; // True for routes like "mp3-to-ogg"
  inputFormat?: string; // Specific input format for fixed routes
  onConvert?: (files: UploadedFile[], outputFormat: string, updateFileStatus?: (fileId: string, updates: Partial<UploadedFile>) => void) => Promise<void>;
}

export const ConsistentFileUpload = ({
  onFilesSelected,
  acceptedFileTypes = "*",
  maxFileSize = 1024 * 1024 * 1024, // 1GB
  allowMultiple = true,
  outputFormats = [],
  defaultOutputFormat,
  category,
  isFixedFormat = false,
  inputFormat,
  onConvert
}: ConsistentFileUploadProps) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [selectedFileForSettings, setSelectedFileForSettings] = useState<UploadedFile | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [modalSettings, setModalSettings] = useState<any>({
    // Video compression settings
    videoCodec: 'h264',
    videoBitrate: 2000,
    compressionLevel: 23,
    resolution: 'original',
    frameRate: 'original',
    removeAudio: false,
    audioCodec: 'aac',
    audioBitrate: 128,
    twoPassEncoding: false,
    optimizeForWeb: true,
    // Audio compression settings
    compressionMethod: 'target_file_size_percentage',
    targetSizePercentage: 40,
    targetSizeMB: 5,
    audioQuality: 'medium',
    // WAV compression settings
    wavCompressionLevel: 'medium',
    // JPEG compression settings
    jpegCompressionMethod: 'by_quality',
    jpegImageQuality: 66,
    jpegTargetFileSize: 100,
    jpegTargetFileSizePercentage: 20,
    jpegCompressionType: 'progressive',
    jpegResizeOutput: 'keep_original_size',
    jpegTargetWidth: 0,
    jpegTargetHeight: 0,
    jpegResizePercentage: 100,
    jpegUseGrayscale: false,
    jpegReduceChromaSampling: true
  });
  const [batchOutputFormat, setBatchOutputFormat] = useState<string>(
    isFixedFormat ? (defaultOutputFormat || "select") : "select"
  );
  const { toast } = useToast();
  const { uploadZoneRef } = useWidthSync();

  // File type validation based on extensions
  const getFileTypeValidations = () => {
    return {
      video: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv', 'm4v', '3gp'],
      audio: ['mp3', 'wav', 'aac', 'flac', 'ogg', 'wma', 'm4a', 'aiff'],
      image: ['apng', 'bmp', 'eps', 'gif', 'ico', 'jpeg', 'jpg', 'png', 'psd', 'svg', 'tga', 'tiff', 'webp'],
      document: ['doc', 'docx', 'html', 'odt', 'pdf', 'ppt', 'pptx', 'ps', 'rtf', 'txt', 'xls', 'xlsx', 'pages'],
      archive: ['7z', 'gz', 'rar', 'tar', 'targz', 'tgz', 'zip']
    };
  };

  const detectFileType = (fileName: string): 'video' | 'audio' | 'image' | 'document' | 'archive' | 'unknown' => {
    const lowerFileName = fileName.toLowerCase();
    
    // Check for compound extensions first (tar.gz, tar.bz2, etc.)
    if (lowerFileName.endsWith('.tar.gz')) return 'archive';
    if (lowerFileName.endsWith('.tar.bz2')) return 'archive';
    if (lowerFileName.endsWith('.tar.xz')) return 'archive';
    
    const extension = fileName.split('.').pop()?.toLowerCase();
    if (!extension) return 'unknown';

    const validations = getFileTypeValidations();
    for (const [type, extensions] of Object.entries(validations)) {
      if (extensions.includes(extension)) {
        return type as 'video' | 'audio' | 'image' | 'document' | 'archive';
      }
    }
    return 'unknown';
  };

  const validateFileType = (file: File): boolean => {
    // For fixed format routes, validate specific input format
    if (isFixedFormat && inputFormat) {
      const extension = file.name.split('.').pop()?.toLowerCase();
      if (!extension || extension !== inputFormat.toLowerCase()) {
        toast({
          title: "Invalid file type",
          description: `Please select a ${inputFormat.toUpperCase()} file only.`,
          variant: "destructive",
        });
        return false;
      }
      return true;
    }
    
    // Special validation for JPEG compressor - only allow .jpeg/.jpg files
    if (category === 'image' && (acceptedFileTypes === '.jpeg,.jpg' || acceptedFileTypes.includes('.jpeg'))) {
      const extension = file.name.split('.').pop()?.toLowerCase();
      if (!extension || (extension !== 'jpeg' && extension !== 'jpg')) {
        toast({
          title: "Invalid file type",
          description: `"${file.name}" is not a .jpeg/.jpg file. Only .jpeg/.jpg files are allowed for JPEG compression.`,
          variant: "destructive",
        });
        return false;
      }
      return true; // Skip general validation for specific JPEG compressor
    }
    
    // Special validation for PNG compressor - only allow .png files
    if (category === 'image' && acceptedFileTypes === '.png') {
      const extension = file.name.split('.').pop()?.toLowerCase();
      if (!extension || extension !== 'png') {
        toast({
          title: "Invalid file type",
          description: `"${file.name}" is not a .png file. Only .png files are allowed for PNG compression.`,
          variant: "destructive",
        });
        return false;
      }
      return true; // Skip general validation for specific PNG compressor
    }
    
    if (!category) return true; // No validation if no category specified
    
    const fileType = detectFileType(file.name);
    const validations = getFileTypeValidations();
    const allowedExtensions = validations[category as keyof typeof validations];
    
    if (!allowedExtensions) return true; // Unknown category, skip validation
    
    // Check for compound extensions first
    const lowerFileName = file.name.toLowerCase();
    let extension = file.name.split('.').pop()?.toLowerCase();
    
    // Handle compound archive extensions
    if (category === 'archive') {
      if (lowerFileName.endsWith('.tar.gz')) {
        extension = 'targz'; // Map .tar.gz files to internal 'targz' format
      } else if (lowerFileName.endsWith('.tar.bz2')) {
        extension = 'tar.bz2';
      } else if (lowerFileName.endsWith('.tar.xz')) {
        extension = 'tar.xz';
      }
    }
    
    if (!extension || !allowedExtensions.includes(extension)) {
      toast({
        title: "Invalid file type",
        description: `Please select a ${category} file. Allowed formats: ${allowedExtensions.join(', ').toUpperCase()}`,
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

  const validateFileSize = (file: File): boolean => {
    if (file.size > maxFileSize) {
      toast({
        title: "File too large",
        description: `"${file.name}" exceeds the size limit.`,
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const handleFileSelection = (files: File[]) => {
    const validFiles = files.filter(file => validateFileSize(file) && validateFileType(file));
    if (validFiles.length === 0) return;

    const newUploadedFiles: UploadedFile[] = validFiles.map(file => ({
      id: crypto.randomUUID(),
      file,
      name: file.name,
      size: formatFileSize(file.size),
      outputFormat: defaultOutputFormat || outputFormats[0],
      fileType: detectFileType(file.name),
      conversionStatus: 'idle',
      progress: 0
    }));

    let updatedFiles: UploadedFile[];
    if (allowMultiple) {
      updatedFiles = [...uploadedFiles, ...newUploadedFiles];
      setUploadedFiles(updatedFiles);
    } else {
      updatedFiles = newUploadedFiles;
      setUploadedFiles(updatedFiles);
    }
    
    // Send the full list of files to parent component
    const allFiles = updatedFiles.map(f => f.file);
    onFilesSelected(allFiles);
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      handleFileSelection(acceptedFiles);
    }
  }, [handleFileSelection]);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    maxSize: maxFileSize,
    multiple: allowMultiple,
    accept: category === 'image' && (acceptedFileTypes === '.jpeg,.jpg' || acceptedFileTypes.includes('.jpeg'))
      ? { 'image/jpeg': ['.jpeg', '.jpg'] } 
      : category === 'image' && acceptedFileTypes === '.png'
        ? { 'image/png': ['.png'] }
        : acceptedFileTypes !== "*" 
          ? acceptedFileTypes.split(',').reduce((acc, type) => {
              if (type.startsWith('.')) {
                // Convert file extension to MIME type
                if (type === '.jpeg' || type === '.jpg') {
                  acc['image/jpeg'] = ['.jpeg', '.jpg'];
                } else if (type === '.png') {
                  acc['image/png'] = ['.png'];
                } else if (type === '.pdf') {
                  acc['application/pdf'] = ['.pdf'];
                }
              } else if (type.startsWith('image/')) {
                acc[type] = [];
              }
              return acc;
            }, {} as Record<string, string[]>)
          : undefined,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    onDropAccepted: () => setIsDragActive(false),
    onDropRejected: () => setIsDragActive(false),
  });

  const handleAddMoreFiles = () => {
    // Create a file input to add more files to existing list
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = allowMultiple;
    
    // Special handling for JPEG compressor - only allow .jpeg/.jpg files
    if (category === 'image' && (acceptedFileTypes === '.jpeg,.jpg' || acceptedFileTypes.includes('.jpeg'))) {
      input.accept = '.jpeg,.jpg';
    // Special handling for PNG compressor - only allow .png files
    } else if (category === 'image' && acceptedFileTypes === '.png') {
      input.accept = '.png';
    } else if (category) {
      const validations = getFileTypeValidations();
      const allowedExtensions = validations[category as keyof typeof validations];
      if (allowedExtensions) {
        input.accept = allowedExtensions.map(ext => `.${ext}`).join(',');
      }
    } else {
      input.accept = acceptedFileTypes !== "*" ? acceptedFileTypes : undefined;
    }
    
    input.onchange = (event) => {
      const files = Array.from((event.target as HTMLInputElement).files || []);
      if (files.length > 0) {
        handleFileSelection(files);
      }
    };
    input.click();
  };

  const handleClearAll = () => {
    setUploadedFiles([]);
    onFilesSelected([]);
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => {
      const updated = prev.filter(f => f.id !== id);
      const files = updated.map(f => f.file);
      onFilesSelected(files);
      return updated;
    });
  };

  const getFileExtension = (fileName: string): string => {
    return fileName.split('.').pop()?.toLowerCase() || '';
  };

  const updateOutputFormat = (id: string, format: string) => {
    const file = uploadedFiles.find(f => f.id === id);
    if (file) {
      const currentExtension = getFileExtension(file.name);
      if (currentExtension === format.toLowerCase()) {
        toast({
          title: "Same format detected",
          description: `File is already in ${format === 'targz' ? 'TAR.GZ' : format.toUpperCase()} format. Please select a different output format.`,
          variant: "destructive"
        });
        return;
      }
    }

    setUploadedFiles(prev => 
      prev.map(file => 
        file.id === id ? { ...file, outputFormat: format } : file
      )
    );
  };

  // Update all files when batch format changes
  const handleBatchOutputFormatChange = (format: string) => {
    setBatchOutputFormat(format);
    if (format !== "select") {
      // Check if any files already have this format
      const sameFormatFiles = uploadedFiles.filter(file => 
        getFileExtension(file.name) === format.toLowerCase()
      );
      
      if (sameFormatFiles.length > 0) {
        toast({
          title: "Same format detected",
          description: `${sameFormatFiles.length} file(s) already in ${format === 'targz' ? 'TAR.GZ' : format.toUpperCase()} format. They will be skipped.`,
          variant: "destructive"
        });
      }

      setUploadedFiles(prev => 
        prev.map(file => {
          const currentExtension = getFileExtension(file.name);
          // Only update format if it's different from current extension
          return currentExtension === format.toLowerCase() 
            ? file 
            : { ...file, outputFormat: format };
        })
      );
    }
  };

  const openSettingsModal = (file: UploadedFile) => {
    setSelectedFileForSettings(file);
    // Load the file's individual settings or use defaults
    const fileSettings = file.individualSettings || modalSettings;
    setModalSettings(fileSettings);
    setSettingsModalOpen(true);
  };

  const handleModalSettingsChange = (newSettings: any) => {
    setModalSettings(newSettings);
    
    // Store individual settings for the selected file
    if (selectedFileForSettings) {
      setUploadedFiles(prev => prev.map(file => 
        file.id === selectedFileForSettings.id 
          ? { ...file, individualSettings: newSettings }
          : file
      ));
      
      // Also store in sessionStorage for access during compression
      const allFileSettings = JSON.parse(sessionStorage.getItem('fileCompressionSettings') || '{}');
      allFileSettings[selectedFileForSettings.id] = newSettings;
      sessionStorage.setItem('fileCompressionSettings', JSON.stringify(allFileSettings));
      
      console.log(`Settings updated for file ${selectedFileForSettings.name}:`, newSettings);
    }
  };

  const renderSettingsContent = () => {
    if (!selectedFileForSettings) return null;

    // For audio compressor pages, show appropriate compression settings
    if (category === "audio") {
      // Check if it's a WAV file
      if (selectedFileForSettings?.file.name.toLowerCase().endsWith('.wav')) {
        return (
          <WavCompressionModalSettings 
            settings={modalSettings}
            onSettingsChange={handleModalSettingsChange}
          />
        );
      } else {
        return (
          <AudioCompressionModalSettings 
            settings={modalSettings}
            onSettingsChange={handleModalSettingsChange}
          />
        );
      }
    }

    // Check if we're in a compression context (category is "video" for compression)
    const isCompressionContext = category === "video";

    switch (selectedFileForSettings.fileType) {
      case 'video':
        if (isCompressionContext) {
          return (
            <VideoCompressionModalSettings 
              settings={modalSettings}
              onSettingsChange={handleModalSettingsChange}
            />
          );
        } else {
          return (
            <VideoConversionSettings 
                              inputFormat={selectedFileForSettings?.file.name.split('.').pop()?.toLowerCase() || 'mp4'}
              outputFormat={selectedFileForSettings.outputFormat || 'mp4'}
            />
          );
        }
      case 'audio':
        return (
          <AudioConversionSettings 
                            inputFormat={selectedFileForSettings?.file.name.split('.').pop()?.toLowerCase() || 'mp3'}
            outputFormat={selectedFileForSettings.outputFormat || 'mp3'}
          />
        );
                      case 'image':
          // Check if it's a JPEG file
          if (selectedFileForSettings?.file.name.toLowerCase().endsWith('.jpeg') || selectedFileForSettings?.file.name.toLowerCase().endsWith('.jpg')) {
            return (
              <JpegCompressionModalSettings 
                settings={modalSettings}
                onSettingsChange={handleModalSettingsChange}
              />
            );
          }
          // Check if it's a PNG file
          if (selectedFileForSettings?.file.name.toLowerCase().endsWith('.png')) {
            return (
              <PngCompressionModalSettings 
                settings={modalSettings}
                onSettingsChange={handleModalSettingsChange}
              />
            );
          }
          // Check if it's a GIF file
          if (selectedFileForSettings?.file.name.toLowerCase().endsWith('.gif')) {
            return (
              <GifCompressionModalSettings 
                settings={modalSettings}
                onSettingsChange={handleModalSettingsChange}
              />
            );
          }
          return (
          <div className="p-4 space-y-4">
            <h3 className="text-lg font-medium">Image Settings</h3>
            <p className="text-sm text-muted-foreground">
              Image conversion settings will be available here.
            </p>
          </div>
        );
      case 'document':
        // Check if it's a PDF file
        if (selectedFileForSettings?.file.name.toLowerCase().endsWith('.pdf')) {
          return (
            <PdfCompressionModalSettings 
              settings={modalSettings}
              onSettingsChange={handleModalSettingsChange}
            />
          );
        }
        return (
          <div className="p-4 space-y-4">
            <h3 className="text-lg font-medium">Document Settings</h3>
            <p className="text-sm text-muted-foreground">
              Document conversion settings will be available here.
            </p>
          </div>
        );
      default:
        return null; // No settings for other file types
    }
  };

  const handleDownload = async (file: UploadedFile) => {
    if (!file.downloadUrl) return;
    
    try {
      // Use the same download logic as UploadedFileItem with CORS headers
      const response = await fetch(file.downloadUrl, {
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
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${file.name.split('.')[0]}.${file.outputFormat}`;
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
    }
  };

  const handleBatchConvert = async () => {
    // For compression pages (no output formats), use all files
    // For conversion pages, filter files that need conversion
    const filesToProcess = (!outputFormats || outputFormats.length === 0) 
      ? uploadedFiles 
      : uploadedFiles.filter(file => {
          const currentExtension = getFileExtension(file.name);
          return file.outputFormat && 
                 file.outputFormat !== "select" && 
                 currentExtension !== file.outputFormat.toLowerCase();
        });

    if (filesToProcess.length === 0) {
      const message = (!outputFormats || outputFormats.length === 0)
        ? "No files to compress."
        : "All files are already in their target format or no valid formats selected.";
      
      toast({
        title: (!outputFormats || outputFormats.length === 0) ? "No files to compress" : "No files to convert",
        description: message,
        variant: "destructive"
      });
      return;
    }

    if (!onConvert) {
      toast({
        title: (!outputFormats || outputFormats.length === 0) ? "Compression not available" : "Conversion not available",
        description: (!outputFormats || outputFormats.length === 0) ? "Compression functionality is not configured." : "Conversion functionality is not configured.",
        variant: "destructive"
      });
      return;
    }

    setIsConverting(true);
    
    // Update all files to converting status
    setUploadedFiles(prev => prev.map(file => 
      filesToProcess.find(f => f.id === file.id) 
        ? { ...file, conversionStatus: 'converting' as const, progress: 0 }
        : file
    ));

    try {
      // Pass files to process with updateFileStatus function
      await onConvert(filesToProcess, batchOutputFormat, updateFileStatus);
    } catch (error) {
      // Update failed files
      setUploadedFiles(prev => prev.map(file => 
        filesToProcess.find(f => f.id === file.id) 
          ? { ...file, conversionStatus: 'error' as const, progress: 0 }
          : file
      ));
      
      toast({
        title: (!outputFormats || outputFormats.length === 0) ? "Compression failed" : "Conversion failed",
        description: (!outputFormats || outputFormats.length === 0) ? "Failed to compress files. Please try again." : "Failed to convert files. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsConverting(false);
    }
  };

  // Add function to update file conversion status
  const updateFileStatus = (fileId: string, updates: Partial<UploadedFile>) => {
    setUploadedFiles(prev => prev.map(file => 
      file.id === fileId ? { ...file, ...updates } : file
    ));
  };

  // If files are uploaded, show the uploaded files view
  if (uploadedFiles.length > 0) {
    return (
      <div className="space-y-4">
        {/* Add More Files and Clear All Buttons */}
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="flex-1 border-dashed border-2 h-12 text-primary hover:bg-primary/5"
              >
                <Upload className="w-4 h-4 mr-2" />
                Add More Files
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 bg-background border border-border shadow-lg z-50 p-1">
              <DropdownMenuLabel className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Upload Source
              </DropdownMenuLabel>
              
              <DropdownMenuItem 
                className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors" 
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddMoreFiles();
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
              
              <DropdownMenuItem className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                <div className="flex items-center justify-center w-8 h-8 rounded-md bg-blue-500/10 mr-3">
                  <Cloud className="w-4 h-4 text-blue-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">From Dropbox</span>
                  <span className="text-xs text-muted-foreground">Import from Dropbox</span>
                </div>
              </DropdownMenuItem>
              
              <DropdownMenuItem className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                <div className="flex items-center justify-center w-8 h-8 rounded-md bg-green-500/10 mr-3">
                  <HardDrive className="w-4 h-4 text-green-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">From Google Drive</span>
                  <span className="text-xs text-muted-foreground">Import from Drive</span>
                </div>
              </DropdownMenuItem>
              
              <DropdownMenuItem className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                <div className="flex items-center justify-center w-8 h-8 rounded-md bg-purple-500/10 mr-3">
                  <Cloud className="w-4 h-4 text-purple-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">From OneDrive</span>
                  <span className="text-xs text-muted-foreground">Import from OneDrive</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="my-1" />
              
              <DropdownMenuItem className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                <div className="flex items-center justify-center w-8 h-8 rounded-md bg-orange-500/10 mr-3">
                  <Link className="w-4 h-4 text-orange-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">From URL</span>
                  <span className="text-xs text-muted-foreground">Import from web URL</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button
            variant="outline"
            onClick={handleClearAll}
            className="h-12 px-4 text-muted-foreground hover:text-destructive"
          >
            Clear All
          </Button>
        </div>

        {/* Uploaded Files List */}
        <div ref={uploadZoneRef} className="space-y-2">
          {uploadedFiles.map((file) => (
            <div key={file.id} className="flex items-center justify-between p-3 border rounded-lg bg-card hover:bg-accent/50 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm truncate">{file.name}</p>
                  {/* Status Badge */}
                  {file.conversionStatus === 'converting' && (
                    <Badge variant="secondary" className="text-xs">Converting...</Badge>
                  )}
                  {file.conversionStatus === 'completed' && (
                    <Badge variant="default" className="text-xs bg-green-500">Ready</Badge>
                  )}
                  {file.conversionStatus === 'error' && (
                    <Badge variant="destructive" className="text-xs">Failed</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{file.size}</p>
                
                {/* Progress Bar */}
                {file.conversionStatus === 'converting' && (
                  <div className="mt-2">
                    <Progress value={file.progress || 0} className="h-2" />
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                {outputFormats.length > 0 && (
                  <>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">Output:</span>
                    <Select 
                      value={file.outputFormat} 
                      onValueChange={(value) => updateOutputFormat(file.id, value)}
                      disabled={isFixedFormat || file.conversionStatus === 'converting'} // Disable during conversion
                    >
                      <SelectTrigger className="w-20 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                       <SelectContent className="bg-background border border-border shadow-lg z-50">
                         {/* Video Formats */}
                         {['3gp', 'avi', 'flv', 'mkv', 'mov', 'mp4', 'ogv', 'webm', 'wmv'].filter(format => outputFormats.includes(format)).length > 0 && (
                           <>
                             <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b">
                               Video
                             </div>
                             {['3gp', 'avi', 'flv', 'mkv', 'mov', 'mp4', 'ogv', 'webm', 'wmv'].filter(format => outputFormats.includes(format)).map((format) => (
                               <SelectItem key={format} value={format}>
                                 {format.toUpperCase()}
                               </SelectItem>
                             ))}
                           </>
                         )}
                         
                         {/* Audio Formats */}
                         {['mp3', 'wav', 'aac', 'flac', 'ogg'].filter(format => outputFormats.includes(format)).length > 0 && (
                           <>
                             <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b mt-1">
                               Audio
                             </div>
                             {['mp3', 'wav', 'aac', 'flac', 'ogg'].filter(format => outputFormats.includes(format)).map((format) => (
                               <SelectItem key={format} value={format}>
                                 {format.toUpperCase()}
                               </SelectItem>
                             ))}
                           </>
                         )}
                         
                         {/* Image Formats */}
                         {['apng', 'bmp', 'eps', 'gif', 'ico', 'jpeg', 'jpg', 'png', 'psd', 'svg', 'tga', 'tiff', 'webp'].filter(format => outputFormats.includes(format)).length > 0 && (
                           <>
                             <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b mt-1">
                               Image
                             </div>
                             {['apng', 'bmp', 'eps', 'gif', 'ico', 'jpeg', 'jpg', 'png', 'psd', 'svg', 'tga', 'tiff', 'webp'].filter(format => outputFormats.includes(format)).map((format) => (
                               <SelectItem key={format} value={format}>
                                 {format.toUpperCase()}
                               </SelectItem>
                             ))}
                           </>
                         )}
                         
                         {/* Document Formats */}
                         {['doc', 'docx', 'html', 'odt', 'pdf', 'ppt', 'pptx', 'ps', 'rtf', 'txt', 'xls', 'xlsx'].filter(format => outputFormats.includes(format)).length > 0 && (
                           <>
                             <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b mt-1">
                               Document
                             </div>
                             {['doc', 'docx', 'html', 'odt', 'pdf', 'ppt', 'pptx', 'ps', 'rtf', 'txt', 'xls', 'xlsx'].filter(format => outputFormats.includes(format)).map((format) => (
                               <SelectItem key={format} value={format}>
                                 {format.toUpperCase()}
                               </SelectItem>
                             ))}
                           </>
                         )}

                         {/* Archive Formats */}
                         {['7z', 'gz', 'rar', 'tar', 'targz', 'tgz', 'zip'].filter(format => outputFormats.includes(format)).length > 0 && (
                           <>
                             <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b mt-1">
                               Archive
                             </div>
                             {['7z', 'gz', 'rar', 'tar', 'targz', 'tgz', 'zip'].filter(format => outputFormats.includes(format)).map((format) => (
                               <SelectItem key={format} value={format}>
                                 {format === 'targz' ? 'TAR.GZ' : format.toUpperCase()}
                               </SelectItem>
                             ))}
                           </>
                         )}
                       </SelectContent>
                    </Select>
                  </>
                )}
                
                {/* Download Button - Only show when conversion is completed */}
                {file.conversionStatus === 'completed' && file.downloadUrl && (
                  <Button
                    size="sm"
                    onClick={() => handleDownload(file)}
                    className="h-8 px-3 bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Download
                  </Button>
                )}
                
                {/* Error Indicator */}
                {file.conversionStatus === 'error' && (
                  <Button
                    variant="destructive"
                    size="sm"
                    className="h-8 px-3"
                    disabled
                  >
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Failed
                  </Button>
                )}
                
                {/* Settings icon - show for all categories and for JPEG/PNG compression */}
                {(category !== "image" || file.file.name.toLowerCase().endsWith('.jpeg') || file.file.name.toLowerCase().endsWith('.jpg') || file.file.name.toLowerCase().endsWith('.png') || file.file.name.toLowerCase().endsWith('.gif')) && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                    onClick={() => openSettingsModal(file)}
                    disabled={file.conversionStatus === 'converting'}
                  >
                    <Settings className="w-4 h-4" />
                  </Button>
                )}
                
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => removeFile(file.id)}
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                  disabled={file.conversionStatus === 'converting'}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Convert All Section */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between">
            {/* For compression pages, don't show format selection */}
            {!outputFormats || outputFormats.length === 0 ? (
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Compress All ({uploadedFiles.length}) files</span>
              </div>
            ) : (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Convert All({uploadedFiles.length}) to:</span>
              {isFixedFormat ? (
                <Badge variant="secondary" className="h-8 px-3 text-xs font-medium">
                  {((defaultOutputFormat || batchOutputFormat) === 'targz' ? 'TAR.GZ' : (defaultOutputFormat || batchOutputFormat).toUpperCase())}
                </Badge>
              ) : (
                <Select value={batchOutputFormat} onValueChange={handleBatchOutputFormatChange}>
                  <SelectTrigger className="w-24 h-8 text-xs">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                 <SelectContent className="bg-background border border-border shadow-lg z-50">
                   <SelectItem value="select">Select</SelectItem>
                   
                   {/* Video Formats */}
                   {['3gp', 'avi', 'flv', 'mkv', 'mov', 'mp4', 'ogv', 'webm', 'wmv'].filter(format => outputFormats.includes(format)).length > 0 && (
                     <>
                       <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b mt-1">
                         Video
                       </div>
                       {['3gp', 'avi', 'flv', 'mkv', 'mov', 'mp4', 'ogv', 'webm', 'wmv'].filter(format => outputFormats.includes(format)).map((format) => (
                         <SelectItem key={format} value={format}>
                           {format.toUpperCase()}
                         </SelectItem>
                       ))}
                     </>
                   )}
                   
                   {/* Audio Formats */}
                   {['mp3', 'wav', 'aac', 'flac', 'ogg'].filter(format => outputFormats.includes(format)).length > 0 && (
                     <>
                       <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b mt-1">
                         Audio
                       </div>
                       {['mp3', 'wav', 'aac', 'flac', 'ogg'].filter(format => outputFormats.includes(format)).map((format) => (
                         <SelectItem key={format} value={format}>
                           {format.toUpperCase()}
                         </SelectItem>
                       ))}
                     </>
                   )}
                   
                   {/* Image Formats */}
                   {['apng', 'bmp', 'eps', 'gif', 'ico', 'jpeg', 'jpg', 'png', 'psd', 'svg', 'tga', 'tiff', 'webp'].filter(format => outputFormats.includes(format)).length > 0 && (
                     <>
                       <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b mt-1">
                         Image
                       </div>
                       {['apng', 'bmp', 'eps', 'gif', 'ico', 'jpeg', 'jpg', 'png', 'psd', 'svg', 'tga', 'tiff', 'webp'].filter(format => outputFormats.includes(format)).map((format) => (
                         <SelectItem key={format} value={format}>
                           {format.toUpperCase()}
                         </SelectItem>
                       ))}
                     </>
                   )}
                   
                   {/* Document Formats */}
                   {['doc', 'docx', 'html', 'odt', 'pdf', 'ppt', 'pptx', 'ps', 'rtf', 'txt', 'xls', 'xlsx'].filter(format => outputFormats.includes(format)).length > 0 && (
                     <>
                       <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b mt-1">
                         Document
                       </div>
                       {['doc', 'docx', 'html', 'odt', 'pdf', 'ppt', 'pptx', 'ps', 'rtf', 'txt', 'xls', 'xlsx'].filter(format => outputFormats.includes(format)).map((format) => (
                         <SelectItem key={format} value={format}>
                           {format.toUpperCase()}
                         </SelectItem>
                       ))}
                     </>
                   )}

                   {/* Archive Formats */}
                   {['7z', 'gz', 'rar', 'tar', 'targz', 'tgz', 'zip'].filter(format => outputFormats.includes(format)).length > 0 && (
                     <>
                       <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b mt-1">
                         Archive
                       </div>
                       {['7z', 'gz', 'rar', 'tar', 'targz', 'tgz', 'zip'].filter(format => outputFormats.includes(format)).map((format) => (
                         <SelectItem key={format} value={format}>
                           {format === 'targz' ? 'TAR.GZ' : format.toUpperCase()}
                         </SelectItem>
                       ))}
                     </>
                   )}
                </SelectContent>
              </Select>
              )}
            </div>
            )}
            <Button 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleBatchConvert}
              disabled={isConverting || uploadedFiles.length === 0 || (!outputFormats || outputFormats.length === 0 ? false : uploadedFiles.filter(file => {
                const currentExtension = getFileExtension(file.name);
                return file.outputFormat && 
                       file.outputFormat !== "select" && 
                       currentExtension !== file.outputFormat.toLowerCase();
              }).length === 0)}
            >
              {isConverting ? 
                (!outputFormats || outputFormats.length === 0 ? "Compressing..." : "Converting...") : 
                (!outputFormats || outputFormats.length === 0 ? "Compress →" : "Convert →")
              }
            </Button>
          </div>
        </div>

        {/* Settings Modal */}
        <Dialog open={settingsModalOpen} onOpenChange={setSettingsModalOpen}>
          <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedFileForSettings?.fileType === 'audio' && category === 'audio' 
                  ? 'Audio Compression Settings' 
                  : selectedFileForSettings?.fileType === 'video' && category === 'video'
                  ? 'Video Compression Settings'
                  : 'Advanced Options'
                }
              </DialogTitle>
              <DialogDescription>
                {selectedFileForSettings?.fileType === 'audio' && category === 'audio' 
                  ? 'Configure audio compression settings for your file' 
                  : selectedFileForSettings?.fileType === 'video' && category === 'video'
                  ? 'Configure video compression settings for your file'
                  : 'Configure advanced compression settings for your file'
                }
              </DialogDescription>
            </DialogHeader>
            {renderSettingsContent()}
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Initial upload state - matching original FileUploadZone design
  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="w-full">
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
                      input.multiple = allowMultiple;
                      if (category) {
                        const validations = getFileTypeValidations();
                        const allowedExtensions = validations[category as keyof typeof validations];
                        if (allowedExtensions) {
                          input.accept = allowedExtensions.map(ext => `.${ext}`).join(',');
                        }
                      } else {
                        input.accept = acceptedFileTypes !== "*" ? acceptedFileTypes : undefined;
                      }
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
                  
                  <DropdownMenuItem className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors focus:bg-accent focus:text-accent-foreground">
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-blue-500/10 mr-3">
                      <Cloud className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">Dropbox</span>
                      <span className="text-xs text-muted-foreground">Import from Dropbox</span>
                    </div>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors focus:bg-accent focus:text-accent-foreground">
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-green-500/10 mr-3">
                      <HardDrive className="w-4 h-4 text-green-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">Google Drive</span>
                      <span className="text-xs text-muted-foreground">Import from Drive</span>
                    </div>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors focus:bg-accent focus:text-accent-foreground">
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-purple-500/10 mr-3">
                      <Cloud className="w-4 h-4 text-purple-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">OneDrive</span>
                      <span className="text-xs text-muted-foreground">Import from OneDrive</span>
                    </div>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="my-1" />
                  
                  <DropdownMenuItem className="flex items-center px-3 py-2.5 cursor-pointer rounded-md hover:bg-accent hover:text-accent-foreground transition-colors focus:bg-accent focus:text-accent-foreground">
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-orange-500/10 mr-3">
                      <Link className="w-4 h-4 text-orange-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">From URL</span>
                      <span className="text-xs text-muted-foreground">Import from web URL</span>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* File size and terms text */}
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Max file size 1GB. <span className="text-primary cursor-pointer hover:underline">Sign Up</span> for more
              </p>
              <p className="text-xs text-muted-foreground">
                By proceeding, you agree to our <span className="text-primary cursor-pointer hover:underline">Terms of Use</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};