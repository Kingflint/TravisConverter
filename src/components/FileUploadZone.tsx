import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Upload, Cloud, HardDrive, Link } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className={`border-2 border-dashed transition-all duration-300 ${
        isDragActive 
          ? "border-primary bg-upload-active" 
          : "border-upload-border bg-upload-zone hover:border-primary/50"
      }`}>
        <CardContent className="p-8">
          <div className="text-center space-y-6">
            {/* Upload Options */}
            <div className="flex flex-wrap justify-center gap-3 mb-6">
              <Button 
                variant="outline" 
                className="bg-primary text-primary-foreground hover:bg-primary-hover"
                {...getRootProps()}
              >
                <input {...getInputProps()} />
                <Upload className="w-4 h-4 mr-2" />
                Choose Files
              </Button>
              <Button variant="outline">
                <Cloud className="w-4 h-4 mr-2" />
                From Dropbox
              </Button>
              <Button variant="outline">
                <HardDrive className="w-4 h-4 mr-2" />
                From Google Drive
              </Button>
              <Button variant="outline">
                <HardDrive className="w-4 h-4 mr-2" />
                From OneDrive
              </Button>
              <Button variant="outline">
                <Link className="w-4 h-4 mr-2" />
                From URL
              </Button>
            </div>

            {/* Drop Zone */}
            <div 
              {...getRootProps()}
              className="cursor-pointer p-8 rounded-lg bg-gradient-subtle border border-dashed border-muted-foreground/25 hover:border-primary/50 transition-all duration-300"
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <Upload className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-lg font-medium text-foreground">
                    Drop any files here!
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    or click to browse from your device
                  </p>
                </div>
              </div>
            </div>

            {/* File Limits */}
            <div className="flex flex-wrap justify-center items-center gap-2 text-sm text-muted-foreground">
              <span>Max file size {Math.floor(maxFileSize / (1024 * 1024 * 1024))}GB.</span>
              <Button variant="link" className="p-0 h-auto text-primary">
                Sign Up
              </Button>
              <span>for more</span>
            </div>

            {/* Terms */}
            <p className="text-xs text-muted-foreground">
              By proceeding, you agree to our{" "}
              <Button variant="link" className="p-0 h-auto text-xs">
                Terms of Use
              </Button>
              .
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};