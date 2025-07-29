import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Upload, ChevronDown, Cloud, HardDrive, Link as LinkIcon, X, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface UploadingFile {
  id: string;
  file: File;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
  storagePath?: string;
}

interface FileUploadZoneProps {
  onFilesSelected: (files: File[]) => void;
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
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const { toast } = useToast();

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

  const uploadFileToStorage = async (file: File): Promise<string> => {
    const fileName = `${Date.now()}-${file.name}`;
    
    // Simulate upload progress
    const simulateProgress = async () => {
      for (let progress = 0; progress <= 90; progress += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setUploadingFiles(prev => 
          prev.map(f => f.file === file ? { ...f, progress } : f)
        );
      }
    };

    // Start progress simulation
    const progressPromise = simulateProgress();
    
    const { data, error } = await supabase.storage
      .from('temp-uploads')
      .upload(fileName, file);

    await progressPromise;
    
    if (error) throw error;
    return fileName;
  };

  const handleFileUpload = async (files: File[]) => {
    const validFiles = files.filter(validateFileSize);
    if (validFiles.length === 0) return;

    // Add files to uploading state
    const uploadingFileItems: UploadingFile[] = validFiles.map(file => ({
      id: crypto.randomUUID(),
      file,
      progress: 0,
      status: 'uploading' as const
    }));

    setUploadingFiles(prev => [...prev, ...uploadingFileItems]);

    // Upload files one by one
    const uploadedFiles: File[] = [];
    for (const file of validFiles) {
      try {
        const storagePath = await uploadFileToStorage(file);
        setUploadingFiles(prev => 
          prev.map(f => f.file === file ? { 
            ...f, 
            status: 'completed' as const, 
            progress: 100,
            storagePath 
          } : f)
        );
        uploadedFiles.push(file);
      } catch (error) {
        setUploadingFiles(prev => 
          prev.map(f => f.file === file ? { 
            ...f, 
            status: 'error' as const,
            error: error instanceof Error ? error.message : 'Upload failed'
          } : f)
        );
        toast({
          title: "Upload failed",
          description: `Failed to upload "${file.name}".`,
          variant: "destructive",
        });
      }
    }

    // Notify parent component of successfully uploaded files
    if (uploadedFiles.length > 0) {
      onFilesSelected(uploadedFiles);
    }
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
      handleFileUpload(acceptedFiles);
    }
  }, [handleFileUpload]);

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
      
      await handleFileUpload([file]);
      setShowUrlDialog(false);
      setUrlInput("");
      
      toast({
        title: "File downloaded",
        description: `Successfully downloaded ${filename}`,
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

  const removeUploadingFile = (id: string) => {
    setUploadingFiles(prev => prev.filter(f => f.id !== id));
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
                        handleFileUpload(files);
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

      {/* Upload Progress Section */}
      {uploadingFiles.length > 0 && (
        <div className="mt-6 space-y-3">
          <h3 className="text-sm font-medium text-foreground">Uploading Files</h3>
          {uploadingFiles.map((uploadFile) => (
            <div key={uploadFile.id} className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground truncate max-w-xs">
                  {uploadFile.file.name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {uploadFile.status === 'uploading' && `${uploadFile.progress}%`}
                    {uploadFile.status === 'completed' && 'Uploaded'}
                    {uploadFile.status === 'error' && 'Failed'}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeUploadingFile(uploadFile.id)}
                    className="h-6 w-6 p-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              {uploadFile.status === 'uploading' && (
                <Progress value={uploadFile.progress} className="h-2" />
              )}
              {uploadFile.status === 'error' && (
                <p className="text-xs text-destructive mt-1">{uploadFile.error}</p>
              )}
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