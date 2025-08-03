import { useState } from 'react';

export interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: string;
  format?: string;
}

export interface UseFileUploadReturn {
  uploadedFiles: UploadedFile[];
  showUploadZone: boolean;
  handleFileUpload: (files: FileList | File[]) => void;
  handleConvertMore: () => void;
  removeFile: (id: string) => void;
  clearAllFiles: () => void;
}

export const useFileUpload = (): UseFileUploadReturn => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [showUploadZone, setShowUploadZone] = useState(true);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileUpload = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const newFiles: UploadedFile[] = fileArray.map((file, index) => ({
      id: `${Date.now()}-${index}`,
      file,
      name: file.name,
      size: formatFileSize(file.size),
      format: file.name.split('.').pop()?.toUpperCase() || 'Unknown'
    }));

    setUploadedFiles(newFiles);
    setShowUploadZone(false);
  };

  const handleConvertMore = () => {
    setUploadedFiles([]);
    setShowUploadZone(true);
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => {
      const updated = prev.filter(file => file.id !== id);
      if (updated.length === 0) {
        setShowUploadZone(true);
      }
      return updated;
    });
  };

  const clearAllFiles = () => {
    setUploadedFiles([]);
    setShowUploadZone(true);
  };

  return {
    uploadedFiles,
    showUploadZone,
    handleFileUpload,
    handleConvertMore,
    removeFile,
    clearAllFiles
  };
};