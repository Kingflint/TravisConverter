import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, ChevronDown, X, Settings, Code } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: string;
  outputFormat?: string;
}

interface ConsistentFileUploadProps {
  onFilesSelected: (files: File[]) => void;
  acceptedFileTypes?: string;
  maxFileSize?: number;
  allowMultiple?: boolean;
  outputFormats?: string[];
  defaultOutputFormat?: string;
}

export const ConsistentFileUpload = ({
  onFilesSelected,
  acceptedFileTypes = "*",
  maxFileSize = 1024 * 1024 * 1024, // 1GB
  allowMultiple = true,
  outputFormats = [],
  defaultOutputFormat
}: ConsistentFileUploadProps) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const { toast } = useToast();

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
    const validFiles = files.filter(validateFileSize);
    if (validFiles.length === 0) return;

    const newUploadedFiles: UploadedFile[] = validFiles.map(file => ({
      id: crypto.randomUUID(),
      file,
      name: file.name,
      size: formatFileSize(file.size),
      outputFormat: defaultOutputFormat || outputFormats[0]
    }));

    if (allowMultiple) {
      setUploadedFiles(prev => [...prev, ...newUploadedFiles]);
    } else {
      setUploadedFiles(newUploadedFiles);
    }
    
    onFilesSelected(validFiles);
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
    accept: acceptedFileTypes !== "*" ? { [acceptedFileTypes]: [] } : undefined,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    onDropAccepted: () => setIsDragActive(false),
    onDropRejected: () => setIsDragActive(false),
  });

  const handleReUpload = () => {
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

  const updateOutputFormat = (id: string, format: string) => {
    setUploadedFiles(prev => 
      prev.map(file => 
        file.id === id ? { ...file, outputFormat: format } : file
      )
    );
  };

  // If files are uploaded, show the uploaded files view
  if (uploadedFiles.length > 0) {
    return (
      <div className="space-y-4">
        {/* Add More Files Button */}
        <Button
          variant="outline"
          onClick={handleReUpload}
          className="w-full border-dashed border-2 h-14 text-primary hover:bg-primary/5"
        >
          <Upload className="w-5 h-5 mr-2" />
          Add More Files
          <ChevronDown className="w-4 h-4 ml-2" />
        </Button>

        {/* Uploaded Files List */}
        <div className="space-y-3">
          {uploadedFiles.map((file) => (
            <div key={file.id} className="flex items-center justify-between p-4 border rounded-lg bg-card">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground">{file.size}</p>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                {outputFormats.length > 0 && (
                  <>
                    <span className="text-xs text-muted-foreground">Output:</span>
                    <Select value={file.outputFormat} onValueChange={(value) => updateOutputFormat(file.id, value)}>
                      <SelectTrigger className="w-20 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {outputFormats.map((format) => (
                          <SelectItem key={format} value={format}>
                            {format.toUpperCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </>
                )}
                
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Settings className="w-4 h-4" />
                </Button>
                
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Code className="w-4 h-4" />
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => removeFile(file.id)}
                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4">
          <p className="text-sm text-muted-foreground">
            Added {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''}
          </p>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            Convert →
          </Button>
        </div>
      </div>
    );
  }

  // Initial upload state
  return (
    <div
      {...getRootProps()}
      className={`
        border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
        ${isDragActive 
          ? 'border-primary bg-primary/5' 
          : 'border-muted-foreground/25 hover:border-primary hover:bg-primary/5'
        }
      `}
    >
      <input {...getInputProps()} />
      <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
      <h3 className="text-lg font-semibold mb-2">
        {isDragActive ? 'Drop files here' : 'Choose files or drag and drop'}
      </h3>
      <p className="text-muted-foreground mb-4">
        {acceptedFileTypes === "*" 
          ? "Any file type supported" 
          : `Supported formats: ${acceptedFileTypes}`
        }
      </p>
      <Button variant="outline">
        Select Files
      </Button>
    </div>
  );
};