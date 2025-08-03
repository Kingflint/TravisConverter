import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileIcon, X, Upload, Settings, Code } from 'lucide-react';
import { useFileUpload, UploadedFile } from '@/hooks/useFileUpload';

interface ConsistentFileUploadProps {
  acceptedFormats?: string[];
  outputFormats?: { value: string; label: string }[];
  onConvert?: (files: UploadedFile[], outputFormat?: string) => void;
  title?: string;
  subtitle?: string;
  maxFileSize?: number; // in MB
}

export const ConsistentFileUpload: React.FC<ConsistentFileUploadProps> = ({
  acceptedFormats = ['*'],
  outputFormats = [],
  onConvert,
  title = "Select Files",
  subtitle = "Drop files here or click to browse",
  maxFileSize = 100
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadedFiles, showUploadZone, handleFileUpload, handleConvertMore, removeFile } = useFileUpload();
  const [selectedOutputFormat, setSelectedOutputFormat] = React.useState<string>('');
  const [dragActive, setDragActive] = React.useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleConvertClick = () => {
    if (onConvert) {
      onConvert(uploadedFiles, selectedOutputFormat);
    }
  };

  const getAcceptAttribute = () => {
    if (acceptedFormats.includes('*')) return '*';
    return acceptedFormats.map(format => `.${format}`).join(',');
  };

  if (!showUploadZone) {
    return (
      <div className="w-full space-y-4">
        {/* Uploaded Files List */}
        <div className="space-y-3">
          {uploadedFiles.map((file) => (
            <Card key={file.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FileIcon className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-sm">{file.name}</p>
                    <p className="text-sm text-muted-foreground">{file.size}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {outputFormats.length > 0 && (
                    <>
                      <span className="text-sm text-muted-foreground">Output:</span>
                      <Select value={selectedOutputFormat} onValueChange={setSelectedOutputFormat}>
                        <SelectTrigger className="w-24">
                          <SelectValue placeholder="Format" />
                        </SelectTrigger>
                        <SelectContent>
                          {outputFormats.map((format) => (
                            <SelectItem key={format.value} value={format.value}>
                              {format.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => removeFile(file.id)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Convert More Button (replaces upload zone) */}
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={handleConvertMore}
            className="flex-1"
          >
            <Upload className="mr-2 h-4 w-4" />
            Add More Files
          </Button>
          
          {outputFormats.length > 0 && (
            <Button 
              onClick={handleConvertClick}
              disabled={!selectedOutputFormat}
              className="px-8"
            >
              Convert
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        multiple={false}
        onChange={handleChange}
        accept={getAcceptAttribute()}
        className="hidden"
      />
      
      <Card 
        className={`border-2 border-dashed transition-colors cursor-pointer ${
          dragActive 
            ? 'border-primary bg-primary/5' 
            : 'border-muted-foreground/25 hover:border-primary/50'
        }`}
        onClick={handleClick}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="p-8 text-center">
          <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">{title}</h3>
          <p className="text-muted-foreground mb-4">{subtitle}</p>
          <Button>
            Choose Files
          </Button>
          <p className="text-xs text-muted-foreground mt-2">
            Maximum file size: {maxFileSize}MB
          </p>
        </div>
      </Card>
    </div>
  );
};