import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Upload, ChevronDown, Cloud, HardDrive, Link } from "lucide-react";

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

  const logSecurityEvent = (event: string, details: any) => {
    console.log(`[SECURITY] ${event}:`, {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      ...details
    });
  };

  const onDrop = useCallback((acceptedFiles: File[], fileRejections: any[]) => {
    // Log successful uploads
    if (acceptedFiles.length > 0) {
      logSecurityEvent('FILE_UPLOAD_ATTEMPT', {
        fileCount: acceptedFiles.length,
        fileTypes: acceptedFiles.map(f => f.type),
        fileSizes: acceptedFiles.map(f => f.size),
        status: 'accepted'
      });
    }

    // Log rejected files
    if (fileRejections.length > 0) {
      logSecurityEvent('FILE_UPLOAD_REJECTED', {
        rejectionCount: fileRejections.length,
        rejectionReasons: fileRejections.map(r => r.errors.map(e => e.code)),
        status: 'rejected'
      });
    }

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
              <DropdownMenuContent align="center" className="w-48 bg-background border shadow-elegant">
                <DropdownMenuItem className="hover:bg-muted cursor-pointer">
                  <Upload className="w-4 h-4 mr-2" />
                  Choose Files
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted cursor-pointer">
                  <Cloud className="w-4 h-4 mr-2" />
                  From Dropbox
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted cursor-pointer">
                  <HardDrive className="w-4 h-4 mr-2" />
                  From Google Drive
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted cursor-pointer">
                  <HardDrive className="w-4 h-4 mr-2" />
                  From OneDrive
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted cursor-pointer">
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
    </div>
  );
};