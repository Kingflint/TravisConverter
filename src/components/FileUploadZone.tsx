import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, ChevronDown, Cloud, HardDrive, Link } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    onFilesSelected(acceptedFiles);
  }, [onFilesSelected]);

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
      const filename = urlInput.split('/').pop() || 'downloaded-file';
      const file = new File([blob], filename, { type: blob.type });
      
      onFilesSelected([file]);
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
    toast({
      title: "Coming Soon",
      description: `${provider} integration is coming soon!`,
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
              <DropdownMenuContent align="center" className="w-48 bg-background border shadow-elegant z-50">
                <DropdownMenuItem className="hover:bg-muted cursor-pointer" onClick={() => (document.querySelector('input[type="file"]') as HTMLInputElement)?.click()}>
                  <Upload className="w-4 h-4 mr-2" />
                  Choose Files
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted cursor-pointer" onClick={() => handleCloudUpload('Dropbox')}>
                  <Cloud className="w-4 h-4 mr-2" />
                  From Dropbox
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted cursor-pointer" onClick={() => handleCloudUpload('Google Drive')}>
                  <HardDrive className="w-4 h-4 mr-2" />
                  From Google Drive
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted cursor-pointer" onClick={() => handleCloudUpload('OneDrive')}>
                  <HardDrive className="w-4 h-4 mr-2" />
                  From OneDrive
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted cursor-pointer" onClick={() => setShowUrlDialog(true)}>
                  <Link className="w-4 h-4 mr-2" />
                  From URL
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* File Size Limit */}
          <div className="text-sm text-muted-foreground">
            Max file size 1GB.{" "}
            <Button variant="link" className="p-0 h-auto text-sm text-primary">
              Sign Up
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