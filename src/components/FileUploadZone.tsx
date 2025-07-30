import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, ChevronDown, Cloud, HardDrive, Link as LinkIcon, X, FileIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface SelectedFile {
  id: string;
  file: File;
  name: string;
  size: string;
  extension: string;
  inputType: string;
  outputFormat?: string;
  possibleOutputs: string[];
}

interface FileUploadZoneProps {
  onFilesSelected: (files: File[], formats: { [fileId: string]: string }) => void;
  acceptedFileTypes?: string;
  maxFileSize?: number;
}

export const FileUploadZone = ({ 
  onFilesSelected, 
  acceptedFileTypes = "*", 
  maxFileSize = 1024 * 1024 * 1024 // 1GB 
}: FileUploadZoneProps) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [showUrlDialog, setShowUrlDialog] = useState(false);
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
        outputFormat: possibleOutputs[0] // Default to first option
      };
    });

    setSelectedFiles(prev => [...prev, ...newSelectedFiles]);
    
    // Create format mapping for parent component
    const formats: { [fileId: string]: string } = {};
    newSelectedFiles.forEach(file => {
      formats[file.id] = file.outputFormat!;
    });
    
    onFilesSelected(validFiles, formats);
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
      updated.forEach(file => {
        formats[file.id] = file.outputFormat!;
      });
      onFilesSelected(files, formats);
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
      updated.forEach(file => {
        formats[file.id] = file.outputFormat!;
      });
      onFilesSelected(files, formats);
      
      return updated;
    });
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
        <div className="mt-6 space-y-3">
          <h3 className="text-sm font-medium text-foreground">Selected Files ({selectedFiles.length})</h3>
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
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs text-muted-foreground">Convert to:</span>
                    <Select
                      value={selectedFile.outputFormat}
                      onValueChange={(value) => handleOutputFormatChange(selectedFile.id, value)}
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
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSelectedFile(selectedFile.id)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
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
    </div>
  );
};